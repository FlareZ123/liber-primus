#!/usr/bin/env node
'use strict';

/**
 * Preregistered PATH2 -> p2 -> local ordinal3 H2 gate.
 * Frozen before selected rune values are reported.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const signed = fs.readFileSync(path.join(root, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');

const words = signed.split('-----BEGIN PGP SIGNATURE-----')[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) => !['BEGIN','PGP','SIGNED','MESSAGE','Hash','SHA'].includes(word))
  .map((word) => word.toUpperCase());
assert.equal(words[2], 'PATH');

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = raw.split(/^\s*%\s*$/m);

/** @param {number} page */
function groups(page) {
  const p = parts[page <= 49 ? page : page - 1] || '';
  const out = [];
  let current = null;
  let offset = 0;
  const finish = () => {
    if (current) out.push(current);
    current = null;
  };
  for (const ch of p) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current) current = {start: offset, values: []};
      current.values.push(value);
      offset += 1;
    } else if (/\s|\//u.test(ch)) {
      // keep canonical word across visual whitespace/line wrap
    } else {
      finish();
    }
  }
  finish();
  return out;
}

const selected = groups(2)[2]; // zero-origin PATH2 -> local one-based ordinal3
assert(selected);
assert.equal(selected.start, 3);
assert.equal(selected.values.length, 2);
const mod = (n) => ((n % 29) + 29) % 29;
const h2 = [
  mod(selected.values[0] - selected.values[1]),
  mod(selected.values[0] + selected.values[1]),
];
const mapped = h2.map((value) => words[value]);
const adjacentSource = Array.from({length: words.length - 1}, (_, i) => words.slice(i, i + 2))
  .some((pair) => pair[0] === mapped[0] && pair[1] === mapped[1]);

const routeVocabulary = new Set(['PATH','WAY','ROAD','MAP','DIRECTION','PRIMUS','EPIPHANY','SEEKS','DEVOTED']);
const routeWords = mapped.filter((word) => routeVocabulary.has(word));

const output = {
  status: 'PASS',
  selection: {incoming:[2,'PATH'], page:2, localOneBasedOrdinal:3, start:selected.start, length:2},
  ciphertext:selected.values,
  h2,
  signedWords:mapped,
  adjacentAuthenticatedSourcePhrase:adjacentSource,
  routeWords,
  decision: adjacentSource
    ? 'Candidate fixed source phrase; require an independently selected receiver before promotion.'
    : 'Retire exact PATH2->p2 ordinal3 H2 as a signed-source phrase readout; no reversal/neighbor/alternate transform.',
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
