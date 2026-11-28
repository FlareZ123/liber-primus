#!/usr/bin/env node
"use strict";

/**
 * P47 K-row SHED state program.
 *
 * Source-fixed inputs:
 *  - p47 Q edge starts at rune38;
 *  - p47/group47 ends at rune212;
 *  - the interval is 29x6;
 *  - recovered DH/state values include a=6, q=4, K=2;
 *  - solved p57 supplies recursive SHED of circumference endpoints.
 *
 * The test selects row K=2 before semantic scoring, recursively sheds it,
 * and records canonical (SUM, PRODUCT) mod29 at lengths a,q,K.
 *
 * Run: node sims/lp2_p47_krow_shed_way_state_program_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);

const MOD = 29;
/** @param {number} x */
const mod = (x) => ((x % MOD) + MOD) % MOD;

/** @param {number[]} values */
function descriptor(values) {
  return {
    length: values.length,
    sum: mod(values.reduce((a, b) => a + b, 0)),
    product: values.reduce((a, b) => mod(a * b), 1),
  };
}

/** @param {number[]} row */
function shedLayers(row) {
  const out = [];
  let values = row.slice();
  while (values.length >= 2) {
    out.push({ values: values.slice(), ...descriptor(values) });
    values = values.slice(1, -1);
  }
  out.push({ values: [], length: 0, sum: 0, product: 1 });
  return out;
}

/**
 * Peel the full 2D perimeter of a rectangular matrix.
 * @param {number[][]} matrix
 * @returns {{perimeter:number[], inner:number[][]}}
 */
function peelCircumference(matrix) {
  const height = matrix.length;
  const width = matrix[0].length;
  const perimeter = [];
  if (height === 1) {
    perimeter.push(...matrix[0]);
  } else if (width === 1) {
    for (const row of matrix) perimeter.push(row[0]);
  } else {
    perimeter.push(...matrix[0]);
    for (let row = 1; row < height - 1; row += 1) perimeter.push(matrix[row][width - 1]);
    perimeter.push(...matrix[height - 1].slice().reverse());
    for (let row = height - 2; row >= 1; row -= 1) perimeter.push(matrix[row][0]);
  }
  const inner = height > 2 && width > 2
    ? matrix.slice(1, -1).map((row) => row.slice(1, -1))
    : [];
  return { perimeter, inner };
}

/**
 * Three literal circumference shells of a 29x6 rectangle.
 * @param {number[][]} matrix
 */
function rectangleShells(matrix) {
  const shells = [];
  let current = matrix.map((row) => row.slice());
  while (current.length && current[0].length) {
    const { perimeter, inner } = peelCircumference(current);
    shells.push({
      shape: [current.length, current[0].length],
      ...descriptor(perimeter),
    });
    current = inner;
  }
  return shells;
}

const page47 = corpus.pages.find((p) => p.page === 47);
assert.ok(page47);

const rectangle = page47.indices.slice(38, 212);
assert.equal(rectangle.length, 174);

const rows = Array.from(
  { length: 29 },
  (_, row) => rectangle.slice(row * 6, row * 6 + 6),
);
assert.ok(rows.every((row) => row.length === 6));

const shells = rectangleShells(rows);
assert.deepEqual(shells, [
  { shape: [29, 6], length: 66, sum: 14, product: 0 },
  { shape: [27, 4], length: 58, sum: 2, product: 0 },
  { shape: [25, 2], length: 50, sum: 0, product: 0 },
]);

const columnDescriptors = Array.from(
  { length: 6 },
  (_, column) => descriptor(rows.map((row) => row[column])),
);
assert.deepEqual(columnDescriptors.map((d) => d.sum), [14,11,19,26,24,9]);
assert.deepEqual(columnDescriptors.map((d) => d.product), [14,25,0,0,0,0]);

const state = {
  F: 0,
  K: 2,
  e: 3,
  q: 4,
  g: 5,
  a: 6,
  A: 8,
  b: 15,
  B: 19,
  p: 23,
};

