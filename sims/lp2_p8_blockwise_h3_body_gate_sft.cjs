#!/usr/bin/env node
'use strict';

/**
 * Preregistered p8 black-body blockwise H3 gate.
 *
 * Source selection:
 * - p8 red header + first black 3-rune word already use canonical H locally;
 * - black body length is exactly 243 = 81 * 3;
 * - therefore charge exactly phase-zero forward H3 on consecutive triples.
 *
 * No inverse direction, phase rotation, word reset, key, or second transform.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');

const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const reference=fs.readFileSync(path.join(root,'resources/liber-primus/lp1-plaintext-reference.txt'),'utf8');
const p8=corpus.pages.find(p=>p.page===8);
assert(p8);
assert.equal(p8.indices.length,255);
const black=p8.indices.slice(12);
assert.equal(black.length,243);
assert.equal(black.length%3,0);

const mod=x=>((x%29)+29)%29;
/** @param {number[]} x */
function h3(x){
  assert.equal(x.length,3);
  return [mod(x[0]-x[2]),x[1],mod(x[0]+x[2])];
}
/** @param {number[]} xs */
function blockH3(xs){
  assert.equal(xs.length%3,0);
  const out=[];
  for(let i=0;i<xs.length;i+=3)out.push(...h3(xs.slice(i,i+3)));
  return out;
}
/** exact inverse of h3 over GF29; inv2=15 */
function invH3(y){
  assert.equal(y.length,3);
  const inv2=15;
  return [mod((y[0]+y[2])*inv2),y[1],mod((y[2]-y[0])*inv2)];
}
function blockInvH3(xs){
  const out=[];
  for(let i=0;i<xs.length;i+=3)out.push(...invH3(xs.slice(i,i+3)));
  return out;
}

const decoded=blockH3(black);
assert.deepEqual(blockInvH3(decoded),black);

// Build a GP-native trigram model from solved reference.
const tokens=corpus.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
function encodeWord(word){
  let w=word.toUpperCase().replace(/K/g,'C').replace(/V/g,'U').replace(/Z/g,'S');
  const out=[]; let i=0;
  while(i<w.length){
    const hit=tokens.find(([s])=>w.startsWith(s,i));
    if(!hit)return null;
    out.push(hit[1]); i+=hit[0].length;
  }
  return out;
}
const native=[];
for(const word of reference.match(/[A-Za-z]+/g)||[]){
  const e=encodeWord(word);
  if(e)native.push(...e);
}
assert(native.length>3000);

const N=3, alpha=0.25;
const counts=new Map();
for(let i=0;i+N<=native.length;i++){
  const k=native.slice(i,i+N).join(',');
  counts.set(k,(counts.get(k)||0)+1);
}
const total=[...counts.values()].reduce((a,b)=>a+b,0);
const V=29**N;
function score(xs){
  let s=0;
  for(let i=0;i+N<=xs.length;i++){
    const k=xs.slice(i,i+N).join(',');
    s+=Math.log(((counts.get(k)||0)+alpha)/(total+alpha*V));
  }
  return s/(xs.length-N+1);
}
const nativeScores=[];
for(let i=0;i+243<=native.length;i++)nativeScores.push(score(native.slice(i,i+243)));
nativeScores.sort((a,b)=>a-b);
const rawScore=score(black);
const decodedScore=score(decoded);

// Positive calibration: block-H3 recovers an independently selected native window
// after exact inverse encoding.
const plant=native.slice(700,943);
assert.equal(plant.length,243);
const plantCipher=blockInvH3(plant);
assert.deepEqual(blockH3(plantCipher),plant);

const percentile=x=>nativeScores.filter(v=>v<=x).length/nativeScores.length;
const output={
 status:'PASS',
 classification: decodedScore>=nativeScores[0]
   ? 'candidate source-selected H3 body readout; requires stronger plaintext validation'
   : 'finite negative for exact phase-zero forward blockwise H3 body readout',
 sourceSelection:{
   page:8,redRunes:12,blackRunes:black.length,blocks:black.length/3,
   transform:'[x0-x2, x1, x0+x2] mod29'
 },
 raw:{score:rawScore,nativePercentile:percentile(rawScore)},
 decoded:{
   score:decodedScore,
   nativePercentile:percentile(decodedScore),
   transliteration:decoded.map(v=>corpus.translit[v]).join('')
 },
 native243:{
   count:nativeScores.length,
   min:nativeScores[0],
   median:nativeScores[Math.floor(nativeScores.length/2)],
   max:nativeScores.at(-1)
 },
 positiveControl:{exactRecovery:true,start:700,length:243},
 decision: decodedScore>=nativeScores[0]
   ? 'Do not add variants. Inspect only this frozen output for independently recognizable plaintext/re-encryption.'
   : 'Retire exact phase-zero forward H3 on the 81 consecutive p8 black triples; do not rescue with inverse/phase/reset variants without a new source clue.'
};
console.log(JSON.stringify(output,null,2));
if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),JSON.stringify(output,null,2));
