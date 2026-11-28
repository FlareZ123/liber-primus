#!/usr/bin/env node
'use strict';

/**
 * Source-motivated p12 29-tip tree-width transposition gate.
 *
 * Upstream route fixes p12 as THE/PATH before this receiver is opened.
 * Prior image audit fixes 29 visible tree terminals. P12 has 261=9*29 runes.
 * Charge only the four natural column-read orientations of a 9x29 rectangle.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const reference = fs.readFileSync(path.join(root, 'resources/liber-primus/lp1-plaintext-reference.txt'), 'utf8');

const page = (n) => {
  const p = corpus.pages.find((entry) => entry.page === n);
  assert(p);
  return p.indices;
};

assert.equal(page(12).length, 261);
assert.equal(page(4).length, 261);
assert.equal(page(34).length, 261);
assert.equal(page(54).length, 232);
assert.equal(261, 9 * 29);
assert.equal(232, 8 * 29);

// Image-side observation is frozen in im-results/lp2-q-path-p12-p2-tree-29tip-visual.md.
const TREE_TERMINALS = 29;
assert.equal(TREE_TERMINALS, 29);

const tokens = corpus.translit
  .map((token, index) => [token, index])
  .sort((a, b) => b[0].length - a[0].length);

/** @param {string} word */
function encodeWord(word) {
  const normalized = word.toUpperCase()
    .replace(/K/g, 'C')
    .replace(/V/g, 'U')
    .replace(/Z/g, 'S');
  const out = [];
  let cursor = 0;
  while (cursor < normalized.length) {
    const hit = tokens.find(([token]) => normalized.startsWith(token, cursor));
    if (!hit) return null;
    out.push(hit[1]);
    cursor += hit[0].length;
  }
  return out;
}

const native = [];
for (const word of reference.match(/[A-Za-z]+/g) || []) {
  const encoded = encodeWord(word);
  if (encoded) native.push(...encoded);
}
assert(native.length > 3000);

const N = 3;
const counts = new Map();
for (let i = 0; i + N <= native.length; i += 1) {
  const key = native.slice(i, i + N).join(',');
  counts.set(key, (counts.get(key) || 0) + 1);
}
const countTotal = [...counts.values()].reduce((a, b) => a + b, 0);
const alpha = 0.25;
const vocabulary = 29 ** N;

/** @param {number[]} values */
function score(values) {
  let total = 0;
  for (let i = 0; i + N <= values.length; i += 1) {
    const key = values.slice(i, i + N).join(',');
    total += Math.log(((counts.get(key) || 0) + alpha) / (countTotal + alpha * vocabulary));
  }
  return total / (values.length - N + 1);
}

/**
 * Treat input as nine consecutive rows of width 29, then read columns.
 * @param {number[]} values
 * @param {boolean} reverseColumns
 * @param {boolean} reverseRows
 */
function decode(values, reverseColumns, reverseRows) {
  assert.equal(values.length, 261);
  const matrix = Array.from({length: 9}, (_, row) => values.slice(row * 29, row * 29 + 29));
  const rows = [...Array(9).keys()];
  const columns = [...Array(29).keys()];
  if (reverseRows) rows.reverse();
  if (reverseColumns) columns.reverse();
  return columns.flatMap((column) => rows.map((row) => matrix[row][column]));
}

/** Inverse of decode(..., false, false), used only as a calibration plant. */
function encodePlant(plaintext) {
  assert.equal(plaintext.length, 261);
  const matrix = Array.from({length: 9}, () => Array(29).fill(0));
  let cursor = 0;
  for (let column = 0; column < 29; column += 1) {
    for (let row = 0; row < 9; row += 1) {
      matrix[row][column] = plaintext[cursor++];
    }
  }
  return matrix.flat();
}

const nativeScores = [];
for (let i = 0; i + 261 <= native.length; i += 1) {
  nativeScores.push(score(native.slice(i, i + 261)));
}
const nativeMin = Math.min(...nativeScores);
const nativeMax = Math.max(...nativeScores);

const source = page(12);
const candidates = [];
for (const reverseColumns of [false, true]) {
  for (const reverseRows of [false, true]) {
    const decoded = decode(source, reverseColumns, reverseRows);
    const candidateScore = score(decoded);
    candidates.push({
      reverseColumns,
      reverseRows,
      score: candidateScore,
      nativeWindowsAtOrBelow: nativeScores.filter((value) => value <= candidateScore).length,
      transliteration: decoded.map((value) => corpus.translit[value]).join(''),
    });
  }
}

assert.equal(nativeScores.length, native.length - 260);
for (const candidate of candidates) {
  assert.equal(candidate.nativeWindowsAtOrBelow, 0);
  assert(candidate.score < nativeMin);
}

// Positive calibration: the exact fixed decoder recovers an independently chosen native window.
const plantPlaintext = native.slice(700, 961);
assert.equal(plantPlaintext.length, 261);
const plantCiphertext = encodePlant(plantPlaintext);
assert.deepEqual(decode(plantCiphertext, false, false), plantPlaintext);

const output = {
  status: 'PASS',
  classification: 'finite negative for the literal 9x29 tree-width transpose family',
  sourceFacts: {
    selectedPage: 12,
    page12Runes: source.length,
    treeTerminals: TREE_TERMINALS,
    rectangle: [9, 29],
    countAliasRival: {page: 4, label: 'EMPTY PATH', runes: page(4).length},
    otherUnknownPagesDivisibleBy29: corpus.pages
      .filter((entry) => entry.page <= 55 && entry.indices.length > 0 && entry.indices.length % 29 === 0)
      .map((entry) => [entry.page, entry.indices.length]),
  },
  scoring: {
    nativeReferenceRunes: native.length,
    nativeWindowCount: nativeScores.length,
    nativeMin,
    nativeMax,
    candidates,
  },
  positiveControl: {
    plaintextStart: 700,
    length: plantPlaintext.length,
    exactRecovery: true,
  },
  decision: 'The 29-tip/261-rune cross-lock motivates a 9x29 rectangle, but none of the four natural column-read orientations enters the range of any 261-rune native LP1 reference window. Retire literal tree-width transposition; retain the structural 29-tip x 9-row observation for a future independently selected operation.',
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
