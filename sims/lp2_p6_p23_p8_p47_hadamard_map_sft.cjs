#!/usr/bin/env node
"use strict";

// Reproduce the source-derived GF(29) 2x2 map operator and its p47 result.
// Run from the repository root:
//   node sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const read = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt").replace(/\r/g, "");
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc").replace(/\r/g, "");
const mod = (x) => ((x % 29) + 29) % 29;

function inv(a) {
  a = mod(a);
  for (let x = 1; x < 29; x++) if (mod(a * x) === 1) return x;
  throw new Error("noninvertible GF(29) element: " + a);
}

function H(v) {
  const n = v.length;
  const out = [];
  for (let i = 0; i < Math.floor(n / 2); i++) out.push(mod(v[i] - v[n - 1 - i]));
  if (n % 2) out.push(v[Math.floor(n / 2)]);
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) out.push(mod(v[i] + v[n - 1 - i]));
  return out;
}

function findAll(haystack, needle) {
  const found = [];
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    if (needle.every((v, j) => haystack[i + j] === v)) found.push(i);
  }
  return found;
}

const runeIndex = new Map(corpus.runes.map((r, i) => [r, i]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

function pageWords(page) {
  const block = page >= 51 ? page - 1 : page;
  const words = [];
  let current = [];
  let start = -1;
  let offset = 0;
  const flush = () => {
    if (current.length) words.push({ start, end: offset, values: current.slice(), length: current.length });
    current = [];
  };
  for (const ch of parts[block]) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current.length) start = offset;
      current.push(value);
      offset++;
    } else if (!/[\s/]/u.test(ch)) {
      flush();
    }
  }
  flush();
  assert.equal(offset, corpus.pages[page].indices.length, "transcription/corpus page offset mismatch: " + page);
  return words;
}

function spanFor(page) {
  const record = ink.pages.find((x) => x.page === page);
  assert(record, "missing ink annotation page " + page);
  assert.equal(record.red_spans.length, 1, "expected one red span on p" + page);
  return record.red_spans[0];
}

function matVec(M, v) {
  return [
    mod(M[0][0] * v[0] + M[0][1] * v[1]),
    mod(M[1][0] * v[0] + M[1][1] * v[1]),
  ];
}

function descriptor(core, M) {
  const transformed = matVec(M, core);
  return {
    transformed,
    address: [mod(transformed[0] + transformed[1]), mod(transformed[0] * transformed[1])],
  };
}

function graphForWindow(values, M) {
  assert.equal(values.length, 174);
  const rows = Array.from({ length: 29 }, (_, i) => values.slice(6 * i, 6 * i + 6));
  const desc = rows.map((row) => descriptor(row.slice(2, 4), M).address);
  const indegree = Array(29).fill(0);
  for (const [a, b] of desc) {
    indegree[a]++;
    indegree[b]++;
  }
  return {
    rows,
    desc,
    indegree,
    zero: indegree.map((n, i) => n === 0 ? i : null).filter((x) => x !== null),
  };
}

function layeredForWindow(values, M) {
  assert.equal(values.length, 174);
  const rows = Array.from({ length: 29 }, (_, i) => values.slice(6 * i, 6 * i + 6));
  const desc = { a: [], q: [], K: [] };
  for (const row of rows) {
    const transformed = [];
    // H-style outside-in pairs: (0,5), (1,4), (2,3).
    for (let i = 0; i < 3; i++) transformed.push(...matVec(M, [row[i], row[5 - i]]));
    for (const [layer, values] of [["a", transformed], ["q", transformed.slice(2, 6)], ["K", transformed.slice(4, 6)]]) {
      desc[layer].push([
        mod(values.reduce((sum, x) => sum + x, 0)),
        values.reduce((product, x) => mod(product * x), 1),
      ]);
    }
  }
  const roots = {};
  for (const layer of ["a", "q", "K"]) {
    const indegree = Array(29).fill(0);
    for (const [x, y] of desc[layer]) {
      indegree[x]++;
      indegree[y]++;
    }
    roots[layer] = indegree.map((n, i) => n === 0 ? i : null).filter((x) => x !== null);
  }
  return { rows, desc, roots };
}

const p6Span = spanFor(6);
const p23Span = spanFor(23);
assert.deepEqual([p6Span.start, p6Span.length], [71, 11]);
assert.deepEqual([p23Span.start, p23Span.length], [0, 16]);

const p6RedWords = pageWords(6).filter((w) => w.start >= p6Span.start && w.end <= p6Span.start + p6Span.length);
const p6Widths = p6RedWords.map((w) => w.length);
assert.deepEqual(p6Widths, [4, 1, 4, 2]);

// p6's four red title widths, transformed by the same outside-in H rule.
const p6TitleH = H(p6Widths);
assert.deepEqual(p6TitleH, [2, 26, 5, 6]);
const K = p6TitleH[0];
const minusE = p6TitleH[1];
const g = p6TitleH[2];
const a = p6TitleH[3];
const q = p6Widths[0];
assert.deepEqual([K, minusE, g, a, q], [2, 26, 5, 6, 4]);
const e = mod(-minusE);
assert.equal(e, 3);

