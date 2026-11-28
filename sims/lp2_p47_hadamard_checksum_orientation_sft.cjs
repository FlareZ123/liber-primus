'use strict';
const fs = require('node:fs'), path = require('node:path');
/** @param {{pages: {page:number,indices:number[]}[],runes:string[],translit:string[]}} corpus @param {{sections:{source_text:string}[]}} native */
function run(corpus,native){
 const m=x=>(x%29+29)%29,assert=(x,s)=>{if(!x)throw Error(s)};
 const rows=Array.from({length:29},(_,i)=>corpus.pages.find(p=>p.page===47).indices.slice(38+6*i,44+6*i));
 const descriptor=t=>{let s=0,p=1,u=0,v=1;return [2,1,0].map(j=>{const a=t[j],b=t[5-j],x=m(22*a+25*b),y=m(25*a+22*b);s=m(s+a+b);p=m(p*a*b);u=m(u+x+y);v=m(v*x*y);return [s,p,u,v].join(",")}).join(";")};
 const domains=rows.map(row=>{const sums=[0,1,2].map(j=>m(row[j]+row[5-j]));const want=descriptor(row),d=[];for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let c=0;c<29;c++){const t=[a,b,c,m(sums[2]-c),m(sums[1]-b),m(sums[0]-a)];if(descriptor(t)===want)d.push(t)}return d});
 const pairs=(d,j)=>[...new Map(d.map(t=>[t[j]*29+t[5-j],[t[j],t[5-j]]])).values()];
 for(const d of domains)assert([0,1,2].reduce((a,j)=>a*pairs(d,j).length,1)===d.length,"pair independence");
 const sum=Array.from({length:6},(_,j)=>rows.reduce((a,t)=>a+t[j],0)),prod=Array.from({length:6},(_,j)=>rows.reduce((a,t)=>m(a*t[j]),1));
 const key=(s,t,p,q)=>s+1024*(t+1024*(p+29*q));
 function count(j,fixed,products){
   const k=5-j;let states=new Map([[key(0,0,1,1),1n]]);let peak=1;
   for(let i=0;i<29;i++){
     const d=fixed&&(i===0||i===28)?[rows[i]]:domains[i],ds=pairs(d,j),next=new Map();
     for(const [z,w] of states){
       const s=z%1024,t=Math.floor(z/1024)%1024,p=Math.floor(z/1048576)%29,q=Math.floor(z/30408704);
       for(const [a,b] of ds){
         if(s+a>sum[j]||t+b>sum[k])continue;
         const nz=key(s+a,t+b,products?m(p*a):1,products?m(q*b):1);
         next.set(nz,(next.get(nz)||0n)+w);
       }
     }
     states=next;peak=Math.max(peak,states.size);
   }
   return {count:states.get(key(sum[j],sum[k],products?prod[j]:1,products?prod[k]:1))||0n,peak};
 }
 const idx=new Map(corpus.runes.map((x,i)=>[x,i])),n=new Float64Array(841).fill(.5),d=new Float64Array(29).fill(14.5);
 for(const record of native.sections){const p=[...record.source_text].map(x=>idx.get(x)).filter(x=>x!==undefined);for(let i=1;i<p.length;i++){n[29*p[i-1]+p[i]]++;d[p[i-1]]++;}}
 const log=n.map((v,i)=>Math.log(v/d[Math.floor(i/29)]));
 const bigram=t=>t.slice(1).reduce((a,v,i)=>a+log[t[i]*29+v],0);
 function viterbi(fixed){
   let states=new Map();
   for(let i=0;i<29;i++){
     const ds=fixed&&(i===0||i===28)?[rows[i]]:domains[i],next=new Map();
     for(const t of ds){
       const s=bigram(t);
       if(!i){const p=next.get(t[5]);if(!p||p.score<s)next.set(t[5],{score:s,tape:t});continue;}
       for(const [last,p] of states){const score=p.score+s+log[last*29+t[0]],prev=next.get(t[5]);if(!prev||score>prev.score)next.set(t[5],{score,tape:p.tape.concat(t)});}
     }
     states=next;
   }
   const best=[...states.values()].sort((a,b)=>b.score-a.score)[0];
   assert(Math.abs(bigram(best.tape)-best.score)<1e-8,"score replay");
   assert(rows.every((t,i)=>descriptor(t)===descriptor(best.tape.slice(6*i,6*i+6))),"descriptor replay");
   return {score:best.score/173,tape:best.tape,render:best.tape.map(x=>corpus.translit[x]).join("")};
 }
 const counts=[];
 for(const fixed of [false,true])for(const products of [false,true]){
   const a=[0,1,2].map(j=>count(j,fixed,products)),total=a.reduce((s,v)=>s*v.count,1n);
   assert(total>0n,"original missing");
   counts.push({fixed,products,parts:a.map(v=>({count:String(v.count),peak:v.peak})),count:String(total),bits:Math.log2(Number(total))});
 }
 return {sum,prod,counts,viterbi:[viterbi(false),viterbi(true)],raw:bigram(rows.flat())/173};
}
const files=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json"];
const result=run(...files.map(p=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))));
if(result.counts[3].count!=="11244381894960396") throw Error("exact fiber regression");
console.log(JSON.stringify(result,null,2));
