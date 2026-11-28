#!/usr/bin/env node
'use strict';

/**
 * Source-visible PATH2 -> p2 terminal WAY13 bridge.
 * Digital/source checks only; p13 root13/tree29 remains certified upstream.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const annotations = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8'));
const signed = fs.readFileSync(path.join(root, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');
const treeAudit = fs.readFileSync(path.join(root, 'im-results/lp2-q-path-p12-p2-tree-29tip-visual.md'), 'utf8');

const signedWords = signed.split('-----BEGIN PGP SIGNATURE-----')[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) => !['BEGIN', 'PGP', 'SIGNED', 'MESSAGE', 'Hash', 'SHA'].includes(word))
  .map((word) => word.toUpperCase());

assert.equal(signedWords.length, 43);
assert.equal(signedWords[2], 'PATH');
assert.equal(signedWords[13], 'WAY');
assert.equal(signedWords[23], 'ROAD');
assert.equal(signedWords[29], 'DIRECTION');

const p2 = annotations.pages.find((page) => page.page === 2);
assert(p2);
assert.equal(p2.rune_count, 201);
assert.deepEqual(p2.large_punctuation, [[201, 13, 'red']]);

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = raw.split(/^\s*%\s*$/m);

/** @param {number} page */
function physicalPart(page) {
  assert.notEqual(page, 50);
  return parts[page <= 49 ? page : page - 1] || '';
}

/** @param {number} page */
function groups(page) {
  const out = [];
  let current = null;
  let offset = 0;
  const finish = () => {
    if (current) out.push(current);
    current = null;
  };
  for (const ch of physicalPart(page)) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current) current = {start: offset, values: []};
      current.values.push(value);
      offset += 1;
    } else if (/\s|\//u.test(ch)) {
      // whitespace/printed line breaks preserve canonical word continuity
    } else {
      finish();
    }
  }
  finish();
  return out;
}

const p3RoadPathWay = groups(3).find((group) => group.start === 119);
assert(p3RoadPathWay);
assert.deepEqual(p3RoadPathWay.values, [13, 23, 2]);
const p3EndpointOrder = [23, 2, 13];
assert.deepEqual(p3EndpointOrder.map((value) => signedWords[value]), ['ROAD', 'PATH', 'WAY']);

assert.match(treeAudit, /13 root/i);
assert.match(treeAudit, /29 terminal/i);

const output = {
  status: 'PASS',
  classification: 'source-visible navigation cross-lock; no unknown plaintext',
  signedRegister: {PATH: 2, WAY: 13, ROAD: 23, DIRECTION: 29},
  selectedP2: {
    runeCount: p2.rune_count,
    largePunctuation: p2.large_punctuation,
    interpretation: 'terminal red13 = WAY13',
  },
  independentP3Crosslock: {
    sourceOffset: p3RoadPathWay.start,
    raw: p3RoadPathWay.values,
    endpointOrder: p3EndpointOrder,
    words: p3EndpointOrder.map((value) => signedWords[value]),
  },
  downstream: {
    p13ImageAudit: 'roots13=WAY13; whole tree29=DIRECTION29',
    p29Packet: 'existing source-numbered packet gives THE/ROAD23',
  },
  decision: 'Under the already-used content-direction grammar, THE PATH contributes PATH2 -> p2. P2 is preselected before its sole terminal red13 is read as WAY13 -> p13. The independent p3 ROAD/PATH/WAY codeword reproduces the PATH2->WAY13 adjacency. Preserve this as a retrospective source-visible human-route cross-lock, not unknown plaintext.',
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
