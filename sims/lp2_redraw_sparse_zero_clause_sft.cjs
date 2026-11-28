"use strict";
// Exact strict q8 mandatory-one-redraw inverse for sparse equal-key masks.
// No plaintext assumptions or separator information in enumeration.
const m=x=>((x%29)+29)%29;
const rol=(s,k)=>((s<<k)|(s>>(8-k)))&255;
const R1=Uint8Array.from({length:256},(_,s)=>rol(s,1));
const R2=Uint8Array.from({length:256},(_,s)=>rol(s,2));
const bits=s=>Array.from({length:8},(_,i)=>i).filter(i=>s>>i&1);
const diff=c=>c.slice(1).map((v,i)=>m(v-c[i]));
function intervals(c){
 const d=diff(c),rep=[];d.forEach((v,i)=>{if(!v)rep.push(i)});
 return rep.slice(1).map((b,i)=>({a:rep[i]+1,b:b+1,v:d.slice(rep[i]+1,b)}));
}
function clauses(v,Z){
 const out=new Map(),D=Array.from({length:8},(_,i)=>Z>>i&1?0:-1);
 function visit(i,j){
  if(i===v.length){if(Z>>j&1)out.set(D.join(","),D.slice());return}
  visit(i+1,(j+1)%8);
  if(D[j]===-1||D[j]===v[i]){
   const old=D[j];D[j]=v[i];visit(i+1,(j+2)%8);D[j]=old;
  }
 }
 for(const j of bits(R2[Z]))visit(0,j);
 const arr=[...out.values()].sort((a,b)=>a.filter(v=>v>0).length-b.filter(v=>v>0).length);
 const minimal=[];
 for(const z of arr)if(!minimal.some(x=>x.every((v,i)=>v===-1||v===z[i])))minimal.push(z);
 return minimal;
}
function plan(iv,Z){
 const cs=iv.filter(x=>x.v.length<=14&&!(rol(Z,(x.v.length+2)%8)&Z)).map(x=>{
  const c=clauses(x.v,Z);
  return {...x,c,estimate:c.reduce((s,z)=>s+28**Math.max(0,z.filter(v=>v===-1).length-1),0)};
 }).sort((a,b)=>a.estimate-b.estimate);
 return cs[0]||{a:null,b:null,v:[],c:[Array.from({length:8},(_,i)=>Z>>i&1?0:-1)],estimate:28**Math.max(0,7-bits(Z).length)};
}
function search(c,Z){
 const iv=intervals(c),p=plan(iv,Z),filters=iv.filter(x=>!(rol(Z,(x.v.length+2)%8)&Z)).sort((a,b)=>a.v.length-b.v.length);
 const masks=new Uint8Array(29),D=Array(8).fill(0),start=R2[Z],stage=Array(filters.length).fill(0);
 const survivors=[];let enumerated=0,independent=0;
 function advance(S,v){for(const x of v){S=R1[S]|R2[S&masks[x]];if(S===255)break}return S}
 function examine(ci){
  // Canonical first clause ownership: each closed ring enumerated once.
  for(let k=0;k<ci;k++)if(p.c[k].every((x,i)=>x===-1||x===D[i]))return;
  enumerated++;
  for(let j=0;j<8;j++)masks[D[j]]|=1<<j;
  let ok=true;
  for(let j=0;j<filters.length;j++){
   if(!(advance(start,filters[j].v)&Z)){ok=false;break}
   stage[j]++;
  }
  if(ok){
   independent++;
   let S=start;for(const x of iv){S=R2[advance(S,x.v)&Z];if(!S){ok=false;break}}
   if(ok)survivors.push(D.slice());
  }
  for(const x of D)masks[x]=0;
 }
 p.c.forEach((z,ci)=>{
  const free=z.flatMap((v,i)=>v===-1?[i]:[]);for(let i=0;i<8;i++)D[i]=z[i];
  const sum=z.reduce((s,v)=>s+Math.max(0,v),0);
  function complete(i,s){
   if(i===free.length){if(m(s)===0)examine(ci);return}
   if(i===free.length-1){const x=m(-s);if(x){D[free[i]]=x;examine(ci)}return}
   for(let x=1;x<29;x++){D[free[i]]=x;complete(i+1,s+x)}
  }
  complete(0,sum);
 });
 return {Z,repeatCount:iv.length+1,seed:{a:p.a,b:p.b,length:p.v.length,clauses:p.c.length,estimate:p.estimate},
 enumerated,independent,full:survivors.length,filterCounts:filters.map((x,i)=>({a:x.a,b:x.b,passing:stage[i]})),survivors};
}
function eng(s,co){
 let a=s.toUpperCase().replace(/[^A-Z]+/g," ").replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA"),out=[];
 for(let i=0;i<a.length;){if(a[i]===" "){i++;continue}let v=co.translit.indexOf(a.slice(i,i+2));if(v>=0){out.push(v);i+=2}else{v=co.translit.indexOf(a[i++]);if(v>=0)out.push(v)}}return out;
}
function plant(p,D,offset=11,phase=3){
 const K=[offset];for(let j=0;j<7;j++)K.push(m(K[j]+D[j]));
 let j=phase,prev=-1,c=[];for(const x of p){let y=m(x+K[j]);j=(j+1)%8;if(y===prev){y=m(x+K[j]);j=(j+1)%8}c.push(y);prev=y}return c;
}
function run(co,gibran,target="original"){
 const c=co.pages.slice(0,56).flatMap(p=>p.indices);if(c.length!==12956)throw Error("bad corpus");
 const zs=[1,3,5,9]; // excludes previously exhausted opposite mask17
 if(target==="original")return zs.map(Z=>search(c,Z));
 const p=eng(gibran,co).slice(19000,31956);
 let seed=0x3fe2876b;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 return zs.map(Z=>{
  for(let tries=1;tries<=256;tries++){
   let D=Array.from({length:8},(_,i)=>Z>>i&1?0:1+rng()%28),nz=bits(255^Z),last=nz.at(-1);
   D[last]=m(-D.reduce((s,x)=>s+x,0)+D[last]);if(!D[last])continue;
   const cc=plant(p,D),pl=plan(intervals(cc),Z);
   // Computationally convenient control selection, independent of original.
   if(pl.estimate>1000000)continue;
   const s=search(cc,Z);
   if(!s.survivors.some(x=>x.every((v,i)=>v===D[i])))throw Error("planted truth excluded");
   return {tries,truth:D,...s};
  }
  return {Z,notRun:"no computationally convenient plant in 256 tries"};
 });
}
module.exports=run;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");console.log(JSON.stringify(run(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/control/gibran_prophet_58585.txt"),process.argv[2]||"original"),null,2))}
