"use strict";
/** Printed-clock duplicate-input/silent-output channel: exact periodic-key MAP.
 * Every raw plaintext symbol updates native Markov state. Duplicate candidate
 * ciphertext states are discarded, distinct silent states update the accepted
 * state but do not advance the key, and a print advances the key by one.
 * This is a hypothetical lossy sender, not a proven LP2 operation. */
const M=36,A=30,V=29,mod=x=>(x+M)%M;
function tokenize(gp,text){
 const tokens=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 const words=(text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]);
 return words.map(w=>{const out=[];for(let j=0;j<w.length;){const q=w.startsWith("ING",j)?{t:"ING",i:21}:w.startsWith("IO",j)?{t:"IO",i:27}:tokens.find(x=>w.startsWith(x.t,j));if(!q)throw Error(w);out.push(q.i);j+=q.t.length;}out.push(29);return out;});
}
function model(gp,texts){
 const U=new Float64Array(A),B=Array.from({length:A},()=>new Float64Array(A)),tests=[];
 for(const text of texts){const words=tokenize(gp,text),cut=Math.floor(words.length*.57),train=words.slice(0,cut).flat();tests.push(words.slice(cut).flat());for(let j=0;j<train.length;j++){U[train[j]]++;if(j)B[train[j-1]][train[j]]++;}}
 const n=U.reduce((a,b)=>a+b,0),pi=U.map(x=>(x+.3)/(n+A*.3));
 const P=B.map(row=>{const n=row.reduce((a,b)=>a+b,0);return row.map((x,j)=>(x+12*pi[j])/(n+12));});
 return {P,tests};
}
function kernel(P){
 // B[k][previous ciphertext][previous plaintext][next visible plaintext].
 const out=[];
 for(let k=0;k<M;k++){
  const vis=[],hid=[];for(let p=0;p<A;p++)((p+k)%M<V?vis:hid).push(p);
  const F=P.map(row=>Float64Array.from(row,(x,b)=>vis.includes(b)?x:0));
  // Monotone first-hit recurrence; converge to double precision.
  for(let iter=0;iter<10000;iter++){
   let err=0;
   for(const p of hid)for(const b of vis){let x=P[p][b];for(const h of hid)x+=P[p][h]*F[h][b];err=Math.max(err,Math.abs(x-F[p][b]));F[p][b]=x;}
   if(err<1e-15)break;if(iter===9999)throw Error("nonconvergence");
  }
  for(let p=0;p<A;p++)if(!hid.includes(p))for(const b of vis){let x=P[p][b];for(const h of hid)x+=P[p][h]*F[h][b];F[p][b]=x;}
  const BK=[];
  for(let a=0;a<V;a++){
   const r=mod(a-k),rows=[];
   for(let p=0;p<A;p++){
    const z=new Float64Array(A);
    for(const b of vis){
     const g=F[p][b]-(b===r?P[p][b]:0);
     z[b]=r<A?g+P[p][r]/(1-P[r][r])*(F[r][b]-(b===r?P[r][b]:0)):g;
    }
    const sum=z.reduce((a,b)=>a+b,0);if(Math.abs(sum-1)>1e-10)throw Error("kernel norm "+sum);
    rows.push(z.map(x=>x>0?Math.log(x):-Infinity));
   }
   BK.push(rows);
  }
  out.push(BK);
 }
 return out;
}
function plant(P,K,n){
 const C=[],R=[];let a=-1,consumed=0;
 for(const p of P){consumed++;const c=(p+K[C.length%K.length])%M;if(c===a)continue;a=c;if(c<V){C.push(c);R.push(p);if(C.length===n)break;}}
 return {C,R,consumed};
}
function edge(B,C,q,cut){
 const domains=Array.from({length:q},()=>Array.from({length:M},(_,k)=>k));
 for(let j=0;j<cut;j++){const a=C[j],phase=j%q;domains[phase]=domains[phase].filter(k=>mod(a-k)<A);}
 const E=Array.from({length:q},()=>new Float64Array(M*M));
 for(let j=1;j<cut;j++){
  const phase=j%q,a=C[j-1],c=C[j];
  for(const k of domains[(phase+q-1)%q])for(const l of domains[phase])E[phase][k*M+l]+=B[l][a][mod(a-k)][mod(c-l)];
 }
 return {domains,E};
}
function optimize({domains,E}){
 const q=domains.length;let best=-Infinity,key=null;
 for(const start of domains[0]){
  let dp=new Float64Array(M).fill(-Infinity);dp[start]=0;const prev=[];
  for(let j=1;j<q;j++){
   const next=new Float64Array(M).fill(-Infinity),back=new Int8Array(M).fill(-1);
   for(const k of domains[j-1])for(const l of domains[j]){const x=dp[k]+E[j][k*M+l];if(x>next[l]){next[l]=x;back[l]=k;}}
   prev[j]=back;dp=next;
  }
  for(const k of domains[q-1]){const x=dp[k]+E[0][k*M+start];if(x>best){best=x;key=Array(q);key[q-1]=k;for(let j=q-1;j>0;j--)key[j-1]=prev[j][key[j]];if(key[0]!==start)throw Error("backtrack");}}
 }
 return {key,score:best};
}
function score(B,C,K,start,end){
 let ll=0,fail=0;
 for(let i=Math.max(1,start);i<end;i++){
  const a=C[i-1],p=mod(a-K[(i-1)%K.length]),b=mod(C[i]-K[i%K.length]);
  if(p>=A||b>=A){fail++;continue;}const x=B[K[i%K.length]][a][p][b];if(!Number.isFinite(x))fail++;else ll+=x;
 }
 return {score:fail?null:ll,fail,partial:ll};
}
function rng(s){return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)%n;};}
function run(gp,texts){
 const {P,tests}=model(gp,texts),B=kernel(P),C=gp.pages.slice(0,56).flatMap(p=>p.indices),n=C.length,cut=9640;
 const rows=[],controls=[],rand=rng(0x3eeda330);
 const toy={domains:[[1,2],[3,4],[5,6]],E:Array.from({length:3},()=>Float64Array.from({length:M*M},()=>rand(1000)/1000))};
 const exact=optimize(toy);let brute=-Infinity;for(const a of toy.domains[0])for(const b of toy.domains[1])for(const c of toy.domains[2])brute=Math.max(brute,toy.E[0][c*M+a]+toy.E[1][a*M+b]+toy.E[2][b*M+c]);if(Math.abs(exact.score-brute)>1e-12)throw Error("cycle DP");
 for(const q of [8,13,256]){
  const evaluate=(D,Ktruth=null)=>{
   const e=edge(B,D,q,cut),f=optimize(e),full=optimize(edge(B,D,q,D.length));if(!f.key||!full.key)throw Error("no key");
   const check=score(B,D,f.key,1,cut);if(Math.abs(check.score-f.score)>1e-8)throw Error("fit replay");
   const p=D.map((x,i)=>mod(x-f.key[i%q]));
   return {q,domains:e.domains.map(x=>x.length),fit:f.score,hold:score(B,D,f.key,cut,D.length),full:full.score,key:f.key,fullKey:full.key,retained:p.slice(0,100).map(x=>gp.translit[x]??" ").join(""),...(Ktruth?{keyMatches:f.key.filter((x,i)=>x===Ktruth[i]).length,fullKeyMatches:full.key.filter((x,i)=>x===Ktruth[i]).length,trueFit:score(B,D,Ktruth,1,cut),trueHold:score(B,D,Ktruth,cut,D.length)}:{})};
  };
  for(let d=0;d<tests.length;d++){
   const K=Array.from({length:q},()=>rand(M)),pl=plant(tests[d],K,n);
   if(pl.C.length!==n){controls.push({q,d,tooShort:pl.C.length});continue;}
   const row=evaluate(pl.C,K);row.d=d;row.consumed=pl.consumed;row.retainedMatches=pl.R.filter((x,i)=>x===mod(pl.C[i]-row.key[i%q])).length;controls.push(row);
  }
  rows.push(evaluate(C));
 }
 return {n,cut,testLengths:tests.map(x=>x.length),controls,rows};
}
if(typeof module!=="undefined")module.exports={run,model,kernel,plant,edge,optimize,score};
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs");const gp=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));const names=["gibran_prophet_58585.txt","emerson_essays_2944.txt","shakespeare_first300k.txt"];console.log(JSON.stringify(run(gp,names.map(x=>fs.readFileSync("resources/control/"+x,"utf8"))),null,2));}
