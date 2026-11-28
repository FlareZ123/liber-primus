"use strict";
/**
 * Reuse one unknown mod36 key at each physical printed line, with full
 * hidden emission and strict retry. Two fixed initial-state conventions:
 * reset last accepted output, or carry previous printed rune within page.
 * Native controls continue text across line boundaries. Fit even/odd
 * p0..39 independently, predict all p40..55 lines.
 * node sims/lp2_mod36_shared_line_key_sft.cjs [control|original] [reset|carry] [seed] [--independent]
 */
const core=require("./lp2_mod36_shared_prefix_key_sft.cjs");
function parse(gp,transcript){
  const ri=new Map(gp.runes.map((x,i)=>[x,i]));
  const raw=transcript.split(/\r?\n/u).map(s=>Array.from(s).filter(x=>ri.has(x)).map(x=>ri.get(x))).filter(x=>x.length);
  const pages=[];let j=0,total=0;
  for(const p of gp.pages.filter(x=>x.page<56&&x.indices.length)){
    const lines=[];let n=0;
    while(n<p.indices.length){const c=raw[j++];if(n+c.length>p.indices.length)throw Error("line crosses page");lines.push(c);n+=c.length;}
    if(lines.flat().join(",")!==p.indices.join(","))throw Error("page reconstruction");
    pages.push({page:p.page,lines});total+=n;
  }
  if(total!==12956||pages.length!==55||j!==594)throw Error("source counts");
  return pages;
}
function experiment(raw,options={}){
  const mode=options.mode||"control",carry=!!options.carry,seed=options.seed??3301522,steps=options.steps??32,beam=options.beam??4,lm=core.train(raw),pages=parse(lm.gp,raw.transcript),r=core.rng(seed);
  const K=Array.from({length:200},()=>r(36)),fitA=[],fitB=[],hold=[],holds=[];
  for(const [pidx,p] of pages.entries()){
    const source=lm.held[pidx%3],offset=r(source.length-1800),P=source.slice(offset,offset+1800);
    let at=0,iv=36;
    for(const [line,C] of p.lines.entries()){
      let plant;
      if(mode==="control"){
        const key=options.independent?Array.from({length:200},()=>r(36)):K;
        plant=core.sender(P.slice(at),key,C.length,iv===36?-1:iv);
        at+=plant.all.length;
      }
      const c=mode==="original"?C:plant.C,entry={C:c,iv};
      if(p.page>=40){hold.push(entry);holds.push({page:p.page,line,truth:plant?.out??null});}
      else if(p.page%2===0)fitA.push(entry);else fitB.push(entry);
      iv=carry?c.at(-1):36;
    }
  }
  if(fitA.length!==216||fitB.length!==228||hold.length!==150)throw Error("split counts");
  const A=core.beamSearch(fitA,lm,steps,beam),B=core.beamSearch(fitB,lm,steps,beam);
  function pred(key){
    const rows=hold.map(C=>core.likelihood(C,key,lm));
    const curve=Array.from({length:steps},(_,i)=>rows.reduce((s,x)=>s+(x.curve[i]??-Infinity),0));
    return {score:rows.reduce((s,x)=>s+x.score,0),curve,expectedObserved:rows.reduce((s,x)=>s+(x.count??0),0),completed:rows.reduce((s,x)=>s+(x.completed??0),0)};
  }
  const truth=mode==="control"&&!options.independent?K.slice(0,steps):null;
  return {mode,carry,seed,steps,beam,independent:!!options.independent,counts:[fitA.length,fitB.length,hold.length],truth,
    A:{key:A.K,score:A.score,accuracy:truth?A.K.filter((x,i)=>x===truth[i]).length:null,held:pred(A.K),trace:A.trace},
    B:{key:B.K,score:B.score,accuracy:truth?B.K.filter((x,i)=>x===truth[i]).length:null,held:pred(B.K),trace:B.trace},
    agreement:A.K.filter((x,i)=>x===B.K[i]).length,oracle:truth?pred(truth):null};
}
module.exports={parse,experiment};
if(require.main===module){
  const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
  const raw={gp:read("resources/liber-primus/lp2-corpus.json"),transcript:read("resources/liber-primus/lp2-transcription.txt"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
  console.log(JSON.stringify(experiment(raw,{mode:process.argv[2]||"control",carry:process.argv[3]==="carry",seed:Number(process.argv[4]||3301522),independent:process.argv.includes("--independent")}),null,2));
}