// Recover the first complete black successor word after each red span.
const p6Successor = pageWords(6).find((w) => w.start === p6Span.start + p6Span.length);
const p23Successor = pageWords(23).find((w) => w.start === p23Span.start + p23Span.length);
assert(p6Successor && p23Successor);
assert.equal(p6Successor.length, 7);
assert.equal(p23Successor.length, 8);
const p6H = H(p6Successor.values);
const p23H = H(p23Successor.values);
assert.deepEqual(p6H, [12, 17, 22, 25, 5, 1, 0]);
assert.deepEqual(p23H, [0, 16, 8, 12, 9, 22, 25, 27]);
const adjacent = (v) => v.slice(0, -1).map((x, i) => [x, v[i + 1]]);
const p23Pairs = adjacent(p23H);
const sharedPairs = adjacent(p6H).filter(([x, y]) => p23Pairs.some(([a, b]) => a === x && b === y));
assert.deepEqual(sharedPairs, [[22, 25]]);
const [m00, m01] = sharedPairs[0];
const p8Packet = corpus.pages[8].indices.slice(206, 212);

// Spectral construction: H2(x,y)=(x-y,x+y), with eigenvalues supplied by
// -e from p6 and the raw first value of the p8 layout-twin packet.
const lambda1 = minusE;
const lambda2 = p8Packet[0];
const half = inv(2);
const spectralDiagonal = mod((lambda1 + lambda2) * half);
const spectralOffDiagonal = mod((lambda2 - lambda1) * half);
const spectralM = [
  [spectralDiagonal, spectralOffDiagonal],
  [spectralOffDiagonal, spectralDiagonal],
];

// Independent pair/determinant construction: shared p6/p23 H-pair is the
// first row, symmetry supplies m10, and det(M)=q fixes m11.
const m10 = m01;
const m11 = mod((q + m01 * m01) * inv(m00));
const pairAndDetM = [[m00, m01], [m10, m11]];
assert.deepEqual(spectralM, pairAndDetM);
const M = spectralM;
assert.deepEqual(M, [[22, 25], [25, 22]]);
const det = mod(M[0][0] * M[1][1] - M[0][1] * M[1][0]);
assert.equal(det, q);
const eigen = [mod(M[0][0] - M[0][1]), mod(M[0][0] + M[0][1])];
assert.deepEqual(eigen, [minusE, p8Packet[0]]);

// Inverse and the p8 layout-twin packet provide independent state consistency.
const invDet = inv(det);
const MInv = [
  [mod(M[1][1] * invDet), mod(-M[0][1] * invDet)],
  [mod(-M[1][0] * invDet), mod(M[0][0] * invDet)],
];
assert.deepEqual(MInv, [[20, 1], [1, 20]]);
const p47Terminal = corpus.pages[47].indices.slice(206, 212);
assert.deepEqual(p8Packet, [18, 2, 15, 20, 3, 1]);
assert.deepEqual(p47Terminal, [19, 1, 10, 27, 11, 3]);
assert.deepEqual(matVec(M, p8Packet.slice(2, 4)), [p8Packet[0], p8Packet[4]]);
assert.deepEqual([MInv[0][0], MInv[0][1]], [mod(q * g), 1]);
assert.deepEqual([p8Packet[0], p8Packet[4]], [18, e]);

// Zero-origin signed source word register, including HELLO at index 0.
const clear = signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const helloAt = clear.indexOf("Hello.");
assert(helloAt >= 0);
const sourceWords = clear.slice(helloAt)
  .split(/[^A-Za-z0-9]+/u)
  .filter((x) => /^[A-Za-z]+$/u.test(x))
  .map((x) => x.toUpperCase());
assert.equal(sourceWords.length, 43);
assert.deepEqual([sourceWords[2], sourceWords[3], sourceWords[4], sourceWords[15], sourceWords[19]], [
  "PATH", "LIES", "EMPTY", "WORDS", "THEIR",
]);
assert.deepEqual([sourceWords[18], sourceWords[28]], ["MAP", "THE"]);

// Q/ROAD fixes start 38; the 174-rune end at 212 depends on the
// conditional local group47 self-index endpoint (see the p47 rectangle report).
const mapStart = 38;
const mapValues = corpus.pages[47].indices.slice(mapStart, mapStart + 174);
assert.equal(mapValues.length, 174);
const selected = graphForWindow(mapValues, M);
const selectedLayers = layeredForWindow(mapValues, M);
assert.deepEqual(selectedLayers.desc.K, selected.desc);
assert.deepEqual(selected.rows[6], [15, 6, 13, 24, 18, 3]);
assert.deepEqual(selected.rows[28], p47Terminal);
assert.deepEqual(selected.rows[6].slice(2, 4), [13, 24]);
assert.deepEqual(descriptor([13, 24], M), { transformed: [16, 12], address: [28, 18] });
assert.deepEqual(descriptor([10, 27], M), { transformed: [25, 3], address: [28, 17] });
assert.deepEqual(selected.desc[6], [28, 18]);
assert.deepEqual(selected.desc[28], [28, 17]);
assert.deepEqual(selected.zero, [2, 3, 4, 15, 19]);
assert.deepEqual(selected.zero.map((i) => sourceWords[i]), ["PATH", "LIES", "EMPTY", "WORDS", "THEIR"]);
assert.deepEqual(selectedLayers.desc.a[6], [1, 7]);
assert.deepEqual(selectedLayers.desc.q[6], [25, 23]);
assert.deepEqual(selectedLayers.desc.K[6], [28, 18]);
assert.deepEqual(selectedLayers.desc.a[28], [2, 0]);
assert.deepEqual(selectedLayers.desc.q[28], [12, 18]);
assert.deepEqual(selectedLayers.desc.K[28], [28, 17]);
assert.deepEqual(selectedLayers.roots, {
  a: [15, 16, 28],
  q: [2, 3, 9, 11],
  K: [2, 3, 4, 15, 19],
});
const rowsWithTheMap = selected.desc.map((d, i) => d[0] === 28 && d[1] === 18 ? i : null).filter((x) => x !== null);
assert.deepEqual(rowsWithTheMap, [6]);

