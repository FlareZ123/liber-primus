"use strict";
/**
 * Conditional, exact finite-state initial-phase information bound for the GP29
 * strict-repeat + independent deletion channel. A perfect oracle reveals the
 * first retained ciphertext and next key phase. Future retained output is
 * conditionally independent of the initial phase given that state.
 * Thus sum_x max_s Pr(X=x|S=s)/q upper-bounds ANY initial-phase estimator
 * from arbitrarily long ciphertext when S is uniform, K known and the model holds.
 */
const Q=29,D=.187,mod=x=>(x%Q+Q)%Q;
function firstRetained(K,m,n=24){
 const q=K.length,N=Q*q;
 if(new Set(K).size<2)throw Error("constant key");
 const dest=new Int32Array(N*Q);
 for(let x=0;x<N;x++){
  const c=Math.floor(x/q),a=x%q;
  for(let p=0;p<Q;p++){
   let j=a,z=mod(p+K[j]);
   while(z===c){j=(j+1)%q;z=mod(p+K[j]);}
   dest[x*Q+p]=z*q+(j+1)%q;
  }
 }
 const F=[];
 for(let s=0;s<q;s++){
  let a=new Float64Array(N),b=new Float64Array(N),row=new Float64Array(N),w=1-D;
  for(let p=0;p<Q;p++)a[mod(p+K[s])*q+(s+1)%q]=m.pi[p];
  for(let k=0;k<n;k++){
   for(let x=0;x<N;x++)row[x]+=w*a[x];
   b.fill(0);
   for(let x=0;x<N;x++){
    const c=Math.floor(x/q),j=x%q,old=mod(c-K[(j+q-1)%q]),v=a[x];
    if(v)for(let p=0;p<Q;p++)b[dest[x*Q+p]]+=v*m.B[old][p];
   }
   [a,b]=[b,a];w*=D;
  }
  F.push(row);
 }
 const tail=D**n;
 const massError=Math.max(...F.map(r=>Math.abs(r.reduce((a,b)=>a+b,0)-(1-tail))));
 if(massError>1e-11)throw Error("mass closure failure");
 let success=0,entropy=0,oracleNoDeletion=0,ambiguous=0,dominantImmediate=0;
 for(let x=0;x<N;x++){
  const col=F.map(row=>row[x]),sum=col.reduce((a,b)=>a+b,0),max=Math.max(...col),s=(x%q+q-1)%q;
  success+=max/q;
  oracleNoDeletion+=col[s]/q;
  if(col[s]===max)dominantImmediate++;
  if(sum>0){
   const H=-col.reduce((a,z)=>z?a+(z/sum)*Math.log2(z/sum):a,0);
   entropy+=sum*H/q;
   if(max/sum<.9)ambiguous+=sum/q;
  }
 }
 return {F,successLower:success,successUpper:Math.min(1,success+tail),errorLower:1-success-tail,entropyBits:entropy,oracleNoDeletionRule:oracleNoDeletion,dominantImmediate,N,ambiguousMassPosteriorBelow90:ambiguous,massError,tail};
}
function analyze(raw,lib,pair,options){
 const m=lib.model(raw,"delete"),K=pair.randomKey(16,options.keySeed),z=pair.plant(m.tests[options.source].slice(options.offset),K,1883,options.deleteSeed);
 const C=z.C,q=K.length,first=z.events.find(e=>e.keep);
 const a=firstRetained(K,m),e=pair.exactChain(K,m);
 let err=0;
 // Independent exactChain marginal consistency over every first glyph and phase.
 for(let c=0;c<Q;c++)for(let s=0;s<q;s++){
  let prob=0;for(let j=0;j<q;j++)prob+=a.F[s][c*q+j];
  err=Math.max(err,Math.abs(prob-Math.exp(e.score([c],s).fit)));
 }
 if(err>1e-11)throw Error("first-retained marginal mismatch");
 const x=first.c*q+(first.j+1)%q,col=a.F.map(row=>row[x]),sum=col.reduce((a,b)=>a+b,0);
 const oraclePosterior=col.map(y=>y/sum);
 const checkpoints=[1,4,16,64,256,1479,1883];
 const posterior=checkpoints.map(n=>{
  const L=K.map((_,s)=>e.score(C.slice(0,n),s).fit*n),mx=Math.max(...L);
  const w=L.map(x=>Math.exp(x-mx)),sum=w.reduce((a,b)=>a+b,0),pr=w.map(x=>x/sum);
  return {n,bestPhase:pr.indexOf(Math.max(...pr)),truthPosterior:pr[0],maxPosterior:Math.max(...pr),entropyBits:-pr.reduce((a,p)=>p?a+p*Math.log2(p):a,0),posterior:pr};
 });
 const {F,...bound}=a;
 return {options,K,firstAcceptedEvents:z.events.slice(0,z.events.findIndex(e=>e.keep)+1),firstRetainedState:x,bound,firstMarginalMaxAbsError:err,oraclePosterior,posterior};
}
module.exports={firstRetained,analyze};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const lib=require("./lp2_alt_periodic_exact_map_sft.cjs"),pair=require("./lp2_alt29_deletion_pairmix_blind_key_sft.cjs");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};
 const cfg=JSON.parse(read("im-results/lp2-alt29-deletion-pairmix-holdout-config.json"));
 console.log(JSON.stringify(cfg.controls.map(o=>analyze(raw,lib,pair,o)),null,2));
}
