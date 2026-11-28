"use strict";
/**
 * Source-fixed p50 horizontal low-digit gradient state test.
 *
 * The table is visibly 32 rows x 8 columns. For a nonzero equality-gap
 * innovation whose middle equality event maps to an interior cell, predict
 * the innovation sign from sign(low[right]-low[current]).
 *
 * No plaintext, language score, digit threshold, fitted coefficient, or key
 * search enters the statistic. Nulls include the full eight-neighbor family
 * so the rightward direction is not treated as pre-registered.
 */
const fs = require("fs");
const assert = require("assert");

const corpus = JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));
const grid = JSON.parse(fs.readFileSync("resources/liber-primus/lp2-grid-256.json","utf8"));
const tape = corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
const tokens = grid.pages.flatMap(p=>p.tokens);
const A = grid.alphabet;
const high0 = tokens.map(t=>A.indexOf(t[0]));
const low0 = tokens.map(t=>A.indexOf(t[1]));
assert.equal(tape.length,12956);
assert.equal(tokens.length,256);
assert.equal(grid.shape,"32 rows by 8 columns across LP2 pages 49, 50, 51");

const events=[];
for(let i=0;i+1<tape.length;i++) if(tape[i]===tape[i+1]) events.push(i);
assert.equal(events.length,86);

const updates=[];
for(let k=0;k<events.length-2;k++){
  const d=events[k+2]-2*events[k+1]+events[k];
  if(d) updates.push({k,r:events[k+1]&255,sign:Math.sign(d)});
}
assert.equal(updates.length,83);

const dirs=[
  ["up",-1,0],["down",1,0],["left",0,-1],["right",0,1],
  ["up-left",-1,-1],["up-right",-1,1],["down-left",1,-1],["down-right",1,1]
];

/**
 * @param {number[]} low
 * @param {number} q
 * @param {number} dr
 * @param {number} dc
 * @param {Set<number>|null} allowedK
 */
function neighborScore(low,q,dr,dc,allowedK=null){
  let n=0,correct=0,ties=0,skip=0;
  for(const u of updates){
    if(allowedK && !allowedK.has(u.k)) continue;
    const r=(u.r+q)&255,row=r>>3,col=r&7,nr=row+dr,nc=col+dc;
    if(nr<0||nr>=32||nc<0||nc>=8){skip++;continue}
    const pred=Math.sign(low[(nr<<3)+nc]-low[r]);
    if(!pred){ties++;continue}
    n++; correct+=Number(pred===u.sign);
  }
  return {n,correct,ties,skip,rate:correct/n,margin:2*correct-n};
}

/** @param {number[]} low */
function maxNeighborMargin(low){
  let best=-1,right=null,bestName=null;
  for(const [name,dr,dc] of dirs){
    const x=neighborScore(low,0,dr,dc);
    const abs=Math.abs(x.margin);
    if(abs>best){best=abs;bestName=name}
    if(name==="right") right=x;
  }
  return {best,bestName,right};
}

/** @param {number[]} hi @param {number} q */
function highHits(hi,q=0){
  let z=0;
  for(const e of events) z+=Number(hi[(e+q)&255]===0);
  return z;
}

const source=neighborScore(low0,0,0,1);
assert.deepEqual(
  {n:source.n,correct:source.correct,ties:source.ties,skip:source.skip,margin:source.margin},
  {n:73,correct:52,ties:1,skip:9,margin:31}
);
const sourceFamily=maxNeighborMargin(low0);
assert.equal(sourceFamily.best,31);
assert.equal(sourceFamily.bestName,"right");
assert.equal(highHits(high0),33);

const phaseRows=Array.from({length:256},(_,q)=>{
  const x=neighborScore(low0,q,0,1);
  return {q,...x,high:highHits(high0,q),joint:x.correct+highHits(high0,q)};
});
const byCorrect=phaseRows.slice().sort((a,b)=>b.correct-a.correct||b.margin-a.margin);
const byRate=phaseRows.slice().sort((a,b)=>b.rate-a.rate||b.correct-a.correct);
const byMargin=phaseRows.slice().sort((a,b)=>b.margin-a.margin||b.correct-a.correct);
const byJoint=phaseRows.slice().sort((a,b)=>b.joint-a.joint||b.margin-a.margin);
assert.equal(byCorrect[0].q,0);
assert.equal(byRate[0].q,0);
assert.equal(byMargin[0].q,0);
assert.equal(byJoint[0].q,0);
assert.equal(byCorrect[1].correct,47);
assert.equal(byJoint[0].joint,85);
assert.equal(byJoint[1].joint,73);

