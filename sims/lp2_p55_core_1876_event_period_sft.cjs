#!/usr/bin/env node
'use strict';
/*
 * Source-constrained GF29 matrix orders and LP2-length congruence.
 * Does NOT recover unknown plaintext. Independent image-census evidence for
 * 175 physical marks is in im-results/lp2-punctuation-identity-stream.md.
 * Usage: node sims/lp2_p55_core_1876_event_period_sft.cjs
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const derived=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json'));
const al='0123456789abcdefghijklmnopqrs';
const groups=derived.p55.groups.map(w=>[...w].map(c=>al.indexOf(c)));
assert.equal(groups.length,17);
assert.ok(groups.every(w=>w.length>0&&w.every(v=>v>=0)));
assert.deepEqual(groups.flat(),gp.pages.find(p=>p.page===55).indices);
const interiors=groups.flatMap(w=>w.slice(1,-1));
assert.equal(interiors.length,43);
const blocks=[interiors.slice(0,9),interiors.slice(9,34),interiors.slice(34)];
const sizes=[3,5,3];
const mod=x=>(x%29+29)%29;
function identity(n){return Array.from({length:n*n},(_,i)=>Number(Math.floor(i/n)===i%n));}
function mul(A,B,n){const out=new Array(n*n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  let x=0;for(let k=0;k<n;k++)x+=A[i*n+k]*B[k*n+j];
  out[i*n+j]=mod(x);
}return out;}
function power(A,n,e){let out=identity(n),base=A.slice();
  while(e>0){if(e%2)out=mul(out,base,n);base=mul(base,base,n);e=Math.floor(e/2);}return out;
}
function trace(A,n){let sum=0;for(let i=0;i<n;i++)sum+=A[i*n+i];return mod(sum);}
const periods=[28,1876,28];
const primeFactors=[[2,7],[2,7,67],[2,7]];
for(let k=0;k<3;k++){
  const A=blocks[k],n=sizes[k],T=periods[k],one=identity(n);
  assert.deepEqual(power(A,n,T),one,'matrix power must return to identity');
  for(const p of primeFactors[k])assert.notDeepEqual(power(A,n,T/p),one,'order excludes prime factor '+p);
}
assert.equal(periods[1],28*67);
assert.equal(gp.prime[18],67);
const unsolved=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(unsolved.length,12956);
const physicalMarks=175; // image-based, not inferred from a corrected text period count
assert.equal(unsolved.length+physicalMarks,7*periods[1]-1);
const legacy=read('resources/liber-primus/lp2-transcription.txt')
  .split('%').slice(0,55).join('%');
const legacyPeriods=(legacy.match(/\./g)||[]).length;
assert.equal(legacyPeriods,175);
// Preserve a warning: the legacy 175 periods are NOT a certified sequence
// of physical punctuation positions; two event positions were corrected in
// resources/transcriptions/lp2-image-corrected.txt.
const runemap=new Map(gp.runes.map((r,i)=>[r,i]));
const positions=[],observed=[];
let index=0,event=0;
for(const c of legacy){
  if(runemap.has(c)){
    observed.push(runemap.get(c));positions.push(event++);
    index++;
  }else if(c==='.')event++;
}
assert.deepEqual(observed,unsolved);
assert.equal(event,13131);
const ordinaryPositions=unsolved.map((_,i)=>i);
let state=identity(5);const traceStream=[];
for(let i=0;i<1876;i++){traceStream.push(trace(state,5));state=mul(state,blocks[1],5);}
assert.deepEqual(state,identity(5));
assert.deepEqual(traceStream.slice(0,8),[5,22,15,21,3,4,1,3]);
function evaluate(clock,sign){
  const p=unsolved.map((v,i)=>mod(v+sign*traceStream[clock[i]%1876]));
  let equals=0;const hist=Array(29).fill(0);
  for(let i=0;i<p.length;i++){hist[p[i]]++;if(i>0&&p[i]===p[i-1])equals++;}
  return {ioc:hist.reduce((a,v)=>a+v*(v-1),0)/(p.length*(p.length-1)),
    adjacentEquals:equals};
}
const gates={
  noDotMinus:evaluate(ordinaryPositions,-1),
  noDotPlus:evaluate(ordinaryPositions,1),
  legacyDotMinus:evaluate(positions,-1),
  legacyDotPlus:evaluate(positions,1)
};
assert.ok(Object.values(gates).every(x=>x.ioc>0.033&&x.ioc<0.037&&x.adjacentEquals>400));
console.log(JSON.stringify({
  status:'Candidate matrix order and exact source-count congruence; no plaintext',
  p55InnerMatrixOrders:periods,proofProperDivisorExclusions:primeFactors,
  centralOrderFactorization:{order:1876,equality:'28 × 67',gpPrime67Rune:'E'},
  fullOriginalInput:{unsolvedRunes:12956,physicalVisibleMarks:175,
    occupiedEvents:13131,sevenCyclesMinusOne:7*1876-1,
    legacyTranscriptionDotEvents:legacyPeriods},
  limitations:'The 9/25/9 cuts and matrix powering are not author-selected. +1 is a hypothetical closure slot, not an observed glyph. Legacy dot-event positions differ from corrected physical image positions.',
  singleTracePowerInverseNegative:gates
},null,2));
console.log('SFT PASS: original 43 p55 interiors, exact 28/1876/28 orders, 7-cycle count, four negative direct trace gates');
