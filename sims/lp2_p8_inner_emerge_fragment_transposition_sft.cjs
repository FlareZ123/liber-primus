'use strict';

/**
 * SFT for Director #3474.
 *
 * Hypothesis: solved p57's source-selected "IN THE INNER" / "WITHIN AND EMERGE"
 * instruction acts on p8's independently established 7x7 matrix of black
 * page-local fragments as a literal reversible ring transposition.
 *
 * Freeze all choices before inspecting black rune values:
 * - receiver: physical p8 black body (49 fragments, 243 runes);
 * - square: existing row-major 7x7 fragment layout;
 * - within/emerge order: center cell, then centered 3x3 ring, 5x5 ring,
 *   7x7 ring;
 * - within each ring: preserve the fragments' printed row-major order.
 *
 * Outer->inner ring order is evaluated only as the wording-direction contrast.
 * No rotations, reversals, arithmetic keys, phase fitting, or language tuning.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const Q = 29;
const corpus = JSON.parse(
  fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8')
);
const transcription = fs
  .readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8')
  .replace(/\r/g, '');
const nativeSource = JSON.parse(
  fs.readFileSync(
    path.join(root, 'resources/external/relikd-solved-gp29-native-v1.json'),
    'utf8'
  )
);

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

/**
 * Parse page-local fragments using the repository's established transcription
 * convention. Slashes/whitespace stay inside a fragment; other non-runes end it.
 * @param {number} page
 * @returns {{start:number,end:number,values:number[]}[]}
 */
function pageFragments(page) {
  const source = corpus.pages.find((item) => item.page === page).indices;
  const segment = parts[page >= 51 ? page - 1 : page];
  const fragments = [];
  let current = [];
  let start = 0;
  let offset = 0;

  const flush = () => {
    if (!current.length) return;
    fragments.push({ start, end: offset, values: current.slice() });
    current = [];
  };

  for (const ch of segment) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current.length) start = offset;
      assert.equal(source[offset], value, `transcription mismatch p${page}@${offset}`);
      current.push(value);
      offset += 1;
    } else if (ch === '/' || /\s/u.test(ch)) {
      continue;
    } else {
      flush();
    }
  }
  flush();
  assert.equal(offset, source.length, `transcription length p${page}`);
  return fragments;
}

/**
 * Row-major cells belonging to one square circumference.
 * Ring 0 is the 7x7 outer ring; ring 3 is the center cell.
 * @param {number} size
 * @param {number} ring
 * @returns {number[]}
 */
function ringCells(size, ring) {
  const low = ring;
  const high = size - 1 - ring;
  const cells = [];
  for (let row = low; row <= high; row += 1) {
    for (let col = low; col <= high; col += 1) {
      if (row === low || row === high || col === low || col === high) {
        cells.push(row * size + col);
      }
    }
  }
  return cells;
}

/**
 * Concatenate fragments in a frozen cell order.
 * @param {{values:number[]}[]} fragments
 * @param {number[]} order
 * @returns {number[]}
 */
function applyFragmentOrder(fragments, order) {
  return order.flatMap((index) => fragments[index].values);
}

/**
 * Invert a fragment permutation using the original per-cell lengths.
 * @param {number[]} transformed
 * @param {{values:number[]}[]} originalFragments
 * @param {number[]} order
 * @returns {number[]}
 */
function invertFragmentOrder(transformed, originalFragments, order) {
  const restored = Array(originalFragments.length);
  let offset = 0;
  for (const cell of order) {
    const length = originalFragments[cell].values.length;
    restored[cell] = transformed.slice(offset, offset + length);
    offset += length;
  }
  assert.equal(offset, transformed.length, 'inverse consumed all transformed runes');
  return restored.flat();
}

/** @param {number[]} values */
function ioc(values) {
  const counts = Array(Q).fill(0);
  for (const value of values) counts[value] += 1;
  const n = values.length;
  return counts.reduce((sum, count) => sum + count * (count - 1), 0) / (n * (n - 1));
}

const nativeSections = nativeSource.sections.map((section) =>
  [...section.source_text]
    .filter((ch) => runeIndex.has(ch))
    .map((ch) => runeIndex.get(ch))
);
const unigram = Array(Q).fill(0.5);
const bigram = Array.from({ length: Q }, () => Array(Q).fill(0));
for (const section of nativeSections) {
  for (let i = 0; i < section.length; i += 1) {
    unigram[section[i]] += 1;
    if (i) bigram[section[i - 1]][section[i]] += 1;
  }
}
const total = (array) => array.reduce((x, y) => x + y, 0);
const probabilities = unigram.map((x) => x / total(unigram));
const logUni = probabilities.map((x) => Math.log(Q * x));
const logBi = bigram.map((row) =>
  row.map((x, j) =>
    Math.log(Q * (x + 12 * probabilities[j]) / (total(row) + 12))
  )
);

/** @param {number[]} values */
function score(values) {
  return values.reduce(
    (sum, value, i) =>
      sum + (i ? logBi[values[i - 1]][value] : logUni[value]),
    0
  ) / values.length;
}