const firstKs=new Set(Array.from({length:41},(_,i)=>i));
const secondKs=new Set(Array.from({length:41},(_,i)=>i+43));
const first=neighborScore(low0,0,0,1,firstKs);
const second=neighborScore(low0,0,0,1,secondKs);
assert.deepEqual({n:first.n,correct:first.correct,ties:first.ties,skip:first.skip},{n:36,correct:24,ties:0,skip:5});
assert.deepEqual({n:second.n,correct:second.correct,ties:second.ties,skip:second.skip},{n:35,correct:26,ties:1,skip:4});

const panels={49:{n:0,correct:0,ties:0,skip:0},50:{n:0,correct:0,ties:0,skip:0},51:{n:0,correct:0,ties:0,skip:0}};
for(const u of updates){
  const r=u.r,p=r<80?49:r<184?50:51,z=panels[p];
  if((r&7)===7){z.skip++;continue}
  const pred=Math.sign(low0[r+1]-low0[r]);
  if(!pred){z.ties++;continue}
  z.n++;z.correct+=Number(pred===u.sign);
}
for(const z of Object.values(panels)) z.rate=z.correct/z.n;
assert.deepEqual(
  Object.fromEntries(Object.entries(panels).map(([p,z])=>[p,[z.n,z.correct,z.ties,z.skip]])),
  {"49":[19,12,0,5],"50":[28,20,1,2],"51":[26,20,0,2]}
);

// Row-boundary diagnostic: ordinary row-major +1, including row transitions.
let linearN=0,linearCorrect=0,linearTies=0;
for(const u of updates){
  const r=u.r,nr=(r+1)&255,pred=Math.sign(low0[nr]-low0[r]);
  if(!pred){linearTies++;continue}
  linearN++;linearCorrect+=Number(pred===u.sign);
}
assert.deepEqual([linearN,linearCorrect,linearTies],[80,55,3]);

/** @param {number} seed */
function rng(seed){let s=seed>>>0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s>>>0}}
/** @param {number[]} a @param {()=>number} r */
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=r()%(i+1);[a[i],a[j]]=[a[j],a[i]]}}

const highClasses=new Map();
high0.forEach((h,i)=>{if(!highClasses.has(h))highClasses.set(h,[]);highClasses.get(h).push(i)});

/** @param {number} seed @param {number} draws */
function conditionalLowNull(seed,draws){
  const r=rng(seed);let geRight=0,geFamily=0;
  for(let d=0;d<draws;d++){
    const low=low0.slice();
    for(const idx of highClasses.values()){
      const vals=idx.map(i=>low0[i]);shuffle(vals,r);
      idx.forEach((p,j)=>{low[p]=vals[j]});
    }
    const m=maxNeighborMargin(low);
    geRight+=Number(m.right.margin>=31);
    geFamily+=Number(m.best>=31);
  }
  return {seed,draws,geRight,geFamily,
    upperRight:(geRight+1)/(draws+1),upperFamily:(geFamily+1)/(draws+1)};
}

/** @param {number} seed @param {number} draws */
function wholeTokenNull(seed,draws,rowwise=false){
  const r=rng(seed);let geRight=0,geFamily=0,geJoint=0;
  for(let d=0;d<draws;d++){
    const p=Array.from({length:256},(_,i)=>i);
    if(rowwise){
      for(let row=0;row<32;row++){
        const v=p.slice(row*8,row*8+8);shuffle(v,r);
        for(let c=0;c<8;c++)p[row*8+c]=v[c];
      }
    } else shuffle(p,r);
    const hi=p.map(i=>high0[i]),low=p.map(i=>low0[i]),m=maxNeighborMargin(low);
    geRight+=Number(m.right.margin>=31);
    geFamily+=Number(m.best>=31);
    geJoint+=Number(highHits(hi)+m.best>=64);
  }
  return {seed,draws,rowwise,geRight,geFamily,geJoint,
    upperRight:(geRight+1)/(draws+1),upperFamily:(geFamily+1)/(draws+1),
    upperJoint:(geJoint+1)/(draws+1)};
}