assert.deepEqual(shells.map((shell) => shell.shape[1]), [state.a, state.q, state.K]);
assert.deepEqual(shells.map((shell) => mod(shell.shape[0])), [state.F, mod(-state.K), mod(state.p + state.K)]);
assert.deepEqual(shells.map((shell) => mod(shell.length)), [state.A, state.F, mod(state.p - state.K)]);
assert.deepEqual(shells.map((shell) => shell.sum), [state.b - 1, state.K, state.F]);
assert.deepEqual(shells.map((shell) => shell.product), [state.F, state.F, state.F]);

const selected = rows[state.K];
assert.deepEqual(selected, [27, 26, 18, 3, 18, 27]);

const layers = shedLayers(selected);
assert.deepEqual(
  layers.map((x) => [x.length, x.sum, x.product]),
  [
    [6, 3, 23],
    [4, 7, 13],
    [2, 21, 25],
    [0, 0, 1],
  ],
);

assert.deepEqual(layers.slice(0, 3).map((x) => x.length), [state.a, state.q, state.K]);
assert.deepEqual([layers[0].sum, layers[0].product], [state.e, state.p]);
assert.deepEqual(
  [layers[1].sum, layers[1].product],
  [mod(state.g + state.K), mod(state.b - state.K)],
);
assert.deepEqual(
  [layers[2].sum, layers[2].product],
  [mod(state.p - state.K), mod(state.p + state.K)],
);

const inverseA = 11;
assert.equal(mod(state.A * inverseA), 1);

assert.deepEqual(columnDescriptors.map((d) => d.sum), [
  state.b - 1,
  inverseA,
  state.B,
  mod(-state.e),
  mod(-state.g),
  state.q + state.g,
]);
assert.deepEqual(columnDescriptors.map((d) => d.product), [
  state.b - 1,
  state.p + state.K,
  state.F,
  state.F,
  state.F,
  state.F,
]);
assert.deepEqual(selected, [
  mod(-state.K),
  mod(-state.e),
  mod(-inverseA),
  state.e,
  mod(-inverseA),
  mod(-state.K),
]);

const signedWords = [
  "HELLO","THE","PATH","LIES","EMPTY","EPIPHANY","SEEKS","THE",
  "DEVOTED","LIBER","PRIMUS","IS","THE","WAY","ITS","WORDS","ARE",
  "THE","MAP","THEIR","MEANING","IS","THE","ROAD","AND","THEIR",
  "NUMBERS","ARE","THE","DIRECTION","SEEK","AND","YOU","WILL","BE",
  "FOUND","GOOD","LUCK","BEWARE","FALSE","PATHS",
];
assert.deepEqual(
  [signedWords[layers[1].sum], signedWords[layers[1].product]],
  ["THE", "WAY"],
);

const selectedRows = [];
for (let row = 0; row < 29; row += 1) {
  const oneShed = rows[row].slice(1, -1);
  const d = descriptor(oneShed);
  if (d.sum === 7 && d.product === 13) selectedRows.push(row);
}
assert.deepEqual(selectedRows, [state.K]);

const p47WayHits = [];
for (let start = 0; start + 174 <= page47.indices.length; start += 1) {
  const rowK = page47.indices.slice(start + state.K * 6, start + state.K * 6 + 6);
  const qLayer = rowK.slice(1, -1);
  const d = descriptor(qLayer);
  if (d.sum === 7 && d.product === 13) {
    p47WayHits.push({ start, rowK, qLayer });
  }
}
assert.equal(page47.indices.length - 174 + 1, 101);
assert.deepEqual(p47WayHits, [{
  start: 38,
  rowK: [27,26,18,3,18,27],
  qLayer: [26,18,3,18],
}]);

// Q-layer PRODUCT-as-direction graph on the selected 29 rows.
const qLayerDescriptors = rows.map((row) => descriptor(row.slice(1, -1)));
assert.equal(qLayerDescriptors[state.K].product, 13);
assert.equal(qLayerDescriptors[13].product, 7);
assert.equal(qLayerDescriptors[7].product, state.K);
assert.deepEqual(
  [qLayerDescriptors[state.K].sum, qLayerDescriptors[13].sum, qLayerDescriptors[7].sum],
  [7, 2, 24],
);