// Whole-book control: all page-local 174-rune windows, excluding numeric p50.
const targetZero = [2, 3, 4, 15, 19];
let windowCount = 0;
let row6TargetCount = 0;
let zeroSetCount = 0;
const conjunctions = [];
for (let page = 0; page < 56; page++) {
  if (page === 50) continue;
  const values = corpus.pages[page].indices;
  for (let start = 0; start + 174 <= values.length; start++) {
    windowCount++;
    const result = graphForWindow(values.slice(start, start + 174), M);
    const row6Target = result.desc[6][0] === 28 && result.desc[6][1] === 18;
    const zeroTarget = result.zero.length === targetZero.length &&
      result.zero.every((x, i) => x === targetZero[i]);
    if (row6Target) row6TargetCount++;
    if (zeroTarget) zeroSetCount++;
    if (row6Target && zeroTarget) conjunctions.push({ page, start });
  }
}
assert.equal(windowCount, 3870);
assert.equal(row6TargetCount, 11);
assert.equal(zeroSetCount, 4);
assert.deepEqual(conjunctions, [{ page: 47, start: 38 }]);

// Three nested a/q/K layers after the same outside-in pair transform.
const layerWindowCounts = { a: 0, q: 0, K: 0, row6Triple: 0, row6AndTerminalTriple: 0 };
const layerConjunctions = [];
for (let page = 0; page < 56; page++) {
  if (page === 50) continue;
  const values = corpus.pages[page].indices;
  for (let start = 0; start + 174 <= values.length; start++) {
    const result = layeredForWindow(values.slice(start, start + 174), M);
    const tests = {
      a: result.desc.a[6][0] === 1 && result.desc.a[6][1] === 7,
      q: result.desc.q[6][0] === 25 && result.desc.q[6][1] === 23,
      K: result.desc.K[6][0] === 28 && result.desc.K[6][1] === 18,
    };
    for (const layer of ["a", "q", "K"]) if (tests[layer]) layerWindowCounts[layer]++;
    const row6Triple = tests.a && tests.q && tests.K;
    const terminalTriple =
      result.desc.a[28][0] === 2 && result.desc.a[28][1] === 0 &&
      result.desc.q[28][0] === 12 && result.desc.q[28][1] === 18 &&
      result.desc.K[28][0] === 28 && result.desc.K[28][1] === 17;
    if (row6Triple) {
      layerWindowCounts.row6Triple++;
      if (terminalTriple) {
        layerWindowCounts.row6AndTerminalTriple++;
        layerConjunctions.push({ page, start });
      }
    }
  }
}
assert.deepEqual(layerWindowCounts, { a: 7, q: 5, K: 11, row6Triple: 1, row6AndTerminalTriple: 1 });
assert.deepEqual(layerConjunctions, [{ page: 47, start: 38 }]);

// Exhaust all symmetric-circulant matrices with det=q across the same full-book windows.
// This tests whether the source-derived matrix is selected by the map signature.
const detQMatrices = [];
for (let x = 0; x < 29; x++) {
  for (let y = 0; y < 29; y++) {
    if (mod(x * x - y * y) === q) detQMatrices.push([x, y]);
  }
}
assert.equal(detQMatrices.length, 28);
const detQMatches = [];
for (const [x, y] of detQMatrices) {
  const candidate = [[x, y], [y, x]];
  for (let page = 0; page < 56; page++) {
    if (page === 50) continue;
    const values = corpus.pages[page].indices;
    for (let start = 0; start + 174 <= values.length; start++) {
      const result = graphForWindow(values.slice(start, start + 174), candidate);
      const row6Target = result.desc[6][0] === 28 && result.desc[6][1] === 18;
      const zeroTarget = result.zero.length === targetZero.length &&
        result.zero.every((z, i) => z === targetZero[i]);
      if (row6Target && zeroTarget) detQMatches.push({ page, start, matrix: candidate });
    }
  }
}
assert.deepEqual(detQMatches, [{ page: 47, start: 38, matrix: M }]);

// Exhaust the same determinant-q matrix family against the complete a/q/K
// row-6 and terminal-row signature across all page-local windows.
const detQLayerMatches = [];
for (const [x, y] of detQMatrices) {
  const candidate = [[x, y], [y, x]];
  for (let page = 0; page < 56; page++) {
    if (page === 50) continue;
    const values = corpus.pages[page].indices;
    for (let start = 0; start + 174 <= values.length; start++) {
      const result = layeredForWindow(values.slice(start, start + 174), candidate);
      const row6Triple =
        result.desc.a[6][0] === 1 && result.desc.a[6][1] === 7 &&
        result.desc.q[6][0] === 25 && result.desc.q[6][1] === 23 &&
        result.desc.K[6][0] === 28 && result.desc.K[6][1] === 18;
      const terminalTriple =
        result.desc.a[28][0] === 2 && result.desc.a[28][1] === 0 &&
        result.desc.q[28][0] === 12 && result.desc.q[28][1] === 18 &&
        result.desc.K[28][0] === 28 && result.desc.K[28][1] === 17;
      if (row6Triple && terminalTriple) detQLayerMatches.push({ page, start, matrix: candidate });
    }
  }
}
assert.deepEqual(detQLayerMatches, [{ page: 47, start: 38, matrix: M }]);