const draws=20000;
const condA=conditionalLowNull(0x17085031,draws);
const condB=conditionalLowNull(0x51a7b00b,draws);
assert.deepEqual([condA.geRight,condA.geFamily],[0,12]);
assert.deepEqual([condB.geRight,condB.geFamily],[1,10]);
const tokA=wholeTokenNull(0x33011708,draws,false);
const tokB=wholeTokenNull(0x91c1cada,draws,false);
assert.deepEqual([tokA.geRight,tokA.geFamily,tokA.geJoint],[0,21,0]);
assert.deepEqual([tokB.geRight,tokB.geFamily,tokB.geJoint],[1,15,0]);
const rowNull=wholeTokenNull(0x8badf00d,draws,true);
assert.deepEqual([rowNull.geRight,rowNull.geFamily,rowNull.geJoint],[1,10,0]);


const interiorRows=[];
for(const u of updates){
  const r=u.r;
  if((r&7)===7) continue;
  const g=Math.sign(low0[r+1]-low0[r]);
  const half=low0[r]<30?1:-1;
  interiorRows.push({r,g,half,y:u.sign,low:low0[r],right:low0[r+1]});
}
const nonTie=interiorRows.filter(x=>x.g);
const agree=nonTie.filter(x=>x.g===x.half);
const disagree=nonTie.filter(x=>x.g!==x.half);
const incrementalHalfRadixControl={
  interior:interiorRows.length,
  gradientNonTies:nonTie.length,
  gradientCorrect:nonTie.filter(x=>x.g===x.y).length,
  halfRadixCorrect:interiorRows.filter(x=>x.half===x.y).length,
  agree:agree.length,
  agreeBothCorrect:agree.filter(x=>x.g===x.y).length,
  disagree:disagree.length,
  disagreeGradientCorrect:disagree.filter(x=>x.g===x.y).length,
  disagreeHalfCorrect:disagree.filter(x=>x.half===x.y).length
};
assert.deepEqual(incrementalHalfRadixControl,{
  interior:74,gradientNonTies:73,gradientCorrect:52,halfRadixCorrect:53,
  agree:57,agreeBothCorrect:44,disagree:16,disagreeGradientCorrect:8,disagreeHalfCorrect:8
});

// Conditional diagnostic: once the current low-digit level is held approximately
// fixed (six source-visible decimal decades), shuffle only observed right-neighbor
// values among event cells in the same decade. The right value is no longer an
// exceptional predictor; this is a post-discovery control, not a universal p-value.
const byDecile=new Map();
for(const x of nonTie){
  const b=Math.floor(x.low/10);
  if(!byDecile.has(b)) byDecile.set(b,[]);
  byDecile.get(b).push(x);
}
const prng=makeRng(0x17c0ffee);
let proxyGe=0;
for(let d=0;d<50000;d++){
  let correct=0;
  for(const xs of byDecile.values()){
    const rights=xs.map(x=>x.right);
    shuffle(rights,prng);
    xs.forEach((x,i)=>{
      const g=Math.sign(rights[i]-x.low);
      correct+=Number(g!==0 && g===x.y);
    });
  }
  proxyGe+=Number(correct>=52);
}
assert.equal(proxyGe,1004);
const proxyConditional={draws:50000,ge:proxyGe,upper:(proxyGe+1)/50001};

console.log(JSON.stringify({
  source,
  sourceEightNeighborFamily:sourceFamily,
  highZeroHits:33,
  phaseScan:{
    rightCorrectRank:1,rightRateRank:1,rightMarginRank:1,
    runnerUpCorrect:byCorrect[1].correct,
    jointHighPlusRightCorrect:85,jointRunnerUp:73
  },
  nonCrossingTemporalHalves:{first,second},
  printedPanels:panels,
  rowMajorSuccessorDiagnostic:{n:linearN,correct:linearCorrect,ties:linearTies,margin:2*linearCorrect-linearN},
  nulls:{conditionalLowWithinHigh:[condA,condB],wholeToken:[tokA,tokB],rowwiseWholeToken:rowNull},
  incrementalHalfRadixControl,proxyConditional,decision:"RIGHTWARD_LOW_GRADIENT_IS_SOURCE_ALIGNED_HALF_RADIX_PROXY_WITH_NO_INCREMENTAL_DIRECTIONAL_ACCURACY"
},null,2));