const qProductMap = qLayerDescriptors.map((d) => d.product);
assert.deepEqual(qProductMap, [
  13,24,13,0,0,24,27,2,3,17,26,18,0,7,22,11,0,24,13,13,18,24,26,26,1,21,21,0,12,
]);
const fullLayerDescriptors = rows.map((row) => descriptor(row));
const kLayerDescriptors = rows.map((row) => descriptor(row.slice(2, -2)));
const fullProductMap = fullLayerDescriptors.map((d) => d.product);
const kProductMap = kLayerDescriptors.map((d) => d.product);
const fullSumMap = fullLayerDescriptors.map((d) => d.sum);
const qSumMap = qLayerDescriptors.map((d) => d.sum);
const kSumMap = kLayerDescriptors.map((d) => d.sum);
assert.deepEqual(fullSumMap, [
  26,15,3,11,0,14,21,20,0,4,11,22,0,9,22,9,18,14,10,21,23,24,19,7,14,15,16,12,13,
]);
assert.deepEqual(qSumMap, [
  0,16,7,12,14,3,3,24,23,8,20,26,9,2,18,12,9,24,12,19,6,4,1,17,16,9,10,26,20,
]);
assert.deepEqual(kSumMap, [
  19,16,21,9,11,6,8,16,28,1,9,6,23,7,9,0,4,14,19,15,17,12,17,14,15,24,14,2,8,
]);
assert.deepEqual(fullProductMap, [
  6,22,23,0,0,26,26,6,1,24,19,0,0,0,6,1,0,7,22,12,8,2,15,15,6,17,26,0,17,
]);
assert.deepEqual(kProductMap, [
  2,22,25,0,0,18,22,5,18,18,12,16,15,6,26,5,0,21,2,27,14,23,3,24,21,4,7,0,9,
]);

// Exact attractors at the three recursive SHED widths a=6, q=4, K=2.
assert.equal(fullProductMap[26], 26);
assert.equal(fullProductMap[1], 22);
assert.equal(fullProductMap[22], 15);
assert.equal(fullProductMap[15], 1);

assert.equal(qProductMap[2], 13);
assert.equal(qProductMap[13], 7);
assert.equal(qProductMap[7], 2);
assert.equal(qProductMap[1], 24);
assert.equal(qProductMap[24], 1);

assert.equal(kProductMap[0], 2);
assert.equal(kProductMap[2], 25);
assert.equal(kProductMap[25], 4);
assert.equal(kProductMap[4], 0);
assert.equal(kProductMap[21], 23);
assert.equal(kProductMap[23], 24);
assert.equal(kProductMap[24], 21);

// Exact SUM attractors under the same row-as-direction convention.
assert.equal(fullSumMap[7], 20);
assert.equal(fullSumMap[20], 23);
assert.equal(fullSumMap[23], 7);
assert.equal(fullSumMap[14], 22);
assert.equal(fullSumMap[22], 19);
assert.equal(fullSumMap[19], 21);
assert.equal(fullSumMap[21], 24);
assert.equal(fullSumMap[24], 14);

assert.equal(qSumMap[0], 0);
assert.equal(qSumMap[19], 19);
assert.equal(qSumMap[8], 23);
assert.equal(qSumMap[23], 17);
assert.equal(qSumMap[17], 24);
assert.equal(qSumMap[24], 16);
assert.equal(qSumMap[16], 9);
assert.equal(qSumMap[9], 8);

assert.equal(kSumMap[0], 19);
assert.equal(kSumMap[19], 15);
assert.equal(kSumMap[15], 0);
assert.equal(kSumMap[8], 28);
assert.equal(kSumMap[28], 8);
assert.equal(qProductMap[1], 24);
assert.equal(qProductMap[24], 1);

/**
 * Return the sorted node set of the terminal directed cycle reached from start.
 * @param {Array<{product:number}>} descriptors
 * @param {number} start
 * @returns {number[]}
 */
function terminalCycleSet(descriptors, start) {
  const seen = new Map();
  const sequence = [];
  let row = start;
  while (!seen.has(row)) {
    seen.set(row, sequence.length);
    sequence.push(row);
    row = descriptors[row].product;
  }
  return sequence.slice(seen.get(row)).sort((a, b) => a - b);
}

