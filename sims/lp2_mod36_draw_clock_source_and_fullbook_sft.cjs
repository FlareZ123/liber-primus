"use strict";
const {kernel,forward,posterior,plant,language}=require("./lp2_mod36_period2_draw_clock_exact_sft.cjs");
function run(gp,grid,texts){
 const LM=language(gp,texts),alpha="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx",T=grid.pages.flatMap(p=>p.tokens).map(t=>alpha.indexOf(t[0])*60+alpha.indexOf(t[1]));
 const nodes=[];let j=115;do{nodes.push(j);j=T[j]}while(j!==115&&nodes.length<256);
 if(j!==115||nodes.length!==11)throw Error("source cycle");
 const K=nodes.map(n=>n%36),m=kernel(K,LM),C=gp.pages.filter(p=>[49,51].includes(p.page)).flatMap(p=>p.indices),original=forward(C,m),post=posterior(C,m);
 const control=LM.tests.map((P,i)=>{const {C,R}=plant(P.slice(1000,3500),K,158),f=forward(C,m),post=posterior(C,m);return {i,ll:f.ll,accuracy:post.plain.filter((p,j)=>p===R[j]).length/158}});
 const cycle11={nodes,K,originalLL:original.ll,originalPrefix:original.prefix,MAP:post?.plain.map(p=>p===29?" ":gp.translit[p]).join(""),control};
 const all=gp.pages.filter(p=>p.page<56).flatMap(p=>p.indices),fit=gp.pages.filter(p=>p.page<40).flatMap(p=>p.indices),n=all.length,cut=fit.length,seeds=[[3,15],[21,26],[6,28]],tr=LM.tests.map((P,i)=>({name:"control"+i,K:seeds[i],...plant(P,seeds[i],n)}));
 tr.unshift({name:"original",C:all});
 const scores=tr.map(()=>[]);
 for(let a=0;a<36;a++)for(let b=0;b<36;b++)if(a!==b){
   const K=[a,b],m=kernel(K,LM);
   tr.forEach((t,i)=>{const z=forward(t.C.slice(0,cut),m);scores[i].push({K,ll:z.ll,prefix:z.prefix})});
 }
 const results=tr.map((t,i)=>{
   const rows=scores[i].sort((a,b)=>(b.ll-a.ll)||(b.prefix-a.prefix)),good=rows.filter(x=>Number.isFinite(x.ll)),best=good[0],out={name:t.name,truth:t.K,finite:good.length,maxPrefix:Math.max(...rows.map(x=>x.prefix))};
   if(!best)return out;
   const m=kernel(best.K,LM),full=forward(t.C,m),post=posterior(t.C,m);
   return {...out,best,fullPrefix:full.prefix,fullLL:full.ll,heldLL:full.ll-best.ll,heldN:n-cut,retainedAccuracy:t.R&&post?post.plain.filter((p,j)=>p===t.R[j]).length/n:undefined,MAPfirst200:post?.plain.slice(0,200).map(p=>p===29?" ":gp.translit[p]).join("")};
 });
 return {cycle11,n,cut,results};
}
module.exports={run};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),read=p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8");
 const gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json")),grid=JSON.parse(read("resources/liber-primus/lp2-grid-256.json")),texts=["shakespeare_first300k.txt","gibran_prophet_58585.txt","emerson_essays_2944.txt"].map(f=>read("resources/control/"+f));
 console.log(JSON.stringify(run(gp,grid,texts),null,2));
}
