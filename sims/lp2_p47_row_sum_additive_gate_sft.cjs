#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
/** @param {string} relative */
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8').replace(/\r/g, '');

const corpus = JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const nativeSource = JSON.parse(read('resources/external/relikd-solved-gp29-native-v1.json'));
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const Q = 29;
/** @param {number} value */
const mod = (value) => ((value % Q) + Q) % Q;

const p47 = corpus.pages.find((page) => page.page === 47).indices;
const start = 38;
const endExclusive = 212;
const block = p47.slice(start, endExclusive);
assert.equal(block.length, 174);
const rows = Array.from({ length: Q }, (_, row) => block.slice(row * 6, row * 6 + 6));
assert.ok(rows.every((row) => row.length === 6));

const rawRowSums = rows.map((row) => row.reduce((sum, value) => sum + value, 0));
const rowSums = rawRowSums.map(mod);
assert.deepEqual(rawRowSums, [
  55, 102, 119, 69, 87, 72, 79, 78, 87, 91, 98, 80, 87, 67, 109,
  96, 76, 130, 68, 79, 52, 82, 135, 94, 72, 131, 132, 41, 71,
]);
assert.deepEqual(rowSums, [
  26, 15, 3, 11, 0, 14, 21, 20, 0, 4, 11, 22, 0, 9, 22,
  9, 18, 14, 10, 21, 23, 24, 19, 7, 14, 15, 16, 12, 13,
]);

const nativeSections = nativeSource.sections.map((section) =>
  [...section.source_text].filter((char) => runeIndex.has(char)).map((char) => runeIndex.get(char)));
const unigram = Array(Q).fill(0.5);
const bigram = Array.from({ length: Q }, () => Array(Q).fill(0));
for (const section of nativeSections) {
  for (let index = 0; index < section.length; index += 1) {
    unigram[section[index]] += 1;
    if (index) bigram[section[index - 1]][section[index]] += 1;
  }
}
/** @param {number[]} values */
const total = (values) => values.reduce((left, right) => left + right, 0);
const probabilities = unigram.map((value) => value / total(unigram));
const logUni = probabilities.map((value) => Math.log(Q * value));
const logBi = bigram.map((row) =>
  row.map((value, index) =>
    Math.log(Q * (value + 12 * probabilities[index]) / (total(row) + 12))));
/** @param {number[]} values */
const score = (values) => values.reduce(
  (sum, value, index) =>
    sum + (index ? logBi[values[index - 1]][value] : logUni[value]),
  0,
) / values.length;

const nativeScores = nativeSections.map(score);
const nativeMin = Math.min(...nativeScores);
const decoded = {};

for (const sign of [-1, 1]) {
  const values = rows.flatMap((row, rowIndex) =>
    row.map((value) => mod(value + sign * rowSums[rowIndex])));
  const name = sign < 0 ? 'subtract' : 'add';
  decoded[name] = { values, score: score(values) };

  const recovered = values.map((value, index) => {
    const rowIndex = Math.floor(index / 6);
    return mod(value - sign * rowSums[rowIndex]);
  });
  assert.deepEqual(recovered, block);
}

const rawScore = score(block);
assert.ok(Math.abs(nativeMin - 0.7099651888107639) < 1e-12);
assert.ok(Math.abs(rawScore - (-1.4702086529073608)) < 1e-12);
assert.ok(Math.abs(decoded.subtract.score - (-1.363696585832323)) < 1e-12);
assert.ok(Math.abs(decoded.add.score - (-1.6111095886196092)) < 1e-12);
assert.ok(decoded.subtract.score < nativeMin);
assert.ok(decoded.add.score < nativeMin);

const coordinates = rows.map((row, rowIndex) => ({
  row: rowIndex,
  start: start + rowIndex * 6,
  end: start + rowIndex * 6 + 5,
  rawSum: rawRowSums[rowIndex],
  shift: rowSums[rowIndex],
}));
assert.deepEqual(coordinates.at(-1), {
  row: 28, start: 206, end: 211, rawSum: 71, shift: 13,
});

console.log(JSON.stringify({
  status: 'PASS',
  issue: 3518,
  source: { page: 47, start, endExclusive, shape: [29, 6] },
  coordinates,
  rowSums,
  scores: {
    raw: rawScore,
    subtract: decoded.subtract.score,
    add: decoded.add.score,
    nativeMin,
    nativeControls: nativeScores,
  },
  inverse: {
    subtract: 'C[r,c] = P[r,c] + rowSum[r] mod29',
    add: 'C[r,c] = P[r,c] - rowSum[r] mod29',
  },
  decision: 'Both frozen signs score below every solved native-GP control; retire the exact row-sum additive receiver.',
}, null, 2));