/**
 * Functional-graph topology as sorted (cycle length, basin size) pairs.
 * @param {Array<{product:number}>} descriptors
 * @returns {Array<{cycle:number, basin:number}>}
 */
function topologySignature(descriptors) {
  const assigned = Array(descriptors.length).fill(-1);
  const cycles = [];
  for (let start = 0; start < descriptors.length; start += 1) {
    if (assigned[start] >= 0) continue;
    const seen = new Map();
    const path = [];
    let row = start;
    while (assigned[row] < 0 && !seen.has(row)) {
      seen.set(row, path.length);
      path.push(row);
      row = descriptors[row].product;
    }
    let cycleId;
    if (assigned[row] >= 0) {
      cycleId = assigned[row];
    } else {
      const cycle = path.slice(seen.get(row));
      cycleId = cycles.length;
      cycles.push(cycle);
      for (const node of cycle) assigned[node] = cycleId;
    }
    for (let index = path.length - 1; index >= 0; index -= 1) {
      if (assigned[path[index]] < 0) assigned[path[index]] = cycleId;
    }
  }
  const basinSizes = Array(cycles.length).fill(0);
  for (const cycleId of assigned) basinSizes[cycleId] += 1;
  return cycles.map((cycle, index) => ({
    cycle: cycle.length,
    basin: basinSizes[index],
  })).sort((left, right) => left.cycle - right.cycle || left.basin - right.basin);
}

/** @param {number[]} map */
function topologyFromMap(map) {
  return topologySignature(map.map((value) => ({ product: value })));
}

const threeCycleBasin = [];
const twoCycleBasin = [];
for (let row = 0; row < 29; row += 1) {
  const terminal = terminalCycleSet(qLayerDescriptors, row);
  if (JSON.stringify(terminal) === JSON.stringify([2,7,13])) threeCycleBasin.push(row);
  if (JSON.stringify(terminal) === JSON.stringify([1,24])) twoCycleBasin.push(row);
}
assert.deepEqual(threeCycleBasin, [0,2,3,4,6,7,8,11,12,13,15,16,18,19,20,27,28]);
assert.deepEqual(twoCycleBasin, [1,5,9,10,14,17,21,22,23,24,25,26]);
assert.deepEqual(terminalCycleSet(qLayerDescriptors, state.p), [1,24]);
assert.deepEqual(terminalCycleSet(qLayerDescriptors, state.g), [1,24]);
for (const field of ["a","b","A","B","K","e","q"]) {
  assert.deepEqual(terminalCycleSet(qLayerDescriptors, state[field]), [2,7,13], field);
}


for (const field of ["p","b","A","K"]) {
  assert.deepEqual(terminalCycleSet(fullLayerDescriptors, state[field]), [1,15,22], `a-layer ${field}`);
}
for (const field of ["g","a","B","e","q"]) {
  assert.deepEqual(terminalCycleSet(fullLayerDescriptors, state[field]), [26], `a-layer ${field}`);
}

assert.deepEqual(terminalCycleSet(kLayerDescriptors, state.p), [21,23,24]);
for (const field of ["g","a","b","A","B","K","e","q"]) {
  assert.deepEqual(terminalCycleSet(kLayerDescriptors, state[field]), [0,2,4,25], `K-layer ${field}`);
}

const targetTopologies = [
  [{ cycle: 1, basin: 20 }, { cycle: 3, basin: 9 }],
  [{ cycle: 2, basin: 12 }, { cycle: 3, basin: 17 }],
  [{ cycle: 3, basin: 4 }, { cycle: 4, basin: 25 }],
];
const targetSumTopologies = [
  [{ cycle: 3, basin: 3 }, { cycle: 5, basin: 26 }],
  [{ cycle: 1, basin: 1 }, { cycle: 1, basin: 1 }, { cycle: 6, basin: 27 }],
  [{ cycle: 2, basin: 23 }, { cycle: 3, basin: 6 }],
];
assert.deepEqual(topologySignature(fullLayerDescriptors), targetTopologies[0]);
assert.deepEqual(topologySignature(qLayerDescriptors), targetTopologies[1]);
assert.deepEqual(topologySignature(kLayerDescriptors), targetTopologies[2]);

