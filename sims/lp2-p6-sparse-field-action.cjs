'use strict';
/** All-secret affine/projective GF29^2 state actions against sparse p6 cribs. */
function projectiveRun(gp,grid,signed,prev) {
 const N=841,M=29,mod=x=>(x%M+M)%M;
 const F=prev.field(),{points,tape}=prev.parse(gp,signed),{A,S,P,inv}=F;
 const markers=[36,41,42].map(p=>points.find(x=>x.page===p).raw+({36:2,41:3,42:1})[p]);
 const maps=[];
 // Map is a permutation on GP29, or invalid (-1) if the state cannot define one.
 for(const family of ["affine","projective"]){for(const chart of [0,1]){const map=new Int8Array(N*M).fill(-1);
  for(let s=0;s<N;s++){
   let x=s%M,y=Math.floor(s/M);
   if(family==="affine"){let a=chart?y:x,b=chart?x:y;if(!a)continue;for(let c=0;c<M;c++)map[s*M+c]=mod(a*c+b)}
   else{if(!s)continue;for(let c=0;c<M;c++){let v=chart?1+M*c:c+M;v=P(s,v);let X=v%M,Y=Math.floor(v/M),den=chart?X:Y;if(!den){v=P(s,v);X=v%M;Y=Math.floor(v/M);den=chart?X:Y;}if(!den)throw Error("cycle-walk");map[s*M+c]=mod((chart?Y:X)*inv[den]);}}
   if(new Set(map.slice(s*M,s*M+M)).size!==M)throw Error("not permutation");
  }
  const inverse=new Int8Array(N*M).fill(-1);for(let s=0;s<N;s++)for(let c=0;c<M;c++){let p=map[s*M+c];if(p>=0)inverse[s*M+p]=c;}
  maps.push({family,chart,forward:map,reverse:inverse})
 }}
 const results=[],controls=[];
 function solve(rows,map,force,through=38){
   const training=rows.filter(r=>r.page<=through),hold=rows.filter(r=>r.page>through);
   function fibers(r){const out=[];for(let s=0;s<N;s++)if(map[s*M+r.c]===r.p)out.push(s);return out}
   const train=training.map(r=>({...r,allowed:fibers(r)}));
   const adjacent=train.slice(0,-1).map((r,i)=>[r,train[i+1]]).filter(([a,b])=>b.t===a.t+1).sort(([a,b],[c,d])=>a.allowed.length*b.allowed.length-c.allowed.length*d.allowed.length);
   const [r0,r1]=adjacent[0],t0=r0.t,max=rows.at(-1).t;
   const rest=train.filter(r=>r!==r0&&r!==r1).sort((a,b)=>Math.abs(a.t-t0)-Math.abs(b.t-t0));
   let searched=0,fit=0,held=0,valid=0;const samples=[];
   for(let a=1;a<N;a++){
    const pow=new Uint16Array(max+1),g=new Uint16Array(max+1),z=new Uint16Array(max+1);pow[0]=1;
    for(let t=0;t<max;t++){pow[t+1]=P(a,pow[t]);g[t+1]=A(P(a,g[t]),1);z[t+1]=A(P(a,z[t]),force[t%force.length]);}
    const ai=inv[pow[t0]];
    for(const s of r0.allowed)for(const u of r1.allowed){
     searched++;const b=S(S(u,P(a,s)),force[t0%force.length]),seed=P(ai,S(S(s,P(g[t0],b)),z[t0]));
     const at=t=>A(A(P(pow[t],seed),P(g[t],b)),z[t]);
     if(!rest.every(r=>map[at(r.t)*M+r.c]===r.p))continue;
     fit++;
     const holdMatches=hold.filter(r=>map[at(r.t)*M+r.c]===r.p).length;if(holdMatches!==hold.length)continue;held++;
     const legal=Array.from({length:max+1},(_,t)=>t).every(t=>map[at(t)*M]>=0);if(legal)valid++;
     if(samples.length<100)samples.push({a,b,seed,legal});
    }
   }
   return {searched,fit,held,valid,samples,anchor:[r0.t,r1.t],fiberSizes:[r0.allowed.length,r1.allowed.length],training:training.length,hold:hold.length}
 }
 function plant(rows,map,force){
  // Deterministic independent parameter choice; require every observed output be defined.
  for(let j=0;j<2000;j++){
   const a=1+(j*47+213)%840,b=(j*89+554)%841,seed=(j*149+282)%841;
   const pp=[];let s=seed,k=0;
   for(let t=0;t<=rows.at(-1).t;t++){
    if(t===rows[k]?.t){const p=map[s*M+rows[k].c];if(p<0)break;pp.push({...rows[k],p});k++}
    s=A(A(P(a,s),b),force[t%force.length]);
   }
   if(pp.length===rows.length)return {points:pp,a,b,seed};
  }
  throw Error("no plant")
 }
 for(const clock of ["physical","selected-marker-skipped"]){
  const rows=points.map(p=>({...p,t:p.raw-(clock==="physical"?0:markers.filter(m=>m<p.raw).length)}));
  for(const forcing of ["none","byte","digits"]){const force=prev.forceTable(grid,forcing);
   for(const {family,chart,forward,reverse} of maps){for(const [direction,map] of [["forward",forward],["inverse",reverse]]){
    const opt={clock,forcing,family,chart,direction};const orig=solve(rows,map,force);results.push({...opt,...orig});
    const pp=plant(rows,map,force),ctl=solve(pp.points,map,force);
    if(!ctl.held||!ctl.samples.some(s=>s.a===pp.a&&s.b===pp.b&&s.seed===pp.seed))throw Error("plant lost "+JSON.stringify(opt));
    controls.push({...opt,...ctl,plant:{a:pp.a,b:pp.b,seed:pp.seed}});
   }}
  }
 }
 return {markers,results,controls}
}
const prev=require('./lp2_p6_sparse_gf29sq_affine_key_recovery_sft.cjs');
if(require.main===module){const fs=require('node:fs'),r=p=>fs.readFileSync('resources/'+p,'utf8');console.log(JSON.stringify(projectiveRun(JSON.parse(r('liber-primus/lp2-corpus.json')),JSON.parse(r('liber-primus/lp2-grid-256.json')),r('historical/cicada2016-4gq25-outguess.asc'),prev),null,2));}
module.exports={projectiveRun};
