"use strict";
// Exact model-conditional oracle-aligned path weights and side-information bound.
const A=(x,m)=>{if(!x)throw Error(m)}, mod=(x,M)=>(x%M+M)%M, LN2=Math.log(2);
function choices(event,K,m){
 const M=m.mod;
 const cs=event.keep?[event.c]:m.mode==="silent"?Array.from({length:M-29},(_,i)=>i+29):Array.from({length:M},(_,i)=>i);
 return cs.flatMap(c=>{const p=mod(c-K[event.j%K.length],M);return p<m.P?[{c,p}]:[]});
}
function edge(prev,c,K,m,from,to){
 if(prev===c.c)return false;
 for(let j=from+1;j<to;j++)if(mod(c.p+K[j%K.length],m.mod)!==prev)return false;
 return true;
}
function exact(events,K,m,validateTruth=true){
 const M=m.mod,N=events.length;A(N>0&&events[0].j===0&&events.at(-1).keep,"invalid observed prefix");
 let W=new Float64Array(M),U=new Float64Array(M),V=new Float64Array(M).fill(-Infinity),count=Array(M).fill(0n),logZ=0,truthLog=0,priorChoices=[];
 let prevEvent=null;
 for(let t=0;t<N;t++){
   const e=events[t],cs=choices(e,K,m),w=new Float64Array(M),u=new Float64Array(M),v=new Float64Array(M).fill(-Infinity),nc=Array(M).fill(0n);
   if(t===0){
     for(const x of cs){const a=m.pi[x.p];w[x.c]=a;u[x.c]=a*Math.log(a);v[x.c]=Math.log(a);nc[x.c]=1n;}
   }else{
     for(const x of cs)for(const y of priorChoices){
       if(!W[y.c]||!edge(y.c,x,K,m,prevEvent.j,e.j))continue;
       const p=m.B[y.p][x.p],lp=Math.log(p);
       w[x.c]+=W[y.c]*p;u[x.c]+=p*(U[y.c]+W[y.c]*lp);
       v[x.c]=Math.max(v[x.c],V[y.c]+lp);nc[x.c]+=count[y.c];
     }
   }
   const z=w.reduce((a,b)=>a+b,0);A(z>0,"empty oracle support at "+t);logZ+=Math.log(z);
   for(let c=0;c<M;c++){w[c]/=z;u[c]/=z;}
   if(validateTruth){
     const truth=cs.find(x=>x.c===e.c&&x.p===e.p);A(truth,"truth omitted");
     A(t===0||edge(prevEvent.c,truth,K,m,prevEvent.j,e.j),"truth clock disagreement");
     truthLog+=Math.log(t===0?m.pi[e.p]:m.B[prevEvent.p][e.p]);
   }
   [W,U,V,count]=[w,u,v,nc];priorChoices=cs;prevEvent=e;
 }
 const best=Math.max(...V),expectLog=U.reduce((a,b)=>a+b,0),nPaths=count.reduce((a,b)=>a+b,0n);
 const binary=nPaths.toString(2),head=Number.parseInt(binary.slice(0,Math.min(53,binary.length)),2),logCount=Math.log2(head)+Math.max(0,binary.length-53);
 const Hinf=(logZ-best)/LN2,H=(logZ-expectLog)/LN2;
 A(Hinf>=-1e-7&&H>=Hinf-1e-7&&H<=logCount+1e-7,"entropy ordering");
 const visible=events.filter(e=>e.keep).length,hidden=N-visible;
 const budgets=[2048,Math.ceil(512*Math.log2(60))].map(bits=>({bits,conditionalSuccessLog2Upper:Math.min(0,bits-Hinf),conditionalSuccessLog10Upper:Math.min(0,bits-Hinf)*Math.log10(2)}));
 return {N,visible,hidden,rawDraws:events.at(-1).j+1,rejectedDraws:events.at(-1).j+1-N,logZ,bestLogPath:best,truthLogPath:validateTruth?truthLog:null,truthPosteriorBits:validateTruth?(logZ-truthLog)/LN2:null,minEntropyBits:Hinf,shannonEntropyBits:H,log2CompatiblePaths:logCount,pathsDecimalDigits:nPaths.toString().length,budgets};
}
function brute(events,K,m){
 let Z=0,best=0,Wlog=0,count=0;const powers=[1.1,2,4].map(alpha=>({alpha,sum:0}));
 function walk(t,prev,weight){
   if(t===events.length){Z+=weight;best=Math.max(best,weight);Wlog+=weight*Math.log(weight);for(const z of powers)z.sum+=weight**z.alpha;count++;return;}
   for(const x of choices(events[t],K,m)){
     if(t>0&&!edge(prev.c,x,K,m,events[t-1].j,events[t].j))continue;
     walk(t+1,x,weight*(t===0?m.pi[x.p]:m.B[prev.p][x.p]));
   }
 }
 walk(0,null,1);
 return {Hinf:Math.log2(Z/best),H:(Math.log(Z)-Wlog/Z)/LN2,count,powers};
}
function check(base,m,K){
 let n=0;
 // Actual small accepted prefixes, limiting hidden symbols so exhaustive
 // enumeration stays finite; no alternate clock or path scoring.
 for(let s=1;s<=30;s++){
   const P=Array.from({length:200},(_,i)=>(i*i+s*7+i*s)%m.P),z=base.sender(P,K,m,3,s*197);
   if(z.events.filter(x=>!x.keep).length>3)continue;
   const z0=z,a=exact(z.events,K,m),b=brute(z.events,K,m);
   A(Math.abs(a.minEntropyBits-b.Hinf)<1e-9&&Math.abs(a.shannonEntropyBits-b.H)<1e-9&&Math.abs(a.log2CompatiblePaths-Math.log2(b.count))<1e-9,"tiny oracle mismatch");for(const z of b.powers)A(Math.abs(powerPartition(z0.events,K,m,z.alpha)-Math.log(z.sum))<1e-9,"tiny Renyi mismatch");n++;
 }
 return n;
}

