"use strict";
// Frozen numeric inputs from lp2_p6_address71_targetblind_family_sft.cjs; see Critic audit for scope.
function audit(){
const targets=[[20,10,18,15],[2,18,10,4],[19,28,9,21],[4,3,24,23],[15,18,18,5],[7,10,20,20],[6,3,3,23],[20,1,5,5],[13,24,2,15]];
const receivers=[[24,16,14,17],[20,27,10,5],[12,4,28,4],[5,24,4,17],[4,15,14,21]];
const atoms=[24,16,14,17,19,6,27,15,12], counts=[20,22,24], fixed=new Set([...atoms,...counts]);
const free=Array.from({length:29},(_,i)=>i).filter(i=>!fixed.has(i));
const variables=[...new Set(receivers.flat().filter(i=>!fixed.has(i)))].sort((a,b)=>a-b);
const mod=x=>(x%29+29)%29, encode=a=>a.reduce((x,y)=>29*x+y,0);
function* inject(a,n){if(!n){yield [];return;}for(let i=0;i<a.length;i++)for(const tail of inject(a.filter((_,j)=>j!==i),n-1))yield [a[i],...tail];}
const base=new Map(), perm=new Map();
for(const r of counts)for(const x of atoms)for(const y of atoms){const k=[r,r,x,y];base.set(encode(k),k);for(const p of inject([0,1,2,3],4)){const v=p.map(i=>k[i]);perm.set(encode(v),v);}}
const rows=[];
for(const keys of [base,perm]){
const h=new Set();for(const k of keys.values())for(const t of targets)for(const s of [-1,1])h.add(encode(t.map((v,i)=>mod(v+s*k[i]))));
const patterns=receivers.map(c=>{const v=[...new Set(c.filter(i=>!fixed.has(i)))].sort((a,b)=>a-b);const good=new Set();let total=0;for(const a of inject(free,v.length)){total++;const d=new Map(v.map((k,i)=>[k,a[i]]));if(h.has(encode(c.map(k=>d.get(k)??k))))good.add(encode(a));}return {indices:v.map(k=>variables.indexOf(k)),good,total};});
const hist=Array(6).fill(0);for(const a of inject(free,variables.length)){let n=0;for(const p of patterns)if(p.good.has(encode(p.indices.map(i=>a[i]))))n++;hist[n]++;}
const original=receivers.map(c=>h.has(encode(c)));
rows.push({keys:keys.size,cipherUnion:h.size,original,perPage:patterns.map(p=>[p.good.size,p.total]),hist,tail:1-hist[0]/hist.reduce((a,b)=>a+b,0)});
}
if(JSON.stringify(rows.map(r=>r.hist))!==JSON.stringify([[1001280,26880,0,0,0,0],[923850,101138,3134,38,0,0]]))throw Error("Unexpected exact enumeration");
return rows;
}
console.log(JSON.stringify(audit(),null,2));
