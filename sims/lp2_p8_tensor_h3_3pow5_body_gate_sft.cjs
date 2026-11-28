#!/usr/bin/env node
'use strict';

/**
 * Preregistered p8 3^5 tensor-H3 body gate.
 *
 * Source selection:
 * - p8 locally demonstrates canonical H3 on its first black three-rune word;
 * - the selected black body has exactly 243 = 3^5 symbols;
 * - charge the unique separable five-axis H3 tensor transform, phase zero.
 *
 * No inverse-direction candidate, phase, axis permutation (axes commute),
 * word resets, key, or second transform.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');

const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const reference=fs.readFileSync(path.join(root,'resources/liber-primus/lp1-plaintext-reference.txt'),'utf8');
const p8=corpus.pages.find(p=>p.page===8);
assert(p8);
const black=p8.indices.slice(12);
assert.equal(black.length,243);

const mod=x=>((x%29)+29)%29;
function h3(a,b,c){return [mod(a-c),b,mod(a+c)];}
function ih3(d,m,s){
  const inv2=15;
  return [mod((d+s)*inv2),m,mod((s-d)*inv2)];
}
/** Apply H3 along one base-3 coordinate with the given stride. */
function axisH(xs,stride,inverse=false){
  const out=xs.slice();
  const block=stride*3;
  for(let base=0;base<xs.length;base+=block){
    for(let off=0;off<stride;off++){
      const i0=base+off,i1=i0+stride,i2=i1+stride;
      const y=inverse?ih3(out[i0],out[i1],out[i2]):h3(out[i0],out[i1],out[i2]);
      out[i0]=y[0];out[i1]=y[1];out[i2]=y[2];
    }
  }
  return out;
}
function tensorH(xs,inverse=false){
  let out=xs.slice();
  const strides=inverse?[81,27,9,3,1]:[1,3,9,27,81];
  for(const stride of strides)out=axisH(out,stride,inverse);
  return out;
}
const decoded=tensorH(black,false);
assert.deepEqual(tensorH(decoded,true),black);

// Verify axis-order commutativity explicitly.
let reversed=black.slice();
for(const stride of [81,27,9,3,1])reversed=axisH(reversed,stride,false);
assert.deepEqual(reversed,decoded);

// GP trigram calibration on solved reference.
const tokens=corpus.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
function encodeWord(word){
  let w=word.toUpperCase().replace(/K/g,'C').replace(/V/g,'U').replace(/Z/g,'S');
  const out=[];let i=0;
  while(i<w.length){
    const hit=tokens.find(([s])=>w.startsWith(s,i));
    if(!hit)return null;
    out.push(hit[1]);i+=hit[0].length;
  }
  return out;
}
const native=[];
for(const word of reference.match(/[A-Za-z]+/g)||[]){
  const e=encodeWord(word);if(e)native.push(...e);
}
const N=3,alpha=.25,counts=new Map();
for(let i=0;i+N<=native.length;i++){
  const k=native.slice(i,i+N).join(',');
  counts.set(k,(counts.get(k)||0)+1);
}
const total=[...counts.values()].reduce((a,b)=>a+b,0),V=29**N;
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
const rawScore=score(black),decodedScore=score(decoded);
const percentile=x=>nativeScores.filter(v=>v<=x).length/nativeScores.length;

// Plant exact positive.
const plant=native.slice(700,943);
const plantCipher=tensorH(plant,true);
assert.deepEqual(tensorH(plantCipher,false),plant);

const output={
 status:'PASS',
 classification:decodedScore>=nativeScores[0]
   ? 'candidate source-selected 3^5 tensor-H3 readout; inspect frozen output only'
   : 'finite negative for exact forward 3^5 tensor-H3 body readout',
 sourceSelection:{page:8,blackRunes:243,shape:'3^5',axes:5,strides:[1,3,9,27,81]},
 raw:{score:rawScore,nativePercentile:percentile(rawScore)},
 decoded:{
   score:decodedScore,nativePercentile:percentile(decodedScore),
   transliteration:decoded.map(v=>corpus.translit[v]).join('')
 },
 native243:{count:nativeScores.length,min:nativeScores[0],median:nativeScores[Math.floor(nativeScores.length/2)],max:nativeScores.at(-1)},
 positiveControl:{exactRecovery:true},
 decision:decodedScore>=nativeScores[0]
   ? 'Do not add variants; validate only this frozen transform against independent plaintext structure.'
   : 'Retire exact forward five-axis tensor-H3 on p8 black body; do not rescue with inverse/phase/partial-axis variants absent a new source clue.'
};
console.log(JSON.stringify(output,null,2));
if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),JSON.stringify(output,null,2));