// On the already selected p47 window, only two of 784 invertible symmetric
// matrices reproduce the full row-6 and terminal-row a/q/K signatures.
const selectedMatrixMatches = [];
const selectedLayerMatrixMatches = [];
let invertibleSymmetricCount = 0;
for (let x = 0; x < 29; x++) {
  for (let y = 0; y < 29; y++) {
    const d = mod(x * x - y * y);
    if (d === 0) continue;
    invertibleSymmetricCount++;
    const candidate = [[x, y], [y, x]];
    const result = graphForWindow(mapValues, candidate);
    const row6Target = result.desc[6][0] === 28 && result.desc[6][1] === 18;
    const row28Target = result.desc[28][0] === 28 && result.desc[28][1] === 17;
    const zeroTarget = result.zero.length === targetZero.length &&
      result.zero.every((z, i) => z === targetZero[i]);
    if (row6Target && row28Target && zeroTarget) {
      selectedMatrixMatches.push({ a: x, b: y, determinant: d });
    }
    const layers = layeredForWindow(mapValues, candidate);
    const row6Triple =
      layers.desc.a[6][0] === 1 && layers.desc.a[6][1] === 7 &&
      layers.desc.q[6][0] === 25 && layers.desc.q[6][1] === 23 &&
      layers.desc.K[6][0] === 28 && layers.desc.K[6][1] === 18;
    const terminalTriple =
      layers.desc.a[28][0] === 2 && layers.desc.a[28][1] === 0 &&
      layers.desc.q[28][0] === 12 && layers.desc.q[28][1] === 18 &&
      layers.desc.K[28][0] === 28 && layers.desc.K[28][1] === 17;
    if (row6Triple && terminalTriple) {
      selectedLayerMatrixMatches.push({ a: x, b: y, determinant: d });
    }
  }
}
assert.equal(invertibleSymmetricCount, 784);
assert.deepEqual(selectedMatrixMatches, [
  { a: 22, b: 25, determinant: 4 },
  { a: 25, b: 22, determinant: 25 },
]);
assert.deepEqual(selectedLayerMatrixMatches, [
  { a: 22, b: 25, determinant: 4 },
  { a: 25, b: 22, determinant: 25 },
]);

// Stronger selected-window control: exhaust every invertible symmetric 2x2
// matrix over GF(29), not only the symmetric-circulant subfamily.
const selectedGeneralSymmetricMatches = [];
let invertibleGeneralSymmetricCount = 0;
for (let x = 0; x < 29; x++) {
  for (let y = 0; y < 29; y++) {
    for (let z = 0; z < 29; z++) {
      const d = mod(x * z - y * y);
      if (d === 0) continue;
      invertibleGeneralSymmetricCount++;
      const candidate = [[x, y], [y, z]];
      const layers = layeredForWindow(mapValues, candidate);
      const row6Triple =
        layers.desc.a[6][0] === 1 && layers.desc.a[6][1] === 7 &&
        layers.desc.q[6][0] === 25 && layers.desc.q[6][1] === 23 &&
        layers.desc.K[6][0] === 28 && layers.desc.K[6][1] === 18;
      const terminalTriple =
        layers.desc.a[28][0] === 2 && layers.desc.a[28][1] === 0 &&
        layers.desc.q[28][0] === 12 && layers.desc.q[28][1] === 18 &&
        layers.desc.K[28][0] === 28 && layers.desc.K[28][1] === 17;
      if (row6Triple && terminalTriple) {
        selectedGeneralSymmetricMatches.push({ matrix: candidate, determinant: d });
      }
    }
  }
}
assert.equal(invertibleGeneralSymmetricCount, 23548);
assert.deepEqual(selectedGeneralSymmetricMatches, [
  { matrix: M, determinant: 4 },
  { matrix: [[25, 22], [22, 25]], determinant: 25 },
]);

// Controls: identity, inverse, and the common complex/rotation arrangement.
function compactControl(candidate) {
  const result = graphForWindow(mapValues, candidate);
  return {
    row6: result.desc[6],
    row28: result.desc[28],
    zero: result.zero,
    zeroWords: result.zero.map((i) => sourceWords[i]),
  };
}
const controls = {
  identity: compactControl([[1, 0], [0, 1]]),
  inverse: compactControl(MInv),
  complex: compactControl([[22, 4], [25, 22]]),
};

function orbit(F, start) {
  const seen = new Map();
  const path = [];
  let x = start;
  while (!seen.has(x)) {
    seen.set(x, path.length);
    path.push(x);
    x = F[x];
  }
  return { path, prefix: path.slice(0, seen.get(x)), cycle: path.slice(seen.get(x)) };
}

function lcsLength(a, b) {
  const dp = Array(b.length + 1).fill(0);
  for (const x of a) {
    let previous = 0;
    for (let j = 1; j <= b.length; j++) {
      const old = dp[j];
      dp[j] = x === b[j - 1] ? previous + 1 : Math.max(dp[j], dp[j - 1]);
      previous = old;
    }
  }
  return dp[b.length];
}

function longestContiguousMatch(a, b) {
  let best = { length: 0, atA: -1, atB: -1 };
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      let n = 0;
      while (i + n < a.length && j + n < b.length && a[i + n] === b[j + n]) n++;
      if (n > best.length) best = { length: n, atA: i, atB: j };
    }
  }
  return best;
}

