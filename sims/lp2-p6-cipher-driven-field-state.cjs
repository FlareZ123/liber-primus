"use strict";
const {field,parse}=require("./lp2_p6_sparse_gf29sq_affine_key_recovery_sft.cjs");
const M=29,N=841,mod=x=>((x%M)+M)%M;
function run(gp,grid,signed,F,parsed){
 const {A,P,inv}=F,{points,tape}=parsed;
 const markers=[8877,10052,10356],alpha=grid.alphabet;
 const digits=grid.pages.flatMap(p=>p.tokens).map(t=>[alpha.indexOf(t[0])%M,alpha.indexOf(t[1])%M]);
 const modes=["x","y","trace","affineXY","affineYX","inverseXY","inverseYX"];
 const mulInv=Array.from({length:M},(_,i)=>inv[i]);
 function equation({c,p},mode){
  const k=mod(c-p);
  return ({x:[1,0,k],y:[0,1,k],trace:[2,3,k],affineXY:[c,1,p],affineYX:[1,c,p],inverseXY:[p,1,c],inverseYX:[1,p,c]})[mode];
 }
 function output(s,c,mode){
  const x=s%M,y=Math.floor(s/M);
  if(mode==="x")return mod(c-x);
  if(mode==="y")return mod(c-y);
  if(mode==="trace")return mod(c-2*x-3*y);
  if(mode==="affineXY")return x?mod(x*c+y):null;
  if(mode==="affineYX")return y?mod(y*c+x):null;
  if(mode==="inverseXY")return x?mod(mulInv[x]*(c-y)):null;
  if(mode==="inverseYX")return y?mod(mulInv[y]*(c-x)):null;
 }
 function eliminate(rows,K){
  let rank=0;const piv=[];
  for(let c=0;c<K;c++){
   const i=rows.findIndex((v,j)=>j>=rank&&v[c]);
   if(i<0)continue;
   [rows[rank],rows[i]]=[rows[i],rows[rank]];
   const row=rows[rank],iv=mulInv[row[c]];
   for(let j=c;j<=K;j++)row[j]=mod(row[j]*iv);
   for(let j=0;j<rows.length;j++)if(j!==rank&&rows[j][c]){
    const f=rows[j][c];for(let k=c;k<=K;k++)rows[j][k]=mod(rows[j][k]-f*row[k]);
   }
   piv.push(c);rank++;
  }
  if(rows.some(v=>v.slice(0,K).every(x=>!x)&&v[K]))return null;
  const sol=Array(K).fill(0);
  for(let i=0;i<rank;i++)sol[piv[i]]=rows[i][K];
  const nulls=[];
  for(let j=0;j<K;j++)if(!piv.includes(j)){
   const v=Array(K).fill(0);v[j]=1;
   for(let i=0;i<rank;i++)v[piv[i]]=mod(-rows[i][j]);
   nulls.push(v);
  }
  return {rank,sol,nulls};
 }
 function basis(a,inputs,max){
  const k=inputs[0].length+1,coeff=Array.from({length:k},()=>new Uint16Array(max+1));
  coeff[0][0]=1;
  for(let t=0;t<max;t++){
   coeff[0][t+1]=P(a,coeff[0][t]);
   for(let j=1;j<k;j++)coeff[j][t+1]=A(P(a,coeff[j][t]),inputs[t][j-1]);
  }
  return coeff;
 }
 function row(b,t,point,mode){
  const [x,y,val]=equation(point,mode),r=[];
  for(const seq of b){
   const s=seq[t],u=P(s,M);
   r.push(mod(x*(s%M)+y*Math.floor(s/M)),mod(x*(u%M)+y*Math.floor(u/M)));
  }
  r.push(val);return r;
 }
 function evaluate(b,t,params){
  let s=0;
  for(let j=0;j<b.length;j++)s=A(s,P(b[j][t],params[2*j]+M*params[2*j+1]));
  return s;
 }
 function solve(obs,inputs,mode,control){
  const train=obs.filter(p=>p.page>=32&&p.page<=39),hold=obs.filter(p=>!train.includes(p)),max=obs.at(-1).t;
  let fit=0,fullFit=0,unique=0,rankMin=100,unresolved=0,planted=false;const survivors=[];
  for(let a=1;a<N;a++){
   const b=basis(a,inputs,max),K=b.length*2,sol=eliminate(train.map(p=>row(b,p.t,p,mode)),K);
   if(!sol)continue;
   fit++;rankMin=Math.min(rankMin,sol.rank);
   const full=eliminate(obs.map(p=>row(b,p.t,p,mode)),K);
   if(!full)continue;
   fullFit++;
   if(control&&control.a===a&&obs.every(p=>output(evaluate(b,p.t,control.params),p.c,mode)===p.p))planted=true;
   if(full.rank<K){
    // Record the complete affine solution space. In affine output modes, zero
    // multiplier restrictions may further reduce it; no claim of exact survival.
    unresolved++;
    survivors.push({a,rank:full.rank,nullity:K-full.rank});
    continue;
   }
   if(obs.every(p=>output(evaluate(b,p.t,full.sol),p.c,mode)===p.p)){
    unique++;survivors.push({a,params:full.sol});
   }
  }
  return {tested:840,fit,fullFit,unique,rankMin:fit?rankMin:null,unresolved,planted,survivors};
 }
 const result=[];
 for(const clock of ["raw","skip"]){
  const skip=clock==="skip",C=skip?tape.filter((_,i)=>!markers.includes(i)):tape;
  const obs=points.map(p=>({...p,t:p.raw-(skip?markers.filter(x=>x<p.raw).length:0)}));
  for(const forcing of ["cipher","cipher+digits"]){
   const inputs=C.map((c,t)=>forcing==="cipher"?[1,c]:[1,c,...digits[t%256]]);
   for(const mode of modes){
    const original=solve(obs,inputs,mode);
    let plant=null;
    for(let j=1;j<=100;j++){
     const a=1+(j*137)%840,b=basis(a,inputs,obs.at(-1).t);
     const params=Array.from({length:b.length*2},(_,k)=>mod((k+1)*17+j*(k*k+3)));
     const o=obs.map(p=>({...p,p:output(evaluate(b,p.t,params),p.c,mode)}));
     if(o.some(p=>p.p===null))continue;
     const control=solve(o,inputs,mode,{a,params});
     if(!control.planted)throw Error("lost control "+mode);
     plant={a,params,...control};break;
    }
    if(!plant)throw Error("no valid sampled control");
    result.push({clock,forcing,mode,original,plant});
   }
  }
 }
 return result;
}
module.exports={run};
if(require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync("resources/"+p,"utf8");const gp=JSON.parse(read("liber-primus/lp2-corpus.json")),grid=JSON.parse(read("liber-primus/lp2-grid-256.json")),signed=read("historical/cicada2016-4gq25-outguess.asc");console.log(JSON.stringify(run(gp,grid,signed,field(),parse(gp,signed)),null,2));}
