'use strict';

const assert = require('node:assert/strict');

const M = 29;
const I2 = 15;

/** @param {number} value @returns {number} */
function mod29(value) {
  return ((value % M) + M) % M;
}

/** @param {number[]} values @returns {number[]} */
function reverse(values) {
  return values.slice().reverse();
}

/** @param {number[]} values @param {number} phase @returns {number[]} */
function rotate(values, phase) {
  const p = ((phase % values.length) + values.length) % values.length;
  return values.slice(p).concat(values.slice(0, p));
}

/** Pair-interleaved outside-in H: d0,s0,d1,s1,...,center. @param {number[]} values */
function hInterleaved(values) {
  const out = [];
  for (let i = 0; i < Math.floor(values.length / 2); i += 1) {
    const left = values[i];
    const right = values[values.length - 1 - i];
    out.push(mod29(left - right), mod29(left + right));
  }
  if (values.length % 2) out.push(values[Math.floor(values.length / 2)]);
  return out;
}

/** @param {number[]} values @returns {number[]} */
function hInterleavedInverse(values) {
  const out = Array(values.length);
  const pairs = Math.floor(values.length / 2);
  for (let i = 0; i < pairs; i += 1) {
    const diff = values[2 * i];
    const sum = values[2 * i + 1];
    out[i] = mod29((diff + sum) * I2);
    out[values.length - 1 - i] = mod29((sum - diff) * I2);
  }
  if (values.length % 2) out[pairs] = values[values.length - 1];
  return out;
}

/** Canonical differences | center | reversed sums H. @param {number[]} values */
function hCanonical(values) {
  const differences = [];
  const sums = [];
  const pairs = Math.floor(values.length / 2);
  for (let i = 0; i < pairs; i += 1) {
    const left = values[i];
    const right = values[values.length - 1 - i];
    differences.push(mod29(left - right));
    sums.push(mod29(left + right));
  }
  return differences.concat(
    values.length % 2 ? [values[pairs]] : [],
    sums.reverse()
  );
}

/** @param {number[]} values @returns {number[]} */
function hCanonicalInverse(values) {
  const out = Array(values.length);
  const pairs = Math.floor(values.length / 2);
  const differences = values.slice(0, pairs);
  const centerOffset = pairs + (values.length % 2 ? 1 : 0);
  const sums = values.slice(centerOffset).reverse();
  for (let i = 0; i < pairs; i += 1) {
    out[i] = mod29((differences[i] + sums[i]) * I2);
    out[values.length - 1 - i] = mod29((sums[i] - differences[i]) * I2);
  }
  if (values.length % 2) out[pairs] = values[pairs];
  return out;
}

const D = [26,1,3,2,26,1,0,1,3,20,6,1,3];
const E = [23,8,1,27,3,24,10,6,26,8,23,4,15];
const S = [20,9,4,0,0,25,10,7,0,28,0,5,18];
assert.deepEqual(D.map((value, i) => mod29(value + E[i])), S);

// Independently selected terminal receivers after their already-frozen F removals.
const cVerify = [27,12,5,17,13,19];
const pVerify = [1,18,4,10,0,26];
const cOpenPgp = [10,14,1,3,26,8,2];
const pOpenPgp = [3,13,18,9,13,6,13];
const targetKey = cVerify.concat(cOpenPgp).map((value, i) =>
  mod29(value - pVerify.concat(pOpenPgp)[i])
);
assert.deepEqual(targetKey, [26,23,1,7,13,22,7,1,12,23,13,2,18]);
assert.equal(targetKey.length, 13);

// Sanity-check both H conventions are exact bijections on the tested objects.
for (const vector of [D, E, S, targetKey]) {
  assert.deepEqual(hInterleavedInverse(hInterleaved(vector)), vector);
  assert.deepEqual(hCanonicalInverse(hCanonical(vector)), vector);
}

const transforms = [
  ['identity', (values) => values.slice()],
  ['H-interleaved', hInterleaved],
  ['H-interleaved-inverse', hInterleavedInverse],
  ['H-canonical', hCanonical],
  ['H-canonical-inverse', hCanonicalInverse],
];
const bases = [['D', D], ['E', E], ['S', S]];

