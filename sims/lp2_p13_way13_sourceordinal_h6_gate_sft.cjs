#!/usr/bin/env node
'use strict';

/**
 * Preregistered WAY13 -> p13 -> local ordinal14 H6 gate.
 *
 * Selection is frozen before rune values are reported:
 * zero-origin signed WAY index13 selects physical p13;
 * mixed source-number convention selects local one-based ordinal14;
 * visible length is six, so use the already established H6 serializer.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const signed = fs.readFileSync(path.join(root, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');

const signedWords = signed.split('-----BEGIN PGP SIGNATURE-----')[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) => !['BEGIN', 'PGP', 'SIGNED', 'MESSAGE', 'Hash', 'SHA'].includes(word))
  .map((word) => word.toUpperCase());
assert.equal(signedWords[13], 'WAY');

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = raw.split(/^\s*%\s*$/m);

/** @param {number} page */
function pageGroups(page) {
  const part = parts[page <= 49 ? page : page - 1] || '';
  const out = [];
  let current = null;
  let offset = 0;
  const finish = () => {
    if (current) out.push(current);
    current = null;
  };
  for (const ch of part) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current) current = {start: offset, values: []};
      current.values.push(value);
      offset += 1;
    } else if (/\s|\//u.test(ch)) {
      // preserve canonical word across whitespace/printed line wrap
    } else {
      finish();
    }
  }
  finish();
  return out;
}

/** @param {number[]} x */
function h6(x) {
  assert.equal(x.length, 6);
  const mod = (n) => ((n % 29) + 29) % 29;
  return [
    mod(x[0] - x[5]),
    mod(x[1] - x[4]),
    mod(x[2] - x[3]),
    mod(x[2] + x[3]),
    mod(x[1] + x[4]),
    mod(x[0] + x[5]),
  ];
}

const groups = pageGroups(13);
const selected = groups[13]; // local one-based ordinal14
assert(selected);
assert.equal(selected.start, 52);
assert.equal(selected.values.length, 6);

const outputValues = h6(selected.values);
const outputWords = outputValues.map((value) => signedWords[value]);

const sourceWindows = Array.from({length: signedWords.length - 5}, (_, start) => ({
  start,
  words: signedWords.slice(start, start + 6),
}));
const exactPhraseHits = sourceWindows
  .filter((window) => window.words.every((word, index) => word === outputWords[index]))
  .map((window) => window.start);

const routeVocabulary = new Set(['PATH','WAY','ROAD','MAP','DIRECTION','PRIMUS','EPIPHANY','SEEKS','DEVOTED']);
const routePositions = outputWords
  .map((word, index) => routeVocabulary.has(word) ? {index, value: outputValues[index], word} : null)
  .filter(Boolean);

const output = {
  status: 'PASS',
  classification: exactPhraseHits.length
    ? 'candidate source-numbered instruction; requires independent receiver validation'
    : 'no exact authenticated six-word source phrase under frozen H6',
  selection: {
    incomingCodeword: [13, 'WAY'],
    page: 13,
    localOneBasedOrdinal: 14,
    start: selected.start,
    length: selected.values.length,
  },
  ciphertext: selected.values,
  h6: outputValues,
  signedWords: outputWords,
  exactAuthenticatedSixWordPhraseStarts: exactPhraseHits,
  routeVocabularyPositions: routePositions,
  decision: exactPhraseHits.length
    ? 'Do not promote by language alone; validate the resulting fixed numeric directions on untouched original receivers.'
    : 'Retire exact WAY13->p13 ordinal14 H6 as an authenticated six-word instruction readout; do not tune phase/orientation/ordinal.',
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
