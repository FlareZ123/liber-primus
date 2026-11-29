"use strict";
/** Exact full printed-position posterior for a finite known F-hold key interval.
 * Unknown key draws are independently uniform outside the fixed interval.
 * Each printed symbol either holds literal F, or consumes a key with P != F.
 */
const fhold=require("./lp2_graph_offset_fhold_key_interval_sft.cjs");
const Q=29,L=30,S=29,LOG=Math.log(Q),mod=x=>(x+29)%29;
function check(b,m){if(!b)throw Error(m);}
function inverse(C,E,o,t0,K){
 const n=C.length,H=1+C.filter(x=>x===0).length,D=H*L,F=[],scales=[],backs=[],le=Array.from(E,Math.log);
 let f=new Float64Array(D),v=new Float64Array(D).fill(-Infinity),ll=0;f[S]=1;v[S]=0;F.push(f);
 function edges(i,h,l,fn){
  const c=C[i],t=o+i-h,inside=t>=t0&&t<t0+K.length,b=l*Q;
  if(c===0&&h+1<H)fn((h+1)*L,0,E[b],le[b],inside);
  if(inside){const p=mod(c-K[t-t0]);if(p)fn(h*L+p,p,E[b+p],le[b+p],true);}
  else for(let p=1;p<Q;p++)fn(h*L+p,p,E[b+p]/Q,le[b+p]-LOG,false);
 }
 for(let i=0;i<n;i++){
  const g=new Float64Array(D),nv=new Float64Array(D).fill(-Infinity),back=new Int8Array(D).fill(-1);
  for(let h=0;h<=Math.min(i,H-1);h++)for(let l=0;l<L;l++){
   const s=h*L+l;if(!f[s])continue;edges(i,h,l,(dst,p,w,lw)=>{g[dst]+=f[s]*w;const z=v[s]+lw;if(z>nv[dst]){nv[dst]=z;back[dst]=l;}});
  }
  const z=g.reduce((a,b)=>a+b,0);if(!z)return {feasible:false,firstImpossible:i};
  for(let j=0;j<D;j++)g[j]/=z;ll+=Math.log(z);F.push(g);scales.push(z);backs.push(back);f=g;v=nv;
 }
 let end=0;for(let s=1;s<D;s++)if(v[s]>v[end])end=s;
 const mapScore=v[end],P=Array(n);let h=Math.floor(end/L),l=end%L;
 for(let i=n-1;i>=0;i--){P[i]=l;const prev=backs[i][h*L+l];check(prev>=0,"Viterbi back");if(l===0)h--;l=prev;}
 check(h===0&&l===S,"Viterbi initial");
 const fullKey=[],draws=[];let d=0,prior=S,checkScore=0;
 for(let i=0;i<n;i++){
  const p=P[i],t=o+d;draws.push(t);checkScore+=le[prior*Q+p];prior=p;
  if(p===0){check(C[i]===0,"F replay");continue;}
  const k=mod(C[i]-p);fullKey.push(k);if(t>=t0&&t<t0+K.length)check(k===K[t-t0],"fixed key replay");else checkScore-=LOG;d++;
 }
 check(Math.abs(checkScore-mapScore)<1e-7,"MAP path score");
 check(fhold.sender(P,fullKey,0).C.every((x,i)=>x===C[i]),"full sender replay");
 let beta=new Float64Array(D).fill(1),maxMassError=0;
 const post=Array(n),joint=Array(n);
 for(let i=n-1;i>=0;i--){
  const a=F[i],b=new Float64Array(D),m=new Float64Array(Q),j=new Float64Array(Q),z=scales[i];
  for(let h=0;h<=Math.min(i,H-1);h++)for(let l=0;l<L;l++){
   const s=h*L+l;if(!a[s])continue;
   edges(i,h,l,(dst,p,w,lw,inside)=>{const q=w*beta[dst]/z;b[s]+=q;const mass=a[s]*q;m[p]+=mass;if(inside)j[p]+=mass;});
  }
  const err=Math.abs(m.reduce((a,b)=>a+b,0)-1);maxMassError=Math.max(err,maxMassError);check(err<1e-7,"posterior mass");post[i]=Array.from(m);joint[i]=Array.from(j);beta=b;
 }
 check(Math.abs(beta[S]-1)<1e-7,"initial backward mass");
 const base=fhold.track(C,E).logBase,gain=ll-base;return {feasible:true,ll,base,gain,mapScore,P,draws,fullKey,post,joint,maxMassError};
}
function evaluate(raw,result,refined=false){
 const {opts}=result,z=fhold.prepare(raw,opts),K=refined?result.refined.key:result.key,t0=refined?result.refined.start:opts.t0,hasTruth=opts.mode==="control",rows=[];
 const bins=[.5,.9,.99].map(q=>({q,n:0,plainCorrect:0,jointCorrect:0}));let gain=0,expectedInside=0,maxMassError=0,maxFactorError=0;
 for(const r of z.hold){
  const a=inverse(r.C,z.E,r.o,t0,K),pred=fhold.predict([r],z.E,t0,K)[0].score;
  if(!a.feasible){check(pred===-Infinity,"infeasible factor");rows.push({page:r.p,o:r.o,n:r.C.length,feasible:false,firstImpossible:a.firstImpossible});continue;}
  check(Math.abs(a.gain-pred)<1e-7,"independent factor mismatch");maxFactorError=Math.max(maxFactorError,Math.abs(a.gain-pred));gain+=a.gain;maxMassError=Math.max(maxMassError,a.maxMassError);
  const hits=[];
  for(let i=0;i<r.C.length;i++){
   const j=a.joint[i],p=j.indexOf(Math.max(...j)),conf=j[p],mass=j.reduce((a,b)=>a+b,0);
   expectedInside+=mass;
   for(const b of bins)if(conf>=b.q){b.n++;if(hasTruth){b.plainCorrect+=+(p===r.P[i]);b.jointCorrect+=+(p===r.P[i]&&r.draws[i]>=t0&&r.draws[i]<t0+K.length);}}
   if(conf>=.5)hits.push([i,p,conf,hasTruth?r.P[i]:null,hasTruth?r.draws[i]:null]);
  }
  rows.push({page:r.p,o:r.o,n:r.C.length,feasible:true,gain:a.gain,mapScore:a.mapScore,maxMassError:a.maxMassError,replayed:r.C.length,hits,...(hasTruth?{map:a.P,actual:r.P,draws:a.draws,actualDraws:r.draws}: {})});
 }
 const impossible=rows.filter(r=>!r.feasible).map(r=>r.page);
 return {opts,t0,K,refined,heldGain:impossible.length?null:gain,heldGainLabel:impossible.length?"-Infinity":"finite",finiteGain:gain,impossible,expectedInside,maxMassError,maxFactorError,bins:bins.map(b=>hasTruth?b:{q:b.q,n:b.n}),rows};
}
module.exports={inverse,evaluate};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),read=p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"),raw={gp:read("resources/liber-primus/lp2-corpus.json"),grid:read("resources/liber-primus/lp2-grid-256.json"),gold:read("resources/external/relikd-solved-gp29-native-v1.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")},result=JSON.parse(read(process.argv[2]||"im-results/lp2-graph-offset-fhold-key-control-3301162.json")).result;console.log(JSON.stringify(evaluate(raw,result,process.argv.includes("--refined")),null,2));}
