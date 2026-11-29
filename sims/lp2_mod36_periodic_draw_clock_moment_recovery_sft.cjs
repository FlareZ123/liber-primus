"use strict";
/** Blind periodic draw-clock mod36 key recovery via sparse direct-edge moments.
 * The moment dictionary is approximate (hidden and retry transitions omitted);
 * shortlist candidates are scored using the exact full first-hit likelihood.
 * No truth or held-out ciphertext is used to fit the cycle.
 */
const M=36,V=29,A=30,D=V*V;
const mod=x=>(x+M)%M;
function rng(s){return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n;};}
/** @param {{pi:number[],P:number[][]}} LM */
function dictionary(LM){
 const cols=[],visibility=[];
 for(let k=0;k<M;k++)for(let l=0;l<M;l++){
  const a=new Float64Array(D);let z=0;
  for(let x=0;x<V;x++)for(let y=0;y<V;y++)if(x!==y){
   const p=mod(x-k),q=mod(y-l);
   if(p<A&&q<A){a[x*V+y]=LM.pi[p]*LM.P[p][q];z+=a[x*V+y];}
  }
  if(!(z>0))throw Error("zero visible pair mass");
  for(let i=0;i<D;i++)a[i]/=z;
  cols.push(a);visibility.push(z);
 }
 return {cols,visibility};
}
/** @param {number[]} C @param {number} q @param {{cols:Float64Array[],visibility:number[]}} dict */
function sparseMoments(C,q,dict){
 const cnt=new Float64Array(D),row=new Float64Array(V),col=new Float64Array(V);let N=0;
 for(let i=1;i<C.length;i++){
  const a=C[i-1],b=C[i];if(a===b)continue;
  cnt[a*V+b]++;row[a]++;col[b]++;N++;
 }
 const base=new Float64Array(D);let z=0;
 for(let x=0;x<V;x++)for(let y=0;y<V;y++)if(x!==y){base[x*V+y]=(row[x]+1)*(col[y]+1);z+=base[x*V+y];}
 for(let i=0;i<D;i++)base[i]/=z;
 const ids=[-1],weights=[1],p=base.slice(),r=new Float64Array(D),get=i=>i===-1?base:dict.cols[i];
 function rebuild(){p.fill(0);for(let j=0;j<ids.length;j++){const a=get(ids[j]),w=weights[j];for(let i=0;i<D;i++)p[i]+=w*a[i];}}
 function em(iters){
  for(let it=0;it<iters;it++){
   for(let i=0;i<D;i++)r[i]=cnt[i]?cnt[i]/p[i]:0;
   let max=0;
   for(let j=0;j<ids.length;j++){
    const a=get(ids[j]);let s=0;
    for(let i=0;i<D;i++)s+=a[i]*r[i];
    const w=weights[j]*s/N;max=Math.max(max,Math.abs(w-weights[j]));weights[j]=w;
   }
   rebuild();if(max<1e-8)break;
  }
 }
 for(let t=0;t<3*q;t++){
  for(let i=0;i<D;i++)r[i]=cnt[i]?cnt[i]/p[i]:0;
  let best=-1,bs=-Infinity;
  for(let j=0;j<dict.cols.length;j++){
   if(ids.includes(j))continue;const a=dict.cols[j];let s=0;
   for(let i=0;i<D;i++)s+=a[i]*r[i];
   if(s>bs){bs=s;best=j;}
  }
  if(bs<=N+1e-5)break;
  const a=dict.cols[best];let lo=0,hi=.95;
  for(let it=0;it<35;it++){
   const x=(lo+hi)/2;let der=0;
   for(let i=0;i<D;i++)if(cnt[i])der+=cnt[i]*(a[i]-p[i])/((1-x)*p[i]+x*a[i]);
   if(der>0)lo=x;else hi=x;
  }
  const x=(lo+hi)/2;for(let j=0;j<weights.length;j++)weights[j]*=1-x;
  ids.push(best);weights.push(x);rebuild();em(100);
 }
 em(500);
 const fit=ids.map((id,i)=>({id,edge:id<0?null:[Math.floor(id/M),id%M],w:weights[i]})).sort((a,b)=>b.w-a.w);
 const scaled=new Float64Array(M*M);let sum=0;
 for(const x of fit)if(x.id>=0){scaled[x.id]=x.w/dict.visibility[x.id];sum+=scaled[x.id];}
 if(sum)for(let i=0;i<scaled.length;i++)scaled[i]*=q/sum;
 return {fit,scaled,ll:cnt.reduce((s,n,i)=>s+(n?n*Math.log(p[i]):0),0),offDiagonal:N};
}
function canonical(K){let best=K.slice();for(let i=1;i<K.length;i++){const a=K.slice(i).concat(K.slice(0,i));for(let j=0;j<K.length;j++){if(a[j]===best[j])continue;if(a[j]<best[j])best=a;break;}}return best;}
function cycleScore(K,r){const c=new Uint8Array(M*M);let z=0;for(let j=0;j<K.length;j++){const id=K[j]*M+K[(j+1)%K.length];z+=2*r[id]-2*c[id]++-1;}return z;}
/** Multiset of q directed edges with smallest unconstrained squared error. */
function roundedEdges(r,q){
 const c=new Uint8Array(M*M);
 for(let j=0;j<q;j++){let k=0,s=-Infinity;for(let i=0;i<c.length;i++){const a=2*r[i]-2*c[i]-1;if(a>s){s=a;k=i;}}c[k]++;}
 return c;
}
/** Exact Eulerian reconstruction of one selected multigraph, capped only in output count. */
function euler(c,q,cap=64){
 const balance=new Int8Array(M);let start=M;
 for(let i=0;i<c.length;i++)if(c[i]){const a=Math.floor(i/M),b=i%M;balance[a]+=c[i];balance[b]-=c[i];start=Math.min(start,a,b);}
 if(balance.some(x=>x!==0)||start===M)return {cycles:[],balanced:false,capped:false};
 const out=new Map(),path=[start],left=c.slice();let capped=false;
 function visit(a,d){
  if(out.size>=cap){capped=true;return;}
  if(d===q){if(a===start){const k=canonical(path.slice(0,-1));out.set(k.join(","),k);}return;}
  for(let b=0;b<M;b++){const id=a*M+b;if(!left[id])continue;left[id]--;path.push(b);visit(b,d+1);path.pop();left[id]++;if(capped)return;}
 }
 visit(start,0);return {cycles:[...out.values()],balanced:true,capped};
}
/** Approximate cycle shortlist; penalize repeated edges by exact incremental squared error. */
function beamCycles(r,q,{width=128,cap=24}={}){
 const result=new Map(),put=K=>{const k=canonical(K);if(new Set(k).size<2)return;result.set(k.join(","),{K:k,score:cycleScore(k,r)});};
 const rounded=euler(roundedEdges(r,q),q);for(const k of rounded.cycles)put(k);
 for(let start=0;start<M;start++){
  let beam=[{K:[start],e:[],s:0}];
  for(let t=1;t<q;t++){
   const next=[];
   for(const b of beam){
    const a=b.K.at(-1);
    for(let k=start;k<M;k++){
     const id=a*M+k,n=b.e.reduce((s,x)=>s+(x===id),0);
     let s=b.s+2*r[id]-2*n-1;
     // On last extension include exact closing edge (and its repeat penalty).
     if(t===q-1){const close=k*M+start,m=b.e.reduce((s,x)=>s+(x===close),0)+(id===close?1:0);s+=2*r[close]-2*m-1;}
     next.push({K:b.K.concat(k),e:b.e.concat(id),s});
    }
   }
   next.sort((a,b)=>b.s-a.s);beam=next.slice(0,width);
  }
  for(const b of beam.slice(0,cap))put(b.K);
 }
 const ranked=[...result.values()].sort((a,b)=>b.score-a.score||a.K.join(",").localeCompare(b.K.join(",")));
 return {cycles:ranked.slice(0,cap),rounded:{balanced:rounded.balanced,cycles:rounded.cycles,capped:rounded.capped},generated:result.size};
}
/** Core kernel accepts arbitrary nonconstant cycles; evaluate phase mixture without rebuilding. */
function evaluate(core,LM,C,K,cut,full=false){
 const model=core.kernel(K,LM);
 const q=K.length,init=Float64Array.from(model.initial);
 // Rotation-equivalent scoring: first-hit initial vector for every origin.
 // The core optional 'initials' extension gives all origins with same state labels.
 if(model.initials){init.fill(0);for(const a of model.initials)for(let i=0;i<a.length;i++)init[i]+=a[i]/q;}
 const m={...model,initial:init},fit=core.forward(C.slice(0,cut),m);
 if(!full)return {K,fit:fit.ll,prefix:fit.prefix};
 const f=core.forward(C,m),post=core.posterior(C,m);
 return {K,fit:fit.ll,held:f.ll-fit.ll,full:f.ll,prefix:f.prefix,posterior:post};
}
function recover(core,LM,C,q,cut,dict,{width=128,cap=24}={}){
 const m=sparseMoments(C.slice(0,cut),q,dict),b=beamCycles(m.scaled,q,{width,cap});
 const rows=b.cycles.map(x=>({...evaluate(core,LM,C,x.K,cut),momentScore:x.score}));
 rows.sort((a,b)=>b.fit-a.fit||b.prefix-a.prefix);if(!rows.length)throw Error("no nonconstant cycle candidate");
 const best=rows[0],out=evaluate(core,LM,C,best.K,cut,true);
 return {fit:m.fit,scaled:Array.from(m.scaled),offDiagonal:m.offDiagonal,momentLL:m.ll,rounded:b.rounded,generated:b.generated,rows,best:out};
}
module.exports={dictionary,sparseMoments,canonical,cycleScore,roundedEdges,euler,beamCycles,evaluate,recover,rng};
if(typeof require!=="undefined"&&require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const core=require("./lp2_mod36_period2_draw_clock_exact_sft.cjs"),gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
 const LM=core.language(gp,["gibran_prophet_58585.txt","emerson_essays_2944.txt","shakespeare_first300k.txt"].map(f=>read("resources/control/"+f)));
 const q=Number(process.argv[2]||8),d=Number(process.argv[3]||0),seed=Number(process.argv[4]||3301171),cut=9640,n=12956;
 const R=rng(seed),K=seed===3301173&&q===13?[4,1,2,4,5,6,4,7,8,4,9,10,11]:Array.from({length:q},()=>R(M)),C=process.argv[3]==="original"?gp.pages.slice(0,56).flatMap(p=>p.indices):core.plant(LM.tests[d],K,n).C;
 const out=recover(core,LM,C,q,cut,dictionary(LM));
 console.log(JSON.stringify({q,d,seed,truth:process.argv[3]==="original"?null:K,...out},null,2));
}
