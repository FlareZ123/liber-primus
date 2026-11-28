"use strict";
/** Exact symmetric 3-round Feistel constraint solver, F-G-F.
 * First/last arbitrary common table, middle arbitrary independent table.
 * Linear signed graph + exact cyclic packing of middle table assignments.
 */
const assert=require("node:assert/strict");
const {inputs,pairCode,transform}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs");
const M=x=>((x%29)+29)%29;
class DSU{
 constructor(){this.parent=Int8Array.from({length:29},(_,i)=>i);this.sign=new Int8Array(29).fill(1);this.off=new Int8Array(29);this.size=new Int8Array(29).fill(1);this.fixed=new Int8Array(29).fill(-1);this.log=[]}
 find(x){let s=1,o=0;while(this.parent[x]!==x){o=M(o+s*this.off[x]);s*=this.sign[x];x=this.parent[x]}return [x,s,o]}
 mark(){return this.log.length}
 rollback(m){while(this.log.length>m){const a=this.log.pop();if(a[0]===0){this.fixed[a[1]]=a[2]}else{const [,child,parent,size,fixed]=a;this.parent[child]=child;this.sign[child]=1;this.off[child]=0;this.size[parent]=size;this.fixed[parent]=fixed}}}
 fix(root,value){if(this.fixed[root]>=0)return this.fixed[root]===value;this.log.push([0,root,-1]);this.fixed[root]=value;return true}
 /** Add T[x]+T[y]=d. */
 edge(x,y,d){
  let [a,s,u]=this.find(x),[b,t,v]=this.find(y);d=M(d-u-v);
  if(a===b){const c=s+t;if(!c)return d===0;return this.fix(a,M(d*15*(c===2?1:-1)))}
  let k=-s*t,h=M(d*t); // T[b] = k*T[a]+h
  if(this.size[a]<this.size[b]){[a,b]=[b,a];h=M(-k*h)}
  const fa=this.fixed[a],fb=this.fixed[b];
  if(fa>=0&&fb>=0&&M(k*fa+h)!==fb)return false;
  this.log.push([1,b,a,this.size[a],fa]);
  this.parent[b]=a;this.sign[b]=k;this.off[b]=h;this.size[a]+=this.size[b];
  if(fa<0&&fb>=0)this.fixed[a]=M(k*(fb-h));
  return true;
 }
 add(records){for(const [a,b,x,y] of records)if(!this.edge(b,x,M(y-a)))return false;return true}
}
/** Recover exact middle-table support for a fixed set of candidate pairs. */
function packMiddle(dsu,records){
 const groups=new Map();
 for(const [a,b,x,y] of records){
  const [root,s,o]=dsu.find(b);let group=groups.get(root);if(!group){group=[];groups.set(root,group)}group.push([a,s,o,M(x-b)]);
 }
 const domains=[];
 for(const [root,rs] of groups){
  const values=dsu.fixed[root]>=0?[dsu.fixed[root]]:Array.from({length:29},(_,i)=>i);
  const opts=[];
  for(const t of values){
   const g=new Int8Array(29).fill(-1);let ok=true;
   for(const [a,s,o,v] of rs){const u=M(a+s*t+o);if(g[u]>=0&&g[u]!==v){ok=false;break}g[u]=v}
   if(ok){const entries=[];for(let j=0;j<29;j++)if(g[j]>=0)entries.push([j,g[j]]);opts.push({t,entries})}
  }
  if(!opts.length)return null;domains.push({root,opts});
 }
 const g=new Int8Array(29).fill(-1),rootValues=new Int8Array(29).fill(-1);
 let nodes=0;
 function rec(ds){
  nodes++;if(!ds.length)return true;
  const filtered=ds.map(d=>({root:d.root,opts:d.opts.filter(o=>o.entries.every(([i,v])=>g[i]<0||g[i]===v))})).sort((a,b)=>a.opts.length-b.opts.length);
  if(!filtered[0].opts.length)return false;
  const d=filtered[0],rest=filtered.slice(1);
  for(const o of d.opts){
   const changed=[];for(const [i,v] of o.entries)if(g[i]<0){g[i]=v;changed.push(i)}
   rootValues[d.root]=o.t;if(rec(rest))return true;
   rootValues[d.root]=-1;for(const i of changed)g[i]=-1;
  }return false;
 }
 if(!rec(domains))return null;
 const f=Array.from({length:29},(_,i)=>{const [r,s,o]=dsu.find(i),t=rootValues[r]>=0?rootValues[r]:dsu.fixed[r]>=0?dsu.fixed[r]:0;return M(s*t+o)});
 return {f,g:[...g].map(v=>v<0?0:v),coveredG:[...g].filter(v=>v>=0).length,components:domains.length,nodes};
}
function makeRecords(p,c,outer,pflip,cflip){
 const P=pairCode(p,outer,pflip),C=pairCode(c,outer,cflip);
 return P.map((v,i)=>[Math.floor(v/29),v%29,Math.floor(C[i]/29),C[i]%29]);
}
/** Necessary G-consistency: reject equal forced middle inputs with unequal outputs.
 * For free DSU roots, equality of (root,sign,offset) is forced. For fixed roots,
 * compute the actual middle input. Different free expressions may still collide;
 * packMiddle tests these remaining possibilities exactly.
 */