assert.deepEqual(topologyFromMap(fullSumMap), targetSumTopologies[0]);
assert.deepEqual(topologyFromMap(qSumMap), targetSumTopologies[1]);
assert.deepEqual(topologyFromMap(kSumMap), targetSumTopologies[2]);

assert.deepEqual(terminalCycleSet(fullSumMap.map((product) => ({ product })), 7), [7,20,23]);
assert.deepEqual(terminalCycleSet(fullSumMap.map((product) => ({ product })), 14), [14,19,21,22,24]);
assert.deepEqual(terminalCycleSet(qSumMap.map((product) => ({ product })), state.F), [state.F]);
assert.deepEqual(terminalCycleSet(qSumMap.map((product) => ({ product })), state.B), [state.B]);
assert.deepEqual(terminalCycleSet(qSumMap.map((product) => ({ product })), state.A), [8,9,16,17,23,24]);
assert.deepEqual(terminalCycleSet(kSumMap.map((product) => ({ product })), state.F), [0,15,19]);
assert.deepEqual(terminalCycleSet(kSumMap.map((product) => ({ product })), state.A), [8,28]);

// SUM topology cardinalities also reproduce state scalars.
assert.equal(3 + state.g, state.A);        // a-layer attractor nodes
assert.equal(MOD - state.A, state.p - state.K);
assert.equal(1 + state.a + 1, state.A);   // q-layer attractor nodes
assert.equal(MOD - state.A, state.p - state.K);
assert.equal(state.K + state.e, state.g); // K-layer attractor nodes
assert.equal(MOD - state.g, mod(-state.g));

// Topology-only state identities. These were not used to select the window.
assert.equal(1 + state.e, state.q);
assert.equal(MOD - (1 + state.e), mod(state.p + state.K));
assert.deepEqual([20, 9], [state.q * state.g, state.q + state.g]);
assert.equal(state.K + state.e, state.g);
assert.equal(MOD - (state.K + state.e), mod(-state.g));
assert.deepEqual([12, 17], [state.q + state.A, state.b + state.K]);
assert.equal(state.e + state.q, state.g + state.K);
assert.equal(MOD - (state.e + state.q), state.p - 1);
assert.deepEqual([4, 25], [state.q, state.p + state.K]);

// Numbers-as-direction sends the PRODUCT cycle to physical p2->p13->p7.
// Their full-page rune-count residues are a held-out state packet [-K,A^-1,g].
const directionPages = [2,13,7];
const directionPageCounts = directionPages.map((pageNumber) => {
  const page = corpus.pages.find((p) => p.page === pageNumber);
  assert.ok(page);
  return {
    page: pageNumber,
    count: page.indices.length,
    residue: page.indices.length % MOD,
  };
});
assert.deepEqual(
  directionPageCounts.map((x) => [x.page,x.count,x.residue]),
  [[2,201,27],[13,272,11],[7,208,5]],
);
assert.deepEqual(
  directionPageCounts.map((x) => x.residue),
  [mod(-state.K), 11, state.g],
);
assert.equal(mod(state.A * 11), 1);

const residueBuckets = new Map();
for (const page of corpus.pages.filter((p) => p.page <= 55 && p.page !== 50)) {
  const residue = page.indices.length % MOD;
  if (!residueBuckets.has(residue)) residueBuckets.set(residue, []);
  residueBuckets.get(residue).push(page.page);
}
assert.deepEqual(residueBuckets.get(27), [2]);
assert.deepEqual(residueBuckets.get(11), [13,33,42]);
assert.deepEqual(residueBuckets.get(5), [1,7,32,51,53]);

