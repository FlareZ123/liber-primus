"use strict";
// All stationary quadratic inverse maps on the conditional p47 29x6 receiver.
function experiment(texts){
 const mod=x=>(x%29+29)%29;
 const inv=Array.from({length:29},(_,x)=>x?Array.from({length:28},(_,i)=>i+1).find(y=>mod(x*y)===1):0);
 const check=(v,m)=>{if(!v)throw Error(m)};
 const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const feature=x=>[1,...x,...x.flatMap((v,i)=>x.slice(i).map(w=>mod(v*w)))];
 const rows=t=>Array.from({length:t.length/6},(_,i)=>t.slice(6*i,6*i+6));
 const dot=(a,b)=>mod(a.reduce((s,v,i)=>s+v*b[i],0));
 function rref(M,cols=M[0].length){
  const a=M.map(row=>row.slice()),piv=[];let r=0;
  for(let c=0;c<cols&&r<a.length;c++){
   let k=r;while(k<a.length&&!a[k][c])k++;if(k===a.length)continue;
   [a[r],a[k]]=[a[k],a[r]];
   const d=inv[a[r][c]];for(let j=c;j<a[r].length;j++)a[r][j]=mod(a[r][j]*d);
   for(let i=0;i<a.length;i++)if(i!==r&&a[i][c]){const f=a[i][c];for(let j=c;j<a[i].length;j++)a[i][j]=mod(a[i][j]-f*a[r][j]);}
   piv.push(c);r++;
  }
  return {a,piv,rank:r};
 }
 function leftNull(t){
  const f=rows(t).map(feature);
  const z=rref(Array.from({length:28},(_,i)=>f.map(row=>row[i])));
  const nulls=[];
  for(let j=0;j<f.length;j++)if(!z.piv.includes(j)){
   const w=Array(f.length).fill(0);w[j]=1;
   z.piv.forEach((p,i)=>w[p]=mod(-z.a[i][j]));check(f[0].every((_,i)=>dot(w,f.map(x=>x[i]))===0),"null verification");nulls.push(w);
  }
  return {rank:z.rank,nulls};
 }
 function scan(t,model){
  const pass=[0,0,0,0,0,0],matches=[];
  for(let off=0;off+174<=t.length;off++){
   let ok=true;
   for(let j=0;j<6;j++){
    for(const w of model.nulls){let s=0;for(let i=0;i<29;i++)s+=w[i]*t[off+6*i+j];if(s%29){ok=false;break;}}
    if(!ok)break;pass[j]++;
   }
   if(ok)matches.push(off);
  }
  return {windows:Math.max(0,t.length-173),pass,matches};
 }
 function fit(c,p){
  const X=rows(c).map(feature),Y=rows(p);
  const z=rref(X.map((x,i)=>x.concat(Y[i])),28);
  check(z.rank===28,"rank deficient fit");
  for(let i=z.rank;i<z.a.length;i++)check(z.a[i].slice(28).every(x=>!x),"inconsistent fit");
  const k=Array.from({length:6},(_,j)=>z.a.slice(0,28).map(row=>row[28+j]));
  check(eq(rows(c).flatMap(x=>k.map(w=>dot(w,feature(x)))),p),"fit replay");return k;
 }
 function encode(s,translit){
  const alpha=translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),out=[];
  for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
   for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const q=alpha.find(x=>w.startsWith(x.s,i));check(q,"unrecognized "+w);out.push(q.i);i+=q.s.length;}}
  }return out;
 }
 function shear(t,seed,dir){
  // Three affine shears on first five coordinates plus an invertible quadratic shear in coordinate 5.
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
 check(target.length===174&&target.every(x=>Number.isInteger(x)&&x>=0&&x<29),"target");
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((t,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(t,corpus.translit)]).concat(solved);
 const model=leftNull(target);
 const original=donors.map(([name,t])=>({name,...scan(t,model)}));
 const controls=[0,1,2].map((n)=>{
  const [name,t]=donors[n],off=[3301,1033,2014][n],p=t.slice(off,off+174),c=shear(p,n+1,1);
  check(eq(shear(c,n+1,-1),p),"control invertibility");
  const m=leftNull(c),s=scan(t,m);check(s.matches.includes(off),"control donor missing");
  const fitted=fit(c,p);
  const test=t.slice(off+174,off+348),ct=shear(test,n+1,1);
  check(eq(rows(ct).flatMap(x=>fitted.map(w=>dot(w,feature(x)))),test),"independent quadratic inverse prediction");
  return {name,off,rank:m.rank,matches:s.matches,pass:s.pass,held:174,heldMatches:174};
 });
 return {model,original,controls,windows:original.reduce((s,x)=>s+x.windows,0),matches:original.reduce((s,x)=>s+x.matches.length,0)};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
