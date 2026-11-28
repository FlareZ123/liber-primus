#!/usr/bin/env node
'use strict';

/**
 * Issue #3501: authentic 2014 7x7/1033 square applied one value per complete
 * p8->p9 SHED-center word, printed row-major, signs +/- only.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');

const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const transcription=read('resources/lp2-transcription.txt');
const magicText=read('resources/cicada2014-openpuff-magic-squares.txt');
const nativeSource=JSON.parse(read('resources/external/relikd-solved-gp29-native-v1.json'));
const runeMap=new Map(gp.runes.map((r,i)=>[r,i]));

const words=s=>s.split(/[-.&$§]/u)
  .map(w=>[...w].filter(r=>runeMap.has(r)).map(r=>runeMap.get(r)))
  .filter(w=>w.length);
const parts=transcription.split('%');
const p8=words(parts[8]),p9=words(parts[9]);
assert.equal(p8.length,51);
assert.deepEqual(p8.slice(0,2).map(w=>w.length),[4,8]);
assert.equal(p8.at(-1).length,1);
assert.equal(p9[0].length,5);
const whole=p8.slice(2,-1).concat([p8.at(-1).concat(p9[0])]);
assert.equal(whole.length,49);
assert.equal(whole.flat().length,248);
assert.deepEqual(whole.flat(),gp.pages[8].indices.slice(12).concat(gp.pages[9].indices.slice(0,5)));

/** Literal repeated circumference shedding: odd word -> one center, even -> both centers. */
const centers=whole.map(word=>word.length%2
  ? [word[(word.length-1)/2]]
  : [word[word.length/2-1],word[word.length/2]]);
const centerStream=centers.flat();
assert.equal(centerStream.length,78);
assert.deepEqual(centers.slice(0,8),[
  [9],[28,14],[4],[21],[10,16],[0],[20,9],[3,19],
]);

const matrices=magicText.trim().split(/\n\s*\n/);
const magic=matrices[1].match(/\d+/g).map(Number);
assert.equal(magic.length,49);
assert.deepEqual(magic.slice(0,7),[7,375,236,190,27,17,181]);
const mod=x=>((x%29)+29)%29;
const key=magic.map(mod);
assert.deepEqual(key.slice(0,7),[7,27,4,16,27,17,7]);

const idx=new Map(gp.runes.map((r,i)=>[r,i]));
const nativeSections=nativeSource.sections.map(section=>
  [...section.source_text].filter(ch=>idx.has(ch)).map(ch=>idx.get(ch)));
const Q=29;
const unigram=Array(Q).fill(0.5);
const bigram=Array.from({length:Q},()=>Array(Q).fill(0));
for(const section of nativeSections){
  for(let i=0;i<section.length;i++){
    unigram[section[i]]++;
    if(i)bigram[section[i-1]][section[i]]++;
  }
}
const total=a=>a.reduce((x,y)=>x+y,0);
const probability=unigram.map(v=>v/total(unigram));
const logUni=probability.map(v=>Math.log(Q*v));
const logBi=bigram.map(row=>row.map((v,j)=>
  Math.log(Q*(v+12*probability[j])/(total(row)+12))));
const score=values=>values.reduce((sum,v,i)=>
  sum+(i?logBi[values[i-1]][v]:logUni[v]),0)/values.length;
const ioc=values=>{
  const counts=Array(Q).fill(0);
  for(const v of values)counts[v]++;
  return counts.reduce((sum,n)=>sum+n*(n-1),0)/(values.length*(values.length-1));
};
const nativeScores=nativeSections.map(score);
const nativeMin=Math.min(...nativeScores);

const outputs=[];
for(const sign of [-1,1]){
  const transformed=centers.map((center,i)=>center.map(v=>mod(v+sign*key[i])));
  const stream=transformed.flat();
  const recovered=transformed.map((center,i)=>center.map(v=>mod(v-sign*key[i])));
  assert.deepEqual(recovered,centers);
  outputs.push({
    sign,
    score:score(stream),
    ioc:ioc(stream),
    values:stream,
    translit:stream.map(v=>gp.translit[v]).join(' '),
  });
}
assert.ok(outputs.every(row=>row.score<nativeMin));
assert.ok(outputs.every(row=>row.ioc<0.04));
assert.deepEqual(outputs.map(x=>x.sign),[-1,1]);

console.log(JSON.stringify({
  status:'PASS',
  source:{
    wholeWords:49,
    wholeRunes:248,
    seamWord:{p8Tail:1,p9Head:5,total:6},
    wordLengths:whole.map(w=>w.length),
    centerCount:centerStream.length,
    centers,
    centerStream,
  },
  key:{source:'2014 printed 7x7/1033 square',order:'row-major',mod29:key},
  calibration:{nativeScores,nativeMin,rawCenterScore:score(centerStream),rawCenterIoC:ioc(centerStream)},
  outputs,
  decision:'Both frozen signs are far below solved-native calibration. Retire this specific 2014-square-on-SHED-centers transfer; no symmetry, phase, row order, or even-center choice was searched.',
},null,2));
