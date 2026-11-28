"use strict";

/**
 * SFT: p47 Q/ROAD edge + self-indexed group47 bound a 29x6 source rectangle.
 *
 * Run:
 *   node sims/lp2_p47_qroad_29x6_state_rectangle_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8").replace(/\r/g, "");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const nativeSource = JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m);

const Q = 29;
const mod = (value) => ((value % Q) + Q) % Q;

/** @param {number} page */
function physicalPart(page) {
  if (page === 50) return "";
  return parts[page >= 51 ? page - 1 : page] ?? "";
}

/** @param {number} page */
function pageGroups(page) {
  const groups = [];
  let current = null;
  let line = 1;
  let offset = 0;

  function finish() {
    if (current) groups.push(current);
    current = null;
  }

  for (const char of physicalPart(page)) {
    const value = runeIndex.get(char);
    if (value !== undefined) {
      if (!current) current = { start: offset, sites: [] };
      current.sites.push({ line, offset, value });
      offset += 1;
    } else if (char === "/") {
      line += 1;
    } else if (/\s/u.test(char)) {
      // wrapping is transparent
    } else {
      finish();
    }
  }
  finish();
  return groups;
}

const p47 = corpus.pages.find((page) => page.page === 47).indices;
const groups47 = pageGroups(47);
const group47 = groups47[46];
assert.ok(group47);
assert.equal(group47.start, 206);
assert.deepEqual(group47.sites.map((site) => site.value), [19, 1, 10, 27, 11, 3]);
assert.deepEqual(
  [...new Set(group47.sites.map((site) => site.line))],
  [9, 10],
);

// Upstream held-out Q/ROAD transfer fixes the adjacent edge at offsets 38..44.
const edge = p47.slice(38, 44);
const self = p47.slice(206, 212);
assert.deepEqual(edge, [1, 3, 15, 4, 7, 25]);
assert.deepEqual(self, [19, 1, 10, 27, 11, 3]);
assert.equal(edge.length, self.length);

const block = p47.slice(38, 212);
assert.equal(block.length, 174);
assert.equal(block.length, Q * edge.length);
const rows = Array.from({ length: Q }, (_, index) =>
  block.slice(index * edge.length, (index + 1) * edge.length));
assert.deepEqual(rows[0], edge);
assert.deepEqual(rows[Q - 1], self);
assert.equal(rows.slice(1, -1).length, 27);

const endpointDifference = edge.map((value, index) => mod(value - self[index]));
assert.deepEqual(endpointDifference, [11, 2, 5, 6, 25, 22]);

const columnRawSums = Array.from({ length: 6 }, (_, column) =>
  rows.reduce((sum, row) => sum + row[column], 0));
const columnSums = columnRawSums.map(mod);
const columnProducts = Array.from({ length: 6 }, (_, column) =>
  rows.reduce((product, row) => mod(product * row[column]), 1));
assert.deepEqual(columnRawSums, [449, 475, 367, 403, 401, 444]);
assert.deepEqual(columnSums, [14, 11, 19, 26, 24, 9]);
assert.deepEqual(columnProducts, [14, 25, 0, 0, 0, 0]);

/** @param {number[]} values */
function outsideInH(values) {
  assert.equal(values.length % 2, 0);
  const out = [];
  for (let left = 0, right = values.length - 1; left < right; left += 1, right -= 1) {
    out.push(mod(values[left] - values[right]), mod(values[left] + values[right]));
  }
  return out;
}

const columnH = outsideInH(columnSums);
assert.deepEqual(columnH, [5, 23, 16, 6, 22, 16]);

// Independently reconstructed historical state.
const DH = { p: 23, g: 5, a: 6, b: 15, A: 8, B: 19, K: 2, e: 3, q: 4, F: 0 };
assert.deepEqual(
  endpointDifference,
  [
    // A^-1, K, g, a, -q, p-1
    11, DH.K, DH.g, DH.a, mod(-DH.q), mod(DH.p - 1),
  ],
);
assert.deepEqual(
  columnSums,
  [mod(-DH.b), 11, DH.B, mod(-DH.e), mod(-DH.g), mod(DH.q + DH.g)],
);
assert.deepEqual(
  columnH,
  [DH.g, DH.p, mod(DH.K - DH.b), DH.a, mod(DH.p - 1), mod(DH.K - DH.b)],
);
assert.deepEqual(
  columnProducts,
  [mod(-DH.b), mod(-DH.q), DH.F, DH.F, DH.F, DH.F],
);

