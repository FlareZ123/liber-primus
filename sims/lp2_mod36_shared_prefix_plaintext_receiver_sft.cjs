"use strict";
/**
 * Exact finite-known-prefix posterior and coherent Viterbi event path for
 * strict mod36 sender, conditional on unknown independent uniform future.
 * Posterior mass <1 at a printed position means the finite key may not yet
 * reach it; never silently treat a marginal mode as authenticated plaintext.
 */
const core=require("./lp2_mod36_shared_prefix_key_sft.cjs");
const M=36,V=29,P=30,S=30,STRIDE=16,mod=x=>(x+36)%36;
function transitions(tr,state,L,k,lm,visit){
 const end=tr.n*STRIDE;
 if(state===end){visit(end,1,-1,-1,-1);return;}
 const i=Math.floor(state/STRIDE),s=(state%STRIDE)>>1,pending=state&1,c=s===0?tr.prev[i]:28+s,h=s===0?tr.r[i]:1,x=tr.C[i],base=i*STRIDE;
 if(pending){
   const p=mod(c-L),y=(p+k)%M;
   if(y===c)visit(state,1,p,y,0);
   else if(y>=V)visit(base+2*(y-28),h,p,y,1);
   else if(y===x)visit((i+1)*STRIDE,h*V,p,y,2);
   return;
 }
 const l=c===M||L===-1?S:mod(c-L),off=(l*M+k)*M;
 if(c!==M){const w=lm.E[off+c];if(w)visit(state+1,w,mod(c-k),c,0);}
 for(let y=V;y<M;y++)if(y!==c){const w=lm.E[off+y]*h;if(w)visit(base+2*(y-28),w,mod(y-k),y,1);}
 if(x!==c){const w=lm.E[off+x]*h*V;if(w)visit((i+1)*STRIDE,w,mod(x-k),x,2);}
}
function decode(input,K,lm){
 const tr=core.track(input),n=tr.n,N=n*STRIDE+1,T=K.length,F=[core.init(tr)],Z=[],backs=[],
   modes=Array.from({length:n},()=>new Float64Array(P));
 let v=new Float64Array(N).fill(-Infinity);v[0]=0;
 for(let t=0;t<T;t++){
   const L=t?K[t-1]:-1,k=K[t],a=F[t],b=new Float64Array(N),nv=new Float64Array(N).fill(-Infinity),
     prev=new Int32Array(N).fill(-1),pp=new Int8Array(N).fill(-1),cc=new Int8Array(N).fill(-1),kind=new Int8Array(N).fill(-1);
   for(let state=0;state<N;state++)if(a[state]||Number.isFinite(v[state])){
     transitions(tr,state,L,k,lm,(to,w,p,c,flag)=>{
       b[to]+=a[state]*w;
       const z=v[state]+Math.log(w);
       if(z>nv[to]){nv[to]=z;prev[to]=state;pp[to]=p;cc[to]=c;kind[to]=flag;}
     });
   }
   const z=b.reduce((s,x)=>s+x,0);if(!(z>0))throw Error("impossible key prefix");
   for(let i=0;i<N;i++)b[i]/=z;
   Z.push(z);F.push(b);v=nv;backs.push({prev,pp,cc,kind});
 }
 let B=new Float64Array(N).fill(1),maxErr=0;
 for(let t=T-1;t>=0;t--){
   const L=t?K[t-1]:-1,k=K[t],a=F[t],b=new Float64Array(N),z=Z[t];
   for(let state=0;state<N;state++)if(a[state]){
     transitions(tr,state,L,k,lm,(to,w,p,c,flag)=>{
       const q=w*B[to]/z;b[state]+=q;
       if(flag===2)modes[Math.floor(state/STRIDE)][p]+=a[state]*q;
     });
   }
   const m=a.reduce((s,x,i)=>s+x*b[i],0);maxErr=Math.max(maxErr,Math.abs(m-1));B=b;
 }
 let state=0;for(let i=1;i<N;i++)if(v[i]>v[state])state=i;
 const pathScore=v[state],events=[];
 for(let t=T-1;t>=0;t--){
   const {prev,pp,cc,kind}=backs[t],p=pp[state],c=cc[state],flag=kind[state];
   if(prev[state]<0)throw Error("broken Viterbi path");
   if(flag>=0)events.push({draw:t,p,c,flag});
   state=prev[state];
 }
 events.reverse();
 let last=tr.iv===36?-1:tr.iv,pending=null,visible=[],plain=[];
 for(const e of events){
   if(pending!==null&&e.p!==pending)throw Error("pending plaintext changed");
   const c=(e.p+K[e.draw])%M;if(c!==e.c)throw Error("output mismatch");
   if(c===last){if(e.flag!==0)throw Error("repeat accepted");pending=e.p;continue;}
   if(e.flag!==(c<V?2:1))throw Error("accept flag");
   pending=null;last=c;plain.push(e.p);if(c<V)visible.push(c);
 }
 if(visible.join(",")!==tr.C.slice(0,visible.length).join(","))throw Error("cipher replay");
 const posterior=modes.map(m=>{const coverage=m.reduce((s,x)=>s+x,0);let p=0;for(let i=1;i<P;i++)if(m[i]>m[p])p=i;return {p,coverage,confidence:m[p],conditional:coverage?m[p]/coverage:0};});
 if(maxErr>1e-8||posterior.some(x=>x.coverage>1+1e-8))throw Error("posterior normalization "+maxErr);
 const score=Z.reduce((s,x)=>s+Math.log(x),0),test=core.likelihood(input,K,lm).score;
 if(Math.abs(score-test)>1e-8)throw Error("score mismatch");
 return {score,pathScore,visibleCount:visible.length,expectedVisible:posterior.reduce((s,x)=>s+x.coverage,0),posterior,events,plain,visible,maxErr,replay:true};
}
function experiment(raw,fit){
 const lm=core.train(raw,fit.unigram),pages=core.scopePages(lm.gp,fit.scope),r=core.rng(fit.seed),K=Array.from({length:6*fit.cap+fit.steps},()=>r(M));
 const rows=[];
 for(let j=0;j<pages.length;j++){
   const p=pages[j],n=Math.min(fit.cap,p.indices.length),T=lm.held[j%3],a=r(T.length-3*n-100),P=T.slice(a,a+3*n),
     key=fit.independent?Array.from({length:K.length},()=>r(M)):K;
   const plant=core.sender(P,key,n);
   if(!fit.heldPages.includes(p.page))continue;
   const C=fit.mode==="original"?p.indices.slice(0,n):plant.C,z=decode(C,fit.key,lm);
   const truth=fit.mode==="original"?null:plant.out,stats={};
   for(const threshold of [.5,.9,.99]){
     const use=z.posterior.map((v,i)=>({v,i})).filter(x=>x.v.confidence>=threshold);
     stats[threshold]={n:use.length,correct:truth?use.filter(x=>x.v.p===truth[x.i].p).length:null};
   }
   const text=z.plain.map(p=>p===29?" ":lm.gp.translit[p]).join("");
   const expected=truth?plant.all.filter(x=>x.draw<fit.steps).map(x=>x.p):null;
   function lcs(a,b){let x=new Uint16Array(b.length+1),y=new Uint16Array(b.length+1);for(const p of a){y.fill(0);for(let i=0;i<b.length;i++)y[i+1]=p===b[i]?x[i]+1:Math.max(x[i+1],y[i]);[x,y]=[y,x];}return x[b.length];}
   rows.push({page:p.page,...z,text,stats,truth:truth?truth.map(x=>x.p):null,expected,fullPathLCS:expected?lcs(z.plain,expected)/Math.max(z.plain.length,expected.length):null});
 }
 const thresholds={};for(const t of [.5,.9,.99])thresholds[t]={n:rows.reduce((s,x)=>s+x.stats[t].n,0),correct:fit.mode==="original"?null:rows.reduce((s,x)=>s+x.stats[t].correct,0)};
 return {fitMode:fit.mode,scope:fit.scope,seed:fit.seed,key:fit.key,thresholds,meanFullPathLCS:fit.mode==="original"?null:rows.reduce((s,x)=>s+x.fullPathLCS,0)/rows.length,rows};
}
module.exports={decode,experiment};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
 const fit=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));console.log(JSON.stringify(experiment(raw,fit),null,2));
}
