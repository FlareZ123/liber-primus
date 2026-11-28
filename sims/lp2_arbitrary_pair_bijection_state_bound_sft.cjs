"use strict";
/** Pair codebook concentration: arbitrary hidden states and source-visible state partitions. */
const assert=require("node:assert/strict"),N=841;
const {stream,bound,stats}=require("./lp2_arbitrary_pair_bijection_native_concentration_sft.cjs");
const {pairCode}=require("./lp2_arbitrary_pair_bijection_lexical_sft.cjs");
const geoms=["adj-left","adj-right","outer","stream0","stream1"];
/** Exact bound when the state may be chosen adversarially at every event.
 * Each output pair can have at most q distinct cipher-pair preimages.
 * Convexity permits putting every input label's full count into one of its
 * previously used output bins; grouping sorted counts in batches of q
 * majorizes every admissible partition.
 */
function arbitraryState(a,q){
 const h=new Uint32Array(N);for(const x of a)h[x]++;h.sort().reverse();
 let maxMode=0,maxCollisions=0;
 for(let i=0;i<N;i+=q){let n=0;for(let j=i;j<Math.min(i+q,N);j++)n+=h[j];maxMode=Math.max(maxMode,n);maxCollisions+=n*(n-1)}
 return {q,maxMode,maxCollisions};
}
function partition(w,g,labels){
 const a=stream(w,g),states=[];
 if(g.startsWith("stream")){
  const r=w.flatMap((v,i)=>v.map(()=>labels[i])),offset=Number(g.slice(-1));
  for(let i=offset;i+1<r.length;i+=2)states.push(r[i]);
 }else for(let i=0;i<w.length;i++)states.push(...pairCode(w[i],g).map(()=>labels[i]));
 assert.equal(a.length,states.length);return {a,states};
}
function boundLabels(a,labels){
 const m=new Map(),states=labels.map(x=>{if(!m.has(x))m.set(x,m.size);return m.get(x)});
 return bound(a,states,m.size);
}
function experiment(data,gp,envelope){
 const w=data.words,counts=[158,255,383,437,224,326,378,669,66],ch=counts.flatMap((n,i)=>Array(n).fill(i)),pages=gp.pages.filter(p=>p.page<=55),labels=[];
 let page=0,end=pages[0].indices.length,off=0;
 for(const word of w){while(off>=end&&page<pages.length-1){page++;end+=pages[page].indices.length}labels.push(pages[page].page);off+=word.length}
 assert.equal(off,12956);assert.equal(ch.length,w.length);
 const out=[];
 for(const g of geoms){
  const a=stream(w,g),e=envelope.find(x=>x.geometry===g).envelope,pass=x=>x.maxMode>=e.minMode&&x.maxCollisions>=e.minCollisions;
  const periods=Array.from({length:29},(_,i)=>{const q=i+1;return {q,...bound(a,a.map((_,j)=>j%q),q)}});
  const adversary=Array.from({length:15},(_,i)=>arbitraryState(a,i+1));
  const ctx={};
  function add(name,lab){const x=partition(w,g,lab);ctx[name]=boundLabels(x.a,x.states)}
  add("chapter",ch);add("page",labels);add("wordLength",w.map(x=>x.length));
  if(!g.startsWith("stream")){
   for(const [name,func] of [["depth",(i,j)=>j],["lengthDepth",(i,j)=>w[i].length+":"+j],["chapterDepth",(i,j)=>ch[i]+":"+j],["pageDepth",(i,j)=>labels[i]+":"+j],["chapterLength",(i,j)=>ch[i]+":"+w[i].length],["chapterLengthDepth",(i,j)=>ch[i]+":"+w[i].length+":"+j]])ctx[name]=boundLabels(a,w.flatMap((x,i)=>pairCode(x,g).map((_,j)=>func(i,j))));
  }
  const previousPair=a.map((v,i)=>i?a[i-1]:N),previousFirst=a.map((v,i)=>i?Math.floor(a[i-1]/29):29),previousLast=a.map((v,i)=>i?a[i-1]%29:29);
  ctx.previousPair=boundLabels(a,previousPair);ctx.previousFirst=boundLabels(a,previousFirst);ctx.previousLast=boundLabels(a,previousLast);
  out.push({g,envelope:e,periods,adversary,minimumPeriodic:periods.find(pass)?.q??null,minimumAdversarial:adversary.find(pass)?.q??null,contexts:Object.fromEntries(Object.entries(ctx).map(([k,v])=>[k,{...v,passesNecessary:pass(v)}]))});
 }
 return out;
}
/** Exact tiny enumeration of all partitions of five distinct input labels into bins of size <=q. */
function control(){
 let seed=3301;const rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let t=0;t<100;t++){
  const h=Array.from({length:5},()=>1+rnd(8)),a=h.flatMap((n,i)=>Array(n).fill(i)),q=1+rnd(5),b=arbitraryState(a,q);let bm=0,bc=0;
  function rec(i,groups){
   if(i===h.length){const s=groups.map(g=>g.reduce((s,i)=>s+h[i],0));bm=Math.max(bm,...s);bc=Math.max(bc,s.reduce((a,n)=>a+n*(n-1),0));return}
   for(let j=0;j<groups.length;j++)if(groups[j].length<q){groups[j].push(i);rec(i+1,groups);groups[j].pop()}
   groups.push([i]);rec(i+1,groups);groups.pop();
  }
  rec(0,[]);assert.equal(b.maxMode,bm);assert.equal(b.maxCollisions,bc);
 }
 return 100;
}
module.exports={experiment,arbitraryState,control};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs"),read=p=>fs.readFileSync(p,"utf8"),gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json")),data=inputs(gp,read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt")),e=JSON.parse(read("im-results/lp2-arbitrary-pair-bijection-native-concentration-output.json")).whole;console.log(JSON.stringify({control:control(),result:experiment(data,gp,e)},null,2))}
