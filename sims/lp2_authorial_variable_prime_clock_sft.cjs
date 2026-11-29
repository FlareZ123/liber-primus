'use strict';
// #3578: exact nonperiodic literal-F clock word-edit relaxation and sound clock band.
function makePrimeStudy(){
 const mod=x=>(x%29+29)%29,A=(x,m)=>{if(!x)throw Error(m)};
 function shifts(N){const p=[];for(let n=2;p.length<N;n++){let ok=true;for(const x of p){if(x*x>n)break;if(n%x===0){ok=false;break}}if(ok)p.push(n)}return p.map(x=>(x-1)%29)}
 function emit(w,K,j){const c=w.map(x=>x===0?0:mod(x+K[j++]));let r=0,l=0;for(let i=1;i<c.length;i++)r+=c[i]===c[i-1];for(let i=5;i<c.length;i++)l+=c[i]===c[i-5];return {j,r,l,first:c[0],last:c.at(-1)}}
 function scoreOf(E,R,L,N){return E*(N+1)-L}
 // Fixed-count relaxation; exact clock cannot change. Edit cost first, max lag second.
 function fixed(words,K,R){
   const N=words.reduce((n,w)=>n+w.length,0),B=N+1,INF=0x3fffffff;
   let U=new Int32Array(R+1),E=new Int32Array(R+1);U.fill(INF);let j=0,prev=-1;
   for(const w of words){
     const m=emit(w,K,j),nu=new Int32Array(R+1),ne=new Int32Array(R+1),seam=Number(prev===m.first),lmax=Math.max(0,w.length-5);nu.fill(INF);ne.fill(INF);
     for(let r=0;r<=R;r++){
       let v=INF;if(r>=m.r+seam)v=Math.min(v,U[r-m.r-seam]);if(r>=m.r)v=Math.min(v,E[r-m.r]);if(v!==INF)nu[r]=v-m.l;
       v=Math.min(U[r],E[r]);if(v!==INF)ne[r]=v+B-lmax;
     }
     U=nu;E=ne;j=m.j;prev=m.last;
   }
   const s=Math.min(U[R],E[R]),edits=Math.ceil(s/B);return {edits,lag:edits*B-s};
 }
 // Compute actual word emissions for all possible starting prime ordinals in a band.
 function emitBand(w,K,lo,hi,prevLast){
   const n=hi-lo+1,rr=new Uint8Array(n),ll=new Uint8Array(n),ss=new Uint8Array(n),c=new Uint8Array(w.length);
   for(let x=0;x<n;x++){
     const j=lo+x;let k=j;
     for(let i=0;i<w.length;i++)c[i]=w[i]===0?0:mod(w[i]+K[k++]);
     let r=0,l=0;for(let i=1;i<c.length;i++)r+=c[i]===c[i-1];for(let i=5;i<c.length;i++)l+=c[i]===c[i-5];rr[x]=r;ll[x]=l;
     // For a preceding unchanged word, last glyph determined by cursor j;
     // j=0 with non-F previous last is unreachable in that branch.
     const prev=prevLast===null?-1:prevLast===0?0:j===0?-1:mod(prevLast+K[j-1]);ss[x]=Number(prev===c[0]);
   }
   return {rr,ll,ss};
 }
 // Exact weighted shortest paths in the full unrestricted consuming-clock relaxation.
 // Objective (D*edits+a*repeats-b*lag); tie prefer fewer repeats then more lag.
 // DP stores actual additive statistics of the chosen path, no estimated tails.
 function weighted(words,K,weights){
   const N=words.reduce((n,w)=>n+w.length,0),INF=0x3fffffff;
   const states=weights.map(w=>({w,U:new Int32Array(N+1).fill(INF),E:new Int32Array(N+1).fill(INF),UR:new Int32Array(N+1),ER:new Int32Array(N+1),UL:new Int32Array(N+1),EL:new Int32Array(N+1),nU:new Int32Array(N+1),nE:new Int32Array(N+1),nUR:new Int32Array(N+1),nER:new Int32Array(N+1),nUL:new Int32Array(N+1),nEL:new Int32Array(N+1)}));
   for(const s of states)s.E[0]=0;
   let prevLen=0,prevLast=null;const deque=new Int32Array(N+1),baseV=new Int32Array(N+1),baseR=new Int32Array(N+1),baseL=new Int32Array(N+1);
   const better=(v,r,l,V,R,L)=>v<V||v===V&&(r<R||r===R&&l>L);
   for(const w of words){
     const {rr,ll,ss}=emitBand(w,K,0,prevLen,prevLast),m=w.filter(x=>x!==0).length,n=w.length,nextLen=prevLen+n,lmax=Math.max(0,n-5);
     for(const s of states){
       const {D,a,b}=s.w;s.nU.fill(INF,0,nextLen+1);s.nE.fill(INF,0,nextLen+1);
       for(let j=0;j<=prevLen;j++){
         const u=s.U[j],e=s.E[j],chooseU=better(u,s.UR[j],s.UL[j],e,s.ER[j],s.EL[j]);
         baseV[j]=chooseU?u:e;baseR[j]=chooseU?s.UR[j]:s.ER[j];baseL[j]=chooseU?s.UL[j]:s.EL[j];
         const uv=u===INF?INF:u+a*(rr[j]+ss[j])-b*ll[j],ev=e===INF?INF:e+a*rr[j]-b*ll[j];
         const ur=s.UR[j]+rr[j]+ss[j],er=s.ER[j]+rr[j],ul=s.UL[j]+ll[j],el=s.EL[j]+ll[j];
         const z=better(uv,ur,ul,ev,er,el),k=j+m;
         s.nU[k]=z?uv:ev;s.nUR[k]=z?ur:er;s.nUL[k]=z?ul:el;
       }
       let head=0,tail=0;
       for(let k=0;k<=nextLen;k++){
         if(k<=prevLen&&baseV[k]!==INF){while(tail>head){const j=deque[tail-1];if(!better(baseV[k],baseR[k],baseL[k],baseV[j],baseR[j],baseL[j]))break;tail--}deque[tail++]=k}
         while(head<tail&&deque[head]<k-n)head++;
         if(head<tail){const j=deque[head];s.nE[k]=baseV[j]+D-b*lmax;s.nER[k]=baseR[j];s.nEL[k]=baseL[j]+lmax}
       }
       [s.U,s.nU]=[s.nU,s.U];[s.E,s.nE]=[s.nE,s.E];[s.UR,s.nUR]=[s.nUR,s.UR];[s.ER,s.nER]=[s.nER,s.ER];[s.UL,s.nUL]=[s.nUL,s.UL];[s.EL,s.nEL]=[s.nEL,s.EL];
     }
     prevLen=nextLen;prevLast=w.at(-1);
   }
   return states.map(s=>{let v=INF,r=0,l=0;for(let j=0;j<=N;j++)for(const [vv,rr,ll] of [[s.U,s.UR,s.UL],[s.E,s.ER,s.EL]])if(better(vv[j],rr[j],ll[j],v,r,l)){v=vv[j];r=rr[j];l=ll[j]}const E=(v-s.w.a*r+s.w.b*l)/s.w.D;A(Number.isInteger(E),"weighted count");return {...s.w,score:v,edits:E,repeats:r,lag:l}});
 }
 // Exact minimum edits, then max lag, with total repeat cap, using a sound clock band
 // implied by any known feasible upper bound on edits. No arbitrary clock-offset cap.
 function variable(words,K,R,upper){
   const N=words.reduce((n,w)=>n+w.length,0),B=N+1,INF=0x3fffffff;
   const nonF=words.map(w=>w.filter(x=>x!==0).length),F=words.map((w,i)=>w.length-nonF[i]);
   const top=(a,n)=>a.slice().sort((x,y)=>y-x).slice(0,n).reduce((x,y)=>x+y,0);
   const down=top(nonF,upper),up=top(F,upper),S=down+up+1,sz=(R+1)*S;
   let U=new Int32Array(sz),E=new Int32Array(sz),nu=new Int32Array(sz),ne=new Int32Array(sz);U.fill(INF);E.fill(INF);for(let r=0;r<=R;r++)E[r*S]=0;
   let prevLen=0,base=0,lo=0,hi=0,prevLast=null;
   const deque=new Int32Array(S),bv=new Int32Array(S);
   for(let i=0;i<words.length;i++){
     const w=words[i],n=w.length,m=nonF[i],lmax=Math.max(0,n-5),nextLen=prevLen+n,nextBase=base+m,nlo=Math.max(0,nextBase-down),nhi=Math.min(nextLen,nextBase+up),W=hi-lo+1,nW=nhi-nlo+1;
     const {rr,ll,ss}=emitBand(w,K,lo,hi,prevLast);nu.fill(INF);ne.fill(INF);
     for(let r=0;r<=R;r++){
       const ro=r*S;
       // One unedited predecessor per destination cursor; exact boundary charge.
       for(let x=0;x<W;x++){
         const k=lo+x+m-nlo;if(k<0||k>=nW)continue;let v=INF,ri=rr[x];
         if(r>=ri+ss[x])v=Math.min(v,U[(r-ri-ss[x])*S+x]);if(r>=ri)v=Math.min(v,E[(r-ri)*S+x]);if(v!==INF)nu[ro+k]=v-ll[x];
       }
       // Edited word: any reachable consumption advance 0..length. Sliding min.
       for(let x=0;x<W;x++)bv[x]=Math.min(U[ro+x],E[ro+x]);
       let head=0,tail=0,add=0;
       for(let k=0;k<nW;k++){
         const actual=nlo+k;
         while(add<W&&lo+add<=actual){const v=bv[add];if(v!==INF){while(tail>head&&bv[deque[tail-1]]>=v)tail--;deque[tail++]=add}add++}
         while(head<tail&&lo+deque[head]<actual-n)head++;
         if(head<tail){const v=bv[deque[head]]+B-lmax;if(v<=upper*B)ne[ro+k]=v}
       }
     }
     [U,nu]=[nu,U];[E,ne]=[ne,E];prevLen=nextLen;base=nextBase;lo=nlo;hi=nhi;prevLast=w.at(-1);
   }
   let s=INF;for(let x=0;x<=hi-lo;x++)s=Math.min(s,U[R*S+x],E[R*S+x]);A(s!==INF,"known feasible upper path lost");
   const edits=Math.ceil(s/B);return {edits,lag:edits*B-s,upper,down,up,bandWidth:S};
 }
 function brute(words,K,R,weights=null){
   let best=Infinity,bestr=0,bestl=0,beste=0;const N=words.reduce((n,w)=>n+w.length,0);
   function go(i,j,last,r,l,e){
     if(r>R)return;if(i===words.length){const v=weights?weights.D*e+weights.a*r-weights.b*l:e*(N+1)-l;if(v<best||v===best&&(r<bestr||r===bestr&&l>bestl)){best=v;bestr=r;bestl=l;beste=e}return}
     const w=words[i],m=emit(w,K,j);go(i+1,m.j,m.last,r+m.r+Number(last===m.first),l+m.l,e);
     for(let adv=0;adv<=w.length;adv++)go(i+1,j+adv,-1,r,l+Math.max(0,w.length-5),e+1);
   }
   go(0,0,-1,0,0,0);return {score:best,edits:beste,repeats:bestr,lag:bestl};
 }
 function checks(){
   let variableChecks=0,weightedChecks=0;
   for(let i=0;i<24;i++){
     const ws=Array.from({length:4},(_,j)=>Array.from({length:1+(i+j*3)%7},(_,k)=>(i*5+j*7+k*k)%29)),N=ws.flat().length,K=shifts(N);
     for(let r=0;r<5;r++){const f=fixed(ws,K,r),v=variable(ws,K,r,f.edits),b=brute(ws,K,r);A(v.edits===b.edits&&v.lag===b.lag,"variable exact vs brute");variableChecks++}
     const weights=[{D:2,a:1,b:0},{D:1,a:2,b:0},{D:3,a:2,b:1}],out=weighted(ws,K,weights);
     for(let j=0;j<weights.length;j++){const b=brute(ws,K,N,weights[j]);A(out[j].score===b.score&&out[j].repeats===b.repeats&&out[j].lag===b.lag&&out[j].edits===b.edits,"weighted vs brute");weightedChecks++}
   }
   return {variableChecks,weightedChecks};
 }
 return {shifts,fixed,weighted,variable,checks};
}
const ps=makePrimeStudy();
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),s=require('./lp2_key_conditioned_authorial_edit_sft.cjs');const p=s.prepare(s.paths.map(f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'))),i=Number(process.argv[2]||0),d=p.donors[i],K=ps.shifts(p.os.N),R=p.os.R,weights=[{D:4,a:1,b:0},{D:2,a:1,b:0},{D:1,a:1,b:0},{D:1,a:2,b:0},{D:1,a:3,b:0},{D:1,a:4,b:0},{D:4,a:4,b:1}];const fixed=ps.fixed(d.words,K,R),weighted=ps.weighted(d.words,K,weights);const upper=Math.min(fixed.edits,...weighted.filter(x=>x.repeats<=R).map(x=>x.edits));console.log(JSON.stringify({name:d.name,source:p.os,checks:ps.checks(),fixed,weighted,upper,variable:ps.variable(d.words,K,R,upper)},null,2));}
module.exports=ps;
