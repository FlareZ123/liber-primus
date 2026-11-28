'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const annotations = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/historical/stage11-2014-index-manifest.json'), 'utf8'));
const signed2016 = fs.readFileSync(path.join(ROOT, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');

const page = (n) => corpus.pages.find((entry) => entry.page === n);
const annotation = (n) => annotations.pages.find((entry) => entry.page === n);

const sourceFiles = manifest.images.map((entry) => entry.sourceFile);
assert.deepEqual(sourceFiles, Array.from({ length: 58 }, (_, i) => `${i}.jpg`));

const p8Body = page(8).indices.slice(12);
assert.equal(p8Body.length, 243);
assert.equal(p8Body[121], 26);
assert.equal(sourceFiles[26], '26.jpg');

const raw = page(26).indices.slice(16, 21);
assert.deepEqual(raw, [13, 28, 8, 27, 1]);

const terminalMarks = (annotation(26).large_punctuation ?? [])
  .filter(([offset, count, ink]) => offset === page(26).runic_count && ink === 'red');
assert.deepEqual(terminalMarks, [[page(26).runic_count, 13, 'red']]);
const terminalCount = terminalMarks[0][1];

const left = raw[0];
const right = raw[raw.length - 1];
const within = raw.slice(1, -1);
assert.equal(left, terminalCount);
assert.notEqual(right, terminalCount);
assert.deepEqual(within, [28, 8, 27]);

const emerged = within.concat([right, left]);
assert.deepEqual(emerged, [28, 8, 27, 1, 13]);
assert.deepEqual([emerged[4]].concat(emerged.slice(0, 4)), raw);

const prefix = signed2016.split('-----BEGIN PGP SIGNATURE-----')[0];
const allWords = prefix.match(/[A-Za-z]+/g).map((word) => word.toUpperCase());
const sourceWords = allWords.slice(allWords.indexOf('HELLO'));
assert.deepEqual(raw.map((v) => sourceWords[v]), ['WAY','THE','DEVOTED','ARE','THE']);
assert.deepEqual(emerged.map((v) => sourceWords[v]), ['THE','DEVOTED','ARE','THE','WAY']);
assert.equal(sourceWords[26], 'NUMBERS');
assert.deepEqual(sourceWords.slice(25,30), ['THEIR','NUMBERS','ARE','THE','DIRECTION']);

const ordinaryShellAppend = within.concat([left, right]);
assert.deepEqual(ordinaryShellAppend, [28,8,27,13,1]);
assert.notDeepEqual(ordinaryShellAppend, emerged);

console.log(JSON.stringify({
  p8Handoff:{bodyCenter:26,directsTo:'p26'},
  p26Receiver:{offset:16,raw,within,shell:[left,right],terminalRedCount:terminalCount},
  shedEmerge:{emerged,words:emerged.map((v)=>sourceWords[v]),inverseRestoresRaw:true},
  navigationReturn:{centerOfRawReceiver:raw[2],directsTo:'p8'},
  decision:'P57 SHED/EMERGE plus p26 terminal13 fixes THE DEVOTED ARE THE WAY on the independently selected receiver; signed-source codeword only.'
},null,2));
