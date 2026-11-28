"use strict";
/** Director #3566: generous GP spelling lattice × shared whole-word state count. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const paths=[
 "resources/transcriptions/lp2-image-corrected.txt",
 "resources/liber-primus/lp2-corpus.json",
 "resources/control/emerson_essays_2944.txt",
 "resources/control/gibran_prophet_58585.txt",
 "resources/control/shakespeare_first300k.txt",
 "resources/external/blake-marriage-1906-gutenberg45315.txt",
];
function analyze(inputs){
 const gp=JSON.parse(inputs[1]),R=gp.runes.join(""),rg=new RegExp("["+R+"]+","gu");
 let physical=0,tape="",pages=[],pageTape={};
 for(const c of inputs[0]){
  if(c==="%"){physical++;continue;}
  if(c==="/"||/\s/u.test(c))continue;
  const p=physical+(physical>=50?1:0);pages.push(p);tape+=c;
  if(R.includes(c))(pageTape[p]??=[]).push(R.indexOf(c));
 }
 for(const p of gp.pages)assert.deepEqual(pageTape[p.page]||[],p.indices);
 const groups=[...tape.matchAll(rg)].filter(m=>pages[m.index]<56).map(m=>m[0]);
 const N=groups.length,D=new Set(groups).size;
 assert.equal(N,2896);assert.equal(D,2731);assert.equal(groups.reduce((s,w)=>s+w.length,0),12956);
 const norm=w=>w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 const tokens=new Map(gp.translit.map((s,i)=>[s,gp.runes[i]]));tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
 const cache=new Map();
 function variants(raw){
  const w=norm(raw);if(cache.has(w))return cache.get(w);
  const suffix=new Map([[w.length,[""]]]);
  for(let i=w.length-1;i>=0;i--){
   const out=new Set();for(let k=1;k<=3&&i+k<=w.length;k++){
    const g=tokens.get(w.slice(i,i+k));if(g)for(const tail of suffix.get(i+k))out.add(g+tail);
   }suffix.set(i,[...out]);
  }
  const v=suffix.get(0);assert(v.length,"unencodable "+w);
  if(w==="WISDOM")v.push("WIDSOM".split("").map(c=>tokens.get(c)).join(""));
  const x={w,V:[...new Set(v)]};cache.set(w,x);return x;
 }
 function english(s){
  const start=s.search(/\*\*\* START OF/i);if(start>=0)s=s.slice(s.indexOf("\n",start)+1);
  const end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);
  return (s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]).map(variants);
 }
 /** Exact capacitated bipartite matching: one slot per (variant,state). */
 function exact(ws,q){
  const owners=new Map();
  function aug(i,seen){
   for(const v of ws[i].V){
    if(seen.has(v))continue;seen.add(v);
    const a=owners.get(v)||[];
    if(a.length<q){a.push(i);owners.set(v,a);return true;}
    for(let j=0;j<a.length;j++){const old=a[j];if(aug(old,seen)){a[j]=i;return true;}}
   }return false;
  }
  let n=0;for(let i=0;i<ws.length;i++)if(aug(i,new Set()))n++;
  return {n,owners};
 }
 /** Construct the multiset witness. It uses arbitrary occurrence order and state. */
 function witness(ws,q,match){
  const counts=new Map();for(const c of groups)counts.set(c,(counts.get(c)||0)+1);
  const buckets=new Map(),used=new Set(),allSlots=[];
  function bucket(w){if(!buckets.has(w))buckets.set(w,{slots:[],unmatched:[]});return buckets.get(w);}
  for(const [v,os] of match.owners)for(let state=0;state<os.length;state++){
   const i=os[state];assert(!used.has(i));used.add(i);assert(ws[i].V.includes(v));
   const slot={v,state,indices:[i],code:null};bucket(ws[i].w).slots.push(slot);allSlots.push(slot);
  }
  assert.equal(allSlots.length,D);
  for(let i=0;i<ws.length;i++)if(!used.has(i))bucket(ws[i].w).unmatched.push(i);
  const repeat=[...counts].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]);
  const single=[...counts].filter(x=>x[1]===1).map(x=>x[0]);
  for(const [code,n] of repeat){
   const candidates=[...buckets.values()].filter(b=>b.unmatched.length>=n-1&&b.slots.some(s=>s.code===null));
   candidates.sort((a,b)=>b.unmatched.length-a.unmatched.length);
   assert(candidates.length,"repeat bin allocation");const b=candidates[0];
   const slot=b.slots.find(s=>s.code===null);slot.code=code;slot.indices.push(...b.unmatched.splice(0,n-1));
  }
  for(const b of buckets.values())assert.equal(b.unmatched.length,0);
  for(const slot of allSlots)if(slot.code===null){assert(single.length);slot.code=single.pop();}
  assert.equal(single.length,0);
  const byCode=new Map(),byPair=new Map();
  for(const slot of allSlots){
   const key=JSON.stringify([slot.v,slot.state]);assert(!byPair.has(key));byPair.set(key,slot.code);
   assert(!byCode.has(slot.code));byCode.set(slot.code,slot);
   assert.equal(slot.indices.length,counts.get(slot.code));
   for(const i of slot.indices)assert(ws[i].V.includes(slot.v));
  }
  const replay=[],seen=new Set();
  for(const c of groups){
   const slot=byCode.get(c);const i=slot.indices.pop();assert(!seen.has(i));seen.add(i);
   replay.push(byPair.get(JSON.stringify([slot.v,slot.state])));
  }
  assert.equal(seen.size,N);assert.deepEqual(replay,groups);
  return {replayed:N,distinctPairs:allSlots.length,states:q};
 }
 const qs=[29,30,31,32],out=[];
 for(let d=0;d<4;d++){
  const ws=english(inputs[d+2]);const f=new Map(),cap=qs.map(()=>0),max=qs.map(()=>0),survive=qs.map(()=>0),hits=[];
  function change(x,delta){
   const old=f.get(x.w)||0,now=old+delta;
   for(let j=0;j<qs.length;j++)cap[j]+=Math.min(now,qs[j]*x.V.length)-Math.min(old,qs[j]*x.V.length);
   if(now)f.set(x.w,now);else f.delete(x.w);
  }
  for(let i=0;i<N;i++)change(ws[i],1);
  for(let i=0;i+N<=ws.length;i++){
   if(i){change(ws[i-1],-1);change(ws[i+N-1],1);}
   for(let j=0;j<qs.length;j++){max[j]=Math.max(max[j],cap[j]);if(cap[j]>=D)survive[j]++;}
   if(cap[2]>=D){
    const w=ws.slice(i,i+N),m=exact(w,31);
    const rec={offset:i,upper:cap[2],exact:m.n};
    if(m.n===D)rec.witness=witness(w,31,m);
    hits.push(rec);
   }
  }
  out.push({name:["Emerson","Gibran","Shakespeare","Blake"][d],windows:ws.length-N+1,
   caps:qs.map((q,j)=>({q,max:max[j],survive:survive[j]})),hits});
 }
 assert.equal(out.reduce((n,r)=>n+r.windows,0),134443);
 assert(out.every(r=>r.caps[0].survive===0&&r.caps[1].survive===0));
 assert.deepEqual(out[2].hits.map(x=>x.offset),[1509,1510,1511,1512,1513,1514,1515,1516]);
 assert(out[2].hits.every(x=>x.exact===D&&x.witness.replayed===N));
 return {N,D,results:out};
}
if(require.main===module){
 const root=path.resolve(__dirname,"..");
 console.log(JSON.stringify(analyze(paths.map(p=>fs.readFileSync(path.join(root,p),"utf8"))),null,2));
}
module.exports={analyze,paths};
