"use strict";
/** Same receiver, physical chapter-private draw tape. Last physical page(s) held.
 * Longest p40–53 chapter is the first independently scoped transfer.
 */
const qlist=[8,13],bounds=[[0,2],[3,7],[8,14],[15,22],[23,26],[27,32],[33,39],[40,53],[54,55]];
function scope(gp,a,b,cutPage=null){
 const pages=gp.pages.filter(p=>p.page>=a&&p.page<=b),C=pages.flatMap(p=>p.indices);
 if(cutPage===null){let total=0,best=Infinity;for(const p of pages){if(p.page===b)break;total+=p.indices.length;const err=Math.abs(total-.8*C.length);if(err<best){best=err;cutPage=p.page;}}}
 const cut=pages.filter(p=>p.page<=cutPage).reduce((s,p)=>s+p.indices.length,0);
 return {a,b,cutPage,n:C.length,cut,C};
}
function run(core,S,LM,gp,{q=8,a=40,b=53,d=1,seed=3301181,offset=25000,original=false}={}){
 const x=scope(gp,a,b,a===40&&b===53?48:null),R=S.rng(seed),K=Array.from({length:q},()=>R(36)),plant=original?null:core.plant(LM.tests[d].slice(offset),K,x.n);
 const C=plant?plant.C:x.C,out=S.recover(core,LM,C,q,x.cut,S.dictionary(LM)),best=out.best,trueKey=plant?S.canonical(K):null;
 const stat={q,a,b,cutPage:x.cutPage,n:x.n,cut:x.cut,d,seed,offset,K:plant?K:null,trueKey,best:best.K,fit:best.fit,held:best.held,
 truthRank:plant?out.rows.findIndex(v=>v.K.every((k,i)=>k===trueKey[i]))+1:null,
 heldAccuracy:plant?best.posterior?.plain.slice(x.cut).filter((v,i)=>v===plant.R[x.cut+i]).length/(x.n-x.cut):null,
 retained:best.posterior?.plain.slice(x.cut,x.cut+160).map(v=>v===29?" ":gp.translit[v]).join(""),rounded:out.rounded};
 return {stat,out};
}
module.exports={qlist,bounds,scope,run};
if(typeof require!=="undefined"&&require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const core=require("./lp2_mod36_period2_draw_clock_exact_sft.cjs"),S=require("./lp2_mod36_periodic_draw_clock_moment_recovery_sft.cjs"),gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
 const LM=core.language(gp,["gibran_prophet_58585.txt","emerson_essays_2944.txt","shakespeare_first300k.txt"].map(f=>read("resources/control/"+f)));
 const [q,a,b,d,seed,offset]=process.argv.slice(2);
 console.log(JSON.stringify(run(core,S,LM,gp,{q:Number(q||8),a:Number(a||40),b:Number(b||53),d:d==="original"?0:Number(d||1),seed:Number(seed||3301181),offset:Number(offset||25000),original:d==="original"}),null,2));
}