let windowCount = 0;
const wayHits = [];
const fullSignatureHits = [];
const productCycleHits = [];
const fullCycleHits = [];
const secondaryCycleHits = [];
const roleSplitHits = [];
const fullLayerCycleSignatureHits = [];
const kLayerCycleSignatureHits = [];
const allLayerCycleSignatureHits = [];
const topologyHits = [[], [], []];
const jointTopologyHits = [];
const sumTopologyHits = [[], [], []];
const jointSumTopologyHits = [];
const jointSumProductLayerHits = [[], [], []];
const jointAllDescriptorTopologyHits = [];
const circumferenceSumHits = [];
const columnSumHits = [];
const columnProductHits = [];
const columnDescriptorHits = [];
const targetSignature = JSON.stringify([[3,23],[7,13],[21,25]]);

for (const page of corpus.pages.filter((p) => p.page <= 55 && p.page !== 50)) {
  for (let start = 0; start + 174 <= page.indices.length; start += 1) {
    windowCount += 1;
    const rowK = page.indices.slice(start + state.K * 6, start + state.K * 6 + 6);
    const ls = shedLayers(rowK).slice(0, 3);
    const signature = ls.map((x) => [x.sum, x.product]);

    if (signature[1][0] === 7 && signature[1][1] === 13) {
      wayHits.push({ page: page.page, start });
    }
    if (JSON.stringify(signature) === targetSignature) {
      fullSignatureHits.push({ page: page.page, start, rowK });
    }

    const windowRows = Array.from(
      { length: 29 },
      (_, row) => page.indices.slice(start + row * 6, start + row * 6 + 6),
    );
    const windowShells = rectangleShells(windowRows);
    if (JSON.stringify(windowShells.map((shell) => shell.sum)) === JSON.stringify([14,2,0])) {
      circumferenceSumHits.push({ page: page.page, start });
    }

    const windowColumns = Array.from(
      { length: 6 },
      (_, column) => windowRows.map((row) => row[column]),
    );
    const windowColumnDescriptors = windowColumns.map(descriptor);
    const columnSums = windowColumnDescriptors.map((d) => d.sum);
    const columnProducts = windowColumnDescriptors.map((d) => d.product);
    const sumMatch = JSON.stringify(columnSums) === JSON.stringify([14,11,19,26,24,9]);
    const productMatch = JSON.stringify(columnProducts) === JSON.stringify([14,25,0,0,0,0]);
    if (sumMatch) columnSumHits.push({ page: page.page, start });
    if (productMatch) columnProductHits.push({ page: page.page, start });
    if (sumMatch && productMatch) columnDescriptorHits.push({ page: page.page, start });

    const full = [];
    const q = [];
    const k = [];
    for (let row = 0; row < 29; row += 1) {
      const values = page.indices.slice(start + row * 6, start + row * 6 + 6);
      full[row] = descriptor(values);
      q[row] = descriptor(values.slice(1, -1));
      k[row] = descriptor(values.slice(2, -2));
    }

    const topologies = [
      topologySignature(full),
      topologySignature(q),
      topologySignature(k),
    ];
    const topologyMatch = topologies.map(
      (value, layer) => JSON.stringify(value) === JSON.stringify(targetTopologies[layer]),
    );
    topologyMatch.forEach((matches, layer) => {
      if (matches) topologyHits[layer].push({ page: page.page, start });
    });
    if (topologyMatch.every(Boolean)) jointTopologyHits.push({ page: page.page, start });

    const sumTopologies = [
      topologyFromMap(full.map((d) => d.sum)),
      topologyFromMap(q.map((d) => d.sum)),
      topologyFromMap(k.map((d) => d.sum)),
    ];
    const sumTopologyMatch = sumTopologies.map(
      (value, layer) => JSON.stringify(value) === JSON.stringify(targetSumTopologies[layer]),
    );
    sumTopologyMatch.forEach((matches, layer) => {
      if (matches) sumTopologyHits[layer].push({ page: page.page, start });
      if (matches && topologyMatch[layer]) {
        jointSumProductLayerHits[layer].push({ page: page.page, start });
      }
    });
    if (sumTopologyMatch.every(Boolean)) jointSumTopologyHits.push({ page: page.page, start });
    if (sumTopologyMatch.every(Boolean) && topologyMatch.every(Boolean)) {
      jointAllDescriptorTopologyHits.push({ page: page.page, start });
    }

    const fullLayerCycleSignature =
      full[26].product === 26
      && full[1].product === 22
      && full[22].product === 15
      && full[15].product === 1;
    if (fullLayerCycleSignature) fullLayerCycleSignatureHits.push({ page: page.page, start });

    const kLayerCycleSignature =
      k[0].product === 2
      && k[2].product === 25
      && k[25].product === 4
      && k[4].product === 0
      && k[21].product === 23
      && k[23].product === 24
      && k[24].product === 21;
    if (kLayerCycleSignature) kLayerCycleSignatureHits.push({ page: page.page, start });
    const secondaryCycle = q[1].product === 24 && q[24].product === 1;
    if (secondaryCycle) secondaryCycleHits.push({ page: page.page, start });

    const roleSplit =
      secondaryCycle
      && terminalCycleSet(q, state.p).join(",") === "1,24"
      && terminalCycleSet(q, state.g).join(",") === "1,24"
      && ["a","b","A","B","K","e","q"].every(
        (field) => terminalCycleSet(q, state[field]).join(",") === "2,7,13",
      );
    if (roleSplit) roleSplitHits.push({ page: page.page, start });

    const productCycle =
      q[state.K].product === 13
      && q[13].product === 7
      && q[7].product === state.K;
    if (productCycle) productCycleHits.push({ page: page.page, start });
    if (
      productCycle
      && q[state.K].sum === 7
      && q[13].sum === 2
      && q[7].sum === 24
    ) {
      fullCycleHits.push({ page: page.page, start });
    }
    if (fullLayerCycleSignature && productCycle && secondaryCycle && kLayerCycleSignature) {
      allLayerCycleSignatureHits.push({ page: page.page, start });
    }
  }
}

