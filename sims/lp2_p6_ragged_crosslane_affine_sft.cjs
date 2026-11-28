"use strict";
/** Conditional p6 q-block targets: shared cross-lane affine decoder gate.
 * Exact GF29 linear algebra. C and provisional P fixed by prior corridor fixture.
 */
const assert=require("node:assert/strict");
const M=x=>((x%29)+29)%29,inv=x=>{for(let k=1;k<29;k++)if(M(x*k)===1)return k;throw Error("zero")};
function solve(A,b){
 const a=A.map((r,i)=>r.map(M).concat(M(b[i]))),n=A[0].length,piv=[];let k=0;
 for(let j=0;j<n;j++){
  const x=a.findIndex((r,i)=>i>=k&&r[j]!==0);if(x<0)continue;
  [a[k],a[x]]=[a[x],a[k]];const v=inv(a[k][j]);a[k]=a[k].map(x=>M(x*v));
  for(let i=0;i<a.length;i++)if(i!==k&&a[i][j]){const z=a[i][j];a[i]=a[i].map((u,l)=>M(u-z*a[k][l]))}
  piv.push(j);k++;
 }
 if(a.some(r=>r.slice(0,n).every(x=>x===0)&&r[n]))return {x:null,rank:k};
 const x=Array(n).fill(0);piv.forEach((j,i)=>x[j]=a[i][n]);return {x,rank:k};
}
function H(w){
 const n=w.length,h=Math.floor(n/2);
 return Array.from({length:h},(_,i)=>M(w[i]-w[n-1-i])).concat(n%2?[w[h]]:[],Array.from({length:h},(_,i)=>M(w[h-1-i]+w[n-h+i])));
}
function Hi(w){
 const n=w.length,h=Math.floor(n/2),v=Array(n);
 for(let i=0;i<h;i++){v[i]=M((w[i]+w[n-1-i])*15);v[n-1-i]=M((w[n-1-i]-w[i])*15)}
 if(n%2)v[h]=w[h];return v;
}
function rep(w,k){
 if(k==="raw")return w.slice();
 if(k==="reverse")return w.slice().reverse();
 if(k==="H")return H(w);
 if(k==="Hi")return Hi(w);
 if(k==="shell")return w.map((_,j)=>j%2?w[w.length-1-(j>>1)]:w[j>>1]);
 throw Error(k);
}
function get(w,j,n,align,fill){
 let k;
 if(align==="left")k=j;
 else if(align==="right")k=j+w.length-n;
 else if(align==="center")k=j+Math.floor((w.length-n)/2);
 else {const x=j*(w.length-1)/Math.max(n-1,1);k=x%1===0.5?Math.floor(x)+Math.floor(x)%2:Math.round(x)}
 return fill==="wrap"?w[((k%w.length)+w.length)%w.length]:(w[k]??0);
}
function features(block,params,plant=null){
 const [outRep,inRep,align,fill,kind,scale]=params;
 const src=block.map(r=>rep(r.c,inRep)),out=block.map((r,i)=>rep(plant?plant[i]:r.p,outRep)),A=[],b=[];
 for(let i=0;i<4;i++){
  const row=block[i],n=src[i].length,rs=[];
  for(let j=0;j<n;j++){
   const f=Array(kind==="circulant"?4:16).fill(0);
   for(let k=0;k<4;k++){
    let x=get(src[k],j,n,align,fill);
    if(scale==="source")x*=block[k].title;else if(scale==="receiver")x*=row.title;else if(scale==="companion")x*=block[k].comp;else if(scale==="delta")x*=block[k].delta;else if(scale==="q")x*=block[k].q;
    f[kind==="circulant"?(k-i+4)%4:4*i+k]=M(x);
   }rs.push(f);
  }
  for(let j=1;j<n;j++){A.push(rs[j].map((x,k)=>M(x-rs[0][k])));b.push(M(out[i][j]-out[i][0]))}
 }
 return {A,b};
}
function experiment(rows){
 const B=[0,2].map(i=>rows.filter(r=>r.block===i));assert.deepEqual(B.map(b=>b.map(r=>r.c.length)),[[3,4,2,5],[4,6,5,4]]);
 const reps=["raw","reverse","H","Hi","shell"],hist={tested:0,trainfit:0,trainunique:0,jointfit:0},survivors=[],rankHist={};
 for(const row of rows)assert.deepEqual(Hi(H(row.c)),row.c);
 for(const o of reps)for(const i of reps)for(const a of ["left","right","center","relative"])for(const f of ["zero","wrap"])for(const k of ["circulant","full"])for(const s of ["none","source","receiver","companion","delta","q"]){
  const params=[o,i,a,f,k,s],x=features(B[0],params),y=features(B[1],params);
  const t=solve(x.A,x.b),u=solve(x.A.concat(y.A),x.b.concat(y.b));hist.tested++;
  if(t.x){hist.trainfit++;if(t.rank===x.A[0].length)hist.trainunique++}
  if(u.x){hist.jointfit++;survivors.push({params,key:u.x,rank:u.rank})}
  const rk=k+":"+u.rank;rankHist[rk]=(rankHist[rk]||0)+1;
 }
 const params=["raw","raw","left","zero","circulant","none"],x=features(B[0],params),y=features(B[1],params),A=x.A.concat(y.A),key=[2,3,5,8],b=A.map(r=>M(r.reduce((s,v,i)=>s+v*key[i],0))),plant=solve(A,b);
 assert.deepEqual(plant.x,key);assert.equal(plant.rank,4);
 return {hist,survivors,rankHist,plant:{key,recovered:plant.x,rank:plant.rank}};
}
module.exports={experiment,solve,H,Hi};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p6_corridor_reversible_program_mitm_sft.cjs");console.log(JSON.stringify(experiment(inputs(JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8")),fs.readFileSync("resources/historical/cicada2016-4gq25-outguess.asc","utf8"),JSON.parse(fs.readFileSync("resources/liber-primus/lp2-grid-256.json","utf8"))).rows),null,2))}
