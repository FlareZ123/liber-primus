#!/usr/bin/env node
'use strict';
/*
 * Calibrate the post-inspection p55 central GF29 5x5 matrix order1876.
 * The original source middle 25-symbol 5x5 matrix has exact multiplicative
 * order1876, giving 7*1876-1 original rune+mark events. But many random
 * matrices have the same period, so a null-rate is necessary before promoting
 * this arithmetic coincidence to an inferred creator mechanism.
 *
 * Key restrictions: use original p55 43 strict word-interior runes, original
 * full unknown GP29 tape, 19 overlapping p55 25-symbol windows, and frozen
 * 30k each 5x5 uniform matrices, printed-word chunk permutations and
 * rune permutations. No plaintext scoring or key fitting.
 * node sims/lp2_p55_core1876_frequency_calibration_sft.cjs
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const p55=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json')).p55.groups;
const alphabet='0123456789abcdefghijklmnopqrs';
const wordInt=p55.map(w=>[...w.slice(1,-1)].map(c=>alphabet.indexOf(c)));
const orig=wordInt.flat(),whole=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(orig.length,43);assert.equal(whole.length,12956);
const eye=new Int16Array(25);for(let i=0;i<5;i++)eye[6*i]=1;
function mul(A,B){
  const z=new Int16Array(25);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    let v=0;for(let k=0;k<5;k++)v+=A[5*i+k]*B[5*k+j];
    z[5*i+j]=v%29;
  }
  return z;
}
function pow(A,e){
  let B=Int16Array.from(A),I=eye;
  while(e){if(e&1)I=mul(I,B);B=mul(B,B);e=Math.floor(e/2);}
  return I;
}
function eq(I){
  for(let i=0;i<25;i++)if(I[i]!==eye[i])return false;
  return true;
}
function order1876(A){
  if(!eq(pow(A,1876)))return false;
  for(const p of [2,7,67])if(eq(pow(A,1876/p)))return false;
  return true;
}
assert.ok(order1876(orig.slice(9,34)));
const sourceWindows=[];
for(let i=0;i+25<=orig.length;i++)if(order1876(orig.slice(i,i+25)))sourceWindows.push(i);
assert.deepEqual(sourceWindows,[9]);
let inWhole=0;const example=[];
for(let i=0;i+25<=whole.length;i++)if(order1876(whole.slice(i,i+25))){
  inWhole++;
  if(example.length<15)example.push(i);
}
assert.equal(inWhole,139);
assert.deepEqual(example,[242,244,423,457,629,672,747,1002,1047,1208,1498,1633,1654,1736,1930]);
let seed=0x295a185c;
const randint=n=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*n);
};
function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=randint(i+1);[a[i],a[j]]=[a[j],a[i]];}
}
const n=30000;
let uniform=0,chunk=0,rune=0;
for(let j=0;j<n;j++){
  const candidate=Array.from({length:25},()=>randint(29));
  if(order1876(candidate))uniform++;
}
const order=wordInt.map((_,i)=>i);
for(let j=0;j<n;j++){
  shuffle(order);
  if(order1876(order.flatMap(i=>wordInt[i]).slice(9,34)))chunk++;
}
const permuted=orig.slice();
for(let j=0;j<n;j++){
  shuffle(permuted);
  if(order1876(permuted.slice(9,34)))rune++;
}
assert.deepEqual([uniform,chunk,rune],[316,269,272]);
console.log(JSON.stringify({
  classification:'Original source-algebraic period1876 is NOT rare enough to select a decipherment by itself.',
  observed:{p55SourceCentralAtOriginal9:true,source43RuneCandidateWindowStarts:sourceWindows,
    wholeOriginal12k25RuneWindows:whole.length-24,
    wholeOriginalPeriod1876Matrices:inWhole,firstExamples:example},
  controls:{seed:'0x295a185c',trialsPerNull:n,
    all25IndependentUniformGP29:{exact:uniform,frequency:uniform/n},
    wholePrintedP55InteriorWordChunkShuffles:{exact:chunk,frequency:chunk/n},
    p55InteriorRuneShuffles:{exact:rune,frequency:rune/n}},
  interpretation:'A 1876 period also equals 7*1876-1 = 12956+175 in the actual book. That post-selected count congruence is exact, but not sufficient to establish author selection or a key.'
},null,2));
console.log('SFT PASS: original p55 center, 12932 original25-rune windows, 90000 reproducible conditional random controls');
