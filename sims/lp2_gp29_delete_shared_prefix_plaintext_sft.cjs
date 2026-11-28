"use strict";
/** Exact finite-known-prefix posterior and replay for GP29 deletion. */
const core=require("./lp2_gp29_delete_shared_prefix_sft.cjs");
const rng=require("./lp2_mod36_shared_prefix_key_sft.cjs").rng;
const lines=require("./lp2_mod36_shared_line_key_sft.cjs");
const {M,S,STRIDE,D,BETA,MOD,q}=core;
function transitions(tr,state,L,k,lm,visit){
 const end=tr.n*STRIDE;
 if(state===end){visit(end,1,-1,-1,-1);return;}
 const i=Math.floor(state/STRIDE),c=(state%STRIDE)>>1,pending=state&1,x=tr.C[i],h=1/q(c,x),base=i*STRIDE,vis=i+1===tr.n?end:(i+1)*STRIDE+2*x;
 function emit(p,y,w){
   if(y===c){visit(base+2*c+1,w,p,y,0);return;}
   visit(base+2*y,w*D*h*q(y,x),p,y,1);
   if(y===x)visit(vis,w*BETA*M*h,p,y,2);
 }
 if(pending){const p=MOD(c-L);emit(p,(p+k)%M,1);return;}
 const l=c===S||L<0?S:MOD(c-L),e=l*M*M+k;
 for(let y=0;y<M;y++){const w=lm.E[e+y*M];if(w)emit(MOD(y-k),y,w);}
}
function decode(C,K,lm){
 const tr=core.track(C),n=tr.n,N=n*STRIDE+1,T=K.length,F=[core.init(tr)],Z=[],backs=[],modes=Array.from({length:n},()=>new Float64Array(M));
 let v=new Float64Array(N).fill(-Infinity);v[2*S]=0;
 for(let t=0;t<T;t++){
   const L=t?K[t-1]:-1,k=K[t],a=F[t],b=new Float64Array(N),nv=new Float64Array(N).fill(-Infinity),prev=new Int32Array(N).fill(-1),pp=new Int8Array(N).fill(-1),cc=new Int8Array(N).fill(-1),kind=new Int8Array(N).fill(-1);
   for(let state=0;state<N;state++)if(a[state]||Number.isFinite(v[state]))transitions(tr,state,L,k,lm,(to,w,p,c,flag)=>{
       b[to]+=a[state]*w;const z=v[state]+Math.log(w);if(z>nv[to]){nv[to]=z;prev[to]=state;pp[to]=p;cc[to]=c;kind[to]=flag;}
   });
   const z=b.reduce((s,x)=>s+x,0);if(!(z>0))throw Error("impossible key prefix");
   for(let i=0;i<N;i++)b[i]/=z;Z.push(z);F.push(b);v=nv;backs.push({prev,pp,cc,kind});
 }
 let B=new Float64Array(N).fill(1),maxErr=0;
 for(let t=T-1;t>=0;t--){
   const L=t?K[t-1]:-1,k=K[t],a=F[t],b=new Float64Array(N),z=Z[t];
   for(let state=0;state<N;state++)if(a[state])transitions(tr,state,L,k,lm,(to,w,p,c,flag)=>{
       const f=w*B[to]/z;b[state]+=f;if(flag===2)modes[Math.floor(state/STRIDE)][p]+=a[state]*f;
   });
   maxErr=Math.max(maxErr,Math.abs(a.reduce((s,x,i)=>s+x*b[i],0)-1));B=b;
 }
 let state=0;for(let i=1;i<N;i++)if(v[i]>v[state])state=i;
 const pathScore=v[state],events=[];
 for(let t=T-1;t>=0;t--){
   const {prev,pp,cc,kind}=backs[t],p=pp[state],c=cc[state],flag=kind[state];if(prev[state]<0)throw Error("broken path");
   if(flag>=0)events.push({draw:t,p,c,flag});state=prev[state];
 }
 events.reverse();let last=-1,pending=null,visible=[],plain=[];
 for(const e of events){
   if(pending!==null&&e.p!==pending)throw Error("pending changed");const c=(e.p+K[e.draw])%M;if(c!==e.c)throw Error("cipher mismatch");
   if(c===last){if(e.flag!==0)throw Error("repeat accepted");pending=e.p;continue;}
   if(e.flag!==1&&e.flag!==2)throw Error("invalid deletion/retention flag");
   pending=null;last=c;plain.push(e.p);if(e.flag===2)visible.push(c);
 }
 if(visible.join(",")!==C.slice(0,visible.length).join(","))throw Error("cipher replay");
 const posterior=modes.map(m=>{const coverage=m.reduce((s,x)=>s+x,0);let p=0;for(let i=1;i<M;i++)if(m[i]>m[p])p=i;return {p,coverage,confidence:m[p],conditional:coverage?m[p]/coverage:0};});
 const score=Z.reduce((s,x)=>s+Math.log(x),0),test=core.likelihood(C,K,lm).score;
 if(maxErr>1e-8||posterior.some(x=>x.coverage>1+1e-8)||Math.abs(score-test)>1e-8)throw Error("posterior invariant");
 return {score,pathScore,events,plain,visible,posterior,maxErr,replay:true};
}
function lcs(a,b){let x=new Uint16Array(b.length+1),y=new Uint16Array(b.length+1);for(const p of a){y.fill(0);for(let i=0;i<b.length;i++)y[i+1]=p===b[i]?x[i]+1:Math.max(x[i+1],y[i]);[x,y]=[y,x];}return x[b.length];}
function experiment(raw,fit){
 const lm=core.train(raw),r=rng(fit.seed),pages=lines.parse(lm.gp,raw.transcript),K=Array.from({length:6*fit.cap+fit.steps+200},()=>r(M)),rows=[];
 for(let j=0;j<pages.length;j++){
   const p=pages[j],source=lm.held[j%3],a=r(source.length-2500),P=source.slice(a,a+2500);
   let at=0;const tracks=fit.scope==="line"?p.lines:[p.lines.flat().slice(0,fit.cap)];
   for(let l=0;l<tracks.length;l++){
     const C=tracks[l],key=fit.independent?Array.from({length:K.length},()=>r(M)):K,plant=fit.mode==="control"?core.sender(P.slice(at),key,C.length,r):null;
     if(plant)at+=plant.all.length;
     if(!fit.holdIDs.some(([page,line])=>page===p.page&&line===l))continue;
     const z=decode(plant?plant.C:C,fit.key,lm),truth=plant?.out??null,stats={};
     for(const threshold of [.5,.9,.99]){const use=z.posterior.map((v,i)=>({v,i})).filter(x=>x.v.confidence>=threshold);stats[threshold]={n:use.length,correct:truth?use.filter(x=>x.v.p===truth[x.i].p).length:null};}
     const expected=truth?plant.all.filter(x=>x.draw<fit.steps).map(x=>x.p):null;
     rows.push({page:p.page,line:l,...z,text:z.plain.map(p=>lm.gp.translit[p]).join(""),stats,truth:truth?truth.map(x=>x.p):null,expected,fullPathLCS:expected?lcs(z.plain,expected)/Math.max(z.plain.length,expected.length):null});
   }
 }
 const thresholds={};for(const t of [.5,.9,.99])thresholds[t]={n:rows.reduce((s,x)=>s+x.stats[t].n,0),correct:fit.mode==="original"?null:rows.reduce((s,x)=>s+x.stats[t].correct,0)};
 return {fitMode:fit.mode,scope:fit.scope,seed:fit.seed,key:fit.key,thresholds,meanFullPathLCS:fit.mode==="original"?null:rows.reduce((s,x)=>s+x.fullPathLCS,0)/rows.length,rows};
}
module.exports={decode,experiment};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),transcript:read("resources/liber-primus/lp2-transcription.txt"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
 const fit=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));console.log(JSON.stringify(experiment(raw,fit),null,2));
}