function stronglyConnectedComponents(adj) {
  const reachable = adj.map((_, start) => {
    const seen = new Set();
    const stack = [start];
    while (stack.length) {
      const x = stack.pop();
      if (seen.has(x)) continue;
      seen.add(x);
      stack.push(...adj[x]);
    }
    return seen;
  });
  const unseen = new Set(Array.from({ length: adj.length }, (_, i) => i));
  const components = [];
  while (unseen.size) {
    const start = unseen.values().next().value;
    const component = [...unseen].filter((x) => reachable[start].has(x) && reachable[x].has(start));
    component.forEach((x) => unseen.delete(x));
    components.push(component.sort((a, b) => a - b));
  }
  return components.sort((a, b) => b.length - a.length);
}

const sumMap = selected.desc.map((d) => d[0]);
const productMap = selected.desc.map((d) => d[1]);
const flatAddresses = selected.desc.flat();
const sourceOrder = Array.from({ length: 29 }, (_, i) => i);
const row6LiesPath = [
  { node: 3, word: sourceWords[3], chosenEdge: 1, next: 6 },
  { node: 6, word: sourceWords[6], chosenEdge: 1, next: 18 },
  { node: 18, word: sourceWords[18], chosenEdge: 0, next: 23 },
];
const graphComponents = stronglyConnectedComponents(selected.desc);
const combinedAdj = Array.from({ length: 29 }, (_, i) => [
  ...selectedLayers.desc.a[i],
  ...selectedLayers.desc.q[i],
  ...selectedLayers.desc.K[i],
]);
const combinedComponents = stronglyConnectedComponents(combinedAdj);
const combinedIndegree = Array(29).fill(0);
for (const edges of combinedAdj) for (const x of edges) combinedIndegree[x]++;
const combinedReachFrom6 = (() => {
  const seen = new Set();
  const stack = [6];
  while (stack.length) {
    const x = stack.pop();
    if (seen.has(x)) continue;
    seen.add(x);
    stack.push(...combinedAdj[x]);
  }
  return [...seen].sort((a, b) => a - b);
})();
assert.deepEqual(combinedComponents, [Array.from({ length: 29 }, (_, i) => i)]);
assert.equal(combinedReachFrom6.length, 29);
assert.deepEqual(combinedIndegree.map((n, i) => n === 0 ? i : null).filter((x) => x !== null), []);

// Candidate alias-state check: among row 6's six outgoing word addresses,
// only THE occurrence 28 has a direct edge to PATH (source index 2).
const row6Targets = combinedAdj[6];
const viaPathFromRow6 = row6Targets.filter((node) => combinedAdj[node].includes(2));
const theAliasChecks = [1, 7, 28].map((node) => ({
  index: node,
  toPath: combinedAdj[node].includes(2),
  toHello: combinedAdj[node].includes(0),
}));
assert.deepEqual(viaPathFromRow6, [28]);
assert.deepEqual(theAliasChecks, [
  { index: 1, toPath: false, toHello: true },
  { index: 7, toPath: false, toHello: false },
  { index: 28, toPath: true, toHello: true },
]);

const sourceOrdinalDirectionAudit = (() => {
  const sourceTransitions = sourceOrder.slice(0, -1).map((i) => ({
    from: i,
    to: i + 1,
    hit: combinedAdj[i].includes(i + 1),
  }));
  const clauses = [
    { name: "THE PATH LIES EMPTY", edges: [[1, 2], [2, 3], [3, 4]] },
    { name: "EPIPHANY SEEKS THE DEVOTED", edges: [[5, 6], [6, 7], [7, 8]] },
    { name: "LIBER PRIMUS IS THE WAY", edges: [[9, 10], [10, 11], [11, 12], [12, 13]] },
    { name: "ITS WORDS ARE THE MAP", edges: [[14, 15], [15, 16], [16, 17], [17, 18]] },
    { name: "THEIR MEANING IS THE ROAD", edges: [[19, 20], [20, 21], [21, 22], [22, 23]] },
    { name: "AND THEIR NUMBERS ARE THE DIRECTION", edges: [[24, 25], [25, 26], [26, 27], [27, 28]] },
  ].map((clause) => ({
    name: clause.name,
    expectedEdges: clause.edges.length,
    foundEdges: clause.edges.filter(([from, to]) => combinedAdj[from].includes(to)),
  }));
  const selectors = [
    { name: "current word index mod 6", column: (i) => i % 6 },
    { name: "next word index mod 6", column: (i) => (i + 1) % 6 },
    { name: "p50 base-60 byte mod 6", column: (i) => grid.bytes[i] % 6 },
    { name: "next p50 base-60 byte mod 6", column: (i) => grid.bytes[(i + 1) % 29] % 6 },
  ].map((rule) => {
    const hits = sourceTransitions.filter(({ from, to }) => combinedAdj[from][rule.column(from)] === to);
    return { name: rule.name, hits: hits.length, transitions: sourceTransitions.length, matched: hits };
  });
  return {
    anyEdgeHits: sourceTransitions.filter((edge) => edge.hit).length,
    anyEdgeTransitions: sourceTransitions.length,
    clauses,
    selectors,
  };
})();

