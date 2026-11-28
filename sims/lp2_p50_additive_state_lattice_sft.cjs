'use strict';
// Run: node sims/lp2_p50_additive_state_lattice_sft.cjs
// Exact all-modulus, all-periodic-increment proof; no statistical fit.
const fs=require('node:fs');
const path=require('node:path');
function analyze(C,T,primes,seams,gate,dimensions){
  const E=C.map((v,i)=>v===C[i+1]&&!seams.has(i)?i:-1).filter(i=>i>=0);
  const f=(a,b)=>[a,primes[a],a*(a-1)/2,a*b,Math.abs(a-b),b-a,(b-a+29)%29,primes[b]-primes[a],Math.abs(primes[b]-primes[a])];
  const P=[Array(dimensions).fill(0)];
  for(let i=0;i<C.length-1;i++)P.push(P.at(-1).map((v,j)=>v+f(C[i],C[i+1])[j]));
  const optional=i=>gate==="0D"?/^0\d$/.test(T[i%256]):gate==="0*"?T[i%256][0]==="0":false;
  const groups={};for(const i of E)if(!optional(i))(groups[i%256]??=[]).push(i);
  const pairs=Object.values(groups).flatMap(a=>a.slice(1).map(j=>[a[0],j]));
  const vector=(i,j)=>[(j-i)/256,...P[j].map((v,k)=>v-P[i][k])].map(BigInt);
  const rows=pairs.map(([i,j])=>vector(i,j)),m=rows.length,n=dimensions+1;
  let A=rows.map((r,i)=>[...r,...Array.from({length:m},(_,j)=>BigInt(i===j))]);
  let k=0;
  for(let j=0;j<n;j++){
    const z=A.findIndex((a,i)=>i>=k&&a[j]!==0n);if(z<0)continue;
    [A[k],A[z]]=[A[z],A[k]];
    for(let i=k+1;i<m;i++)while(A[i][j]!==0n){
      const q=A[k][j]/A[i][j];A[k]=A[k].map((v,l)=>v-q*A[i][l]);[A[k],A[i]]=[A[i],A[k]];
    }
    if(A[k][j]<0n)A[k]=A[k].map(v=>-v);
    for(let i=0;i<k;i++){
      let q=A[i][j]/A[k][j];if(A[i][j]%A[k][j]<0n)q--;
      A[i]=A[i].map((v,l)=>v-q*A[k][l]);
    } k++;
  }
  const B=A.slice(0,k),eventSet=new Set(E);
  function member(x){
    const coef=Array(m).fill(0n);
    for(const r of B){const j=r.slice(0,n).findIndex(v=>v!==0n);if(x[j]%r[j]!==0n)return null;const q=x[j]/r[j];x=x.map((v,l)=>v-q*r[l]);for(let p=0;p<m;p++)coef[p]+=q*r[n+p];}
    return x.every(v=>v===0n)?coef:null;
  }
  let count=0,witness=null;
  for(const a of Object.values(groups)){
    const i=a[0];for(let j=i%256;j<C.length-1;j+=256){
      if(seams.has(j)||eventSet.has(j))continue;
      const v=vector(i,j),coef=member(v);
      if(!coef)continue;
      if(v.some((x,l)=>x!==coef.reduce((s,b,p)=>s+b*rows[p][l],0n)))throw Error("lattice certificate failure");
      count++;
      if(!witness)witness={event:i,nonEvent:j,token:T[i%256],runes:C.slice(j,j+2),vector:v.map(String),coefficients:coef.map(String)};
    }
  }
  return {gate,dimensions,events:E.length,mandatory:E.filter(i=>!optional(i)).length,equations:m,rank:k,index:k===n?String(B.reduce((a,r)=>a*r.slice(0,n).find(v=>v!==0n),1n)):null,forcedNonEvents:count,witness,pairs,rows:rows.map(r=>r.map(String)),basis:B.map(r=>r.slice(0,n).map(String))};
}
function run(c,g){
 const C=c.pages.filter(p=>p.page<56).flatMap(p=>p.indices),T=g.rows.flat(),seams=new Set();let n=0;for(const p of c.pages.filter(p=>p.page<56)){n+=p.indices.length;seams.add(n-1)}
 if(C.length!==12956||T.length!==256)throw Error("source");
 const original=[analyze(C,T,c.prime,seams,"none",9),analyze(C,T,c.prime,seams,"0D",9),analyze(C,T,c.prime,seams,"0*",7),analyze(C,T,c.prime,seams,"0*",9)];
 if(original[0].forcedNonEvents===0||original[1].forcedNonEvents===0||original[2].forcedNonEvents===0)throw Error("original");
 const controls=[];
 for(const [seed,M,gate] of [[1,151,"none"],[2,151,"0D"],[3,127,"0*"],[4,256,"0D"]]){
   let state=seed;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
   const K=Array.from({length:256},()=>rnd()%M),coeff=Array.from({length:9},()=>rnd()%M),target=Array.from({length:256},()=>rnd()%M);
   let s=rnd()%M,stream=[rnd()%29];
   for(let i=0;i<12955;i++){
     const r=i%256,a=stream[i],optional=gate==="0D"?/^0\d$/.test(T[r]):gate==="0*"?T[r][0]==="0":false;
     const b=(s===target[r]||(optional&&rnd()%100===0))?a:(a+1+rnd()%28)%29;
     stream.push(b);
     const f=[a,c.prime[a],a*(a-1)/2,a*b,Math.abs(a-b),b-a,(b-a+29)%29,c.prime[b]-c.prime[a],Math.abs(c.prime[b]-c.prime[a])];
     s=((s+K[r]+f.reduce((v,x,j)=>v+x*coeff[j],0))%M+M)%M;
   }
   const z=analyze(stream,T,c.prime,new Set(),gate,9);
   if(z.forcedNonEvents!==0||z.events<10)throw Error("planted control failure");
   controls.push({seed,M,gate,events:z.events,equations:z.equations,rank:z.rank,forcedNonEvents:z.forcedNonEvents});
 }
 return {original,controls};
}
const root=path.resolve(__dirname,'..');
const c=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const g=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/base60-grid.json'),'utf8'));
console.log(JSON.stringify(run(c,g),null,2));
