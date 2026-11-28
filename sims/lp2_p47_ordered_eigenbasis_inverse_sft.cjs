'use strict';
const fs=require('node:fs'),path=require('node:path');
function experiment(texts){
 const c=JSON.parse(texts[0]),native=JSON.parse(texts[1]),m=x=>(x%29+29)%29,inv=x=>Array.from({length:28},(_,i)=>i+1).find(y=>m(x*y)===1),same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),assert=(x,s)=>{if(!x)throw Error(s)};
 const F=[26,3,18,18],di=inv(m(F[0]*F[3]-F[1]*F[2])),R=[m(di*F[3]),m(-di*F[1]),m(-di*F[2]),m(di*F[0])];
 const action=(x,y,A)=>[m(A[0]*x+A[1]*y),m(A[2]*x+A[3]*y)];
 const transform=(t,A,depth)=>{const out=t.slice();for(let i=0;i<t.length;i+=6)for(let j=0;j<3;j++){let x=t[i+j],y=t[i+5-j];for(let k=0;k<(depth?j+1:1);k++)[x,y]=action(x,y,A);out[i+j]=x;out[i+5-j]=y;}return out};
 const runeIndex=new Map(c.runes.map((x,i)=>[x,i]));
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>runeIndex.get(x)).filter(x=>x!==undefined)]);
 const enc=t=>{const alpha=c.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),out=[];for(const w of t.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[])for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const a=alpha.find(x=>w.startsWith(x.s,i));assert(a,"encode "+w);out.push(a.i);i+=a.s.length;}}return out;};
 const counts=new Float64Array(29*29).fill(.5),totals=new Float64Array(29).fill(14.5);
 for(const [,p] of solved)for(let i=1;i<p.length;i++){counts[p[i-1]*29+p[i]]++;totals[p[i-1]]++;}
 const log=counts.map((x,i)=>Math.log(x/totals[Math.floor(i/29)]));
 const score=t=>t.slice(1).reduce((s,x,i)=>s+log[t[i]*29+x],0)/(t.length-1);
 const bound=t=>{let z=0;const best=[];for(let i=0;i<29;i++){for(let k=1;k<6;k++)z+=log[t[i*6+k-1]*29+t[i*6+k]];let b=-Infinity;for(let j=0;j<29;j++)if(i!==j)b=Math.max(b,log[t[i*6+5]*29+t[j*6]]);best.push(b);}return (z+best.reduce((a,b)=>a+b,0)-Math.min(...best))/173;};
 const target=c.pages.find(x=>x.page===47).indices.slice(38,212);
 const result=[];for(const depth of [false,true])for(const dir of [1,-1]){
  const A=dir===1?F:R,B=dir===1?R:F,p=transform(target,A,depth);assert(same(transform(p,B,depth),target),"target roundtrip");
  result.push({depth,dir,plaintext:p,render:p.map(x=>c.translit[x]).join(""),score:score(p),rowOrderUpperBound:bound(p)});
 }
 const control=[];for(const [name,t] of solved.filter(x=>x[1].length>=174).slice(0,3))for(const depth of [false,true])for(const dir of [1,-1]){
  const p=t.slice(0,174),A=dir===1?F:R,B=dir===1?R:F,ct=transform(p,B,depth),decoded=transform(ct,A,depth);assert(same(decoded,p),"plant");control.push({name,depth,dir,score:score(decoded),exact:true});
 }
 const donors=texts.slice(2).map((t,i)=>[["Shakespeare","Gibran","Emerson"][i],enc(t)]).map(([name,t])=>{
  let v=0;for(let i=1;i<174;i++)v+=log[t[i-1]*29+t[i]];let min=v/173;const below=result.map(()=>0);
  for(let j=0;j+174<=t.length;j++){if(j)v+=log[t[j+172]*29+t[j+173]]-log[t[j-1]*29+t[j]];const z=v/173;min=Math.min(min,z);result.forEach((x,i)=>{if(z<=x.rowOrderUpperBound)below[i]++;});}
  return {name,windows:t.length-173,min,below};
 });
 const directPairControls=29**2;for(let x=0;x<29;x++)for(let y=0;y<29;y++)assert(same(action(...action(x,y,F),R),[x,y]),"pair roundtrip");
 return {F,R,rawScore:score(target),directPairControls,result,control,donors};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));
