"use strict";
// Phase-marginal cycle estimator: distinct estimand from absolute initial phase.
const q=16,cut=1479,length=1883;
const canonical=K=>K.map((_,i)=>K.slice(i).concat(K.slice(0,i)).join(",")).sort()[0];
function logMean(values){const m=Math.max(...values);return m+Math.log(values.reduce((a,v)=>a+Math.exp(v-m),0)/values.length);}
function integrated(C,e,blind,cut0=cut){
 const phases=Array.from({length:e.q},(_,i)=>blind.likelihood(C,e,i,cut0));
 const fit=logMean(phases.map(x=>x.fit*cut0)),total=logMean(phases.map(x=>x.total*C.length));
 return {fit:fit/cut0,held:cut0<C.length?(total-fit)/(C.length-cut0):null,total:total/C.length,
   phases,fitPhasePosterior:phases.map(x=>Math.exp(x.fit*cut0-fit)/e.q)};
}
function averagedInitial(e,blind){
 const z=new Float64Array(e.N);for(let s=0;s<e.q;s++){const a=blind.initial(e,s);for(let j=0;j<e.N;j++)z[j]+=a[j]/e.q;}return z;
}
function run(raw,base,pair,blind,post,opt){
 const m=base.model(raw,"delete");let C,z=null,truth=null;
 if(opt.original)C=m.gp.pages[15].indices.slice(20).concat(m.gp.pages.slice(16,23).flatMap(p=>p.indices));
 else{truth=pair.randomKey(q,opt.keySeed);z=pair.plant(m.tests[opt.source].slice(opt.offset),truth,length,opt.deleteSeed);C=z.C;}
 if(C.length!==length)throw Error("fixture size");
 const fit=C.slice(0,cut),a=pair.approximate(m,q),rows=[];
 for(const seed of [17,3301,1033,761]){
   const init=a.anneal(fit,seed,20000),refined=a.coordinate(fit,init.K,seed,6);rows.push({seed,init,refined});
 }
 const seen=new Set(),candidates=[];
 for(const row of rows){
   const K=row.refined.K,cy=canonical(K);if(seen.has(cy))continue;seen.add(cy);
   const e=blind.effective(K,m,base),v=integrated(fit,e,blind,cut);
   candidates.push({K,seed:row.seed,fit:v.fit,fitPhasePosterior:v.fitPhasePosterior,tailBound:e.tailBound,massError:e.massError});
 }
 candidates.sort((a,b)=>b.fit-a.fit);
 const best=candidates[0],e=blind.effective(best.K,m,base),score=integrated(C,e,blind,cut),p=post.posterior(C,e,e=>averagedInitial(e,blind));
 if(Math.abs(p.likelihood-score.total)>1e-9)throw Error("marginal score disagreement");
 const out={options:opt,cut,length,rows,candidates,best:{...best,score},posterior:{all:post.measure(p.rows,z?.retained||null,null),held:post.measure(p.rows,z?.retained||null,null,cut),maxMassError:p.maxMassError,mode:p.rows.map(x=>x.p),confidence:p.rows.map(x=>x.confidence),entropy:p.rows.map(x=>x.entropy)}};
 if(truth){
   const oracle=integrated(C,blind.effective(truth,m,base),blind,cut),cyclicMatch=pair.match(best.K,truth);
   out.truth={K:truth,cyclicMatch,oracle,heldAccuracy:out.posterior.held.modeAccuracy,heldGap:oracle.held-score.held};
   out.gate=cyclicMatch===q&&out.truth.heldAccuracy>=.75&&out.truth.heldGap<=.03;
 }
 return out;
}
module.exports={run,integrated,averagedInitial};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};
 const opt=JSON.parse(process.argv[2]||"{}");
 console.log(JSON.stringify(run(raw,require("./lp2_alt_periodic_exact_map_sft.cjs"),require("./lp2_alt29_deletion_pairmix_blind_key_sft.cjs"),require("./lp2_alt29_delete_blind_periodic_sft.cjs"),require("./lp2_alt29_delete_retained_posterior_sft.cjs"),opt),null,2));
}
