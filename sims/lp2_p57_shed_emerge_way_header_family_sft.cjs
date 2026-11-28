'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const annotations = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8'));
const signed2016 = fs.readFileSync(path.join(ROOT, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');
const transcription = fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');

const page = (n) => corpus.pages.find((entry) => entry.page === n);
const ann = (n) => annotations.pages.find((entry) => entry.page === n);
const hasRed13Mark = (pageNumber, offset) =>
  (ann(pageNumber)?.large_punctuation ?? []).some(
    ([markOffset, count, ink]) => markOffset === offset && count === 13 && ink === 'red'
  );

const signedPrefix = signed2016.split('-----BEGIN PGP SIGNATURE-----')[0];
const allWords = signedPrefix.match(/[A-Za-z]+/g).map((word) => word.toUpperCase());
const helloIndex = allWords.indexOf('HELLO');
assert.ok(helloIndex >= 0);
const sourceWords = allWords.slice(helloIndex);
const sourceBigrams = new Set(sourceWords.slice(0,-1).map((word,i)=>word+' '+sourceWords[i+1]));
const runeIndex = new Map(corpus.runes.map((rune,index)=>[rune,index]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0,55);
function pageWords(pageNumber){
  const source=page(pageNumber).indices;
  const segment=parts[pageNumber>=51?pageNumber-1:pageNumber];
  const out=[]; let offset=0,start=0,current=[];
  const flush=()=>{if(current.length){out.push({start,end:offset,values:current.slice()});current=[];}};
  for(const ch of segment){
    const value=runeIndex.get(ch);
    if(value!==undefined){
      if(!current.length) start=offset;
      assert.equal(source[offset],value);
      current.push(value);
      offset+=1;
    } else if(ch==='/'||/\s/u.test(ch)) {
      continue;
    } else {
      flush();
    }
  }
  flush();
  assert.equal(offset,source.length);
  return out;
}

assert.equal(sourceWords[1], 'THE');
assert.equal(sourceWords[2], 'PATH');
assert.equal(sourceWords[6], 'SEEKS');
assert.equal(sourceWords[8], 'DEVOTED');
assert.equal(sourceWords[9], 'LIBER');
assert.equal(sourceWords[13], 'WAY');
assert.equal(sourceWords[15], 'WORDS');
assert.equal(sourceWords[17], 'THE');
assert.equal(sourceWords[23], 'ROAD');
assert.equal(sourceWords[27], 'ARE');
assert.equal(sourceWords[28], 'THE');

function shedWithinEmerge(raw) {
  assert.ok(raw.length >= 2);
  assert.equal(raw[0], 13, 'WAY/red13 header is the shed left endpoint');
  assert.equal(raw.filter((value) => value === 13).length, 1, 'header13 unique in receiver');
  assert.notEqual(raw[raw.length - 1], 13, 'other shed endpoint is not13');
  return raw.slice(1, -1).concat([raw[raw.length - 1], raw[0]]);
}

function invert(emerged) {
  return [emerged[emerged.length - 1]].concat(emerged.slice(0, -1));
}

const cases = [
  { id:'p3:119', page:3, offset:119, length:3, raw:[13,23,2], anchorOffset:122,
    expected:[23,2,13], words:['ROAD','PATH','WAY'], anchorClass:'closing-red13' },
  { id:'p39:122', page:39, offset:122, length:4, raw:[13,23,15,27], anchorOffset:240,
    expected:[23,15,27,13], words:['ROAD','WORDS','ARE','WAY'], anchorClass:'page-terminal-red13' },
  { id:'p39:110', page:39, offset:110, length:3, raw:[13,6,17], anchorOffset:240,
    expected:[6,17,13], words:['SEEKS','THE','WAY'], anchorClass:'page-terminal-red13-transfer' },
  { id:'p26:16', page:26, offset:16, length:5, raw:[13,28,8,27,1], anchorOffset:265,
    expected:[28,8,27,1,13], words:['THE','DEVOTED','ARE','THE','WAY'], anchorClass:'page-terminal-red13' },
  { id:'p53:177', page:53, offset:177, length:2, raw:[13,9], anchorOffset:179,
    expected:[9,13], words:['LIBER','WAY'], anchorClass:'page-terminal-red13' },
];

const outputs = [];
for (const test of cases) {
  const raw = page(test.page).indices.slice(test.offset, test.offset + test.length);
  assert.deepEqual(raw, test.raw, test.id + ' frozen receiver');
  assert.equal(hasRed13Mark(test.page, test.anchorOffset), true, test.id + ' red13 anchor');
  const emerged = shedWithinEmerge(raw);
  assert.deepEqual(emerged, test.expected, test.id + ' fixed presentation');
  assert.deepEqual(invert(emerged), raw, test.id + ' exact inverse');
  const words = emerged.map((value) => sourceWords[value]);
  assert.deepEqual(words, test.words, test.id + ' signed-source readout');
  outputs.push({ id:test.id, anchorClass:test.anchorClass, raw, emerged, words, inverseRestoresRaw:true });
}

assert.equal(hasRed13Mark(3, 119), true);
assert.equal(hasRed13Mark(3, 122), true);
assert.equal(hasRed13Mark(39, 122), true);
assert.equal(hasRed13Mark(39, page(39).runic_count), true);
assert.equal(hasRed13Mark(26, page(26).runic_count), true);
assert.equal(hasRed13Mark(53, page(53).runic_count), true);

const directClosing = [];
const directOpening = [];
for (const entry of corpus.pages.filter((item) => item.page <= 55 && item.indices.length)) {
  const red13Offsets = (ann(entry.page)?.large_punctuation ?? [])
    .filter(([,count,ink]) => count === 13 && ink === 'red')
    .map(([offset]) => offset);
  for (const word of pageWords(entry.page)) {
    if (
      word.values.length < 2 ||
      word.values[0] !== 13 ||
      word.values.filter((value) => value === 13).length !== 1
    ) {
      continue;
    }
    if (red13Offsets.includes(word.end)) directClosing.push([entry.page,word.start,word.end,word.values]);
    if (red13Offsets.includes(word.start)) directOpening.push([entry.page,word.start,word.end,word.values]);
  }
}
assert.deepEqual(directClosing, [
  [3,119,122,[13,23,2]],
  [53,177,179,[13,9]],
]);
assert.deepEqual(directOpening, [
  [3,119,122,[13,23,2]],
  [39,122,126,[13,23,15,27]],
]);
const doublyAnchored = directOpening.filter((opening) =>
  directClosing.some((closing) => opening[0] === closing[0] && opening[1] === closing[1] && opening[2] === closing[2])
);
assert.deepEqual(doublyAnchored, [[3,119,122,[13,23,2]]]);

const terminalRed13Pages=corpus.pages
  .filter((entry)=>entry.page<=55&&hasRed13Mark(entry.page,entry.runic_count))
  .map((entry)=>entry.page);
assert.deepEqual(terminalRed13Pages,[2,7,14,22,26,32,39,53,55]);

const terminalHeaderCandidates=[];
for(const pageNumber of terminalRed13Pages){
  for(const word of pageWords(pageNumber)){
    if(word.values.length<2||word.values[0]!==13||word.values.filter((value)=>value===13).length!==1) continue;
    const emerged=shedWithinEmerge(word.values);
    const words=emerged.map((value)=>sourceWords[value]);
    const allSourceBigrams=words.slice(0,-1).every((wordValue,i)=>sourceBigrams.has(wordValue+' '+words[i+1]));
    terminalHeaderCandidates.push({page:pageNumber,start:word.start,raw:word.values,emerged,words,allSourceBigrams});
  }
}
assert.equal(terminalHeaderCandidates.length,9);
const sourceBigramHits=terminalHeaderCandidates.filter((entry)=>entry.allSourceBigrams);
assert.deepEqual(sourceBigramHits.map((entry)=>[entry.page,entry.start,entry.words]),[[39,110,['SEEKS','THE','WAY']]]);

console.log(JSON.stringify({
  sourceOperation:'SHED endpoint circumference; preserve WITHIN; EMERGE other endpoint then marker-matched 13',
  permutation:'[x0,x1,...,xn] -> [x1,...,xn,x0]',
  outputs,
  directBoundaryControl:{directClosing,directOpening,doublyAnchored},
  terminalRed13Control:{pages:terminalRed13Pages,candidateCount:terminalHeaderCandidates.length,sourceBigramHits},
  decision:'One reversible p57 SHED/WITHIN/EMERGE presentation reproduces the five independently selected WAY-header codewords. This sources the presentation operator; it does not make arbitrary LP2 words a 2016-index codebook or recover native body plaintext.'
}, null, 2));