// Hölder top-M mass bound for every alpha>1. This is exact weighted
// forward evaluation on the same oracle lattice, not an extra prior fit.
function powerPartition(events,K,m,alpha){
 let w=new Float64Array(m.mod),logZ=0,prev=[];
 const pi=Float64Array.from(m.pi,x=>x**alpha),B=m.B.map(row=>Float64Array.from(row,x=>x**alpha));
 for(let t=0;t<events.length;t++){
   const e=events[t],cs=choices(e,K,m),next=new Float64Array(m.mod);
   if(t===0){for(const x of cs)next[x.c]=pi[x.p];}
   else for(const x of cs)for(const y of prev)if(w[y.c]&&edge(y.c,x,K,m,events[t-1].j,e.j))next[x.c]+=w[y.c]*B[y.p][x.p];
   const z=next.reduce((a,b)=>a+b,0);A(z>0,"power partition zero");logZ+=Math.log(z);
   for(let c=0;c<next.length;c++)next[c]/=z;w=next;prev=cs;
 }
 return logZ;
}
function renyi(events,K,m,base){
 const alphas=[1.01,1.02,1.05,1.1,1.2,1.3,1.5,2,3,4,8,16];
 const rows=alphas.map(alpha=>{
   const logZalpha=powerPartition(events,K,m,alpha),logPower=(logZalpha-alpha*base.logZ)/LN2;
   const H=logPower/(1-alpha);
   A(H>=base.minEntropyBits-1e-5&&H<=base.shannonEntropyBits+1e-5,"Renyi ordering");
   return {alpha,entropyBits:H,logPower};
 });
 const budgets=base.budgets.map(b=>{
   let best={alpha:"infinity",log2Upper:b.conditionalSuccessLog2Upper};
   for(const z of rows){const log2Upper=Math.min(0,(1-1/z.alpha)*(b.bits-z.entropyBits));if(log2Upper<best.log2Upper)best={alpha:z.alpha,log2Upper};}
   return {bits:b.bits,...best,log10Upper:best.log2Upper*Math.log10(2)};
 });
 const requiredBits=[.5,.95,.99].map(success=>({success,lower:Math.max(base.minEntropyBits+Math.log2(success),...rows.map(z=>z.entropyBits+Math.log2(success)/(1-1/z.alpha)))}));
 return {rows,budgets,requiredBits};
}

function run(raw,base,config){
 const nums=[3299,3298,3296,3294,3288,3278,3258,3222,3152,3038,2838,2472,1820,708,1206,4516],rows=[],checks=[];
 for(const mode of ["delete","silent"]){
   const m=base.model(raw,mode),K=nums.map(x=>x%m.mod);checks.push({mode,K,count:check(base,m,K)});
   for(const source of ["gibran","emerson","shakespeare"]){
     const offset=config.sourceOffsets[source],seed=config.seeds[source];
     // Same deterministic plant prefix at each length. Do not replace a
     // preregistered donor offset if its remaining text is insufficient.
     for(const visible of [1883,12956]){
       let z;try{z=base.sender(m.tests[source].slice(offset),K,m,visible,seed);}
       catch(e){if(e.message!=="plant too short")throw e;rows.push({mode,source,offset,seed,K,visible,availablePlaintext:m.tests[source].length-offset,unavailable:"plant too short"});continue;}
       const result=exact(z.events,K,m);rows.push({mode,source,offset,seed,K,...result,renyi:renyi(z.events,K,m,result)});
     }
   }
 }
 return {checks,rows};
}
module.exports={exact,brute,choices,edge,check,run,powerPartition,renyi};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};
 console.log(JSON.stringify(run(raw,require("./lp2_alt_periodic_exact_map_sft.cjs"),JSON.parse(read("im-results/lp2-erasure-oracle-minentropy-config.json"))),null,2));
}
