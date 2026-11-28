#!/usr/bin/env node
"use strict";
/**
 * Agent14: exact page-private extension of #3534.
 * Every physical page gets its own 841 arbitrary GP29 permutations.
 * No use of printed word boundaries. Repeat emissions may be oracle exceptions.
 * Run: node sims/lp2_prev2_ciph_perpage_exact_source_locator_sft.cjs
 */
const fs=require("node:fs"),path=require("node:path");
const {FILES,input,compile,compatible,naive,scan}=require("./lp2_prev2_ciph_exact_source_locator_sft.cjs");
const A=29, check=(x,m)=>{if(!x)throw Error(m);};
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
/** @param {number[]|Uint8Array} c @param {boolean} exempt @param {number} end */
function events(c,exempt=true,end=c.length){
 const es=[];
 for(let i=2;i<end;i++)if(!exempt||c[i]!==c[i-1])es.push([i,A*c[i-2]+c[i-1],c[i]]);
 return es;
}
let seed=0x14A2F012;
const rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};
function regression(){
 for(let t=0;t<500;t++){
  const c=Array.from({length:60},()=>rng()%5),p=Array.from({length:80},()=>rng()%5);
  for(const ex of [false,true]){
   const es=events(c,ex);
   check(compatible(compile(es),p,t%20)===naive(es,p,t%20),"partial-map equivalence");
  }
 }
 return 1000;
}
function scanAligned(ps,refs,N,exempt,train){
 const gs=ps.map(p=>({a:p.a,g:compile(events(p.c,exempt,train?Math.floor(.8*p.c.length):p.c.length))}))
  .sort((x,y)=>y.g.equal.length-x.g.equal.length||y.g.different.length-x.g.different.length);
 return refs.map(({name,tape})=>{
  let hits=0,examples=[];
  for(let i=0;i<=tape.length-N;i++)if(gs.every(({a,g})=>compatible(g,tape,i+a))){
   hits++;if(examples.length<5)examples.push(i);
  }
  return {name,hits,examples,windows:tape.length-N+1};
 });
}
function makePlant(pages,source,start){
 let coverage=0,held=0,exact=0;
 const ps=pages.map(({a,c,page})=>{
  const p=source.slice(start+a,start+a+c.length),out=new Uint8Array(c.length),rows=new Map(),known=new Set(),cut=Math.floor(.8*c.length);
  for(let i=0;i<c.length;i++){
   if(i<2){out[i]=(p[i]+7)%A;check((out[i]+A-7)%A===p[i],"initial inverse");exact++;continue;}
   const row=A*out[i-2]+out[i-1];
   if(!rows.has(row)){
    const q=Array.from({length:A},(_,j)=>j);
    for(let j=A-1;j>0;j--){const k=rng()%(j+1);[q[j],q[k]]=[q[k],q[j]];}
    // Reserve rare NG for repeat emissions; same control convention as #3534.
    const k=q.indexOf(row%A);[q[k],q[21]]=[q[21],q[k]];rows.set(row,q);
   }
   const q=rows.get(row);out[i]=q[p[i]];check(q.indexOf(out[i])===p[i],"plant inverse");exact++;
   if(out[i]===out[i-1])continue;
   const k=row*A+out[i];
   if(i<cut)known.add(k);else{held++;if(known.has(k))coverage++;}
  }
  return {a,c:out,page};
 });
 return {ps,coverage,held,exact};
}
/** Exact <=1 extra oracle event omission, retaining its original C in later contexts.
 * Each incompatible pair is an edge; a single omitted event suffices iff
 * all conflict edges share a vertex. No edit to the original ciphertext.
 */
function oneExtra(c,refs){
 const rows=new Map(),eq=[],neq=[];
 for(const [i,r] of events(c,true)){if(!rows.has(r))rows.set(r,[]);rows.get(r).push(i);}
 for(const indices of rows.values())for(let i=0;i<indices.length;i++)for(let j=i+1;j<indices.length;j++){
  const x=indices[i],y=indices[j];(c[x]===c[y]?eq:neq).push([x,y]);
 }
 const scans=refs.map(({name,tape:p})=>{
  let hits=0,equalityOnly=0,examples=[];
  for(let s=0;s<=p.length-c.length;s++){
   let possible=null,ok=true,eqok=true;
   const constrain=(x,y)=>{possible=possible===null?[x,y]:possible.filter(z=>z===x||z===y);return possible.length>0;};
   for(const [x,y] of eq)if(p[s+x]!==p[s+y]){eqok=false;if(!constrain(x,y)){ok=false;break;}}
   if(eqok)equalityOnly++;
   if(!ok)continue;
   for(const [x,y] of neq)if(p[s+x]===p[s+y]&&!constrain(x,y)){ok=false;break;}
   if(ok){hits++;if(examples.length<3)examples.push({s,deleteAny:possible});}
  }
  return {name,hits,equalityOnly,examples};
 });
 return {eq,neqCount:neq.length,scans};
}
function run(data){
 const {cipher,spans,refs,N}=data,pages=spans.map(({page,a,b})=>({page,a,c:cipher.slice(a,b)}));
 const regressions=regression(),plants=[];
 for(let j=0;j<refs.length;j++){
  const start=[18000,30000,60000,45000][j],plant=makePlant(pages,refs[j].tape,start);
  const training=scanAligned(plant.ps,refs,N,true,true),full=scanAligned(plant.ps,refs,N,true,false);
  check(plant.exact===N&&training.reduce((s,x)=>s+x.hits,0)===1&&training[j].examples[0]===start,"plant training source");
  check(full.reduce((s,x)=>s+x.hits,0)===1&&full[j].examples[0]===start,"plant full source");
  plants.push({source:refs[j].name,start,coverage:plant.coverage,held:plant.held,exact:plant.exact,training,full});
 }
 const original=pages.map(({page,c})=>{
  const g=compile(events(c,true)),p=scan(g,refs,c.length),s=scan(compile(events(c,false)),refs,c.length);
  return {page,n:c.length,rows:g.rows,equalities:g.equal.length,differentRows:g.different.length,permissive:p.map(x=>x.hits),strict:s.map(x=>x.hits),first:p.map(x=>x.examples[0]??-1),windows:p.reduce((a,x)=>a+x.windows,0)};
 });
 const alignedExempt=scanAligned(pages,refs,N,true,false),alignedStrict=scanAligned(pages,refs,N,false,false);
 const noHits=original.filter(x=>x.permissive.every(n=>n===0)).map(x=>x.page);
 const sensitivity=pages.filter(x=>noHits.includes(x.page)).map(({page,c})=>({page,...oneExtra(c,refs)}));
 check(noHits.join(",")==="3,10,35","zero pages");
 check(alignedExempt.every(x=>!x.hits)&&alignedStrict.every(x=>!x.hits),"aligned exclusion");
 check(sensitivity.map(x=>x.scans.map(y=>y.hits).join(",")).join(";")==="8,23,41,47;7,23,25,16;0,2,0,0","one-extra result");
 return {regressions,plants,original,alignedExempt,alignedStrict,noHits,sensitivity,pageSourcePairs:original.reduce((a,x)=>a+x.windows,0)};
}
module.exports={run,events,oneExtra};
if(require.main===module){
 const data=input(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/liber-primus/lp2-transcription.txt"),FILES.map(x=>read(x[1])));
 console.log(JSON.stringify(run(data),null,2));
}
