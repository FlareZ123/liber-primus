"use strict";
/** Exploratory recovery of three unknown, approximately balanced shared-key
 * page groups. Pair score is the calibrated fresh-proposal approximation;
 * key recovery itself uses exact held-plaintext strict retry factors.
 * Only fitting pages enter grouping. Held group selected using first 12
 * observed runes; conditional likelihood of later runes is withheld.
 */
const core=require("./lp2_mod36_shared_prefix_key_sft.cjs");
const pair=require("./lp2_mod36_shared_draw_pair_sft.cjs");
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function group(W,seed,restarts=32){
 const n=W.length,r=core.rng(seed),labels=Array.from({length:n},(_,i)=>i%3),best={score:-Infinity};
 function objective(g){let z=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(g[i]===g[j])z+=W[i][j];return z;}
 for(let t=0;t<restarts;t++){
   const g=shuffle(labels,r);let score=objective(g);
   for(let pass=0;pass<80;pass++){
     let delta=1e-10,u=-1,v=-1;
     for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(g[i]!==g[j]){
       let z=0;for(let k=0;k<n;k++)if(k!==i&&k!==j)z+=(g[k]===g[j]?1:g[k]===g[i]?-1:0)*(W[i][k]-W[j][k]);
       if(z>delta){delta=z;u=i;v=j;}
     }
     if(u<0)break;[g[u],g[v]]=[g[v],g[u]];score+=delta;
   }
   if(Math.abs(score-objective(g))>1e-7)throw Error("swap objective");
   if(score>best.score)best={score,g};
 }
 return best;
}
function experiment(raw,opt={}){
 const lm=core.train(raw),pm=pair.model(pair.train(raw).f),r=core.rng(opt.seed??3301577),pages=core.scopePages(lm.gp,"all"),keys=Array.from({length:3},()=>Array.from({length:1200},()=>r(36))),
   fit=[],held=[],truths=shuffle(pages.map((_,i)=>i%3),r);
 for(let j=0;j<pages.length;j++){
   const p=pages[j],n=Math.min(160,p.indices.length),P=lm.held[j%3],offset=r(P.length-n*4-100),key=opt.independent?Array.from({length:1200},()=>r(36)):keys[truths[j]],
     C=opt.original?p.indices.slice(0,n):core.sender(P.slice(offset,offset+4*n),key,n).C;
   (j%5===0?held:fit).push({page:p.page,C,truth:truths[j]});
 }
 const W=fit.map(()=>new Float64Array(fit.length));
 for(let i=0;i<fit.length;i++)for(let j=i+1;j<fit.length;j++)W[i][j]=W[j][i]=pair.forward(fit[i].C,fit[j].C,pm).score;
 const g=group(W,3301,32),fitted=[];
 for(let k=0;k<3;k++){
   const rows=fit.filter((_,i)=>g.g[i]===k),res=core.beamSearch(rows.map(x=>x.C.slice(0,64)),lm,40,32);
   const matches=keys.map(K=>res.K.filter((v,i)=>v===K[i]).length);
   fitted.push({group:k,pages:rows.map(x=>x.page),truthLabels:opt.original||opt.independent?null:rows.map(x=>x.truth),K:res.K,fit:res.score,matches:opt.original||opt.independent?null:matches});
 }
 const pred=[];
 for(const row of held){
   const choices=fitted.map(f=>({group:f.group,selector:core.likelihood(row.C.slice(0,12),f.K,lm).score})).sort((a,b)=>b.selector-a.selector||a.group-b.group);
   const best=choices[0],K=fitted[best.group].K,full=core.likelihood(row.C.slice(0,64),K,lm).score;
   pred.push({page:row.page,group:best.group,truth:opt.original||opt.independent?null:row.truth,selector:best.selector,full,conditional:full-best.selector,choices});
 }
 let match=0,total=0;for(let i=0;i<fit.length;i++)for(let j=i+1;j<fit.length;j++){match+=Number((g.g[i]===g.g[j])===(fit[i].truth===fit[j].truth));total++;}
 return {seed:opt.seed??3301577,original:!!opt.original,independent:!!opt.independent,groupScore:g.score,groupPairAccuracy:opt.original||opt.independent?null:match/total,fitted,pred,conditional:pred.reduce((s,x)=>s+x.conditional,0),matrix:W.map(x=>Array.from(x)),fitPages:fit.map(x=>x.page),keys:opt.original||opt.independent?null:keys.map(K=>K.slice(0,40))};
}
module.exports={group,experiment};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
 console.log(JSON.stringify(experiment(raw,{original:process.argv.includes("--original"),independent:process.argv.includes("--independent")}),null,2));
}