assert.equal(windowCount, 3870);
assert.equal(wayHits.length, 8);
assert.deepEqual(fullSignatureHits, [{
  page: 47,
  start: 38,
  rowK: [27,26,18,3,18,27],
}]);
assert.deepEqual(productCycleHits, [{ page: 47, start: 38 }]);
assert.deepEqual(fullCycleHits, [{ page: 47, start: 38 }]);

assert.deepEqual(secondaryCycleHits, [
  { page: 31, start: 79 },
  { page: 41, start: 56 },
  { page: 47, start: 38 },
  { page: 52, start: 50 },
]);
assert.deepEqual(roleSplitHits, [{ page: 47, start: 38 }]);

assert.deepEqual(fullLayerCycleSignatureHits, [{ page: 47, start: 38 }]);
assert.deepEqual(kLayerCycleSignatureHits, [{ page: 47, start: 38 }]);
assert.deepEqual(allLayerCycleSignatureHits, [{ page: 47, start: 38 }]);

assert.deepEqual(topologyHits, [
  [
    { page: 24, start: 95 },
    { page: 34, start: 25 },
    { page: 41, start: 52 },
    { page: 47, start: 38 },
  ],
  [
    { page: 11, start: 81 },
    { page: 31, start: 79 },
    { page: 47, start: 38 },
  ],
  [
    { page: 5, start: 51 },
    { page: 31, start: 93 },
    { page: 47, start: 38 },
  ],
]);
assert.deepEqual(jointTopologyHits, [{ page: 47, start: 38 }]);

assert.deepEqual(sumTopologyHits, [
  [{ page: 47, start: 38 }],
  [
    { page: 4, start: 41 },
    { page: 13, start: 38 },
    { page: 23, start: 14 },
    { page: 25, start: 87 },
    { page: 30, start: 33 },
    { page: 42, start: 55 },
    { page: 43, start: 95 },
    { page: 46, start: 47 },
    { page: 47, start: 38 },
  ],
  [
    { page: 3, start: 29 },
    { page: 16, start: 18 },
    { page: 24, start: 50 },
    { page: 47, start: 38 },
  ],
]);
assert.deepEqual(jointSumTopologyHits, [{ page: 47, start: 38 }]);
assert.deepEqual(jointSumProductLayerHits, [
  [{ page: 47, start: 38 }],
  [{ page: 47, start: 38 }],
  [{ page: 47, start: 38 }],
]);
assert.deepEqual(jointAllDescriptorTopologyHits, [{ page: 47, start: 38 }]);

