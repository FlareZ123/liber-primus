#!/usr/bin/env node
'use strict';
/*
 * Key-free equality gate for the source-derived p55 central matrix period1876.
 * A shared bijective alphabet map at each time residue t mod 1876 preserves
 * equality of plaintext symbols at that residue. Therefore any fixed-period
 * permutation substitution (including arbitrary Vigenere/affine schedules)
 * of ordinary GP29 plaintext must retain its same-phase collision rate.
 *
 * The exact event clock consumes each original rune AND each independently
 * image-audited original punctuation mark (175 physical events; 5 editorial/
 * absent derivative records removed). This is NOT the legacy dot stream.
 *
 * Usage: node sims/lp2_p55_1876_phase_collision_original_sft.cjs
 * Classification: bounded original-input negative, not plaintext recovery.
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const punct=JSON.parse(read('resources/liber-primus/lp2-punctuation-identity.json'));
const derived=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json'));
const period=1876,source=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(source.length,12956);
const letter='0123456789abcdefghijklmnopqrs';
const original55=derived.p55.groups.flatMap(w=>[...w].map(c=>letter.indexOf(c)));
assert.deepEqual(original55,gp.pages.find(p=>p.page===55).indices);
const interior=derived.p55.groups.flatMap(w=>[...w.slice(1,-1)].map(c=>letter.indexOf(c)));
assert.equal(interior.length,43);
const M=interior.slice(9,34);
const mod=n=>(n%29+29)%29;
function identity(){return Array.from({length:25},(_,i)=>Number(Math.floor(i/5)===i%5));}
function mul(A,B){const C=Array(25).fill(0);for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  let v=0;for(let k=0;k<5;k++)v+=A[i*5+k]*B[k*5+j];
  C[5*i+j]=mod(v);
}return C;}
function power(A,e){let out=identity(),v=A.slice();
  while(e){if(e%2)out=mul(out,v);v=mul(v,v);e=Math.floor(e/2);}return out;
}
assert.deepEqual(power(M,period),identity());
for(const p of [2,7,67])assert.notDeepEqual(power(M,period/p),identity());
const excluded=new Set([57,58,59,60,125]);
const marks=punct.events.filter(e=>e.page<=55&&!excluded.has(e.index));
assert.equal(marks.length,175);
assert.ok(marks.every((e,i)=>e.rune_offset>=0&&e.rune_offset<=source.length
  &&(i===0||e.rune_offset>=marks[i-1].rune_offset)));
assert.equal(marks.at(-1).rune_offset,source.length);
assert.equal(source.length+marks.length,period*7-1);
const clock=[];let m=0;
for(let i=0;i<source.length;i++){
  while(m<marks.length&&marks[m].rune_offset<=i)m++;
  clock.push(i+m);
}
assert.equal(m,marks.length-1); // the final mark follows the final rune
const pfn=x=>{
  const bins=Array.from({length:period},()=>new Uint16Array(29));
  for(let i=0;i<x.length;i++)bins[clock[i]%period][x[i]]++;
  let equal=0,pairs=0;
  for(const v of bins){
    let n=0;
    for(const k of v){n+=k;equal+=k*(k-1)/2;}
    pairs+=n*(n-1)/2;
  }
  const histogram=Array(29).fill(0);
  for(const c of x)histogram[c]++;
  return {pairs,equal,rate:equal/pairs,
    wholeIoc:histogram.reduce((s,n)=>s+n*(n-1),0)/(x.length*(x.length-1))};
};
const observed=pfn(source);
assert.deepEqual([observed.pairs,observed.equal],[38349,1374]);
const spellings=gp.translit.map((w,i)=>({label:w.toUpperCase(),value:i}))
  .sort((a,b)=>b.label.length-a.label.length);
const native=read('resources/control/gibran_prophet_58585.txt');
const donor=[];
for(const word of native.match(/[A-Za-z]+/g)||[]){
  const normalized=word.toUpperCase().replace(/V/g,'U')
    .replace(/[KQ]/g,'C').replace(/Z/g,'S').replace(/ING/g,'NG');
  for(let i=0;i<normalized.length;){
    const token=spellings.find(t=>normalized.startsWith(t.label,i));
    assert.ok(token,'Unrecognized GP29 source spelling '+normalized.slice(i));
    donor.push(token.value);i+=token.label.length;
  }
  if(donor.length>=source.length)break;
}
assert.ok(donor.length>=source.length);
donor.length=source.length;
const nativeStats=pfn(donor);
let current=identity(),trace=[];
for(let i=0;i<period;i++){
  trace.push(mod(current[0]+current[6]+current[12]+current[18]+current[24]));
  current=mul(current,M);
}
assert.deepEqual(current,identity());
const planted=donor.map((p,i)=>mod(p+trace[clock[i]%period]));
const plantStats=pfn(planted);
assert.equal(plantStats.pairs,nativeStats.pairs);
assert.equal(plantStats.equal,nativeStats.equal); // exact invariant, any periodic map
assert.ok(observed.rate<0.04);
assert.ok(nativeStats.rate>0.055);
console.log(JSON.stringify({
  classification:'Source-dependent 1876-phase bijective periodic substitution negative for ordinary GP29 prose; no recovered plaintext',
  source:{corpusRunes:source.length,originalPhysicalMarks:marks.length,
    occupiedEvents:source.length+marks.length,period,
    sevenCyclesMinusOne:7*period-1,markSource:'lp2-punctuation-identity.json filtered original-image validated events'},
  observedCiphertext:observed,
  positiveControl:{name:'pinned Gibran GP29 native 12956-rune window',
    nativePlaintext:nativeStats,withPeriod1876TraceAddition:plantStats,
    samePhaseExactEqualityPreserved:true},
  analyticReason:'At identical event-clock phase, a shared bijection f maps p_i=p_j iff f(p_i)=f(p_j), independent of the unknown 1876-symbol key.',
  scope:'Rejects ordinary native English one-symbol-per-rune plaintext under a period1876 per-phase bijection and this physical event clock; does not reject feedback, nonbijective output, word/position transport, compressed or non-native plaintext, or a different clock'
},null,2));
console.log('SFT PASS: physical 175-event clock, 38349 aligned pairs, native positive plant, observed period-collision failure');