const family = [];
for (const [baseName, base] of bases) {
  for (const reversed of [false, true]) {
    const oriented = reversed ? reverse(base) : base.slice();
    for (let phase = 0; phase < 13; phase += 1) {
      const phased = rotate(oriented, phase);
      for (const [transformName, transform] of transforms) {
        const transformed = transform(phased);
        for (const sign of [1, -1]) {
          const predicted = transformed.map((value) => mod29(sign * value));
          const coordinateHits = predicted.reduce(
            (count, value, i) => count + (value === targetKey[i] ? 1 : 0),
            0
          );
          family.push({
            baseName,
            reversed,
            phase,
            transformName,
            sign,
            predicted,
            coordinateHits,
            exact: coordinateHits === 13,
          });
        }
      }
    }
  }
}

assert.equal(family.length, 780);
assert.equal(new Set(family.map((row) => row.predicted.join(','))).size, 780);
assert.equal(family.filter((row) => row.exact).length, 0);
assert.equal(Math.max(...family.map((row) => row.coordinateHits)), 3);

const histogram = {};
for (const row of family) {
  histogram[row.coordinateHits] = (histogram[row.coordinateHits] || 0) + 1;
}
assert.deepEqual(histogram, {0: 498, 1: 242, 2: 36, 3: 4});

/** @param {number[]} values @returns {number[][]} */
function permutations(values) {
  const output = [];
  /** @param {number[]} prefix @param {number[]} remaining */
  function visit(prefix, remaining) {
    if (!remaining.length) {
      output.push(prefix);
      return;
    }
    for (let i = 0; i < remaining.length; i += 1) {
      visit(prefix.concat(remaining[i]), remaining.slice(0, i).concat(remaining.slice(i + 1)));
    }
  }
  visit([], values);
  return output;
}

/** The exact p6 4/5/4 grid grammar used by the established receiver-delta result. */
function p6Grid(roles, one) {
  const [r0, r1, r2, r3] = roles;
  const left = [r1, one, mod29(-r1), r0];
  const center = [r1, one, 0, one, mod29(-r1)];
  const transition = [mod29(-r3), r2, mod29(-r0), one];
  const right = left.map((value, i) => mod29(value + transition[i]));
  return [left, center, right];
}

// A stricter direct-grid-as-terminal-key gate: reproduce the same 3,072
// p6 role/sign/orientation family that generated the receiver delta, but ask
// whether any member is the 13-rune VERIFY||OPENPGP fitted key.
const titleH = [2,26,5,6];
const directGridFamily = [];
for (const permutation of permutations(titleH)) {
  for (let signMask = 0; signMask < 16; signMask += 1) {
    const roles = permutation.map((value, i) => mod29(((signMask >> i) & 1) ? -value : value));
    for (const one of [1, 28]) {
      const baseColumns = p6Grid(roles, one);
      for (const reverseColumns of [false, true]) {
        for (const reverseVertical of [false, true]) {
          let columns = baseColumns.map((column) => column.slice());
          if (reverseVertical) columns = columns.map((column) => column.reverse());
          if (reverseColumns) columns.reverse();
          const predicted = columns.flat();
          const coordinateHits = predicted.reduce(
            (count, value, i) => count + (value === targetKey[i] ? 1 : 0),
            0
          );
          directGridFamily.push({predicted, coordinateHits});
        }
      }
    }
  }
}
assert.equal(directGridFamily.length, 3072);
assert.equal(directGridFamily.filter((row) => row.coordinateHits === 13).length, 0);
assert.equal(Math.max(...directGridFamily.map((row) => row.coordinateHits)), 4);
const directGridHistogram = {};
for (const row of directGridFamily) {
  directGridHistogram[row.coordinateHits] = (directGridHistogram[row.coordinateHits] || 0) + 1;
}
assert.deepEqual(directGridHistogram, {0: 986, 1: 1316, 2: 632, 3: 124, 4: 14});

const best = family.filter((row) => row.coordinateHits === 3).map((row) => ({
  base: row.baseName,
  reversed: row.reversed,
  phase: row.phase,
  transform: row.transformName,
  sign: row.sign,
  predicted: row.predicted,
}));

console.log(JSON.stringify({
  targetKey,
  labeledFamily: family.length,
  distinctPredictions: 780,
  exactHits: 0,
  bestCoordinateHits: 3,
  coordinateHitHistogram: histogram,
  best,
  directGridFamily: directGridFamily.length,
  directGridExactHits: 0,
  directGridBestCoordinateHits: 4,
  directGridCoordinateHitHistogram: directGridHistogram,
}, null, 2));
