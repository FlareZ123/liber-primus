#!/usr/bin/env node
'use strict';
/*
 * Same original physical 175-mark event clock, source-derived p55 period 1876.
 * Test all 29^2 linear two-tap cipher feedback:
 *     C_i = a C_(i-1) + b C_(i-2) + P_i + K_(t_i) mod29.
 * No key fit: at each fixed phase D_i=C_i-aC_(i-1)-bC_(i-2) must
 * preserve equality of P_i under every possible additive period key.
 *
 * Exclude two-rune windows touching an original punctuation-mark seam, so
 * this result is not conditional on a punctuation reset convention.
 * Includes native GP29 prose positive planted control.
 * node sims/lp2_p55_1876_cipherfeedback_two_tap_sft.cjs
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const marksRaw=JSON.parse(read('resources/liber-primus/lp2-punctuation-identity.json')).events;
const page55=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json')).p55;
const alphabet='0123456789abcdefghijklmnopqrs';
const core=page55.groups.flatMap(w=>[...w.slice(1,-1)].map(ch=>alphabet.indexOf(ch)));
const M=core.slice(9,34),mod=x=>(x%29+29)%29;
assert.equal(core.length,43);
function eye(){return Array.from({length:25},(_,i)=>Number(Math.floor(i/5)===i%5));}
function mul(A,B){const C=new Array(25).fill(0);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    let v=0;for(let k=0;k<5;k++)v+=A[5*i+k]*B[5*k+j];
    C[5*i+j]=mod(v);
  }return C;
}
function pow(A,e){let result=eye(),base=A.slice();
  while(e){if(e%2)result=mul(result,base);base=mul(base,base);e=Math.floor(e/2);}
  return result;
}
assert.deepEqual(pow(M,1876),eye());
for(const q of [2,7,67])assert.notDeepEqual(pow(M,1876/q),eye());
const C=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(C.length,12956);
const physical=marksRaw.filter(e=>e.page<=55&&![57,58,59,60,125].includes(e.index));
assert.equal(physical.length,175);
const boundaries=new Set(physical.map(x=>x.rune_offset));
const phase=new Uint16Array(C.length);
for(let i=0,j=0;i<C.length;i++){
  while(j<physical.length&&physical[j].rune_offset<=i)j++;
  phase[i]=(i+j)%1876;
}
const usable=[];
for(let i=2;i<C.length;i++)if(!boundaries.has(i)&&!boundaries.has(i-1))usable.push(i);
assert.equal(usable.length,12612);
function collision(arr) {
  const bins=new Uint16Array(1876*29);
  for(const i of usable)bins[phase[i]*29+arr[i]]++;
  let same=0,pairs=0;
  for(let ph=0;ph<1876;ph++){
    let n=0,off=ph*29;
    for(let c=0;c<29;c++){
      const freq=bins[off+c];
      same+=freq*(freq-1)/2;n+=freq;
    }
    pairs+=n*(n-1)/2;
  }
  return {same,pairs,rate:same/pairs};
}
let best={rate:-1},worst={rate:1},ratesOver04=0,readouts=[];
for(let a=0;a<29;a++)for(let b=0;b<29;b++){
  const residual=C.map((x,i)=>i>1?mod(x-a*C[i-1]-b*C[i-2]):x);
  const value=collision(residual);
  assert.equal(value.pairs,36337);
  const packet={a,b,...value};
  if(value.rate>best.rate)best=packet;
  if(value.rate<worst.rate)worst=packet;
  if(value.rate>=0.04)ratesOver04++;
  if(([0,1,2,5,8,19].includes(a)&&[0,1,2,5,8,19].includes(b))
    || (a===11&&b===10) || (a===23&&b===2))readouts.push(packet);
}
assert.deepEqual([best.a,best.b,best.same],[11,10,1382]);
assert.deepEqual([worst.a,worst.b,worst.same],[23,2,1149]);
assert.equal(ratesOver04,0);
const spelling=gp.translit.map((s,i)=>({s:s.toUpperCase(),i})).sort((a,b)=>b.s.length-a.s.length);
const donor=[];
for(const raw of read('resources/control/gibran_prophet_58585.txt').match(/[A-Za-z]+/g)||[]){
  const word=raw.toUpperCase().replace(/V/g,'U').replace(/[KQ]/g,'C')
    .replace(/Z/g,'S').replace(/ING/g,'NG');
  for(let i=0;i<word.length;){
    const t=spelling.find(t=>word.startsWith(t.s,i));
    assert.ok(t,'No GP letter '+word.slice(i));donor.push(t.i);i+=t.s.length;
  }
  if(donor.length>=C.length)break;
}
assert.ok(donor.length>=C.length);
donor.length=C.length;
const native=collision(donor);
assert.deepEqual([native.pairs,native.same],[36337,2149]);
let state=eye(),trace=[];
for(let i=0;i<1876;i++){trace.push(mod(state[0]+state[6]+state[12]+state[18]+state[24]));state=mul(state,M);}
assert.deepEqual(state,eye());
const plant=[donor[0],donor[1]],aa=5,bb=2;
for(let i=2;i<C.length;i++)plant[i]=mod(aa*plant[i-1]+bb*plant[i-2]+donor[i]+trace[phase[i]]);
const residue=plant.map((v,i)=>i>1?mod(v-aa*plant[i-1]-bb*plant[i-2]):v);
const planted=collision(residue);
assert.deepEqual(native,planted);
console.log(JSON.stringify({
  classification:'Original-source bounded all-841 two-tap GF29 feedback negative for native GP29 under p55 period1876',
  source:{printedRuneCount:12956,physicalMarks:175,clockPeriod:1876,usableTwoTapPositions:12612,phasePairs:36337},
  testedModels:'C_i = a*C_(i-1) + b*C_(i-2) + P_i + K_(phase) mod29; all a,b=0..28, arbitrary unrecovered per-phase K',
  original:{max:best,min:worst,models:841,modelsAtLeast0_04:ratesOver04,sourceRoleSamples:readouts},
  positiveControl:{nativeGibran: native,syntheticFeedbackWithC1TraceAndAB5_2:planted},
  limitation:'Does not rule out arbitrary nonlinear/high-order feedback, dynamic clock, nonbijective maps, altered word order or nonnative plaintext',
},null,2));
console.log('SFT PASS: 841 source-clock feedback pairs, native positive control and exact matrix order');