// Finite charge across every page carrying an own-length Q/ROAD edge, from the
// upstream edge census. Only p47 has an equal-length self-indexed group and an
// exact 29-row span from edge start through that group.
const upstreamEdges = [
  { page: 12, start: 250, edgeLength: 7 },
  { page: 27, start: 28, edgeLength: 6 },
  { page: 41, start: 122, edgeLength: 12 },
  { page: 47, start: 38, edgeLength: 6 },
  { page: 52, start: 34, edgeLength: 9 },
  { page: 55, start: 70, edgeLength: 6 },
];
const geometryCharge = upstreamEdges.map((entry) => {
  const groups = pageGroups(entry.page);
  const selfGroup = entry.page <= groups.length ? groups[entry.page - 1] : null;
  if (!selfGroup) {
    return { ...entry, selfLength: null, span: null, alphabetRectangle: false };
  }
  const selfLength = selfGroup.sites.length;
  const selfEnd = selfGroup.sites[selfGroup.sites.length - 1].offset + 1;
  const span = selfEnd - entry.start;
  return {
    ...entry,
    selfLength,
    selfStart: selfGroup.start,
    selfEnd,
    span,
    alphabetRectangle:
      selfLength === entry.edgeLength
      && span === Q * entry.edgeLength,
  };
});
assert.deepEqual(
  geometryCharge.filter((row) => row.alphabetRectangle).map((row) => row.page),
  [47],
);

// Native-GP scorer used by neighboring receiver gates.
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
const total = (values) => values.reduce((left, right) => left + right, 0);
const probabilities = unigram.map((value) => value / total(unigram));
const logUni = probabilities.map((value) => Math.log(Q * value));
const logBi = bigram.map((row) =>
  row.map((value, index) =>
    Math.log(Q * (value + 12 * probabilities[index]) / (total(row) + 12))));
const score = (values) => values.reduce(
  (sum, value, index) =>
    sum + (index ? logBi[values[index - 1]][value] : logUni[value]),
  0,
) / values.length;
const nativeMin = Math.min(...nativeSections.map(score));

const middle = block.slice(6, -6);
assert.equal(middle.length, 162);
assert.equal(middle.length, 27 * 6);

const periodic = {};
for (const [name, key] of Object.entries({
  edge,
  self,
  endpointDifference,
  columnSums,
  columnH,
})) {
  for (const sign of [-1, 1]) {
    const decoded = middle.map((value, index) =>
      mod(value + sign * key[index % key.length]));
    periodic[`${name}_${sign < 0 ? "sub" : "add"}`] = score(decoded);
  }
}
assert.ok(Object.values(periodic).every((value) => value < nativeMin));

// Lowest-flexibility 29-step affine interpolation between the fixed endpoint rows.
const expectedRows = rows.map((_, rowIndex) =>
  edge.map((value, column) =>
    mod(value + rowIndex * endpointDifference[column])));
assert.deepEqual(expectedRows[0], edge);
assert.deepEqual(expectedRows[28], self);
assert.deepEqual(
  rows.map((row, index) =>
    row.every((value, column) => value === expectedRows[index][column]) ? index : null)
    .filter((value) => value !== null),
  [0, 28],
);
const interpolationSubtract = rows.slice(1, -1).flatMap((row, rowIndex0) =>
  row.map((value, column) =>
    mod(value - expectedRows[rowIndex0 + 1][column])));
const interpolationReverse = interpolationSubtract.map((value) => mod(-value));
assert.ok(score(interpolationSubtract) < nativeMin);
assert.ok(score(interpolationReverse) < nativeMin);

console.log(JSON.stringify({
  schema: "lp2-p47-qroad-29x6-state-rectangle-v1",
  classification:
    "source-selected p47 29x6 state rectangle; no plaintext or body-cipher inverse",
  endpoints: {
    qRoadEdge: { start: 38, values: edge },
    selfIndexedGroup47: { start: 206, end: 212, values: self },
    span: block.length,
    shape: [29, 6],
    middleRows: 27,
    endpointDifference,
  },
  stateReadout: {
    columnRawSums,
    columnSums,
    columnProducts,
    outsideInHOfColumnSums: columnH,
    labels: {
      endpointDifference: ["A^-1", "K", "g", "a", "-q", "p-1"],
      columnSums: ["-b", "A^-1", "B", "-e", "-g", "q+g"],
      columnH: ["g", "p", "K-b", "a", "p-1", "K-b"],
      columnProducts: ["-b", "-q", "F", "F", "F", "F"],
    },
  },
  geometryCharge,
  directConsumerGate: {
    nativeMin,
    rawMiddle: score(middle),
    periodic,
    affineInterpolation: {
      subtract: score(interpolationSubtract),
      reverse: score(interpolationReverse),
    },
  },
  limitation:
    "The rectangle endpoints are independently source-selected and its state readouts are exact. The interpretation of column aggregation as authored remains provisional; simple phase-zero periodic and endpoint-interpolation body inverses are rejected.",
}, null, 2));
