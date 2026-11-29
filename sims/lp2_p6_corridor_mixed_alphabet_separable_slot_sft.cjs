"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
function study(rows,corpus){
 const mod=x=>(x%29+29)%29;
 const inv=x=>{for(let i=1;i<29;i++)if(mod(x*i)===1)return i;throw Error("zero inverse");};
 const holes={36:2,41:3,42:1};
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 const unique=a=>[...new Set(a)].sort((a,b)=>a-b);
 const slot=(r,j,side,raw)=>{let k=j,w=r.n,h=holes[r.p];if(raw&&h!==undefined){k+=+(j>=h);w++;}return side==="right"?w-1-k:k;};
 for(const row of rows){const h=holes[row.p];assert(JSON.stringify(corpus.pages[row.p].indices.slice(row.s,row.s+row.n+(h===undefined?0:1)).filter((_,i)=>i!==h))===JSON.stringify(row.C),"source mismatch "+row.p);assert(mod(row.C.reduce((s,v)=>s+v,0)-row.P.reduce((s,v)=>s+v,0))===row.sigma,"checksum mismatch");}
 /** Exact linear-system solution over GF29, with tracked row combinations. */
 function eliminate(eq,n,track=false){
   const m=eq.length,a=eq.map((e,i)=>track?e.concat(Array.from({length:m},(_,j)=>+(i===j))):e.slice()),piv=[];let rank=0;
   for(let j=0;j<n;j++){let i=a.findIndex((r,i)=>i>=rank&&r[j]);if(i<0)continue;[a[i],a[rank]]=[a[rank],a[i]];const q=inv(a[rank][j]);a[rank]=a[rank].map(x=>mod(x*q));for(let i=0;i<m;i++)if(i!==rank&&a[i][j]){const f=a[i][j];a[i]=a[i].map((x,k)=>mod(x-f*a[rank][k]));}piv.push(j);rank++;}
   const free=Array.from({length:n},(_,j)=>j).filter(j=>!piv.includes(j));
   return {a,piv,rank,free,consistent:!a.some(e=>e.slice(0,n).every(x=>!x)&&e[n])};
 }
 /** @param {object[]} rows @param {"left"|"right"} side @param {boolean} raw @param {object|null} plant */
 function solve(rows,side,raw,plant=null){
   const C=unique(rows.flatMap(r=>r.C)),P=unique(rows.flatMap(r=>r.P)),slots=raw?8:7,off=C.length+P.length,n=off+rows.length+slots,eq=[],meta=[];
   for(let i=0;i<rows.length;i++){const r=rows[i];for(let j=0;j<r.n;j++){const k=slot(r,j,side,raw),v=Array(n+1).fill(0);v[C.indexOf(r.C[j])]=1;v[C.length+P.indexOf(r.P[j])]=28;v[off+i]=28;v[off+rows.length+k]=28;eq.push(v);meta.push([r.p,j,k,r.C[j],r.P[j]]);}}
   const un=eliminate(eq,n,true);assert(un.consistent,"homogeneous system");
   const expr=Array.from({length:off},(_,j)=>{const v=Array(n).fill(0),i=un.piv.indexOf(j);if(i<0)v[j]=1;else for(const k of un.free)v[k]=mod(-un.a[i][k]);return v.join(",");});
   let certs=[];
   for(let j=0;j<off;j++)for(let k=j+1;k<(j<C.length?C.length:off);k++)if(expr[j]===expr[k]){
     const coeff=Array(eq.length).fill(0);for(const [x,s] of [[j,1],[k,-1]]){const i=un.piv.indexOf(x);if(i>=0)for(let h=0;h<eq.length;h++)coeff[h]=mod(coeff[h]+s*un.a[i][n+1+h]);}
     const check=Array(n+1).fill(0);for(let h=0;h<eq.length;h++)for(let l=0;l<=n;l++)check[l]=mod(check[l]+coeff[h]*eq[h][l]);assert(check.every((v,l)=>v===(l===j?1:l===k?28:0)),"bad collision certificate");
     certs.push({alphabet:j<C.length?"C":"P",pair:j<C.length?[C[j],C[k]]:[P[j-C.length],P[k-C.length]],terms:coeff.map((v,i)=>v?[...meta[i],v]:null).filter(Boolean)});
   }
   certs.sort((a,b)=>a.terms.length-b.terms.length);
   // Remove 3 independent translations and common nonzero scale, using two distinct observed C symbols.
   for(const [i,k] of [[0,0],[1,1],[C.length,0],[off+rows.length,0]]){const v=Array(n+1).fill(0);v[i]=1;v[n]=k;eq.push(v);}
   const e=eliminate(eq,n);if(!e.consistent)return {rank:un.rank,normalizedRank:e.rank,solutions:0,certs};
   const total=29**e.free.length;assert(total<=1000000,"enumeration exceeds declared cap: "+total);
   let solutions=0,witness=null,truthRecovered=false,truth=null;
   if(plant){const b0=plant.B[C[0]],a0=plant.A[P[0]],v0=plant.v[0],lam=inv(mod(plant.B[C[1]]-b0));truth=[...C.map(x=>mod(lam*(plant.B[x]-b0))),...P.map(x=>mod(lam*(plant.A[x]-a0))),...plant.u.map(x=>mod(lam*(x+a0+v0-b0))),...plant.v.slice(0,slots).map(x=>mod(lam*(x-v0)))];assert(eq.every(q=>mod(q.slice(0,n).reduce((s,v,i)=>s+v*truth[i],0)-q[n])===0),"planted normalized truth incompatible");}
   for(let k=0;k<total;k++){let z=k;const x=Array(n).fill(0);for(const j of e.free){x[j]=z%29;z=Math.floor(z/29);}for(let i=0;i<e.rank;i++)x[e.piv[i]]=mod(e.a[i][n]-e.free.reduce((s,j)=>s+e.a[i][j]*x[j],0));if(new Set(x.slice(0,C.length)).size!==C.length||new Set(x.slice(C.length,off)).size!==P.length)continue;solutions++;if(truth&&x.every((v,i)=>v===truth[i]))truthRecovered=true;if(!witness){assert(eq.every(q=>mod(q.slice(0,n).reduce((s,v,i)=>s+v*x[i],0)-q[n])===0),"bad solution");witness={C:Object.fromEntries(C.map((v,i)=>[v,x[i]])),P:Object.fromEntries(P.map((v,i)=>[v,x[C.length+i]])),word:x.slice(off,off+rows.length),slot:x.slice(off+rows.length)};}}
   if(plant)assert(truthRecovered,"hidden plant lost");
   return {rank:un.rank,normalizedRank:e.rank,free:e.free.length,total,solutions,certs,witness,truthRecovered:plant?truthRecovered:undefined};
 }
 const swap=rows.map(r=>r.p===38?{...r,P:rows.find(x=>x.p===41).P}:r.p===41?{...r,P:rows.find(x=>x.p===38).P}:r);
 const one=r=>r.p===32?{...r,P:[3,9,18]}:r;
 const variants=[["published",rows],["swap",swap],["ONE",rows.map(one)],["both",swap.map(one)]];
 const original=[];
 for(const [name,rr] of variants){assert(rr.every(r=>mod(r.C.reduce((s,v)=>s+v,0)-r.P.reduce((s,v)=>s+v,0))===r.sigma),"rival changed checksum");for(const side of ["left","right"])for(const raw of [false,true])original.push({name,side,raw,...solve(rr,side,raw)});}
 let seed=1839127;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};const permutation=()=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const controls=[];
 for(const [side,raw] of [["left",false],["right",true]]){const A=permutation(),B=permutation(),u=rows.map(()=>rnd(29)),v=Array.from({length:8},()=>rnd(29));const planted=rows.map((r,i)=>({...r,C:r.P.map((p,j)=>B.indexOf(mod(A[p]+u[i]+v[slot(r,j,side,raw)])))}));controls.push({side,raw,...solve(planted,side,raw,{A,B,u,v})});}
 return {original,controls};
}
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const result=study(read("im-results/lp2-p6-corridor-allsecret-filter-affine-output.json").rows,read("resources/liber-primus/lp2-corpus.json"));
console.log(JSON.stringify(result,null,2));