// Exact occurrence labels and the p50 transition map. These tests preserve
// numeric addresses; they do not silently merge repeated lexical words.
const p50MapTable = grid.pages.flatMap((page) => page.bytes);
assert.deepEqual(p50MapTable, grid.bytes);
assert.equal(p50MapTable.length, 256);
function p50MapStep(start, depth) {
  let value = start;
  for (let i = 0; i < depth; i++) value = p50MapTable[value];
  return value;
}
const aliasClasses = {
  THE: [1, 7, 12, 17, 22, 28],
  IS: [11, 21],
  THEIR: [19, 25],
  ARE: [16, 27],
};
const p50StateDepths = [K, e, q, g, a];
const aliasOccurrenceAudit = Object.fromEntries(
  Object.entries(aliasClasses).map(([word, indices]) => [
    word,
    indices.map((index) => ({
      index,
      word: sourceWords[index],
      p50Next: p50MapTable[index],
      outgoing: combinedAdj[index],
      outgoingWords: combinedAdj[index].map((target) => sourceWords[target]),
      toPath: combinedAdj[index].includes(2),
      toMap: combinedAdj[index].includes(18),
      stateDepthTargets: p50StateDepths
        .map((depth) => ({ depth, target: p50MapStep(index, depth) }))
        .filter(({ target }) => target < sourceWords.length)
        .map(({ depth, target }) => ({ depth, target, word: sourceWords[target] })),
    })),
  ]),
);
const theAliasesWithPath = aliasOccurrenceAudit.THE
  .filter((entry) => entry.toPath)
  .map((entry) => entry.index);
const theAliasesWithMap = aliasOccurrenceAudit.THE
  .filter((entry) => entry.toMap)
  .map((entry) => entry.index);
assert.deepEqual(theAliasesWithPath, [28]);
assert.deepEqual(theAliasesWithMap, [22, 28]);
assert.deepEqual(viaPathFromRow6, [28]);

// p50's exact local closures in the zero-origin 43-lexical-word register.
assert.equal(p50MapTable[18], 15);       // MAP(18) -> WORDS(15)
assert.equal(p50MapTable[27], 25);       // ARE(27) -> THEIR(25)
assert.equal(p50MapStep(29, K), 25);     // DIRECTION(29) -> THEIR(25)
assert.equal(p50MapTable[42], 28);       // OPENPGP(42) -> THE(28)
const centerRow14 = selectedLayers.rows[14];
assert.deepEqual(centerRow14, [28, 18, 15, 23, 20, 5]);
const centerRow14Words = centerRow14.map((index) => sourceWords[index]);
assert.deepEqual(centerRow14Words, ["THE", "MAP", "WORDS", "ROAD", "MEANING", "EPIPHANY"]);
assert.equal(p50MapTable[centerRow14[1]], centerRow14[2]);

const p50OriginReadings = {
  zeroOrigin43Words: {
    q4: sourceWords.slice(15, 19),
    e3: sourceWords.slice(25, 28),
    g5: sourceWords.slice(25, 30),
    b15: sourceWords.slice(28, 43),
  },
  oneOrigin43Words: {
    q4: sourceWords.slice(14, 18),
    e3: sourceWords.slice(24, 27),
    g5: sourceWords.slice(24, 29),
    b15: sourceWords.slice(27, 42),
  },
  zeroOrigin29WordCore: {
    q4: sourceWords.slice(16, 20),
    e3: sourceWords.slice(26, 29),
    g5: sourceWords.slice(26, 31),
  },
};

// The signed cleartext has 43 alphabetic words including HELLO. Counting
// the standalone 3301 gives 44 tokens; counting the OpenPGP key ID too gives
// 45. Do not split the key ID into stray A/F "words".
const signedBodyFromHello = clear.slice(helloAt);
const signedTokens = signedBodyFromHello.match(/[0-9A-F]{8}|[A-Za-z]+|[0-9]+/gu) || [];
const signedNumericTokens = signedTokens.filter((token) => /^[0-9]+$/u.test(token));
const signedKeyIdTokens = signedTokens.filter((token) => /^[0-9A-F]{8}$/u.test(token));
const signedTokensWithoutKeyId = signedTokens.filter((token) => token !== "7A35090F");
assert.equal(sourceWords.length, 43);
assert.deepEqual(signedNumericTokens, ["3301"]);
assert.deepEqual(signedKeyIdTokens, ["7A35090F"]);
assert.equal(signedTokensWithoutKeyId.length, 44);
assert.equal(signedTokens.length, 45);
const p50Tail43Words = sourceWords.slice(28, 43);
const p50Tail44Tokens = signedTokensWithoutKeyId.slice(28, 43);
assert.equal(p50Tail43Words.length, 15);
assert.equal(p50Tail44Tokens.length, 15);
assert.equal(p50Tail43Words.at(-1), "OPENPGP");
assert.equal(p50Tail44Tokens.at(-1), "VERIFY");

// A direct p50^a/q/K receiver is the most literal way to use the layer
// sizes as transition depths. Charge it once over every ordered p47 address.
const p50LayerDepths = { a, q, K };
const p50LayerMappedRows = Array.from({ length: 29 }, (_, row) => ({
  row,
  a: selectedLayers.desc.a[row].map((index) => p50MapStep(index, a)),
  q: selectedLayers.desc.q[row].map((index) => p50MapStep(index, q)),
  K: selectedLayers.desc.K[row].map((index) => p50MapStep(index, K)),
}));
const p50LayerMappedAddresses = p50LayerMappedRows.flatMap((row) => [
  ...row.a, ...row.q, ...row.K,
]);
const sourceBigrams = new Set(sourceWords.slice(0, -1).map(
  (word, i) => word + " " + sourceWords[i + 1],
));
const p50LayerMappedBigrams = [];
for (let i = 0; i + 1 < p50LayerMappedAddresses.length; i++) {
  const left = p50LayerMappedAddresses[i];
  const right = p50LayerMappedAddresses[i + 1];
  if (left < sourceWords.length && right < sourceWords.length) {
    const pair = sourceWords[left] + " " + sourceWords[right];
    if (sourceBigrams.has(pair)) p50LayerMappedBigrams.push({ at: i, pair });
  }
}
assert.equal(p50LayerMappedAddresses.length, 174);
assert.equal(p50LayerMappedAddresses.filter((index) => index < sourceWords.length).length, 24);
assert.deepEqual(p50LayerMappedBigrams, []);

