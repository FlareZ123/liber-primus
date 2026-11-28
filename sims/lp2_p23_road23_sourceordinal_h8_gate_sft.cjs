#!/usr/bin/env node
'use strict';

/**
 * Preregistered ROAD23 -> p23 -> local ordinal24 H8 transfer.
 * Frozen before the selected eight rune values are reported.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const raw = fs.readFileSync(path.join(root,'resources/liber-primus/lp2-transcription.txt'),'utf8').replace(/\r/g,'');
const corpus = JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const signed = fs.readFileSync(path.join(root,'resources/historical/cicada2016-4gq25-outguess.asc'),'utf8');
const words = signed.split('-----BEGIN PGP SIGNATURE-----')[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((w)=>!['BEGIN','PGP','SIGNED','MESSAGE','Hash','SHA'].includes(w))
  .map((w)=>w.toUpperCase());
assert.equal(words[23],'ROAD');

const runeIndex = new Map(corpus.runes.map((r,i)=>[r,i]));
const parts = raw.split(/^\s*%\s*$/m);

/** @param {number} page */
function groups(page){
  const p=parts[page<=49?page:page-1]||'';
  const out=[]; let cur=null,offset=0;
  const finish=()=>{if(cur)out.push(cur);cur=null;};
  for(const ch of p){
    const value=runeIndex.get(ch);
    if(value!==undefined){
      if(!cur)cur={start:offset,values:[]};
      cur.values.push(value); offset+=1;
    }else if(/\s|\//u.test(ch)){}else finish();
  }
  finish(); return out;
}

const selected=groups(23)[23]; // ROAD23 -> local one-based ordinal24
assert(selected);
assert.equal(selected.start,117);
assert.equal(selected.values.length,8);
const mod=(n)=>((n%29)+29)%29;
const x=selected.values;
const h8=[
  mod(x[0]-x[7]),
  mod(x[1]-x[6]),
  mod(x[2]-x[5]),
  mod(x[3]-x[4]),
  mod(x[3]+x[4]),
  mod(x[2]+x[5]),
  mod(x[1]+x[6]),
  mod(x[0]+x[7]),
];
const mapped=h8.map((v)=>words[v]);
const exactPhraseStarts=[];
for(let i=0;i+8<=words.length;i+=1){
  if(words.slice(i,i+8).every((w,j)=>w===mapped[j])) exactPhraseStarts.push(i);
}
const dhAtoms=new Map([[23,'p'],[5,'g'],[6,'a'],[15,'b'],[8,'A'],[19,'B'],[2,'K'],[3,'e'],[4,'q'],[0,'F'],[22,'p-1'],[27,'-K']]);
const stateLabels=h8.map((v)=>dhAtoms.get(v)||null);

const output={
  status:'PASS',
  selection:{incoming:[23,'ROAD'],page:23,localOneBasedOrdinal:24,start:selected.start,length:8},
  ciphertext:selected.values,
  h8,
  signedWords:mapped,
  exactAuthenticatedEightWordPhraseStarts:exactPhraseStarts,
  dhStateLabels:stateLabels,
  decision: exactPhraseStarts.length
    ? 'Candidate fixed authenticated-source phrase; require untouched receiver validation.'
    : 'No exact authenticated eight-word phrase under frozen H8; state labels are descriptive only and cannot rescue a miss.',
};
console.log(JSON.stringify(output,null,2));
if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),JSON.stringify(output,null,2));
