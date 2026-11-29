"use strict";
/**
 * Blind GP29 periodic key recovery under strict repeat rejection + independent deletion.
 * Stage 1: stationary pair-mixture annealing, retaining actual native Markov
 * structure and all short latent phase skips. Stage 2: ordered forward-HMM
 * local search. Stage 3: exact accepted-state geometric deletion closure
 * (certified numerical tail), then the existing uncapped strict MAP receiver.
 * The first two stages are heuristics, not an all-key exclusion.
 */
const Q=29,D=.187,R=1/29,G=5,mod=x=>(x%Q+Q)%Q;
const shift=Array.from({length:Q},(_,k)=>Array.from({length:Q},(_,x)=>mod(x-k)));
function rng(seed){let s=seed>>>0;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
function randomKey(q,seed){const r=rng(seed);return Array.from({length:q},()=>Math.floor(r()*Q))}
function match(K,L){return Math.max(...K.map((_,s)=>K.filter((k,i)=>k===L[(i+s)%K.length]).length))}
function plant(P,K,length,seed){
 const r=rng(seed),q=K.length,C=[],events=[];let j=0,prev=-1;
 for(let p of P){while(mod(p+K[j%q])===prev)j++;const c=mod(p+K[j%q]),keep=r()>=D;events.push({p,c,j,keep});j++;prev=c;if(keep){C.push(c);if(C.length===length)break}}
 if(C.length!==length)throw Error("short native plant");return {C,events,full:events.map(x=>x.p),retained:events.filter(x=>x.keep).map(x=>x.p)}
}
/** @param {{pi:Float64Array,B:Float64Array[]}} model */
function approximate(model,q){
 const {pi,B}=model,v=(1-R)*(1-D),h=(1-R)*D,skip=R+h,L=[];
 let M=B.map(row=>Array.from(row));
 for(let g=1;g<=G;g++){
   L.push(Float64Array.from(M.flat(),x=>v*x/(1-skip**G)));
   M=M.map(row=>row.map((x,j)=>R*x+h*row.reduce((a,u,k)=>a+u*B[k][j],0)));
 }
 const atom=Array.from({length:G},(_,g)=>Array.from({length:Q*Q},(_,ab)=>{
   const a=Math.floor(ab/Q),b=ab%Q;
   return Float64Array.from({length:Q*Q},(_,xy)=>{const x=shift[a][Math.floor(xy/Q)],y=shift[b][xy%Q];return pi[x]*L[g][x*Q+y]/q})
 }));
 const edges=Array.from({length:q},(_,s)=>Array.from({length:G},(_,g)=>({s,t:(s+g+1)%q,g}))).flat();
 const adj=Array.from({length:q},(_,s)=>edges.flatMap((e,i)=>e.s===s||e.t===s?[i]:[]));
 function forward(C,K){
   let a=new Float64Array(q),b=new Float64Array(q),s=0,LL=0;const sh=K.map(k=>shift[k]);
   for(let j=0;j<q;j++){a[j]=pi[sh[j][C[0]]]/q;s+=a[j]}
   LL=Math.log(s);for(let j=0;j<q;j++)a[j]/=s;
   for(let i=1;i<C.length;i++){
     b.fill(0);const x=C[i-1],y=C[i];s=0;
     for(let j=0;j<q;j++){const u=sh[j][x]*Q,w=a[j];for(let g=0;g<G;g++){const t=(j+g+1)%q;b[t]+=w*L[g][u+sh[t][y]]}}
     for(let j=0;j<q;j++)s+=b[j];LL+=Math.log(s);
     for(let j=0;j<q;j++)b[j]/=s;[a,b]=[b,a];
   }
   return LL
 }
 function anneal(C,seed,iterations=20000){
   const hist=new Int32Array(Q*Q);for(let i=1;i<C.length;i++)hist[C[i-1]*Q+C[i]]++;
   const used=Array.from(hist.entries()).filter(([i,n])=>n>0),rand=rng(seed);
   let K=Array.from({length:q},()=>Math.floor(rand()*Q)),J=new Float64Array(Q*Q),A=new Float64Array(Q*Q);
   for(let {s,t,g}of edges){const a=atom[g][K[s]*Q+K[t]];for(let i=0;i<J.length;i++)J[i]+=a[i]}
   const score=X=>{let z=0;for(let [i,n]of used)z+=n*Math.log(Math.max(X[i],1e-50));return z};
   let ll=score(J),best=ll,bestK=K.slice(),accepted=0;const flags=new Uint8Array(edges.length);
   for(let it=0;it<iterations;it++){
     const s=Math.floor(rand()*q),t=Math.floor(rand()*q),u=rand(),P=K.slice();
     if(u<.62)P[s]=Math.floor(rand()*Q);
     else if(u<.87)[P[s],P[t]]=[P[t],P[s]];
     else if(u<.95){const lo=Math.min(s,t),hi=Math.max(s,t);for(let i=lo;i<=hi;i++)P[i]=K[hi-i+lo]}
     else {const k=P.splice(s,1)[0];P.splice(t,0,k)}
     const changes=[];for(let i=0;i<q;i++)if(P[i]!==K[i])changes.push(i);
     if(!changes.length)continue;
     A.set(J);flags.fill(0);
     for(let i of changes)for(let j of adj[i])if(!flags[j]){
       flags[j]=1;const e=edges[j],o=atom[e.g][K[e.s]*Q+K[e.t]],a=atom[e.g][P[e.s]*Q+P[e.t]];
       for(let k=0;k<A.length;k++)A[k]+=a[k]-o[k];
     }
     const v=score(A),temp=4*(.025**(it/iterations));
     if(v>=ll||rand()<Math.exp((v-ll)/temp)){
       [J,A]=[A,J];K=P;ll=v;accepted++;
       if(ll>best){best=ll;bestK=K.slice()}
     }
   }
   // Rebuild selected mixture independently; no incremental drift credit.
   const J2=new Float64Array(Q*Q);for(let {s,t,g}of edges){const a=atom[g][bestK[s]*Q+bestK[t]];for(let i=0;i<J2.length;i++)J2[i]+=a[i]}
   if(Math.abs(score(J2)-best)>1e-5)throw Error("pair-mixture drift");
   return {K:bestK,score:best,accepted}
 }
 function coordinate(C,initial,seed,sweeps=6){
   let K=initial.slice(),ll=forward(C,K),calls=1;const rand=rng(seed),history=[];
   for(let i=0;i<sweeps;i++){
     const order=Array.from({length:q},(_,j)=>j);
     for(let j=q-1;j>0;j--){let t=Math.floor(rand()*(j+1));[order[j],order[t]]=[order[t],order[j]]}
     let changed=0;
     for(let j of order){
       const old=K[j];let best=old;
       for(let k=0;k<Q;k++){if(k===old)continue;K[j]=k;const z=forward(C,K);calls++;if(z>ll+1e-10){ll=z;best=k}}
       K[j]=best;changed+=Number(best!==old);
     }
     // A cycle can have the right multiset but an incorrect ordering;
     // a single-shift move cannot repair it without temporary duplication.
     let bestK=null,bestLL=ll;
     for(let s=0;s<q;s++)for(let t=s+1;t<q;t++){
       if(K[s]===K[t])continue;
       const P=K.slice();[P[s],P[t]]=[P[t],P[s]];
       const z=forward(C,P);calls++;if(z>bestLL+1e-10){bestLL=z;bestK=P}
     }
     if(!changed&&!bestK){
       for(let s=0;s<q;s++)for(let t=0;t<q;t++)if(s!==t){
         const P=K.slice(),k=P.splice(s,1)[0];P.splice(t,0,k);
         const z=forward(C,P);calls++;if(z>bestLL+1e-10){bestLL=z;bestK=P}
       }
     }
     if(bestK){K=bestK;ll=bestLL;changed++}
     history.push({ll:ll/C.length,changed});if(!changed)break;
   }
   return {K,ll:ll/C.length,calls,history}
 }
 return {forward,anneal,coordinate,tail:skip**G}
}
/**
 * Exact embedded printed chain up to the explicitly bounded geometric tail.
 * On accepted states (previous ciphertext, next key phase), the supplied
 * periodic key determines the previous plaintext. T is the exact sparse
 * accepted-state transition (all deterministic retries enumerated).
 * R = (1-D) sum_{k>=1} D^{k-1} T^k.
 */
function exactChain(K,m){
 const q=K.length,N=Q*q,maxSteps=20;
 if(new Set(K).size<2)throw Error("constant key");
 const dest=new Int32Array(N*Q),prob=new Float64Array(N*Q);
 for(let s=0;s<N;s++){
   const c=Math.floor(s/q),a=s%q,prev=mod(c-K[(a+q-1)%q]);
   for(let p=0;p<Q;p++){let j=a,z=mod(p+K[j]);while(z===c){j=(j+1)%q;z=mod(p+K[j])}
     dest[s*Q+p]=z*q+(j+1)%q;prob[s*Q+p]=m.B[prev][p]
   }
 }
 function step(a,b){
   b.fill(0);for(let s=0;s<N;s++){const w=a[s];if(!w)continue;for(let p=0;p<Q;p++)b[dest[s*Q+p]]+=w*prob[s*Q+p]}
 }
 const E=Array.from({length:N},()=>new Float64Array(N));let massError=0;
 for(let s=0;s<N;s++){
   let a=new Float64Array(N),b=new Float64Array(N),w=1-D;a[s]=1;
   for(let j=0;j<maxSteps;j++){
     step(a,b);for(let i=0;i<N;i++)E[s][i]+=w*b[i];[a,b]=[b,a];w*=D
   }
   const sum=E[s].reduce((a,b)=>a+b,0);massError=Math.max(massError,Math.abs(sum-1));
 }
 if(massError>D**maxSteps+1e-10)throw Error("geometric closure mass error");
 function score(C,phase,cut=C.length){
   const first=new Float64Array(N);
   for(let p=0;p<Q;p++){
     const z=mod(p+K[phase]),id=z*q+(phase+1)%q,w=m.pi[p];
     first[id]+=(1-D)*w;
     for(let i=0;i<N;i++)first[i]+=D*w*E[id][i];
   }
   let a=new Float64Array(q),b=new Float64Array(q),sum=0,LL=0,fit=0;
   for(let j=0;j<q;j++){a[j]=first[C[0]*q+j];sum+=a[j]}
   LL=Math.log(sum);for(let j=0;j<q;j++)a[j]/=sum;
   if(cut===1)fit=LL;
   for(let t=1;t<C.length;t++){
     b.fill(0);const src=C[t-1]*q,dst=C[t]*q;
     for(let i=0;i<q;i++){const w=a[i],row=E[src+i];for(let j=0;j<q;j++)b[j]+=w*row[dst+j]}
     sum=b.reduce((a,b)=>a+b,0);if(!(sum>0))throw Error("zero observation likelihood");
     LL+=Math.log(sum);for(let j=0;j<q;j++)b[j]/=sum;[a,b]=[b,a];
     if(t+1===cut)fit=LL;
   }
   return {fit:fit/cut,held:cut<C.length?(LL-fit)/(C.length-cut):null,total:LL/C.length}
 }
 return {score,massError,tail:D**maxSteps}
}
function canonical(K){return K.map((_,i)=>K.slice(i).concat(K.slice(0,i)).join(",")).sort()[0]}
function search(C,m,lib,options={}){
 const q=16,cut=1479,seeds=options.seeds||[17,3301,1033,761],fit=C.slice(0,cut);
 const a=approximate(m,q),rows=[];
 for(let seed of seeds){
   const init=a.anneal(fit,seed,options.iterations||20000);
   const refined=a.coordinate(fit,init.K,seed,options.sweeps||6);
   rows.push({seed,init,refined});
 }
 rows.sort((a,b)=>b.refined.ll-a.refined.ll);
 const seen=new Set(),exact=[];
 for(let row of rows){
   const K=row.refined.K,key=canonical(K);if(seen.has(key))continue;seen.add(key);
   const e=exactChain(K,m);let best=null;
   for(let phase=0;phase<q;phase++){
     const value=e.score(fit,phase);
     if(!best||value.fit>best.fit)best={phase,...value};
   }
   const all=e.score(C,best.phase,cut),rotated=K.slice(best.phase).concat(K.slice(0,best.phase));
   exact.push({seed:row.seed,K:rotated,phase:best.phase,...all,tail:e.tail,massError:e.massError});
 }
 exact.sort((a,b)=>b.fit-a.fit);
 return {rows,exact,best:exact[0],surrogateTail:a.tail}
}
function evaluate(raw,lib,options={}){
 const m=lib.model(raw,"delete"),q=16,cut=1479,length=1883;
 let C,truth=null,z=null;
 if(options.original)C=m.gp.pages[15].indices.slice(20).concat(m.gp.pages.slice(16,23).flatMap(p=>p.indices));
 else{
   truth=randomKey(q,options.keySeed);z=plant(m.tests[options.source].slice(options.offset),truth,length,options.deleteSeed);C=z.C;
 }
 if(C.length!==length)throw Error("wrong source length");
 const result=search(C,m,lib,options),decode=lib.decode(C,result.best.K,m);
 if(!decode.replay)throw Error("nonreplay decoder");
 const out={options,cut,length,...result,decoded:{score:decode.score,clock:decode.clock,full:decode.full,retained:decode.retained,events:decode.events,replay:decode.replay,maxHiddenGap:decode.maxHiddenGap}};
 if(z){
   const oracle=exactChain(truth,m).score(C,0,cut),truthMAP=lib.decode(C,truth,m);
   out.truth={K:truth,cyclicMatch:match(result.best.K,truth),exactPhaseMatch:result.best.K.filter((v,i)=>v===truth[i]).length,oracle,fullLCS:lib.lcs(decode.full,z.full),retainedLCS:lib.lcs(decode.retained,z.retained),oracleFullLCS:lib.lcs(truthMAP.full,z.full),oracleRetainedLCS:lib.lcs(truthMAP.retained,z.retained)};
 }
 return out
}
module.exports={rng,randomKey,match,plant,approximate,exactChain,search,evaluate};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const lib=require("./lp2_alt_periodic_exact_map_sft.cjs");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};
 const arg=process.argv.find(x=>x.startsWith("--options=")),options=arg?JSON.parse(fs.readFileSync(arg.slice(10),"utf8")):{source:"gibran",keySeed:20261129,deleteSeed:910133,offset:5000};
 console.log(JSON.stringify(evaluate(raw,lib,options),null,2));
}