const allFragments = pageFragments(8);
assert.equal(allFragments.length, 51, 'p8 page-local fragment count');
const blackFragments = allFragments.slice(2);
assert.equal(blackFragments.length, 49, 'p8 black fragment count');
assert.deepEqual(
  blackFragments.map((fragment) => fragment.values.length),
  [
    3,2,3,9,4,3,4,
    2,2,6,3,7,3,4,
    3,8,4,3,4,5,5,
    2,3,4,4,7,5,10,
    6,12,4,5,3,2,6,
    10,4,9,6,5,6,8,
    8,3,2,9,6,6,1,
  ],
  'frozen p8 7x7 fragment-length matrix'
);

const sourceOrder = Array.from({ length: 49 }, (_, index) => index);
const outerInOrder = [0, 1, 2, 3].flatMap((ring) => ringCells(7, ring));
const centerOutOrder = [3, 2, 1, 0].flatMap((ring) => ringCells(7, ring));
assert.equal(new Set(outerInOrder).size, 49);
assert.equal(new Set(centerOutOrder).size, 49);

const raw = applyFragmentOrder(blackFragments, sourceOrder);
const outerIn = applyFragmentOrder(blackFragments, outerInOrder);
const centerOut = applyFragmentOrder(blackFragments, centerOutOrder);
assert.equal(raw.length, 243);
assert.equal(outerIn.length, 243);
assert.equal(centerOut.length, 243);

// Exact reversibility is the cipher invariant for this transposition.
assert.deepEqual(
  invertFragmentOrder(outerIn, blackFragments, outerInOrder),
  raw,
  'outer-in inverse'
);
assert.deepEqual(
  invertFragmentOrder(centerOut, blackFragments, centerOutOrder),
  raw,
  'center-out inverse'
);

/**
 * Recursively peel the two outer thirds while retaining the central third.
 * Returns source-order shells from outermost to center1.
 * @param {number} length
 * @returns {number[][]}
 */
function centralThirdShells(length) {
  assert.equal(length, 243, 'frozen p8 black-body length');
  const shells = [];
  let low = 0;
  let high = length;
  while (high - low > 1) {
    const span = high - low;
    assert.equal(span % 3, 0, 'nested central-third span');
    const third = span / 3;
    const innerLow = low + third;
    const innerHigh = high - third;
    const shell = [];
    for (let i = low; i < innerLow; i += 1) shell.push(i);
    for (let i = innerHigh; i < high; i += 1) shell.push(i);
    shells.push(shell);
    low = innerLow;
    high = innerHigh;
  }
  shells.push([low]);
  return shells;
}

/** @param {number[]} values @param {number[]} order */
function applyRuneOrder(values, order) {
  return order.map((index) => values[index]);
}

/** @param {number[]} transformed @param {number[]} order */
function invertRuneOrder(transformed, order) {
  const restored = Array(order.length);
  for (let i = 0; i < order.length; i += 1) restored[order[i]] = transformed[i];
  return restored;
}

const thirdShells = centralThirdShells(raw.length);
assert.deepEqual(thirdShells.map((shell) => shell.length), [162, 54, 18, 6, 2, 1]);
const bodyOuterInOrder = thirdShells.flat();
const bodyCenterOutOrder = thirdShells.slice().reverse().flat();
assert.equal(new Set(bodyOuterInOrder).size, 243);
assert.equal(new Set(bodyCenterOutOrder).size, 243);
const bodyOuterIn = applyRuneOrder(raw, bodyOuterInOrder);
const bodyCenterOut = applyRuneOrder(raw, bodyCenterOutOrder);
assert.deepEqual(invertRuneOrder(bodyOuterIn, bodyOuterInOrder), raw, 'body outer-in inverse');
assert.deepEqual(invertRuneOrder(bodyCenterOut, bodyCenterOutOrder), raw, 'body center-out inverse');

const nativeScores = nativeSections.map(score);
const nativeMin = Math.min(...nativeScores);
const results = {
  nativeScoreRange: [nativeMin, Math.max(...nativeScores)],
  raw: { score: score(raw), ioc: ioc(raw) },
  outerInRowMajorRings: { score: score(outerIn), ioc: ioc(outerIn) },
  centerOutRowMajorRings: { score: score(centerOut), ioc: ioc(centerOut) },
  outerInCentralThirdShells: { score: score(bodyOuterIn), ioc: ioc(bodyOuterIn) },
  centerOutCentralThirdShells: { score: score(bodyCenterOut), ioc: ioc(bodyCenterOut) },
  outerInOrder,
  centerOutOrder,
  bodyOuterInOrder,
  bodyCenterOutOrder,
};

assert.ok(results.outerInRowMajorRings.score < nativeMin);
assert.ok(results.centerOutRowMajorRings.score < nativeMin);
assert.ok(results.outerInCentralThirdShells.score < nativeMin);
assert.ok(results.centerOutCentralThirdShells.score < nativeMin);
assert.ok(Math.abs(results.raw.score - (-1.5222689860738736)) < 1e-12);
assert.ok(Math.abs(results.outerInRowMajorRings.score - (-1.5163443866639603)) < 1e-12);
assert.ok(Math.abs(results.centerOutRowMajorRings.score - (-1.5030612294284147)) < 1e-12);
assert.ok(Math.abs(results.outerInCentralThirdShells.score - (-1.5072637232247366)) < 1e-12);
assert.ok(Math.abs(results.centerOutCentralThirdShells.score - (-1.5003713245070125)) < 1e-12);

console.log(JSON.stringify(results, null, 2));
console.log(
  'PASS: both literal reversible p8 inner/emerge transpositions are exact but nonlinguistic.'
);
