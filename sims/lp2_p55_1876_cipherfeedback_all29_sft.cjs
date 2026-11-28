#!/usr/bin/env node
'use strict';
/*
 * Source-selected p55 GF(29) central-matrix order1876. Test ALL 29 scalar
 * one-step cipher-feedback multipliers a without guessing a period1876 key:
 *
 *    C_i = a*C_(i-1) + P_i + K_(physical-event-clock[i]) mod29.
 *
 * At any two equal clock phases, D_i(a) = C_i-a*C_(i-1) is equal
 * iff P_i is equal, regardless of the unknown phase key. No matrix output,
 * phase, or key fit is needed. Exclude pairs touching physical punctuation
 * seams so reset/mark behavior is not silently assumed.
 *
 * Usage: node sims/lp2_p55_1876_cipherfeedback_all29_sft.cjs
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const parsed=JSON.parse(read('resources/liber-primus/lp2-punctuation-identity.json'));
const group=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json'));
const alpha='0123456789abcdefghijklmnopqrs';
const vals55=group.p55.groups.flatMap(w=>[...w.slice(1,-1)].map(c=>alpha.indexOf(c)));
assert.equal(vals55.length,43);
const C1=vals55.slice(9,34),mod=x=>(x%29+29)%29;
function identity(){return Array.from({length:25},(_,i)=>Number(Math.floor(i/5)===i%5));}
function mul(A,B){
  const out=Array(25).fill(0);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    let t=0;for(let k=0;k<5;k++)t+=A[5*i+k]*B[5*k+j];
    out[5*i+j]=mod(t);
  }return out;
}
function power(A,e){
  let base=A.slice(),out=identity();
  for(;e>0;e=Math.floor(e/2)){if(e%2)out=mul(out,base);base=mul(base,base);}
  return out;
}
assert.deepEqual(power(C1,1876),identity());
for(const f of [2,7,67])assert.notDeepEqual(power(C1,1876/f),identity());
const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(tape.length,12956);
const marks=parsed.events.filter(x=>x.page<=55&&![57,58,59,60,125].includes(x.index));
assert.equal(marks.length,175);
const boundaries=new Set(marks.map(x=>x.rune_offset));
const phase=new Uint16Array(tape.length);
let m=0;
for(let i=0;i<tape.length;i++){
  while(m<marks.length&&marks[m].rune_offset<=i)m++;
  phase[i]=(i+m)%1876;
}
// The final original mark occurs AFTER the last rune.
assert.equal(m,174);
assert.equal(marks.at(-1).rune_offset,tape.length);
const idx=[];for(let i=1;i<tape.length;i++)if(!boundaries.has(i))idx.push(i);
assert.equal(idx.length,12784);
function collisions(x){
  const bins=Array.from({length:1876},()=>new Uint16Array(29));
  for(const i of idx)bins[phase[i]][x[i]]++;
  let same=0,pairs=0;
  for(const hist of bins){
    let n=0;for(const v of hist){same+=v*(v-1)/2;n+=v;}
    pairs+=n*(n-1)/2;
  }
  return {same,pairs,rate:same/pairs};
}
const results=[];
for(let a=0;a<29;a++){
  const residue=tape.map((v,i)=>i?mod(v-a*tape[i-1]):v);
  results.push({a,...collisions(residue)});
}
assert.ok(results.every(r=>r.pairs===37336));
assert.deepEqual([results[0].same,results[1].same,results[4].same],[1339,1227,1346]);
const ranked=results.slice().sort((x,y)=>y.rate-x.rate);
assert.equal(ranked[0].a,4);
assert.equal(ranked[0].same,1346);
assert.equal(ranked.at(-1).a,10);
assert.equal(ranked.at(-1).same,1203);
const spell=gp.translit.map((s,i)=>({s:s.toUpperCase(),i})).sort((a,b)=>b.s.length-a.s.length);
const donor=[];
for(const raw of read('resources/control/gibran_prophet_58585.txt').match(/[A-Za-z]+/g)||[]){
  const w=raw.toUpperCase().replace(/V/g,'U').replace(/[KQ]/g,'C')
    .replace(/Z/g,'S').replace(/ING/g,'NG');
  for(let p=0;p<w.length;){
    const t=spell.find(x=>w.startsWith(x.s,p));
    assert.ok(t,'Unrecognized GP29 native spelling '+w.slice(p));
    donor.push(t.i);
    p+=t.s.length;
  }
  if(donor.length>=tape.length)break;
}
assert.ok(donor.length>=tape.length);
donor.length=tape.length;
const native=collisions(donor);
assert.deepEqual([native.same,native.pairs],[2219,37336]);
let state=identity(),trace=[];
for(let i=0;i<1876;i++){trace.push(mod(state[0]+state[6]+state[12]+state[18]+state[24]));state=mul(state,C1);}
assert.deepEqual(state,identity());
const multiplier=5,plant=[donor[0]];
for(let i=1;i<donor.length;i++)plant.push(mod(multiplier*plant[i-1]+donor[i]+trace[phase[i]]));
const plantResidual=plant.map((v,i)=>i?mod(v-multiplier*plant[i-1]):v);
const nativePlant=collisions(plantResidual);
assert.deepEqual(nativePlant,native); // phase-key addition cancels exactly
const allBelow45=results.every(r=>r.rate<0.045);
assert.ok(allBelow45);
console.log(JSON.stringify({
  classification:'Key-free negative for 29 first-order scalar cipher-feedback hypotheses under the source-selected 1876-event clock',
  input:{runes:tape.length,physicalMarks:marks.length,phasePeriod:1876,
    excludedTransitionSeams:tape.length-1-idx.length,usableTransitions:idx.length,
    phaseMatchedPairs:37336},
  mathematicalInvariant:'At equal original event-clock phases, the residues C_i-a*C_(i-1) preserve the plaintext P_i equality relation for every constant a and arbitrary period1876 scalar key K_t.',
  sourceControls:{nativeGibranGP29:native,positivePlantFeedbackMultiplier5:nativePlant,
    positivePlantUsesOriginalC1Trace:true},
  original:{max:ranked[0],min:ranked.at(-1),all29:results,
    numRatesAtLeast0_045:results.filter(r=>r.rate>=.045).length},
  caveat:'This rejects single-scalar first-order cipher feedback of ordinary GP29 prose for a 1876-period additive key with unchanged rune length; does NOT rule out nonlinear/stateful/plaintext feedback, time-varying multipliers, nonbijective coding or other event clocks.'
},null,2));
console.log('SFT PASS: exact source period, original physical clock, all29 scalar feedback states, native seeded plant');
