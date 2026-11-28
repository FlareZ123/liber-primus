#!/usr/bin/env node
'use strict';

/**
 * Gate the adjacent p7 quartic as a possible symbolwise value action on p8.
 * The p7 polynomial is independently fixed upstream:
 * P(x)=11+26x+8x^2+15x^3+2x^4 over GF(29).
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const mod=x=>((x%29)+29)%29;
const P=x=>mod(11+26*x+8*x*x+15*x*x*x+2*x*x*x*x);

const image=[...new Set(Array.from({length:29},(_,x)=>P(x)))].sort((a,b)=>a-b);
assert.equal(image.length,19);

const p8=corpus.pages.find(p=>p.page===8);
assert(p8);
assert.equal(p8.indices.length,255);
const black=p8.indices.slice(12);
assert.equal(black.length,243);
assert.equal(new Set(black).size,29);

const outsideValues=[...new Set(black.filter(v=>!image.includes(v)))].sort((a,b)=>a-b);
const outsideOccurrences=black.filter(v=>!image.includes(v)).length;
assert.deepEqual(outsideValues,[0,1,6,8,13,14,16,25,26,27]);
assert.equal(outsideOccurrences,81);

const multiplicity={};
for(let x=0;x<29;x+=1){
  const y=P(x);
  multiplicity[y]=(multiplicity[y]||0)+1;
}
assert(Math.max(...Object.values(multiplicity))>1);

const output={
 status:'PASS',
 classification:'exact domain/invertibility negative for symbolwise p7 quartic on p8 body',
 polynomial:'P(x)=11+26x+8x^2+15x^3+2x^4 mod29',
 imageSize:image.length,
 image,
 p8Black:{length:black.length,distinct:new Set(black).size},
 ciphertextValuesOutsideImage:outsideValues,
 outsideOccurrences,
 maxPreimageMultiplicity:Math.max(...Object.values(multiplicity)),
 decision:'P is not a GP29 permutation, so applying P to ciphertext cannot be a reversible decoder. Conversely, if P were the symbolwise encryption map, every ciphertext value would lie in its 19-value image; p8 has 81/243 runes outside that image. Retire the adjacent p7 quartic as a standalone symbolwise p8 value action.'
};
console.log(JSON.stringify(output,null,2));
if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),JSON.stringify(output,null,2));
