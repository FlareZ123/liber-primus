'use strict';
/** Exact PGL(2,GF29^2) dynamic-state recovery from four consecutive crib observations. */
function mobiusRun(gp,signed,prev){
 const F=prev.field(),{A,S,P,inv}=F,{points}=prev.parse(gp,signed),N=841,inf=N,M=29;
 const markers=[36,41,42].map(p=>points.find(x=>x.page===p).raw+({36:2,41:3,42:1})[p]),mod=x=>(x%M+M)%M;
 const ident=[1,0,0,1];
 function mul(a,b){return [A(P(a[0],b[0]),P(a[1],b[2])),A(P(a[0],b[1]),P(a[1],b[3])),A(P(a[2],b[0]),P(a[3],b[2])),A(P(a[2],b[1]),P(a[3],b[3]))]}
 function inverse(a){return [a[3],S(0,a[1]),S(0,a[2]),a[0]]}
 function at(a,s){let n,d;if(s===inf){n=a[0];d=a[2]}else{n=A(P(a[0],s),a[1]);d=A(P(a[2],s),a[3])}return d?P(n,inv[d]):inf}
 function normalize(a){let p=a.find(x=>x);return a.map(v=>P(v,inv[p]))}
 function triple(x,y,z){const a=S(y,z),b=S(y,x);return [a,S(0,P(a,x)),b,S(0,P(b,z))]}
 function transition(w,x,y,z){return mul(inverse(triple(x,y,z)),triple(w,x,y))}
 function powers(a){let out=[a];for(let i=1;i<=15;i++)out.push(mul(out[i-1],out[i-1]));return out}
 function jump(s,delta,pow){for(let j=0;delta;j++,delta>>=1)if(delta&1)s=at(pow[j],s);return s}
 const modes=[];
 for(const k of ["x","y","trace","norm","log"]){modes.push({name:"additive-"+k,output:(s,r)=>s===inf?-1:mod(r.c-F.out[k][s])})}
 for(const kind of ["affine","projective"])for(const chart of [0,1]){
  const map=new Int8Array(N*M).fill(-1),reverse=new Int8Array(N*M).fill(-1);
  for(let s=0;s<N;s++){
   const x=s%M,y=Math.floor(s/M);
   for(let c=0;c<M;c++){
    let p=-1;
    if(kind==="affine"){let a=chart?y:x,b=chart?x:y;if(a)p=mod(a*c+b)}
    else if(s){let v=chart?1+M*c:c+M;v=P(s,v);let X=v%M,Y=Math.floor(v/M),d=chart?X:Y;if(!d){v=P(s,v);X=v%M;Y=Math.floor(v/M);d=chart?X:Y;}if(!d)throw Error("cycle-walk");p=mod((chart?Y:X)*inv[d]);}
    if(p>=0){map[s*M+c]=p;reverse[s*M+p]=c;}
   }
   if(map[s*M]>=0&&new Set(map.slice(s*M,s*M+M)).size!==M)throw Error("map");
  }
  modes.push({name:kind+"-"+chart+"-forward",output:(s,r)=>s===inf?-1:map[s*M+r.c]});
  modes.push({name:kind+"-"+chart+"-inverse",output:(s,r)=>s===inf?-1:reverse[s*M+r.c]});
 }
 function solve(rows,output){
  const train=rows.filter(r=>r.page<=38).map(r=>({...r,allowed:Array.from({length:N},(_,s)=>s).filter(s=>output(s,r)===r.p)})),hold=rows.filter(r=>r.page>38),by=new Map(train.map(r=>[r.t,r]));
  const anchors=train.filter(r=>by.has(r.t+1)&&by.has(r.t+2)&&by.has(r.t+3)).map(r=>[0,1,2,3].map(i=>by.get(r.t+i)));
  // Prefer two nearby independent samples after the four-state anchor, then small fibers.
  anchors.sort((a,b)=>{const near=x=>Number(by.has(x[0].t-1))+Number(by.has(x[3].t+1))+Number(by.has(x[3].t+2));return near(b)-near(a)||a.reduce((z,r)=>z*r.allowed.length,1)-b.reduce((z,r)=>z*r.allowed.length,1)});
  const anchor=anchors[0],t=anchor[0].t;
  const left=train.filter(r=>r.t<t).reverse(),right=train.filter(r=>r.t>t+3);
  let tuples=0,validTuples=0,localPass=0,fit=0,held=0;const samples=[],fixedCycles=[];
  function verify(mat,seed,w,x,y,z){
   // First use immediate adjacent observations, no matrix power allocation.
   const rev=inverse(mat);let l=w,rr=z,lp=t,rp=t+3;
   let li=0,ri=0;
   while(li<left.length&&left[li].t===lp-1){l=at(rev,l);lp--;if(output(l,left[li])!==left[li].p)return;li++}
   while(ri<right.length&&right[ri].t===rp+1){rr=at(mat,rr);rp++;if(output(rr,right[ri])!==right[ri].p)return;ri++}
   localPass++;const fw=powers(mat),bw=powers(rev);
   // Check nearest remaining observation first, then both directions.
   if(li<left.length&&ri<right.length&&left[li].t<lp&&right[ri].t>rp&&lp-left[li].t<right[ri].t-rp){
    for(;li<left.length;li++){let q=left[li];l=jump(l,lp-q.t,bw);lp=q.t;if(output(l,q)!==q.p)return;}
   }
   for(;ri<right.length;ri++){let q=right[ri];rr=jump(rr,q.t-rp,fw);rp=q.t;if(output(rr,q)!==q.p)return;}
   for(;li<left.length;li++){let q=left[li];l=jump(l,lp-q.t,bw);lp=q.t;if(output(l,q)!==q.p)return;}
   fit++;let all=true;for(const q of hold){const s=q.t>=t?jump(w,q.t-t,fw):jump(w,t-q.t,bw);if(output(s,q)!==q.p){all=false;break}}
   if(all){held++;if(samples.length<100)samples.push({matrix:normalize(mat),anchorState:w,initial:jump(w,t,bw)})}
  }
  function short(cycle){const p=cycle.length;const fits=rs=>rs.every(q=>output(cycle[((q.t-t)%p+p)%p],q)===q.p);if(fits(train)){fit++;if(fits(hold)){held++;fixedCycles.push(cycle)}}}
  for(const w of anchor[0].allowed)for(const x of anchor[1].allowed)for(const y of anchor[2].allowed)for(const z of anchor[3].allowed){
   tuples++;
   if(w===x){if(x===y&&y===z){validTuples++;short([w])}continue}
   if(w===y){if(x===z){validTuples++;short([w,x])}continue}
   if(x===y||x===z||y===z)continue;
   validTuples++;
   const mat=transition(w,x,y,z);
   // Each tuple specifies the unique PGL map; a repeated z=w is a valid 3-cycle.
   verify(mat,w,w,x,y,z);
  }
  return {tuples,validTuples,localPass,fit,held,anchor:t,fiberSizes:anchor.map(r=>r.allowed.length),samples,fixedCycles}
 }
 function plant(rows,output){
  for(let k=0;k<1000;k++){
   const mat=[(77+11*k)%N,(103+47*k)%N,(265+83*k)%N,(619+127*k)%N];if(!S(P(mat[0],mat[3]),P(mat[1],mat[2])))continue;
   const seed=(211+149*k)%N,pow=powers(mat),pp=rows.map(r=>({...r,p:output(jump(seed,r.t,pow),r)}));if(pp.every(r=>r.p>=0))return {rows:pp,matrix:normalize(mat),seed}
  }
  throw Error("plant");
 }
 const results=[],controls=[];
 for(const clock of ["physical","selected-marker-skipped"]){const rows=points.map(p=>({...p,t:p.raw-(clock==="physical"?0:markers.filter(m=>m<p.raw).length)}));
  for(const {name,output} of modes){const opt={clock,output:name};const q=solve(rows,output);results.push({...opt,...q});const p=plant(rows,output),ctl=solve(p.rows,output);if(!ctl.held)throw Error("lost plant "+JSON.stringify(opt));const found=ctl.samples.some(s=>s.initial===p.seed&&s.matrix.every((v,i)=>v===p.matrix[i]));
   // A plant can have a short orbit or more than the sample storage limit, in either case all observed predictions still survive.
   controls.push({...opt,...ctl,plant:{matrix:p.matrix,seed:p.seed,exactParametersInFirst100:found}});
  }
 }
 return {results,controls}
}
const prev=require('./lp2_p6_sparse_gf29sq_affine_key_recovery_sft.cjs');
if(require.main===module){const fs=require('node:fs'),r=p=>fs.readFileSync('resources/'+p,'utf8');console.log(JSON.stringify(mobiusRun(JSON.parse(r('liber-primus/lp2-corpus.json')),r('historical/cicada2016-4gq25-outguess.asc'),prev),null,2));}
module.exports={mobiusRun};
