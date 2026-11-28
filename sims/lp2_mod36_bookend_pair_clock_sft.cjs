"use strict";
/** p <-> p+28, exclude the motivating p27/p55 and rune-free p22/p50.
 * A fresh-proposal exact pair likelihood calibrated on strict held-plaintext
 * retries, not an exact joint strict-pending likelihood. Each pair gets its
 * own arbitrary shared draw tape. No relative shift or fitted key.
 */
const core=require("./lp2_mod36_shared_draw_pair_sft.cjs");
function rng(seed){let s=seed>>>0;return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)%n;};}
function experiment(raw,start=0,count=12,original=false){
 const t=core.train(raw),m=core.model(t.f),pairs=[];
 for(let p=0;p<27;p++){const A=t.gp.pages[p].indices,B=t.gp.pages[p+28].indices,n=Math.min(A.length,B.length);if(n)pairs.push({p,q:p+28,n,A:A.slice(0,n),B:B.slice(0,n)});}
 if(pairs.length!==26||pairs.reduce((s,x)=>s+x.n,0)!==5587)throw Error("fixed source geometry");
 const score=(A,B)=>core.forward(A,B,m).score;
 const out=[];
 for(let i=start;i<start+count;i++){
   const r=rng(0x28a37f+i*1777),rows=[];
   for(const {p,q,n} of pairs){
     const u=t.held[(i+p)%3],v=t.held[(i+p+1)%3],
       a=r(u.length-3*n),b=r(v.length-3*n),P=u.slice(a,a+3*n),Q=v.slice(b,b+3*n),
       K=Array.from({length:6*n},()=>r(36)),L=Array.from({length:6*n},()=>r(36));
     const A=core.sender(P,K,n,true).map(x=>x.c),B=core.sender(Q,K,n,true).map(x=>x.c),C=core.sender(Q,L,n,true).map(x=>x.c);
     rows.push({p,q,n,common:score(A,B),independent:score(A,C)});
   }
   out.push({i,common:rows.reduce((s,x)=>s+x.common,0),independent:rows.reduce((s,x)=>s+x.independent,0),rows});
 }
 const orig=original?pairs.map(({p,q,n,A,B})=>({p,q,n,score:score(A,B)})):null;
 return {start,count,controls:out,original:orig,originalSum:orig?orig.reduce((s,x)=>s+x.score,0):null};
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
 console.log(JSON.stringify(experiment(raw,Number(process.argv[2]||0),Number(process.argv[3]||12),process.argv.includes("--original")),null,2));}
