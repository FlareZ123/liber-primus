'use strict';
// One continuous prime-minus-one clock, two fixed arbitrary GP permutations,
// literal plaintext F bypass. No page/chapter resets. Exact forward/backward
// for the unigram emission model; permutation M steps, then exact bigram Viterbi.
const Q=29, mod=x=>(x%Q+Q)%Q;
function check(x,m){if(!x)throw Error(m)}
function rng(seed){let x=seed|0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
function perm(R,fixed=false){let a=Array.from({length:Q},(_,i)=>i),lo=+fixed;for(let i=Q-1;i>lo;i--){let j=lo+Math.floor(R()*(i-lo+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function inverse(a){const b=new Array(Q);for(let i=0;i<Q;i++)b[a[i]]=i;return b}
function primekey(n){const p=[];for(let k=2;p.length<n;k++){let ok=true;for(const q of p){if(q*q>k)break;if(k%q===0){ok=false;break}}if(ok)p.push(k)}return Uint8Array.from(p,x=>(x-1)%Q)}
function encode(P,A,B,K){let j=0;const inv=inverse(B),C=P.map(p=>p===0?0:inv[(A[p]+K[j++])%Q]);return {C,j}}
function model(P){const count=new Float64Array(Q).fill(1),bi=Array.from({length:Q},()=>new Float64Array(Q).fill(.2));for(let i=0;i<P.length;i++){count[P[i]]++;if(i)bi[P[i-1]][P[i]]++}const z=count.reduce((a,b)=>a+b,0),f=Array.from(count,x=>x/z);return {f,bi:bi.map(r=>{const t=r.reduce((a,b)=>a+b,0);return Array.from(r,x=>Math.log(x/t))})}}
function hung(a){let n=a.length,m=a[0].length,u=new Float64Array(n+1),v=new Float64Array(m+1),p=new Int32Array(m+1),way=new Int32Array(m+1);for(let i=1;i<=n;i++){p[0]=i;let j0=0;const minv=new Float64Array(m+1).fill(Infinity),used=new Uint8Array(m+1);do{used[j0]=1;let i0=p[j0],delta=Infinity,j1=0;for(let j=1;j<=m;j++)if(!used[j]){let cur=a[i0-1][j-1]-u[i0]-v[j];if(cur<minv[j]){minv[j]=cur;way[j]=j0}if(minv[j]<delta){delta=minv[j];j1=j}}for(let j=0;j<=m;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta}j0=j1}while(p[j0]!==0);do{let j1=way[j0];p[j0]=p[j1];j0=j1}while(j0)}const a0=new Array(n);for(let j=1;j<=m;j++)if(p[j])a0[p[j]-1]=j-1;return a0}
function emissions(f,A,B,mix){const q=new Float64Array(Q).fill(mix*(1-f[0])/Q);for(let p=1;p<Q;p++)q[A[p]]+=(1-mix)*f[p];const e=new Float64Array(Q*Q);for(let c=0;c<Q;c++)for(let k=0;k<Q;k++)e[c*Q+k]=q[mod(B[c]-k)];return {e,q}}
function geometry(C,K){const h=new Int32Array(C.length+1),off=new Int32Array(C.length+2);for(let i=0;i<C.length;i++){h[i+1]=h[i]+(C[i]===0);off[i+1]=off[i]+h[i]+1}off[C.length+1]=off[C.length]+h[C.length]+1;check(K.length>=C.length,'key length');return {C,K,h,off,size:off[C.length+1]}}
function expect(G,f,A,B,mix,counts=true){const {C,K,h,off,size}=G,{e}=emissions(f,A,B,mix),N=C.length,F=new Float64Array(size),scale=new Float64Array(N),tab=new Float64Array(Q*Q);F[0]=1;let ll=0;for(let i=0;i<N;i++){const r=C[i]*Q,a=off[i],b=off[i+1],hi=h[i],hold=C[i]===0?f[0]:0;let z=0;for(let j=0;j<=hi;j++){const w=F[a+j],v=w*e[r+K[i-j]];F[b+j]+=v;z+=v;if(hold){const t=w*hold;F[b+j+1]+=t;z+=t}}if(!(z>0))return {ll:-Infinity,tab};scale[i]=z;ll+=Math.log(z);for(let j=0;j<=h[i+1];j++)F[b+j]/=z}
 if(!counts)return {ll,tab};
 let back=new Float64Array(h[N]+1).fill(1),prev=new Float64Array(h[N]+1);for(let i=N-1;i>=0;i--){const r=C[i]*Q,hold=C[i]===0?f[0]:0,sc=scale[i],a=off[i];for(let j=0;j<=h[i];j++){const k=K[i-j],v=e[r+k]*back[j]/sc;tab[r+k]+=F[a+j]*v;prev[j]=v+(hold?hold*back[j+1]/sc:0)}[back,prev]=[prev,back]}return {ll,tab}}
function maximize(tab,f,A,B,mix){const q=emissions(f,A,B,mix).q,logq=Array.from(q,x=>Math.log(Math.max(x,1e-100)));const cost=Array.from({length:Q},(_,c)=>Array.from({length:Q},(_,b)=>{let z=0;for(let k=0;k<Q;k++)z+=tab[c*Q+k]*logq[mod(b-k)];return -z}));B=hung(cost);const rc=new Float64Array(Q);for(let c=0;c<Q;c++)for(let k=0;k<Q;k++)rc[mod(B[c]-k)]+=tab[c*Q+k];const slots=Array.from({length:Q-1},(_,i)=>i+1).sort((a,b)=>rc[b]-rc[a]||a-b),labels=Array.from({length:Q-1},(_,i)=>i+1).sort((a,b)=>f[b]-f[a]||a-b);A=new Array(Q).fill(0);for(let i=0;i<slots.length;i++)A[labels[i]]=slots[i];return {A,B}}
function fit(G,M,A,B,mix,iters){let last=-Infinity,trace=[];for(let t=0;t<iters;t++){const z=expect(G,M.f,A,B,mix);trace.push(z.ll);if(!Number.isFinite(z.ll))break;check(z.ll+1e-5>=last,'EM descent '+[last,z.ll]);if(z.ll-last<1e-6)break;last=z.ll;({A,B}=maximize(z.tab,M.f,A,B,mix))}return {A,B,ll:expect(G,M.f,A,B,mix,false).ll,trace}}
function match(a,b){return a.reduce((s,x,i)=>s+(x===b[i]),0)}
// Exact Viterbi for hard legal consuming edges, with native bigram score.
// Two previous-event categories suffice: last was consuming or literal F hold.
function decode(G,M,A,B){const {C,K,h,off,size}=G,N=C.length,inv=inverse(A),D=new Int8Array(size*2).fill(-1),F=new Float64Array((h[N]+1)*2).fill(-Infinity),T=new Float64Array(F.length).fill(-Infinity);F[0]=0;for(let i=0;i<N;i++){T.fill(-Infinity);for(let j=0;j<=h[i];j++){const p=inv[mod(B[C[i]]-K[i-j])];for(let b=0;b<2;b++){const w=F[2*j+b];if(!Number.isFinite(w))continue;const prev=i===0?-1:b?0:inv[mod(B[C[i-1]]-K[i-1-j])];if(p!==0){const v=w+(i===0?Math.log(M.f[p]):M.bi[prev][p]);if(v>T[2*j]){T[2*j]=v;D[(off[i+1]+j)*2]=b}}if(C[i]===0){const v=w+(i===0?Math.log(M.f[0]):M.bi[prev][0]);if(v>T[2*(j+1)+1]){T[2*(j+1)+1]=v;D[(off[i+1]+j+1)*2+1]=b}}}}F.set(T)}let w=-Infinity,best=-1;for(let i=0;i<F.length;i++)if(F[i]>w){w=F[i];best=i}if(best<0)return {score:null};let j=best>>1,b=best&1;const P=new Array(N);for(let i=N;i>0;i--){P[i-1]=b?0:inv[mod(B[C[i-1]]-K[i-1-j])];const t=D[(off[i]+j)*2+b];check(t>=0,'Viterbi trace');j-=b;b=t}check(j===0&&encode(P,A,B,K).C.every((x,i)=>x===C[i]),'Viterbi replay');return {score:w,P,holds:P.filter(x=>x===0).length}}
// Fixed budget. Select candidates by prefix likelihood, never by withheld truth.
function run(C,K,M,seed,config={}){const R=rng(seed),n=C.length,initial=config.initial||512,first=Math.min(n,initial),width=config.width||12,keep=config.keep||4,iters=config.iters||12,stages=config.stages||[first,Math.min(n,first*2),Math.min(n,first*4),Math.min(n,first*8),n];let pool=Array.from({length:width},()=>({A:perm(R,true),B:perm(R)}));const logs=[];for(let si=0;si<stages.length;si++){const len=stages[si],G=geometry(C.slice(0,len),K),mix=si===0?.2:si===1?.12:si===2?.06:.025;pool=pool.map(x=>fit(G,M,x.A,x.B,mix,iters)).sort((a,b)=>b.ll-a.ll).slice(0,keep);logs.push({len,mix,ll:pool.map(x=>x.ll),keys:pool.map(x=>({A:x.A,B:x.B}))});if(si<stages.length-1){const fresh=[];while(pool.length+fresh.length<width){const p=pool[fresh.length%pool.length],A=p.A.slice(),B=p.B.slice();for(let i=0;i<2;i++){let a=1+Math.floor(R()*28),b=1+Math.floor(R()*28);[A[a],A[b]]=[A[b],A[a]];a=Math.floor(R()*29);b=Math.floor(R()*29);[B[a],B[b]]=[B[b],B[a]]}fresh.push({A,B})}pool.push(...fresh)}}const G=geometry(C,K),ranked=pool.map(x=>({A:x.A,B:x.B,ll:expect(G,M.f,x.A,x.B,0,false).ll,decode:decode(G,M,x.A,x.B)})).sort((a,b)=>b.ll-a.ll);return {logs,ranked}}
function tinyCheck(){const R=rng(3301);for(let t=0;t<50;t++){const n=12,A=perm(R,true),B=perm(R),K=primekey(n),P=Array.from({length:n},()=>Math.floor(R()*Q)),M=model(P),{C}=encode(P,A,B,K),G=geometry(C,K),mix=.2,{e}=emissions(M.f,A,B,mix);let Z=0;const Ztab=new Float64Array(Q*Q);function visit(i,j,w,events){if(i===n){Z+=w;for(const k of events)Ztab[k]+=w;return}const c=C[i],k=K[j];visit(i+1,j+1,w*e[c*Q+k],[...events,c*Q+k]);if(c===0)visit(i+1,j,w*M.f[0],events)}visit(0,0,1,[]);const x=expect(G,M.f,A,B,mix);check(Math.abs(x.ll-Math.log(Z))<1e-10,'forward');check(x.tab.every((v,i)=>Math.abs(v-Ztab[i]/Z)<1e-9),'posterior');const d=decode(G,M,A,B);check(d.P&&encode(d.P,A,B,K).C.join()==C.join(),'hard decode')}return 50}

 // For a fixed residual tape, maximize native bigram score over inner alphabet
 // using exact swap deltas. Re-Viterbi after each update; alpha(F)=0 fixed.
function optimizeInner(P,A,M,R,restarts=24,steps=20000){
 const Z=P.map(p=>A[p]),B=new Int32Array(Q*Q);for(let i=1;i<Z.length;i++)B[Z[i-1]*Q+Z[i]]++;
 const L=M.bi,F=M.f.map(Math.log),first=Z[0];
 function score(inv){let s=F[inv[first]];for(let i=0;i<Q;i++)for(let j=0;j<Q;j++)s+=B[i*Q+j]*L[inv[i]][inv[j]];return s}
 let best=inverse(A),bs=score(best);
 for(let r=0;r<restarts;r++){const inv=best.slice();if(r>0){const n=r%4===0?28:4;for(let i=0;i<n;i++){const a=1+Math.floor(R()*28),b=1+Math.floor(R()*28);[inv[a],inv[b]]=[inv[b],inv[a]]}}let sc=score(inv);
 for(let it=0;it<steps;it++){const a=1+Math.floor(R()*28),b=1+Math.floor(R()*28);if(a===b)continue;const va=inv[a],vb=inv[b];let d=(first===a?F[vb]-F[va]:first===b?F[va]-F[vb]:0);
 d+=B[a*Q+a]*(L[vb][vb]-L[va][va])+B[b*Q+b]*(L[va][va]-L[vb][vb])+B[a*Q+b]*(L[vb][va]-L[va][vb])+B[b*Q+a]*(L[va][vb]-L[vb][va]);
 for(let c=0;c<Q;c++)if(c!==a&&c!==b){const vc=inv[c];d+=B[a*Q+c]*(L[vb][vc]-L[va][vc])+B[b*Q+c]*(L[va][vc]-L[vb][vc])+B[c*Q+a]*(L[vc][vb]-L[vc][va])+B[c*Q+b]*(L[vc][va]-L[vc][vb])}
 const t=Math.max(.05,(Z.length/250)*(1-it/steps)**2);if(d>=0||R()<Math.exp(d/t)){inv[a]=vb;inv[b]=va;sc+=d;if(sc>bs+1e-8){const exact=score(inv);check(Math.abs(exact-sc)<1e-5,'swap delta');bs=exact;best=inv.slice();sc=exact}}
 }}return {A:inverse(best),score:bs}}
function refine(G,M,A,B,seed,config={}){const R=rng(seed),iters=config.iters||6,restarts=config.restarts||24,steps=config.steps||20000;let d=decode(G,M,A,B),trace=[];if(!d.P)return {A,B,decode:d,trace};
 for(let i=0;i<iters;i++){const x=optimizeInner(d.P,A,M,R,restarts,steps),z=decode(G,M,x.A,B);check(z.P&&z.score+1e-6>=d.score,'inner coordinate descent');trace.push({old:d.score,fixed:x.score,new:z.score,A:x.A});if(z.score-d.score<1e-7)break;A=x.A;d=z}return {A,B,decode:d,trace}}


 // Soft EM may recover a globally translated beta while assigning the forbidden
 // residue to a rare letter. Try all 29 translations of each relative map.
 // Translation changes the absolute F-forbidden residue; it is not a gauge
 // once alpha(F)=0. Hard reachability therefore provides an exact discriminator.
function shiftedCandidates(G,M,ranked,seed,config={}){
 const unique=new Map();for(const z of ranked){const k=z.B.map(b=>mod(b-z.B[0])).join(',');if(!unique.has(k))unique.set(k,z)}
 const candidates=[],legal=[];
 for(const z of unique.values())for(let t=0;t<Q;t++){const B=z.B.map(b=>mod(b+t)),A=z.A.map((a,p)=>p===0?0:(mod(a+t)||t));check(new Set(A).size===Q,'shifted A permutation');let ll=expect(G,M.f,A,B,0,false).ll;candidates.push({t,B,ll:Number.isFinite(ll)?ll:null});if(!Number.isFinite(ll))continue;
 let a=A;for(let j=0;j<4;j++){const E=expect(G,M.f,a,B,0),rc=new Float64Array(Q);for(let c=0;c<Q;c++)for(let k=0;k<Q;k++)rc[mod(B[c]-k)]+=E.tab[c*Q+k];const slots=Array.from({length:28},(_,i)=>i+1).sort((x,y)=>rc[y]-rc[x]||x-y),labels=Array.from({length:28},(_,i)=>i+1).sort((x,y)=>M.f[y]-M.f[x]||x-y);a=new Array(Q).fill(0);for(let i=0;i<28;i++)a[labels[i]]=slots[i]}
 ll=expect(G,M.f,a,B,0,false).ll;legal.push({A:a,B,ll,t});
 }
 legal.sort((a,b)=>b.ll-a.ll);
 const refined=legal.slice(0,config.refineTop||4).map((z,i)=>({...refine(G,M,z.A,z.B,seed+i,config),ll:z.ll,t:z.t})).sort((a,b)=>b.decode.score-a.decode.score);
 return {relativeMaps:unique.size,candidates,legal:legal.map(z=>({B:z.B,ll:z.ll,t:z.t})),refined};
}

module.exports={rng,perm,inverse,primekey,encode,model,geometry,expect,fit,decode,run,match,tinyCheck,optimizeInner,refine,shiftedCandidates};
