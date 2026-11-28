"use strict";
/** All-secret printed-clock GP29 additive and integrated soft-discard inverse.
 * Fixed probability of discarding tentative adjacent equality; unlike a key
 * redraw, a discard consumes raw plaintext and keeps printed key phase.
 * Exact Markov first-hit kernel, exhaustive cyclic pair-potential key search.
 */
const M=29,mod=x=>(x+M)%M;
function tokens(gp,text){
 const t=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 return (text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]).map(w=>{const p=[];for(let j=0;j<w.length;){const x=w.startsWith("ING",j)?{t:"ING",i:21}:w.startsWith("IO",j)?{t:"IO",i:27}:t.find(x=>w.startsWith(x.t,j));if(!x)throw Error(w);p.push(x.i);j+=x.t.length;}return p;});
}
function model(words,exclude=-1){
 const U=new Float64Array(M),B=Array.from({length:M},()=>new Float64Array(M));
 for(let d=0;d<words.length;d++)if(d!==exclude){const x=words[d].slice(0,Math.floor(words[d].length*.57)).flat();for(let i=0;i<x.length;i++){U[x[i]]++;if(i)B[x[i-1]][x[i]]++;}}
 const n=U.reduce((a,b)=>a+b,0),pi=U.map(x=>(x+.3)/(n+M*.3));
 return B.map(row=>{const n=row.reduce((a,b)=>a+b,0);return row.map((x,j)=>(x+12*pi[j])/(n+12));});
}
function kernel(P,rho){
 const B=[];
 for(let r=0;r<M;r++){
  const rows=[];
  for(let p=0;p<M;p++){
   const z=P[p].map((x,b)=>(x+rho*P[p][r]*P[r][b]/(1-rho*P[r][r]))*(b===r?1-rho:1));
   if(Math.abs(z.reduce((a,b)=>a+b,0)-1)>1e-12)throw Error("row norm");
   rows.push(z.map(x=>x?Math.log(x):-Infinity));
  }
  B.push(rows);
 }
 return B;
}
function edge(B,C,q,cut,integrated,gates){
 const E=Array.from({length:q},()=>new Float64Array(M*M));
 // C is original ciphertext, and C[0] is conditioning seed. In integrated
 // mode phase0 corresponds to first differential step, C[1]-C[0].
 const D=C.map((c,i)=>integrated&&i?mod(c-C[i-1]):c);
 for(let i=2;i<cut;i++){
  const phase=(i-1)%q,a=D[i-1],b=D[i],block=integrated?0:C[i-1],T=B[gates(i-1)],e=E[phase];
  for(let k=0;k<M;k++)for(let l=0;l<M;l++)e[k*M+l]+=T[mod(block-l)][mod(a-k)][mod(b-l)];
 }
 return E;
}
function optimize(E){
 const q=E.length;let best=-Infinity,key=null;
 for(let start=0;start<M;start++){
  let dp=new Float64Array(M).fill(-Infinity);dp[start]=0;const back=[];
  for(let j=1;j<q;j++){
   const next=new Float64Array(M).fill(-Infinity),prev=new Int8Array(M).fill(-1),e=E[j];
   for(let k=0;k<M;k++)if(Number.isFinite(dp[k]))for(let l=0;l<M;l++){const x=dp[k]+e[k*M+l];if(x>next[l]){next[l]=x;prev[l]=k;}}
   back[j]=prev;dp=next;
  }
  for(let k=0;k<M;k++){const x=dp[k]+E[0][k*M+start];if(x>best){best=x;key=Array(q);key[q-1]=k;for(let j=q-1;j>0;j--)key[j-1]=back[j][key[j]];if(key[0]!==start)throw Error("trace");}}
 }
 return {key,score:best};
}
function score(B,C,K,from,to,integrated,gates){
 const D=C.map((c,i)=>integrated&&i?mod(c-C[i-1]):c);let ll=0;
 for(let i=Math.max(2,from);i<to;i++){const k=K[(i-2)%K.length],l=K[(i-1)%K.length],r=mod((integrated?0:C[i-1])-l);ll+=B[gates(i-1)][r][mod(D[i-1]-k)][mod(D[i]-l)];}
 return ll;
}
function rng(seed){return n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n;};}
function plant(P,K,n,integrated,gates,rhos,rand){
 const C=[rand(M)],R=[];let consumed=0,discarded=0;
 for(const p of P){consumed++;const i=C.length-1,k=K[i%K.length],a=C.at(-1),d=(p+k)%M,c=integrated?(a+d)%M:d;
  if(c===a&&rand(1e9)<rhos[gates(i)]*1e9){discarded++;continue;}C.push(c);R.push(p);if(C.length===n)break;}
 return {C,R,consumed,discarded};
}
function run(gp,grid,texts,opt={}){
 const W=texts.map(t=>tokens(gp,t)),tests=W.map(w=>w.slice(Math.floor(w.length*.57)).flat());
 const q=opt.q??256,integrated=opt.integrated??true,gate=opt.gate??"0D",rhos=opt.rhos??[.8,0],n=12956,cut=9640;
 const mask=grid.pages.flatMap(p=>p.bytes).map(x=>gate==="0D"?x<10:gate==="leading"?x<60:false),gates=i=>mask[i%256]?1:0;
 if(mask.length!==256)throw Error("grid");
 const original=gp.pages.slice(0,56).flatMap(p=>p.indices),rand=rng(0x63c3301+q+(integrated?1:0)),results=[];
 function evalOne(C,P,Ktruth=null,R=null){
  const B=rhos.map(x=>kernel(P,x)),fit=optimize(edge(B,C,q,cut,integrated,gates)),full=optimize(edge(B,C,q,n,integrated,gates));
  if(!fit.key||!full.key)throw Error("no support");
  const s=score(B,C,fit.key,2,cut,integrated,gates);if(Math.abs(s-fit.score)>1e-7)throw Error("fit replay");
  const h=score(B,C,fit.key,cut,n,integrated,gates);
  const retained=C.slice(1).map((c,i)=>mod((integrated?mod(c-C[i]):c)-fit.key[i%q]));
  return {fit:fit.score,hold:h,full:full.score,key:fit.key,fullKey:full.key,retained:retained.slice(0,200).map(x=>gp.translit[x]).join(""),repeats:C.slice(1).filter((x,i)=>x===C[i]).length,...(Ktruth?{keyMatches:fit.key.filter((x,i)=>x===Ktruth[i]).length,fullMatches:full.key.filter((x,i)=>x===Ktruth[i]).length,retainedMatches:retained.filter((x,i)=>x===R[i]).length}:{} )};
 }
 for(let d=0;d<tests.length;d++)if(opt.control===undefined||opt.control===d){
  const K=Array.from({length:q},()=>rand(M)),pl=plant(tests[d],K,n,integrated,gates,rhos,rand);if(pl.C.length!==n)throw Error("short plant");
  results.push({d,consumed:pl.consumed,discarded:pl.discarded,...evalOne(pl.C,model(W,d),K,pl.R)});
 }
 return {q,integrated,gate,rhos,cut,n,results,original:evalOne(original,model(W))};
}
if(typeof module!=="undefined")module.exports={run,model,kernel,edge,optimize,score,plant};
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync("resources/"+p,"utf8");const gp=JSON.parse(read("liber-primus/lp2-corpus.json")),grid=JSON.parse(read("liber-primus/lp2-grid-256.json"));const texts=["gibran_prophet_58585.txt","emerson_essays_2944.txt","shakespeare_first300k.txt"].map(x=>read("control/"+x));console.log(JSON.stringify(run(gp,grid,texts,JSON.parse(process.argv[2]||"{}")),null,2));}
