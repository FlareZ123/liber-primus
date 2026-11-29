"use strict";
/** Conditional single-track exact inference for the solved plaintext-F hold clock
 * with an arbitrary source-fixed absolute key offset. Key beam is bounded;
 * likelihood product across tracks is composite outside the known interval.
 */
const core=require("./lp2_graph_offset_shared_gp29_exact_sft.cjs");
const Q=29,S=29,L=30,mod=x=>(x+29)%29;
function check(x,m){if(!x)throw Error(m);}
function rng(seed){let s=seed>>>0;return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)%n;};}
function model(m){const E=new Float64Array(L*Q);for(let l=0;l<L;l++)for(let p=0;p<Q;p++)E[l*Q+p]=Math.exp(l===S?m.u[p]:m.B[l*Q+p]);return E;}
function track(C,E){
 const n=C.length,B=new Float64Array((n+1)*L),scale=new Float64Array(n);B.fill(1,n*L);
 let logBase=0;
 for(let i=n-1;i>=0;i--){
  let z=0;const a=i*L,b=a+L,c=C[i];
  for(let l=0;l<L;l++){
   let v=c===0?E[l*Q]*B[b]:0;for(let p=1;p<Q;p++)v+=E[l*Q+p]*B[b+p]/Q;
   B[a+l]=v;z=Math.max(z,v);
  }
  check(z>0,"base scale");scale[i]=z;logBase+=Math.log(z);for(let l=0;l<L;l++)B[a+l]/=z;
 }
 logBase+=Math.log(B[S]);
 return {C,E,n,B,scale,logBase};
}
function init(tr){const a=new Float64Array((tr.n+1)*L);a[S]=1;return a;}
function total(a){return a.reduce((s,x)=>s+x,0);}
function fullFactor(tr,a,choice=null){
 const {C,E,n,B,scale}=tr,w=a.slice(),score=choice===null?new Float64Array(Q):null,
   unknown=choice===-1,next=choice===null?null:new Float64Array(unknown?(n+1)*L:n+1),v=new Float64Array(L);
 for(let i=0;i<n;i++){
  const off=i*L,b=off+L,c=C[i];let mass=0;
  for(let l=0;l<L;l++){const x=w[off+l];mass+=x;v[l]=x/(B[off+l]*scale[i]);}
  if(!mass)continue;
  if(c===0){let h=0;for(let l=0;l<L;l++)h+=v[l]*E[l*Q];w[b]+=h*B[b];}
  if(choice!==null&&!unknown){
   const p=mod(c-choice);if(p){let z=0;for(let l=0;l<L;l++)z+=v[l]*E[l*Q+p];next[i+1]+=z*B[b+p];}continue;
  }
  for(let p=1;p<Q;p++){let z=0;for(let l=0;l<L;l++)z+=v[l]*E[l*Q+p];z*=B[b+p];if(unknown)next[b+p]+=z/Q;else score[mod(c-p)]+=z;}
 }
 const end=total(w.subarray(n*L));
 if(choice===null){for(let k=0;k<Q;k++)score[k]+=end;check(Math.abs(total(score)/Q-1)<1e-8,"full mean");return score;}
 if(unknown){next[n*L]+=end;check(Math.abs(total(next)-1)<1e-8,"unknown mass");return next;}
 next[n]+=end;return next;
}
function knownFactor(tr,a,prev,choice=null){
 const {C,E,n,B,scale}=tr,score=choice===null?new Float64Array(Q):null,next=choice===null?null:new Float64Array(n+1);
 let h=0;
 for(let i=0;i<n;i++){
  const c=C[i],off=i*L,b=off+L,w=a[i],l=i?mod(C[i-1]-prev):S;
  if(w&&l===0)throw Error("nonconsuming prior state");
  if(!w&&!h){h=0;continue;}
  const u=w/(B[off+l]*scale[i]),v=h/(B[off]*scale[i]);
  h=c===0?(u*E[l*Q]+v*E[0])*B[b]:0;
  if(choice===null){for(let p=1;p<Q;p++)score[mod(c-p)]+=(u*E[l*Q+p]+v*E[p])*B[b+p];}
  else{const p=mod(c-choice);if(p)next[i+1]+=(u*E[l*Q+p]+v*E[p])*B[b+p];}
 }
 const end=h+a[n];
 if(choice===null){for(let k=0;k<Q;k++)score[k]+=end;check(Math.abs(total(score)/Q-1)<1e-8,"known mean");return score;}
 next[n]+=end;return next;
}
function advance(tr,a,prev,k,first,likelihood){const b=first?fullFactor(tr,a,k):knownFactor(tr,a,prev,k),z=total(b);check(z>0&&Math.abs(z-likelihood)<1e-8,"known likelihood");for(let i=0;i<b.length;i++)b[i]/=z;return b;}
function setup(rows,E,t0){
 return rows.map(r=>{const tr=track(r.C,E),first=Math.max(r.o,t0);let a=init(tr);for(let t=r.o;t<first;t++)a=fullFactor(tr,a,-1);return {...r,tr,first,a};});
}
function search(rows,E,t0,steps,width){
 const ts=setup(rows,E,t0);let states=[{K:[],score:0,A:ts.map(r=>r.a)}];const trace=[];
 for(let i=0;i<steps;i++){
  const t=t0+i,active=ts.map((s,j)=>({s,j})).filter(x=>x.s.first<=t),cand=[];
  for(let h=0;h<states.length;h++){
   const st=states[h],L=st.K.at(-1),rs=active.map(({s,j})=>s.first===t?fullFactor(s.tr,st.A[j]):knownFactor(s.tr,st.A[j],L));
   for(let k=0;k<Q;k++){let sc=st.score;for(const r of rs)sc+=Math.log(r[k]);if(Number.isFinite(sc))cand.push({h,k,sc,rs});}
  }
  cand.sort((a,b)=>b.sc-a.sc||a.h-b.h||a.k-b.k);
  states=cand.slice(0,width).map(({h,k,sc,rs})=>{const z=states[h],A=z.A.slice(),L=z.K.at(-1);active.forEach(({s,j},v)=>{A[j]=advance(s.tr,A[j],L,k,s.first===t,rs[v][k]);});return {K:[...z.K,k],score:sc,A};});
  check(states.length,"key beam extinct");trace.push({t,active:active.length,best:states[0].K,score:states[0].score});
 }
 return {K:states[0].K,score:states[0].score,trace};
}
function predict(rows,E,t0,K){
 return setup(rows,E,t0).map(s=>{let a=s.a,score=0;
  for(let t=s.first;t<t0+K.length;t++){
   const i=t-t0,k=K[i],prev=K[i-1],first=t===s.first;
   const r=(first?fullFactor(s.tr,a):knownFactor(s.tr,a,prev))[k];
   if(!r){score=-Infinity;break;}a=advance(s.tr,a,prev,k,first,r);score+=Math.log(r);
  }
  return {p:s.p,o:s.o,score};
 });
}
function score(rows,E,t0,K){return predict(rows,E,t0,K).reduce((s,r)=>s+r.score,0);}
function sender(P,K,o){let d=o;const draws=[];const C=P.map(p=>{draws.push(d);return p===0?0:mod(p+K[d++]);});return {C,draws,consumed:d-o};}
function brute(E){
 const tests=[{C:[0,2,0],o:0,t0:0,K:[7,9]},{C:[2,0,3],o:0,t0:1,K:[3,7]},{C:[0,0,0],o:0,t0:2,K:[5]},{C:[2,0,3],o:2,t0:1,K:[8,7,3]},{C:[0,2,3],o:0,t0:6,K:[8,9]}],out=[];
 function likelihood(C,o,t0,K){let z=0;function rec(i,d,l,w){if(i===C.length){z+=w;return;}for(let p=0;p<Q;p++){if(p===0){if(C[i]===0)rec(i+1,d,p,w*E[l*Q]);continue;}const k=d-t0,prob=k>=0&&k<K.length?+(mod(p+K[k])===C[i]):1/Q;if(prob)rec(i+1,d+1,p,w*E[l*Q+p]*prob);}}rec(0,o,S,1);return z;}
 for(const r of tests){const {C,o,t0,K}=r,a=likelihood(C,o,t0,K),b=likelihood(C,o,t0,[]),exact=Math.log(a/b),doob=score([{...r,p:0}],E,t0,K);check(Math.abs(exact-doob)<1e-9,"brute interval");out.push({C,o,t0,K,exact,doob,error:Math.abs(exact-doob)});}
 return out;
}
function authentic(gp,gold){const P=[...gold.sections.find(x=>x.name==="p56_an_end").source_text].map(c=>gp.runes.indexOf(c)).filter(x=>x>=0),pr=[];for(let n=2;pr.length<85;n++){let prime=true;for(let i=2;i*i<=n;i++)if(n%i===0){prime=false;break;}if(prime)pr.push(n);}
 const key=pr.map(x=>(x-1)%Q),v=sender(P,key,0);
 check(P.length===85&&v.consumed===84&&v.C.every((x,i)=>x===gp.pages[56].indices[i]),"p56 authentic replay");return {n:P.length,consumed:v.consumed,holds:P.length-v.consumed};
}
function prepare(raw,opts){
 const z=core.prepare(raw,{mode:opts.mode==="original"?"original":"control",sign:1,donor:opts.donor,seed:opts.seed}),{gp,m,rows,order,N}=z,E=model(m),R=rng(opts.seed+177),truth=Array.from({length:N+1},()=>R(Q));
 for(const r of rows)if(opts.mode!=="original"){const K=opts.mode==="independent"?Array.from({length:N+1},()=>R(Q)):truth;Object.assign(r,sender(r.P,K,r.o));}
 if(opts.mode==="wrongMap"){const old=rows.map(r=>r.o);rows.forEach((r,i)=>r.o=old[(i+1)%rows.length]);}
 return {...z,E,truth,fit:rows.filter(r=>r.p<40),hold:rows.filter(r=>r.p>=40)};
}
function experiment(raw,opts){
 const t=Date.now(),{gp,E,truth,fit,hold,order,start}=prepare(raw,opts),{t0,steps,width}=opts,b=search(fit,E,t0,steps,width),hasTruth=opts.mode==="control",oracle=hasTruth?score(hold,E,t0,truth.slice(t0,t0+steps)):null;
 const frag=b.K.slice(4,-4),placements=[];for(let d=-4;d<=4;d++){const at=t0+4+d;placements.push({start:at,delta:d,score:score(fit,E,at,frag)});}placements.sort((a,b)=>b.score-a.score||Math.abs(a.delta)-Math.abs(b.delta)||a.delta-b.delta);const best=placements[0],held=score(hold,E,best.start,frag);
 return {opts,order,start,key:b.K,fit:b.score,held:score(hold,E,t0,b.K),truth:hasTruth?truth.slice(t0,t0+steps):null,correct:hasTruth?b.K.filter((x,j)=>x===truth[t0+j]).length:null,oracle,refined:{key:frag,...best,held,placements,correct:hasTruth?frag.filter((x,j)=>x===truth[best.start+j]).length:null,oracle:hasTruth?score(hold,E,best.start,truth.slice(best.start,best.start+frag.length)):null},trace:b.trace.map(x=>({t:x.t,active:x.active,score:x.score,correct:hasTruth?x.best.filter((k,j)=>k===truth[t0+j]).length:null})),ms:Date.now()-t};
}
module.exports={model,track,init,fullFactor,knownFactor,advance,setup,search,predict,score,sender,brute,authentic,prepare,experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),read=p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"),raw={gp:read("resources/liber-primus/lp2-corpus.json"),grid:read("resources/liber-primus/lp2-grid-256.json"),gold:read("resources/external/relikd-solved-gp29-native-v1.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")},opts={mode:process.argv[2]||"control",donor:Number(process.argv[3]||0),seed:Number(process.argv[4]||3301161),t0:Number(process.argv[5]||128),steps:Number(process.argv[6]||48),width:Number(process.argv[7]||16)};const z=prepare(raw,opts);console.log(JSON.stringify({authentic:authentic(z.gp,JSON.parse(raw.gold)),brute:brute(z.E),result:experiment(raw,opts)},null,2));}
