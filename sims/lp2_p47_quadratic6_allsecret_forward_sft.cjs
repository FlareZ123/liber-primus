"use strict";
// Stationary quadratic encoder test, fixed p47 29x6 rows; rolling GF29 interpolation.
function forwardExperiment(texts,which=[0,1,2,3,4,5,6,7,8,9,10,11],doControls=true){
 const N=28,Q=29,mod=x=>(x%Q+Q)%Q;
 const inv=Array.from({length:Q},(_,x)=>x?Array.from({length:Q-1},(_,i)=>i+1).find(y=>mod(x*y)===1):0);
 const check=(v,m)=>{if(!v)throw Error(m)};
 const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const feature=x=>Uint8Array.from([1,...x,...x.flatMap((v,i)=>x.slice(i).map(w=>mod(v*w)))]);
 const rows=t=>Array.from({length:t.length/6},(_,i)=>t.slice(6*i,6*i+6));
 const dot=(a,b)=>mod(a.reduce((s,v,i)=>s+v*b[i],0));
 const mul=Array.from({length:Q},(_,x)=>Uint8Array.from({length:Q},(_,y)=>mod(x*y)));
 const sub=Array.from({length:Q},(_,x)=>Uint8Array.from({length:Q},(_,y)=>mod(x-y)));
 function rref(M,cols=M[0].length){
  const a=M.map(row=>Uint8Array.from(row)),piv=[];let r=0;
  for(let c=0;c<cols&&r<a.length;c++){
   let k=r;while(k<a.length&&!a[k][c])k++;if(k===a.length)continue;
   [a[r],a[k]]=[a[k],a[r]];
   const m=mul[inv[a[r][c]]];for(let j=c;j<a[r].length;j++)a[r][j]=m[a[r][j]];
   const row=a[r];
   for(let i=0;i<a.length;i++)if(i!==r&&a[i][c]){const dst=a[i],m=mul[dst[c]];for(let j=c;j<dst.length;j++)dst[j]=sub[dst[j]][m[row[j]]];}
   piv.push(c);r++;
  }return {a,piv,rank:r};
 }
 function inverse(B){
  const z=rref(B.map((r,i)=>[...r,...Array.from({length:N},(_,j)=>+(i===j))]),N);
  return z.rank===N?z.a.map(r=>r.slice(N)):null;
 }
 function leftNull(F){
  const z=rref(Array.from({length:N},(_,i)=>F.map(row=>row[i])));
  const nulls=[];
  for(let j=0;j<F.length;j++)if(!z.piv.includes(j)){
   const w=Array(F.length).fill(0);w[j]=1;
   z.piv.forEach((p,i)=>w[p]=mod(-z.a[i][j]));nulls.push(w);
  }return nulls;
 }
 function scan(t,target){
  const pass=[0,0,0,0,0,0],matches=[];let fullRankBase=0,singularBase=0,rankDeficient=0,duplicateRejected=0;
  for(let phase=0;phase<6;phase++){
   const F=[],codes=[];for(let off=phase;off+6<=t.length;off+=6){const row=t.slice(off,off+6);F.push(feature(row));codes.push(row.reduce((s,x)=>29*s+x,0));}
   if(F.length<29)continue;
   const B=F.slice(0,N),bc=codes.slice(0,N),counts=new Map();let dups=0;for(const k of bc){const n=counts.get(k)||0;if(n)dups++;counts.set(k,n+1);}let I=dups?null:inverse(B),slot=0;
   const v=new Uint8Array(N),u=new Uint8Array(N),w=new Uint8Array(N),acc=new Uint16Array(N),C=rows(target),uniqueTarget=new Set(C.map(r=>r.join(','))).size===29;
   for(let i=0;i+N<F.length;i++){
    const last=F[i+N],lc=codes[i+N],duplicate=dups>0||counts.has(lc);let good=true;
    if(uniqueTarget&&duplicate){duplicateRejected++;good=false;}
    if(I){
     fullRankBase++;
     v.fill(0);
     // A repeated feature row is already a basis row. Otherwise compute v = last * I.
     const at=bc.indexOf(lc);
     if(at>=0)v[at]=1;
     else {acc.fill(0);for(let k=0;k<N;k++){const a=last[k],r=I[k];if(a)for(let j=0;j<N;j++)acc[j]+=a*r[j];}for(let j=0;j<N;j++)v[j]=acc[j]%Q;}
     if(good)for(let j=0;j<6;j++){
      let s=0;for(let k=0;k<N;k++)s+=v[(slot+k)%N]*C[k][j];
      if(s%Q!==C[N][j]){good=false;break;}pass[j]++;
     }
    }else{
     singularBase++;
     if(good){const nulls=leftNull(F.slice(i,i+N+1));if(nulls.length>1)rankDeficient++;
     for(let j=0;j<6;j++){
      if(nulls.some(w=>dot(w,C.map(r=>r[j]))!==0)){good=false;break;}pass[j]++;
     }}
    }
    if(good)matches.push(phase+6*i);
    if(i+N+1===F.length)break;
    const oc=bc[slot],oldCount=counts.get(oc);if(oldCount>1){dups--;counts.set(oc,oldCount-1);}else counts.delete(oc);
    const newCount=counts.get(lc)||0;if(newCount)dups++;counts.set(lc,newCount+1);bc[slot]=lc;
    // Sherman-Morrison replacement of the oldest row slot, exact over GF(29).
    if(I&&v[slot]){
     const d=inv[v[slot]];
     for(let k=0;k<N;k++){u[k]=mul[d][I[k][slot]];w[k]=v[k];}
     w[slot]=mod(w[slot]-1);
     for(let k=0;k<N;k++){
      const dst=I[k],m=mul[u[k]];
      for(let j=0;j<N;j++)dst[j]=sub[dst[j]][m[w[j]]];
     }
     B[slot]=last;
    }else{B[slot]=last;I=dups?null:inverse(B);}
    slot=(slot+1)%N;
   }
  }
  matches.sort((a,b)=>a-b);
  check(fullRankBase+singularBase===Math.max(0,t.length-173),"window count");
  return {windows:fullRankBase+singularBase,fullRankBase,singularBase,duplicateRejected,rankDeficientNonduplicate:rankDeficient,pass,matches};
 }
 function fit(p,c){
  const X=rows(p).map(feature),Y=rows(c);
  const z=rref(X.map((x,i)=>[...x,...Y[i]]),N);
  check(z.rank===N,"rank deficient fit");
  for(let i=z.rank;i<z.a.length;i++)check(z.a[i].slice(N).every(x=>!x),"inconsistent fit");
  const k=Array.from({length:6},(_,j)=>z.a.slice(0,N).map(row=>row[N+j]));
  check(eq(rows(p).flatMap(x=>k.map(w=>dot(w,feature(x)))),c),"fit replay");return k;
 }
 function encode(s,translit){
  const alpha=translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),out=[];
  for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
   for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const q=alpha.find(x=>w.startsWith(x.s,i));check(q,"unrecognized "+w);out.push(q.i);i+=q.s.length;}}
  }return out;
 }
 function shear(t,seed,dir){
  const a=seed+2,b=seed+5,d=seed+7;
  return rows(t).flatMap(v=>{
   let x=v.slice();
   const q=y=>mod(a*y[0]*y[1]+b*y[2]*y[3]+d*y[4]*y[4]+seed*y[1]+1);
   if(dir===1){x[1]=mod(x[1]+a*x[0]);x[3]=mod(x[3]+b*x[2]);x[4]=mod(x[4]+d*x[1]);x[5]=mod(x[5]+q(x));x[0]=mod(x[0]+x[5]);}
   else{x[0]=mod(x[0]-x[5]);x[5]=mod(x[5]-q(x));x[4]=mod(x[4]-d*x[1]);x[3]=mod(x[3]-b*x[2]);x[1]=mod(x[1]-a*x[0]);}
   return x;
  });
 }
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]),ri=new Map(corpus.runes.map((s,i)=>[s,i]));
 const target=corpus.pages.find(x=>x.page===47).indices.slice(38,212);
 check(target.length===174,"target");
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((t,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(t,corpus.translit)]).concat(solved);
 const original=which.map(x=>{const [i,lo,hi]=Array.isArray(x)?x:[x,0,Infinity];const [name,t]=donors[i];const start=Math.min(lo,t.length),end=Math.min(hi+173,t.length);const s=scan(t.slice(start,end),target);return {name,start,endOfStarts:start+s.windows,...s,matches:s.matches.map(j=>j+start)};});
 const controls=doControls?[0,1,2].map(n=>{
  const [name,t]=donors[n],off=[3301,1033,2014][n],p=t.slice(off,off+174),c=shear(p,n+4,1);
  check(eq(shear(c,n+4,-1),p),"plant invertibility");
  const lo=off-550,hi=off+724,small=t.slice(lo,hi),s=scan(small,c);
  check(s.matches.includes(off-lo),"plant locator");
  const k=fit(p,c),held=t.slice(off+174,off+348);
  check(eq(rows(held).flatMap(x=>k.map(w=>dot(w,feature(x)))),shear(held,n+4,1)),"held forward");
  // Independent direct RREF over every window in the small plant to validate the rolling path.
  const direct=[];
  const C=rows(c);
  for(let j=0;j+174<=small.length;j++){
   const ns=leftNull(rows(small.slice(j,j+174)).map(feature));
   if(ns.every(w=>C[0].every((_,k)=>dot(w,C.map(row=>row[k]))===0)))direct.push(j);
  }
  check(eq(s.matches,direct),"rolling/direct mismatch");
  return {name,off,scanStart:lo,scanLength:small.length,matches:s.matches.map(j=>j+lo),held:174,heldMatches:174,directComparisonWindows:s.windows,singularBase:s.singularBase};
 }):[];
 return {original,controls,windows:original.reduce((s,x)=>s+x.windows,0),matches:original.reduce((s,x)=>s+x.matches.length,0)};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
module.exports={forwardExperiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(forwardExperiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