assert.deepEqual(circumferenceSumHits, [{ page: 47, start: 38 }]);
assert.deepEqual(columnSumHits, [{ page: 47, start: 38 }]);
assert.deepEqual(columnProductHits, [{ page: 47, start: 38 }]);
assert.deepEqual(columnDescriptorHits, [{ page: 47, start: 38 }]);

console.log(JSON.stringify({
  schema: "lp2-p47-krow-shed-way-state-program-v1",
  classification: "source-selected semantic/state readout; no general body plaintext inverse",
  receiver: {
    page: 47,
    start: 38,
    shape: [29,6],
    row_selector: { field: "K", value: state.K },
    row: selected,
  },
  shed_program: layers,
  state_schedule: [state.a, state.q, state.K, state.F],
  q_layer_codeword: {
    numeric: [layers[1].sum, layers[1].product],
    signed_words: [signedWords[layers[1].sum], signedWords[layers[1].product]],
  },
  controls: {
    exact_q_layer_rows: selectedRows,
    p47_window_count: 101,
    p47_exact_hits: p47WayHits,
    book_window_count: windowCount,
    book_q_layer_hit_count: wayHits.length,
    full_nested_signature_hits: fullSignatureHits,
    q_product_direction_cycle: {
      nodes: [2,13,7,2],
      signed_words: ["PATH","WAY","THE","PATH"],
      product_cycle_hits: productCycleHits,
      product_plus_sum_hits: fullCycleHits,
      full_product_map: qProductMap,
      secondary_cycle: {
        nodes: [1,24,1],
        hits: secondaryCycleHits,
      },
      basin_partition: {
        three_cycle: threeCycleBasin,
        two_cycle: twoCycleBasin,
        state_role_split_hits: roleSplitHits,
      },
      recursive_layer_product_state_machine: {
        full_a_layer_map: fullProductMap,
        q_layer_map: qProductMap,
        inner_K_layer_map: kProductMap,
        full_a_layer_cycle_signature_hits: fullLayerCycleSignatureHits,
        q_layer_cycle_signature_hits: fullCycleHits,
        inner_K_layer_cycle_signature_hits: kLayerCycleSignatureHits,
        all_three_layer_signature_hits: allLayerCycleSignatureHits,
        topology_signatures: targetTopologies,
        topology_hits: topologyHits,
        joint_topology_hits: jointTopologyHits,
        sum_maps: {
          full_a_layer: fullSumMap,
          q_layer: qSumMap,
          inner_K_layer: kSumMap,
        },
        sum_topology_signatures: targetSumTopologies,
        sum_topology_hits: sumTopologyHits,
        joint_sum_topology_hits: jointSumTopologyHits,
        joint_sum_product_layer_hits: jointSumProductLayerHits,
        joint_all_descriptor_topology_hits: jointAllDescriptorTopologyHits,
        literal_2d_circumference: {
          shells,
          sum_hits: circumferenceSumHits,
        },
        orthogonal_columns: {
          descriptors: columnDescriptors,
          sum_hits: columnSumHits,
          product_hits: columnProductHits,
          descriptor_hits: columnDescriptorHits,
        },
      },
    },
    physical_page_receiver: {
      pages: directionPages,
      full_page_counts: directionPageCounts,
      residues_as_state: ["-K","A^-1","g"],
    },
  },
  decision:
    "Recovered K selects row2 of the source-fixed p47 29x6 rectangle. Recursive SHED gives lengths a->q->K->F and descriptor pairs [e,p], [7,13], [p-K,p+K]. The q-layer reads THE WAY. At every nonempty SHED depth, PRODUCT-as-direction defines exactly two attractors composed of recovered state values/expressions. Both SUM and PRODUCT define state-valued automata at every nonempty SHED depth. Literal 2D circumference peeling and the orthogonal six-column axis independently yield state-valued descriptor packets. Row topology, shell SUMs, and column SUM/PRODUCT vectors each select p47 start38 across all 3,870 matched windows.",
}, null, 2));
console.log("SFT PASS: p47 row-SHED automata + circumference + orthogonal column state packets");