function quickMiddle(dsu,records){
 const seen=new Int8Array(59*29).fill(-1);
 for(const [a,b,x] of records){
  const [r,s,o]=dsu.find(b);const t=dsu.fixed[r];
  const j=t>=0?58:2*r+Number(s<0);
  const u=M(a+o+(t>=0?s*t:0)),v=M(x-b),k=29*j+u;
  if(seen[k]>=0&&seen[k]!==v)return false;seen[k]=v;
 }
 return true;
}
/** Exact search with incremental monotone domains; cutoff is indeterminate. */
function solve(domains,need,budget){
 const dsu=new DSU();let nodes=0,checks=0,cutoff=false;
 function dfs(ds,records,chosen,left){
  nodes++;if(cutoff)return null;
  if(!left){const key=packMiddle(dsu,records);return key?{key,chosen}:null}
  if(ds.length<left)return null;
  const filtered=[];
  for(const d of ds){
   const c=[];
   for(const a of d.c){
    if(++checks>budget){cutoff=true;return null}
    const m=dsu.mark(),ok=dsu.add(a.records)&&quickMiddle(dsu,records.concat(a.records));dsu.rollback(m);
    if(ok)c.push(a);
   }
   if(c.length)filtered.push({i:d.i,c});
  }
  if(filtered.length<left)return null;
  filtered.sort((a,b)=>a.c.length-b.c.length);const d=filtered[0],rest=filtered.slice(1);
  for(const a of d.c){
   const m=dsu.mark();assert(dsu.add(a.records));const rs=records.concat(a.records);
   const ok=packMiddle(dsu,rs);
   const z=ok?dfs(rest,rs,chosen.concat([{i:d.i,p:a.p}]),left-1):null;
   dsu.rollback(m);if(z)return z;if(cutoff)return null;
  }
  if(rest.length>=left)return dfs(rest,records,chosen,left);
  return null;
 }
 const result=dfs(domains,[],[],need);
 return {result,nodes,checks,cutoff};
}
function domainsFor(cs,lex,outer,pflip,cflip){
 const dsu=new DSU();
 return cs.map((c,i)=>({i,c:lex[c.length].map(p=>({p,records:makeRecords(p,c,outer,pflip,cflip)})).filter(a=>{
  const m=dsu.mark(),ok=dsu.add(a.records)&&!!packMiddle(dsu,a.records);dsu.rollback(m);return ok;
 })}));
}
function gate(cs,lex,outer,pflip,cflip,budget=2000000){
 const domains=domainsFor(cs,lex,outer,pflip,cflip),stats=[];
 for(let k=cs.length;k>=1;k--){
  const z=solve(domains,k,budget);stats.push({k,nodes:z.nodes,checks:z.checks,cutoff:z.cutoff,feasible:!!z.result});
  if(z.cutoff)return {domains:domains.map(x=>x.c.length),max:null,upperBound:k,stats};
  if(z.result){
   const {f,g}=z.result.key;
   for(const {i,p} of z.result.chosen){const actual=transform(p,[f,g,f],outer,pflip,cflip,false);assert.deepEqual(pairCode(actual,outer,cflip),pairCode(cs[i],outer,cflip))}
   return {domains:domains.map(x=>x.c.length),max:k,stats,witness:z.result};
  }
 }return {domains:domains.map(x=>x.c.length),max:0,stats};
}
function experiment(gp,transcript,dictionary){
 const d=inputs(gp,transcript,dictionary);assert.equal(d.anchors.length,7);
 let s=1234567;const rnd=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s%n};
 const f=Array.from({length:29},()=>rnd(29)),g=Array.from({length:29},()=>rnd(29));
 const p=d.anchors.map(({w},i)=>d.lex[w.length][(17+53*i)%d.lex[w.length].length]);
 const held=d.words.filter(w=>w.length===11||w.length===12).slice(0,15).map((w,i)=>d.lex[w.length][(23+61*i)%d.lex[w.length].length]);
 const modes=[];
 for(const pflip of [false,true])for(const cflip of [false,true]){
  const outer=true,ct=p.map(w=>transform(w,[f,g,f],outer,pflip,cflip,false));
  const positive=gate(ct,d.lex,outer,pflip,cflip,20000000);assert.equal(positive.max,7);
  const key=positive.witness.key,exact=p.filter((w,i)=>pairCode(w,outer,pflip).join(",")===pairCode(transform(ct[i],[key.f,key.g,key.f],outer,pflip,cflip,true),outer,pflip).join(",")).length;
  const hct=held.map(w=>transform(w,[f,g,f],outer,pflip,cflip,false)),heldExact=held.filter((w,i)=>pairCode(w,outer,pflip).join(",")===pairCode(transform(hct[i],[key.f,key.g,key.f],outer,pflip,cflip,true),outer,pflip).join(",")).length;
  const ds=domainsFor(d.anchors.map(a=>a.w),d.lex,outer,pflip,cflip); const original=solve(ds,7,20000000);
  modes.push({outer,pflip,cflip,positive,plantExact:exact,heldExact,original});
 }
 return {modes};
}
module.exports={DSU,packMiddle,makeRecords,domainsFor,solve,gate,experiment};
if(require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync(p,"utf8");console.log(JSON.stringify(experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt")),null,2))}