const p47OriginInterpretations = {
  zeroOrigin43Words: {
    row6: {
      a: selectedLayers.desc.a[6].map((index) => sourceWords[index]),
      q: selectedLayers.desc.q[6].map((index) => sourceWords[index]),
      K: selectedLayers.desc.K[6].map((index) => sourceWords[index]),
    },
    row28: {
      a: selectedLayers.desc.a[28].map((index) => sourceWords[index]),
      q: selectedLayers.desc.q[28].map((index) => sourceWords[index]),
      K: selectedLayers.desc.K[28].map((index) => sourceWords[index]),
    },
  },
  oneOrigin43Words: {
    row6: {
      a: selectedLayers.desc.a[6].map((index) => index > 0 ? sourceWords[index - 1] : null),
      q: selectedLayers.desc.q[6].map((index) => index > 0 ? sourceWords[index - 1] : null),
      K: selectedLayers.desc.K[6].map((index) => index > 0 ? sourceWords[index - 1] : null),
    },
    row28: {
      a: selectedLayers.desc.a[28].map((index) => index > 0 ? sourceWords[index - 1] : null),
      q: selectedLayers.desc.q[28].map((index) => index > 0 ? sourceWords[index - 1] : null),
      K: selectedLayers.desc.K[28].map((index) => index > 0 ? sourceWords[index - 1] : null),
    },
  },
  zeroOrigin29WordCore: {
    row6: {
      a: selectedLayers.desc.a[6].map((index) => sourceWords[index + 1]),
      q: selectedLayers.desc.q[6].map((index) => sourceWords[index + 1]),
      K: selectedLayers.desc.K[6].map((index) => sourceWords[index + 1]),
    },
    row28: {
      a: selectedLayers.desc.a[28].map((index) => sourceWords[index + 1]),
      q: selectedLayers.desc.q[28].map((index) => sourceWords[index + 1]),
      K: selectedLayers.desc.K[28].map((index) => sourceWords[index + 1]),
    },
  },
};

const occurrenceStateAudit = {
  aliasOccurrenceAudit,
  row6UniqueTwoStepPathToPath: { start: 6, via: theAliasesWithPath[0], target: 2 },
  row14CenterCrossLock: {
    rawRuneValues: centerRow14,
    zeroOriginWords: centerRow14Words,
    p50Transition: [centerRow14[1], p50MapTable[centerRow14[1]]],
    interpretation: "THE(28) -> MAP(18) -> WORDS(15)",
    status: "retrospective cross-lock; the center row was independently selected by vertical SHED, but its values were already reported",
  },
  p50LocalClosures: {
    mapToWords: [18, p50MapTable[18]],
    areToTheir: [27, p50MapTable[27]],
    directionToTheirAtKDepth: [29, p50MapStep(29, K)],
    openpgpToThe: [42, p50MapTable[42]],
  },
  p50OriginReadings: Object.fromEntries(
    Object.entries(p50OriginReadings).map(([origin, readings]) => [
      origin,
      Object.fromEntries(Object.entries(readings).map(([length, words]) => [
        length, words.join(" "),
      ])),
    ]),
  ),
  tokenization: {
    alphabeticWordsIncludingHello: sourceWords.length,
    tokensIncluding3301ButExcludingKeyId: signedTokensWithoutKeyId.length,
    tokensIncludingKeyId: signedTokens.length,
    numericTokens: signedNumericTokens,
    keyIdTokens: signedKeyIdTokens,
    p50Tail43Words: p50Tail43Words,
    p50Tail44Tokens: p50Tail44Tokens,
  },
  p47OriginInterpretations,
  p50LayerDepthTransfer: {
    layerDepths: p50LayerDepths,
    mappedAddresses: p50LayerMappedAddresses.length,
    addressesRemainingIn43WordRegister: p50LayerMappedAddresses.filter((index) => index < sourceWords.length).length,
    adjacentSignedSourceBigrams: p50LayerMappedBigrams,
    row6: p50LayerMappedRows[6],
    centerRow14: p50LayerMappedRows[14],
    terminalRow28: p50LayerMappedRows[28],
  },
  interpretation: "p50 fixes several local occurrence links and gives distinct orbit fingerprints, but no source rule assigns the different state-depth signatures to every row/layer. The direct p50^a/q/K transfer is not a body receiver.",
};


