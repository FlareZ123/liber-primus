"use strict";
/** SFT for #3530: all-secret symmetric nested-shell lifting gate. Run: node sims/lp2_p47_nested_shell_lifting_gate_sft.cjs */
const fs=require("node:fs");
const path=require("node:path");
function check(test,message){if(!test)throw new Error(message)}

function mod(x){return ((x%29)+29)%29}

function abs(x){return Math.min(x,29-x)}

function same(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i])}

function encode(text,translit){
 const alpha=translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),out=[];
 for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
  for(let i=0;i<w.length;){
   if(w.startsWith("ING",i)){out.push(21);i+=3}
   else if(w.startsWith("IO",i)){out.push(27);i+=2}
   else{const t=alpha.find(x=>w.startsWith(x.s,i));check(t,"unrecognized word "+w);out.push(t.i);i+=t.s.length}
  }
 }
 return out;
}

function diffs(a,offset=0){
 const out=[];
 for(let r=0;r<29;r++)for(let s=0;s<3;s++)out.push(mod(a[offset+6*r+s]-a[offset+6*r+5-s]));
 return out;
}

function rowScale(a,b){
 for(let r=0;r<29;r++){
  let found=false;
  for(let k=1;k<=14;k++){
   if([0,1,2].every(s=>abs(mod(a[3*r+s]*k))===abs(b[3*r+s]))){found=true;break}
  }
  if(!found)return false;
 }
 return true;
}

function lift(a,inverse=false){
 const out=a.slice();
 for(let r=0;r<29;r++){
  const shell=s=>[6*r+s,6*r+5-s];
  const steps=[[0,1,false],[1,2,true],[2,0,false]];
  if(inverse)steps.reverse();
  for(const [from,to,product] of steps){
   const [i,j]=shell(from),[u,v]=shell(to);
   const delta=product?out[i]*out[j]:out[i]+out[j];
   out[u]=mod(out[u]+(inverse?-delta:delta));
   out[v]=mod(out[v]+(inverse?-delta:delta));
  }
 }
 return out;
}

function experiment(texts){
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]);
 const ri=new Map(corpus.runes.map((s,i)=>[s,i]));
 const p=corpus.pages.find(x=>x.page===47).indices.slice(38,212);
 check(p.length===174&&same(p.slice(0,6),[1,3,15,4,7,25])&&same(p.slice(-6),[19,1,10,27,11,3]),"rectangle");
 const target=diffs(p),zeros=target.flatMap((x,i)=>x===0?[i]:[]);
 check(same(zeros,[6,30]),"equal shell indices");
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((x,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(x,corpus.translit)]).concat(solved);
 const results=[];
 for(const [name,d] of donors){
  let oriented=0,unoriented=0,equal=0,scaled=0,minDis=87,minEq=87,nearest=-1;
  const windows=Math.max(0,d.length-173);
  for(let off=0;off<windows;off++){
   const v=diffs(d,off);let a=0,b=0,c=0;
   for(let k=0;k<87;k++){
    a+=v[k]!==target[k];
    b+=abs(v[k])!==abs(target[k]);
    c+=(v[k]===0)!==(target[k]===0);
   }
   oriented+=a===0;unoriented+=b===0;equal+=c===0;
   if(c===0)scaled+=rowScale(v,target);
   if(b<minDis){minDis=b;nearest=off}
   minEq=Math.min(minEq,c);
  }
  results.push({name,length:d.length,windows,oriented,unoriented,equal,scaled,minDis:windows?minDis:null,minEq:windows?minEq:null,nearest:windows?nearest:null});
 }
 const p56=solved.find(x=>x[0]==="p56_an_end")[1],p57=solved.find(x=>x[0]==="p57_parable")[1];
 check(same(p57,corpus.pages.find(x=>x.page===57).indices),"native p57");
 const controls=[solved[0][1].slice(0,174),solved[1][1].slice(0,174),p56.concat(p57).slice(0,174)];
 for(const a of controls){
  check(a.length===174,"control length");
  const c=lift(a);
  check(!same(a,c)&&same(lift(c,true),a)&&same(diffs(a),diffs(c)),"lifting plant");
  const scaled=c.map((x,i)=>mod(x*(1+Math.floor(i/6)%28)+Math.floor(i%6/2)));
  // Explicitly construct paired common translations and independently flip selected pairs.
  const q=c.slice();
  for(let r=0;r<29;r++)for(let s=0;s<3;s++){
   const i=6*r+s,j=6*r+5-s,k=1+r%28,b=mod(r+s);
   q[i]=mod(k*c[i]+b);q[j]=mod(k*c[j]+b);
   if((r+s)%2)[q[i],q[j]]=[q[j],q[i]];
  }
  check(rowScale(diffs(a),diffs(q)),"row-scale/swap plant");
 }
 const totals=Object.fromEntries(["windows","oriented","unoriented","equal","scaled"].map(k=>[k,results.reduce((a,b)=>a+b[k],0)]));
 check(totals.windows===602094&&totals.oriented===0&&totals.unoriented===0&&totals.equal===33&&totals.scaled===0,"finite gate totals");
 return {target,zeros,totals,results,controlPlants:controls.length};
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/emerson_essays_2944.txt"
];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));
