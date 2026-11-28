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


/** Canonical orbit under nonzero row scale, independent pair flips, and optional shell permutation. */
function buildClasses(permute){
 const lut=new Int32Array(15**3),ids=new Map();
 for(let a=0;a<15;a++)for(let b=0;b<15;b++)for(let c=0;c<15;c++){
  let best=Infinity;
  for(let k=1;k<=14;k++){
   const t=[a,b,c].map(x=>abs(mod(k*x)));
   if(permute)t.sort((x,y)=>x-y);
   best=Math.min(best,225*t[0]+15*t[1]+t[2]);
  }
  if(!ids.has(best))ids.set(best,ids.size);
  lut[225*a+15*b+c]=ids.get(best);
 }
 return {lut,count:ids.size};
}
function keyAt(a,i,lut){
 return lut[225*abs(mod(a[i]-a[i+5]))+15*abs(mod(a[i+1]-a[i+4]))+abs(mod(a[i+2]-a[i+3]))];
}
function gate(d,target,classes){
 const {lut,count}=classes;
 const T=new Int16Array(count);
 for(let r=0;r<29;r++)T[keyAt(target,6*r,lut)]++;
 let matches=0,nearest=29,first=-1;
 const witnesses=[];
 for(let phase=0;phase<6;phase++){
  const keys=[];
  for(let i=phase;i+5<d.length;i+=6)keys.push(keyAt(d,i,lut));
  if(keys.length<29)continue;
  const H=new Int16Array(count);
  let overlap=0;
  const change=(j,v)=>{const old=H[j];H[j]+=v;overlap+=Math.min(H[j],T[j])-Math.min(old,T[j]);};
  for(let i=0;i<29;i++)change(keys[i],1);
  for(let start=0;start+29<=keys.length;start++){
   if(start>0){change(keys[start-1],-1);change(keys[start+28],1);}
   const off=phase+6*start,miss=29-overlap;
   if(miss<nearest){nearest=miss;first=off;}
   if(miss===0){matches++;if(witnesses.length<10)witnesses.push(off);}
  }
 }
 return {matches,nearest,first,witnesses};
}
/** Construct an exact orbit witness, allowing arbitrary row and shell permutations. */
function witness(p,c,permute){
 const {lut}=buildClasses(permute),pool=new Map(),perms=permute?[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]:[[0,1,2]];
 for(let r=0;r<29;r++){const k=keyAt(p,6*r,lut);if(!pool.has(k))pool.set(k,[]);pool.get(k).push(r);}
 const out=[],inverse=Array(174);
 for(let r=0;r<29;r++){
  const k=keyAt(c,6*r,lut),src=pool.get(k)?.pop();if(src===undefined)return null;
  let match;
  for(let scale=1;scale<=28&&!match;scale++)for(const perm of perms){
   const b=[],flips=[];let ok=true;
   for(let s=0;s<3;s++){
    const t=perm[s],x=p[6*src+t],y=p[6*src+5-t],u=c[6*r+s],v=c[6*r+5-s];
    const d=mod(scale*(x-y)),e=mod(u-v);
    if(d!==e&&mod(-d)!==e){ok=false;break;}
    const flip=d!==e;flips.push(flip);b.push(mod(u-scale*(flip?y:x)));
   }
   if(ok){match={src,scale,perm,b,flips};break;}
  }
  check(match,'orbit witness');
  const {src:pr,scale,perm,b,flips}=match;
  const inv=Array.from({length:28},(_,i)=>i+1).find(i=>mod(i*scale)===1);
  for(let s=0;s<3;s++){
   const t=perm[s],ii=6*pr+t,jj=6*pr+5-t;
   const i=6*r+s,j=6*r+5-s;
   check(mod(scale*p[flips[s]?jj:ii]+b[s])===c[i]&&mod(scale*p[flips[s]?ii:jj]+b[s])===c[j],'forward witness');
   inverse[flips[s]?jj:ii]=mod(inv*(c[i]-b[s]));inverse[flips[s]?ii:jj]=mod(inv*(c[j]-b[s]));
  }
  out.push(match);
 }
 check(same(p,inverse),'inverse witness');
 return out;
}
function experiment(texts){
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]),ri=new Map(corpus.runes.map((s,i)=>[s,i]));
 const target=corpus.pages.find(x=>x.page===47).indices.slice(38,212);check(target.length===174,'target');
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((x,i)=>[['Shakespeare','Gibran','Emerson'][i],encode(x,corpus.translit)]).concat(solved);
 const ordered=buildClasses(false),unordered=buildClasses(true);
 const results=donors.filter(x=>x[1].length>=174).map(([name,d])=>{
  const a=gate(d,target,ordered),b=gate(d,target,unordered);
  for(const off of a.witnesses)check(witness(d.slice(off,off+174),target,false),'actual ordered witness');
  for(const off of b.witnesses)check(witness(d.slice(off,off+174),target,true),'actual unordered witness');
  return {name,windows:d.length-173,ordered:a,unordered:b};
 });
 const plants=solved.filter(x=>x[1].length>=174).slice(0,3).map(([name,d],n)=>{
  const p=d.slice(0,174),c=Array(174);
  for(let r=0;r<29;r++){
   const src=(r*7+3+n)%29,k=1+(r+3*n)%28;
   for(let s=0;s<3;s++){
    const t=(s+r+n)%3,i=6*src+t,j=6*src+5-t,flip=(r+s)%2,b=mod(r+s);
    c[6*r+s]=mod(k*p[flip?j:i]+b);c[6*r+5-s]=mod(k*p[flip?i:j]+b);
   }
  }
  check(gate(p,c,unordered).matches===1&&witness(p,c,true),'plant');
  return {name,exact:true};
 });
 return {classes:{ordered:ordered.count,unordered:unordered.count},results,plants,totals:{windows:results.reduce((n,x)=>n+x.windows,0),ordered:results.reduce((n,x)=>n+x.ordered.matches,0),unordered:results.reduce((n,x)=>n+x.unordered.matches,0),nearestOrdered:Math.min(...results.map(x=>x.ordered.nearest)),nearestUnordered:Math.min(...results.map(x=>x.unordered.nearest))}};
}
const paths=[
 "resources/liber-primus/lp2-corpus.json",
 "resources/external/relikd-solved-gp29-native-v1.json",
 "resources/control/shakespeare_first300k.txt",
 "resources/control/gibran_prophet_58585.txt",
 "resources/control/emerson_essays_2944.txt"
];
module.exports={experiment};
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));
