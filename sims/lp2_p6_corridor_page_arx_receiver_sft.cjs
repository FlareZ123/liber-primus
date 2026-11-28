"use strict";
// Page-reset affine ARX receiver: decode uncribbed regions under each surviving shared coefficient vector.
const core=require("./lp2_p6_corridor_causal_arx_sft.cjs");
const mod=x=>((x%29)+29)%29;
const inv=Array.from({length:29},(_,x)=>x?Array.from({length:28},(_,i)=>i+1).find(y=>mod(x*y)===1):0);
function assert(v,msg){if(!v)throw Error(msg)}
const pages=[30,33,35,37,38,39,40,42];
function gp(text,corpus){
  const toks=corpus.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length),out=[];
  for(let w of text.toUpperCase().match(/[A-Z]+/g)||[]){
    w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
    for(let j=0;j<w.length;){
      const z=w.startsWith("ING",j)?{t:"ING",i:21}:w.startsWith("IO",j)?{t:"IO",i:27}:toks.find(x=>w.startsWith(x.t,j));
      assert(z,"GP encoding");out.push(z.i);j+=z.t.length;
    }
  }
  return out;
}
function train(tapes){
  const L=Array.from({length:29},()=>Array(29).fill(.5));
  for(const tape of tapes){const end=Math.floor(tape.length*.57);for(let i=1;i<end;i++)L[tape[i-1]][tape[i]]++}
  return L.map(row=>{const n=row.reduce((a,b)=>a+b,0);return row.map(v=>Math.log(v/n))});
}
function frames(d){return core.makeFrames({...d,packets:d.packets.filter(p=>pages.includes(p.p))},d.pageCuts)}
function grade(d,x,L,truth){
  const out=[];let log=0,n=0,correct=0,total=0;
  for(const f of frames(d)){
    const P=x?core.decryptFrame(d.C,f,x):d.C.slice(f.lo,f.hi);
    const p=d.packets.find(p=>p.start>=f.lo&&p.start<f.hi);
    for(let j=0;j<P.length;j++){
      const t=f.lo+j,held=t<p.start||t>=p.start+p.P.length;
      if(held){total++;if(truth&&P[j]===truth[t])correct++}
      if(j&&held&&(t-1<p.start||t-1>=p.start+p.P.length)){log+=L[P[j-1]][P[j]];n++}
    }
    out.push({page:p.p,plain:P});
  }
  return {mean:log/n,pairs:n,heldRunes:total,exactHeld:truth?correct:null,preview:out[0].plain.slice(0,100),pages:out};
}
function rank(d,L,truth){
  const gate=core.gate(d);
  const candidates=gate.pageCandidates.map(x=>({x,...grade(d,x,L,truth)})).sort((a,b)=>b.mean-a.mean);
  assert(candidates.length>0,"no candidates");
  return {counts:gate.counts,ranked:candidates.map(({pages,...v})=>v),bestPages:candidates[0].pages,raw:grade(d,null,L,truth).mean};
}
function plant(d,P,seed){
  const x=[7,2,3,5,8,11,13,17,19,23],C=[];
  let state=seed;
  function digit(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%29}
  for(let i=0;i<d.pageCuts.length-1;i++)for(let t=d.pageCuts[i];t<d.pageCuts[i+1];t++){
    if(t<d.pageCuts[i]+4){C.push(digit());continue}
    let z=P[t]-x[0];for(let j=1;j<=4;j++)z-=x[j]*P[t-j]+x[5+j]*C[t-j];
    C.push(mod(z*inv[x[5]]));
  }
  const packets=d.packets.map(p=>({...p,P:p.P.map((v,j)=>v===null?null:P[p.start+j])}));
  return {data:{...d,C,packets},x};
}
function run(corpus,rows,donors){
  const tapes=donors.map(t=>gp(t,corpus)),L=train(tapes);
  return [false,true].map(skip=>{
    const d=core.prepare(corpus,rows,skip),original=rank(d,L);
    const controls=tapes.slice(0,2).map((tape,j)=>{
      const P=tape.slice(Math.floor(tape.length*.57),Math.floor(tape.length*.57)+d.C.length);
      assert(P.length===d.C.length,"short donor");
      const p=plant(d,P,0x3301+j),z=rank(p.data,L,P);
      const hit=z.ranked.findIndex(v=>v.x.join()===p.x.join());
      assert(hit>=0,"planted key lost");
      const v=z.ranked[hit];assert(v.exactHeld===v.heldRunes,"planted inverse not exact");
      return {donor:j,candidates:z.ranked.length,trueRank:hit+1,score:v.mean,raw:z.raw,heldRunes:v.heldRunes,exactHeld:v.exactHeld,bestScore:z.ranked[0].mean};
    });
    return {skip,original,controls};
  });
}
module.exports={run};
if(require.main===module){
  const fs=require("node:fs"),paths=["resources/liber-primus/lp2-corpus.json","im-results/lp2-p6-corridor-allsecret-filter-affine-output.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
  const raw=paths.map(p=>fs.readFileSync(p,"utf8"));console.log(JSON.stringify(run(JSON.parse(raw[0]),JSON.parse(raw[1]).rows,raw.slice(2)),null,2));
}