const output = {
  field: "GF(29)",
  p6: {
    redSpan: { start: p6Span.start, length: p6Span.length },
    redWordLengths: p6Widths,
    titleH: p6TitleH,
    q, K, e, g, a,
    successor: p6Successor.values,
    successorH: p6H,
  },
  p23: {
    redSpan: { start: p23Span.start, length: p23Span.length },
    successor: p23Successor.values,
    successorH: p23H,
  },
  sharedAdjacentHPair: sharedPairs[0],
  p8Packet: p8Packet,
  matrix: M,
  determinant: det,
  eigenvaluesInH2Basis: eigen,
  inverse: MInv,
  p8CoreToStateCheck: {
    core: p8Packet.slice(2, 4),
    mapped: matVec(M, p8Packet.slice(2, 4)),
    expected: [p8Packet[0], p8Packet[4]],
  },
  p47: {
    mapStart,
    mapLength: mapValues.length,
    row6: {
      raw: selected.rows[6],
      core: selected.rows[6].slice(2, 4),
      mapped: [16, 12],
      address: selected.desc[6],
      words: selected.desc[6].map((i) => sourceWords[i]),
    },
    terminalRow28: {
      raw: selected.rows[28],
      core: selected.rows[28].slice(2, 4),
      mapped: [25, 3],
      address: selected.desc[28],
      words: selected.desc[28].map((i) => sourceWords[i]),
    },
    rowsWithTheMap,
    zeroIndegree: selected.zero,
    zeroIndegreeWords: selected.zero.map((i) => sourceWords[i]),
    allRowAddresses: selected.desc,
    layers: {
      row6: {
        a: selectedLayers.desc.a[6],
        q: selectedLayers.desc.q[6],
        K: selectedLayers.desc.K[6],
        words: {
          a: selectedLayers.desc.a[6].map((i) => sourceWords[i]),
          q: selectedLayers.desc.q[6].map((i) => sourceWords[i]),
          K: selectedLayers.desc.K[6].map((i) => sourceWords[i]),
        },
      },
      terminalRow28: {
        a: selectedLayers.desc.a[28],
        q: selectedLayers.desc.q[28],
        K: selectedLayers.desc.K[28],
        words: {
          a: selectedLayers.desc.a[28].map((i) => sourceWords[i]),
          q: selectedLayers.desc.q[28].map((i) => sourceWords[i]),
          K: selectedLayers.desc.K[28].map((i) => sourceWords[i]),
        },
      },
      zeroIndegreeByLayer: selectedLayers.roots,
    },
  },
  fullBookControl: {
    windows: windowCount,
    row6TheMapHits: row6TargetCount,
    exactRootSetHits: zeroSetCount,
    conjunctions,
  },
  fullBookLayerControl: {
    row6LayerHits: layerWindowCounts,
    conjunctions: layerConjunctions,
    determinantQLayerMatches: detQLayerMatches,
  },
  symmetricMatrixControls: {
    determinantQMatrixCount: detQMatrices.length,
    determinantQMatches: detQMatches,
    determinantQLayerMatches: detQLayerMatches,
    invertibleSymmetricCount,
    selectedWindowMatches: selectedMatrixMatches,
    selectedLayerWindowMatches: selectedLayerMatrixMatches,
    invertibleGeneralSymmetricCount,
    selectedGeneralSymmetricMatches,
  },
  controls,
  traversalDiagnostics: {
    sccs: graphComponents,
    sccSizes: graphComponents.map((x) => x.length),
    sumOrbitFromRow6: orbit(sumMap, 6),
    productOrbitFromRow6: orbit(productMap, 6),
    rowMajorAddressLcsWithSourceOrder: lcsLength(flatAddresses, sourceOrder),
    longestContiguousSourceOrderMatch: longestContiguousMatch(flatAddresses, sourceOrder),
    illustrativeLiesToRoadWalk: row6LiesPath,
    combinedThreeLayerGraph: {
      nodeCount: 29,
      outdegreePerNode: 6,
      edgeCount: 174,
      sccs: combinedComponents,
      indegree: combinedIndegree,
      roots: [],
      reachableFromRow6Count: combinedReachFrom6.length,
    },
    sourceOrdinalDirectionAudit,
    aliasStateCandidate: {
      row6Targets,
      uniqueTwoStepPathToPath: { start: 6, via: viaPathFromRow6[0], target: 2 },
      theAliasChecks,
      caveat: "This is conditional on the p47 group47 endpoint and zero-origin word register; it is a graph consequence, not proof of intended traversal.",
    },
    occurrenceStateAudit,
    warning: "The illustrative LIES→SEEKS→MAP→ROAD walk is not source-selected. Fixed source-order and ordinal-column audits do not recover a direct signed-message walk; do not treat the alias path as a decipherment.",
  },
  caveats: [
    "The p47 window start 38 is fixed by the Q/ROAD edge, but the endpoint 212 and 29x6 reshape depend on the conditional local group47 self-index hypothesis.",
    "The paired five-dot/vine artwork is an exact repeated frame on p40-p55; it does not uniquely select p47 or the 1|5 split.",
    "The p8 DH23 field labels are post-discovery and are not needed for the raw packet arithmetic checks; the semantic interpretation of the five zero-indegree words is also post-discovery.",
    "The zero-origin source-word register includes HELLO at index 0; the signed source has 43 alphabetic words, 44 tokens if 3301 is counted, and 45 if the OpenPGP key ID is also counted. It does not explicitly authenticate a universal ordinal origin or tokenization.",
    "The target root set was noticed after the selected p47 map was opened; the full-book scan is a conditional uniqueness control, not a p-value.",
    "This establishes a source-constrained candidate map operator and a conditional p47 cross-lock, not a full LP2 body decryption or final Cicada destination.",
  ],
};
process.stdout.write(JSON.stringify(output, null, 2) + "\n");
