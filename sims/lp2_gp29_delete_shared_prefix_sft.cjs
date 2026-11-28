"use strict";
/**
 * Exact finite-prefix likelihood for strict GP29 repeat rejection + iid
 * post-acceptance deletion. Blind arbitrary common key prefix (bounded beam).
 * Condition on the observed prefix under independent uniform future keys.
 * No deletion-run truncation or candidate alignment.
 * node sims/lp2_gp29_delete_shared_prefix_sft.cjs [control|original] [line|page] [seed] [--independent]
 */
const core=require("./lp2_mod36_shared_prefix_key_sft.cjs");
const lines=require("./lp2_mod36_shared_line_key_sft.cjs");
const M=29,S=29,N=30,STRIDE=60,D=.187,BETA=1-D;
const SAME=M*D/(28+D),DIFF=M/(28+D),MOD=x=>(x+M)%M;
function train(raw){
  const a=core.train(raw),f=a.f.slice(0,M).map(x=>x/(1-a.f[29])),E=new Float64Array(N*M*M);
  // Marginalize native SPACE transitions in the already-trained bigram model.
  const prob=(p,l)=>a.E[(l*36)*36+p];
  for(let l=0;l<N;l++)for(let y=0;y<M;y++)for(let k=0;k<M;k++){
    const p=MOD(y-k),v=l===S?f[p]:prob(p,l)+prob(29,l)*prob(p,29)/(1-prob(29,29));
    E[(l*M+y)*M+k]=v;
  }
  for(let l=0;l<N;l++)for(let k=0;k<M;k++){
    let s=0;for(let y=0;y<M;y++)s+=E[(l*M+y)*M+k];if(Math.abs(s-1)>1e-10)throw Error("prior "+s);
  }
  return {gp:a.gp,held:a.held.map(x=>x.filter(p=>p<M)),E,f};
}
function sender(P,K,n,r){
  let last=-1,i=0,j=0;const out=[],all=[];
  while(out.length<n&&i<P.length&&j<K.length){
    const p=P[i],k=K[j],c=(p+k)%M,draw=j++;
    if(c===last)continue;
    last=c;i++;const q={c,p,k,draw,plain:i-1};all.push(q);
    if(r(1000)>=187)out.push(q);
  }
  if(out.length!==n)throw Error("plant too short");return {C:out.map(z=>z.c),out,all};
}
function track(C){return {C,n:C.length};}
function init(tr){const a=new Float64Array(tr.n*STRIDE+1);a[2*S]=1;return a;}
function q(c,x){return c===S?1:c===x?SAME:DIFF;}
/** @param {{C:number[],n:number}} tr @param {Float64Array} a */
function scores(tr,a,L,lm){
  const {C,n}=tr,{E}=lm,out=new Float64Array(M).fill(a[n*STRIDE]),R=new Float64Array(N),A=new Float64Array(N*M);
  let baseMass=out[0],mass=out[0];
  for(let i=0;i<n;i++){
    const x=C[i],base=i*STRIDE;
    for(let c=0;c<N;c++){
      const j=base+2*c,w=a[j],u=a[j+1];if(!w&&!u)continue;
      const h=1/q(c,x),z=D*DIFF*h,g=(D*(SAME-DIFF)+BETA*M)*h;
      if(w){mass+=w;baseMass+=w*z;if(c!==S)R[c]+=w*(1-z);if(c!==x)A[c*M+x]+=w*g;}
      if(u){mass+=u;if(c===S||L<0)throw Error("bad pending");baseMass+=u*z;out[L]+=u*(1-z);if(c!==x)out[MOD(x-MOD(c-L))]+=u*g;}
    }
  }
  for(let k=0;k<M;k++)out[k]+=baseMass-a[n*STRIDE];
  for(let c=0;c<N;c++){
    const l=c===S||L<0?S:MOD(c-L),e=l*M*M,rr=R[c];
    if(rr)for(let k=0;k<M;k++)out[k]+=rr*E[e+c*M+k];
    for(let x=0;x<M;x++){
      const w=A[c*M+x];if(w)for(let k=0;k<M;k++)out[k]+=w*E[e+x*M+k];
    }
  }
  const mean=out.reduce((s,x)=>s+x,0)/M;
  if(Math.abs(mean-mass)>1e-8||Math.abs(mass-1)>1e-8)throw Error("uniform future invariant "+[mean,mass]);
  return out;
}
function advance(tr,a,L,k,lm,likelihood){
  const {C,n}=tr,{E}=lm,b=new Float64Array(a.length),end=n*STRIDE;b[end]=a[end];
  for(let i=0;i<n;i++){
    const x=C[i],base=i*STRIDE,vis=i+1===n?end:(i+1)*STRIDE+2*x;
    for(let c=0;c<N;c++){
      const j=base+2*c,w=a[j],u=a[j+1];if(!w&&!u)continue;const h=1/q(c,x);
      if(w){
        const l=c===S||L<0?S:MOD(c-L),e=l*M*M+k;
        if(c!==S)b[j+1]+=w*E[e+c*M];
        const wh=w*D*h;
        for(let y=0;y<M;y++)if(y!==c)b[base+2*y]+=wh*(y===x?SAME:DIFF)*E[e+y*M];
        if(x!==c)b[vis]+=w*BETA*M*h*E[e+x*M];
      }
      if(u){
        const p=MOD(c-L),y=(p+k)%M;
        if(y===c)b[j+1]+=u;
        else{b[base+2*y]+=u*D*h*q(y,x);if(y===x)b[vis]+=u*BETA*M*h;}
      }
    }
  }
  const total=b.reduce((s,x)=>s+x,0);
  if(!(total>0)||Math.abs(total-likelihood)>1e-8*Math.max(1,total))throw Error("advance invariant "+[total,likelihood]);
  for(let i=0;i<b.length;i++)b[i]/=total;
  return b;
}
function beamSearch(C,lm,steps,beam){
  const tr=C.map(track);let states=[{K:[],score:0,A:tr.map(init)}],trace=[];
  for(let t=0;t<steps;t++){
    const candidates=[];
    for(let h=0;h<states.length;h++){
      const z=states[h],L=z.K.at(-1)??-1,rs=tr.map((p,j)=>scores(p,z.A[j],L,lm));
      for(let k=0;k<M;k++){let score=z.score;for(let j=0;j<tr.length;j++)score+=Math.log(rs[j][k]);if(Number.isFinite(score))candidates.push({h,k,score,rs});}
    }
    candidates.sort((a,b)=>b.score-a.score||a.h-b.h||a.k-b.k);
    states=candidates.slice(0,beam).map(({h,k,score,rs})=>{const z=states[h],L=z.K.at(-1)??-1;return {K:[...z.K,k],score,A:tr.map((p,j)=>advance(p,z.A[j],L,k,lm,rs[j][k]))};});
    if(!states.length)throw Error("beam extinct");
    trace.push({t:t+1,best:states[0].K,score:states[0].score,runnerUp:states[1]?.score??null});
  }
  return {K:states[0].K,score:states[0].score,trace,final:states.map(({K,score})=>({K,score}))};
}
function likelihood(C,K,lm){
  const tr=track(C);let a=init(tr),L=-1,s=0,curve=[];
  for(const k of K){const r=scores(tr,a,L,lm)[k];if(r<=0)return {score:-Infinity,curve};a=advance(tr,a,L,k,lm,r);L=k;s+=Math.log(r);curve.push(s);}
  let count=a[tr.n*STRIDE]*tr.n;
  for(let i=0;i<tr.n;i++)for(let j=0;j<STRIDE;j++)count+=i*a[i*STRIDE+j];
  return {score:s,curve,count,completed:a[tr.n*STRIDE]};
}
function experiment(raw,options={}){
  const lm=train(raw),r=core.rng(options.seed??3301529),mode=options.mode??"control",scope=options.scope??"line",steps=options.steps??32,beam=options.beam??4,cap=options.cap??80;
  const pages=lines.parse(lm.gp,raw.transcript),K=Array.from({length:6*cap+steps+200},()=>r(M)),fit=[],hold=[],fitIDs=[],holdIDs=[];
  for(let j=0;j<pages.length;j++){
    const p=pages[j],source=lm.held[j%3],a=r(source.length-2500),P=source.slice(a,a+2500);
    let at=0;const tracks=scope==="line"?p.lines:p.lines.length?[p.lines.flat().slice(0,cap)]:[];
    for(let l=0;l<tracks.length;l++){
      const C=tracks[l],key=options.independent?Array.from({length:K.length},()=>r(M)):K,plant=mode==="control"?sender(P.slice(at),key,C.length,r):null;
      if(plant)at+=plant.all.length;
      const row={C:plant?plant.C:C,plant,page:p.page,line:l};
      if(scope==="line"?p.page>=40:j%5===0){hold.push(row);holdIDs.push([p.page,l]);}
      // Frozen line fit: first three printed lines on each p0..39.
      else if(scope!=="line"||l<3){fit.push(row);fitIDs.push([p.page,l]);}
    }
  }
  const t=Date.now(),result=beamSearch(fit.map(x=>x.C),lm,steps,beam);
  function pred(key){
    const rows=hold.map(x=>likelihood(x.C,key,lm)),curve=Array.from({length:steps},(_,i)=>rows.reduce((s,x)=>s+(x.curve[i]??-Infinity),0));
    return {score:rows.reduce((s,x)=>s+x.score,0),curve,expectedObserved:rows.reduce((s,x)=>s+(x.count??0),0),completed:rows.reduce((s,x)=>s+(x.completed??0),0),rows};
  }
  const truth=mode==="control"&&!options.independent?K.slice(0,steps):null,key=result.K,held=pred(key),oracle=truth?pred(truth):null;
  return {mode,scope,seed:options.seed??3301529,steps,beam,cap,independent:!!options.independent,fitIDs,holdIDs,fitScore:result.score,key,truth,acc:truth?key.filter((x,i)=>x===truth[i]).length/steps:null,held,oracle,trace:result.trace,final:result.final,timeMs:Date.now()-t};
}
module.exports={train,sender,track,init,scores,advance,beamSearch,likelihood,experiment,q,M,S,N,STRIDE,D,BETA,MOD};
if(require.main===module){
  const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
  const raw={gp:read("resources/liber-primus/lp2-corpus.json"),transcript:read("resources/liber-primus/lp2-transcription.txt"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
  const scope=process.argv[3]||"line";
  console.log(JSON.stringify(experiment(raw,{mode:process.argv[2]||"control",scope,seed:Number(process.argv[4]||3301529),independent:process.argv.includes("--independent"),steps:scope==="line"?32:64}),null,2));
}
