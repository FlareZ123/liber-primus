"use strict";
const fs=require("node:fs"),path=require("node:path");
function experiment(texts){
 const check=(b,m)=>{if(!b)throw Error(m)};
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]);
 const ri=new Map(corpus.runes.map((s,i)=>[s,i]));
 const alpha=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const out=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3}else if(w.startsWith("IO",i)){out.push(27);i+=2}else{const t=alpha.find(x=>w.startsWith(x.s,i));check(t,"unrecognized word "+w);out.push(t.i);i+=t.s.length}}}return out}
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((x,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(x)]).concat(solved);
 const p=corpus.pages.find(x=>x.page===47).indices.slice(38,212);
 check(p.length===174&&p.slice(0,6).join()==="1,3,15,4,7,25"&&p.slice(-6).join()==="19,1,10,27,11,3","rectangle");
 const orbit=(a,b)=>Math.min(a,b)*29+Math.max(a,b), diag=x=>x%29===Math.floor(x/29);
 const labels=(a,off=0)=>Array.from({length:87},(_,i)=>{const r=Math.floor(i/3),s=i%3;return orbit(a[off+6*r+s],a[off+6*r+5-s])});
 const all=Array.from({length:29},(_,i)=>Array.from({length:29-i},(_,j)=>orbit(i,i+j))).flat();
 const byType=[all.filter(x=>!diag(x)),all.filter(diag)];
 const target=labels(p);
 check(target.flatMap((v,i)=>diag(v)?[i]:[]).join()==="6,30","original mask");
 function scan(t,limit=10){
  const stats=[];
  for(const [name,d] of donors){
   const w=Math.max(0,d.length-173), counts={mask:0,sharedPrefix:0,privatePrefix:0,sharedFull:0,privateFull:0}, witnesses={shared:[],private:[]};
   const a=new Int16Array(2523),b=new Int16Array(2523),stA=new Int32Array(2523),stB=new Int32Array(2523);let stamp=0;
   function match(off,rows,privateShell){
    stamp++;
    for(let i=0;i<rows*3;i++){
     const r=Math.floor(i/3),s=i%3, x=orbit(d[off+6*r+s],d[off+6*r+5-s]),y=t[i],k=privateShell?841*s:0;
     if(diag(x)!==diag(y))return false;
     if(stA[k+x]===stamp&&a[k+x]!==y||stB[k+y]===stamp&&b[k+y]!==x)return false;
     stA[k+x]=stB[k+y]=stamp;a[k+x]=y;b[k+y]=x;
    }return true;
   }
   for(let off=0;off<w;off++){
    if(match(off,20,true)){counts.privatePrefix++;if(match(off,29,true)){counts.privateFull++;if(witnesses.private.length<limit)witnesses.private.push(off)}}
    if(match(off,20,false)){counts.sharedPrefix++;if(match(off,29,false)){counts.sharedFull++;if(witnesses.shared.length<limit)witnesses.shared.push(off)}}
    let ok=true;for(let i=0;i<87;i++){const r=Math.floor(i/3),s=i%3;if((d[off+6*r+s]===d[off+6*r+5-s])!==diag(t[i])){ok=false;break}}if(ok)counts.mask++;
   }
   stats.push({name,windows:w,...counts,witnesses});
  }
  return {totals:Object.fromEntries(["windows","mask","sharedPrefix","privatePrefix","sharedFull","privateFull"].map(k=>[k,stats.reduce((a,b)=>a+b[k],0)])),stats};
 }
 function held(t,privateShell){
  const sets=Array.from({length:privateShell?3:1},()=>[new Set(),new Set()]);
  for(let i=0;i<60;i++)sets[privateShell?i%3:0][+diag(t[i])].add(t[i]);
  const novel=sets.map(()=>[new Set(),new Set()]);let known=0;
  for(let i=60;i<87;i++){const s=privateShell?i%3:0,k=+diag(t[i]);if(sets[s][k].has(t[i]))known++;else novel[s][k].add(t[i]);}
  let bits=0;for(let s=0;s<sets.length;s++)for(let k=0;k<2;k++)for(let j=0;j<novel[s][k].size;j++)bits+=Math.log2(byType[k].length-sets[s][k].size-j);
  return {knownHeldOrbits:known,heldSites:27,trainDistinct:sets.map(x=>x.map(y=>y.size)),novelDistinct:novel.map(x=>x.map(y=>y.size)),log2HeldAssignmentCount:bits};
 }
 let seed=3301;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function plant(a,privateShell){
  const maps=Array.from({length:privateShell?3:1},()=>{const m=new Map();for(const cls of byType){const b=cls.slice();for(let j=b.length-1;j>0;j--){const k=rng(j+1);[b[j],b[k]]=[b[k],b[j]]}cls.forEach((x,i)=>m.set(x,b[i]));}return m});
  const out=labels(a).map((x,i)=>maps[privateShell?i%3:0].get(x));
  const inv=maps.map(m=>new Map([...m].map(([x,y])=>[y,x])));
  check(out.every((x,i)=>inv[privateShell?i%3:0].get(x)===labels(a)[i]),"plant exact orbit inversion");
  return out;
 }
 const original=scan(target);check(original.totals.windows===602094&&original.totals.mask===33,"native scan scope");
 const controls=[];
 for(const [j,off] of [[0,12345],[1,2345],[2,45678]])for(const privateShell of [false,true]){
  const [name,d]=donors[j],a=d.slice(off,off+174),t=plant(a,privateShell),s=scan(t),mode=privateShell?"private":"shared";
  check(s.stats[j][mode+"Full"]>0&&s.stats[j].witnesses[mode].includes(off)||s.stats[j][mode+"Full"]>10,"plant truth candidate");
  controls.push({name,off,mode,totals:s.totals,held:held(t,privateShell)});
 }
 return {schema:"lp2-p47-stationary-shell-orbit-v1",target,original,heldOriginal:{shared:held(target,false),private:held(target,true)},controls};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
