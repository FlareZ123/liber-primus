#!/usr/bin/env node
"use strict";

/**
 * SFT: use the original-art floral cardinalities (e,K,g)=(3,2,5)
 * prospectively against the complete frozen Q/ROAD edge family.
 *
 * The pixel witness is sims/lp2_floral_325_dh_depth_program_sft.py.
 * This SFT charges only the six already-fixed source-length Q/ROAD edges.
 *
 * Run:
 *   node sims/lp2_floral_325_qedge_selector_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) =>
  fs.readFileSync(path.join(ROOT, relative), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

const MOD = 29;
const ORDER = 840;
const mod = (value) => ((value % MOD) + MOD) % MOD;
const mod840 = (value) => ((value % ORDER) + ORDER) % ORDER;

function seamWords(pages, tape) {
  const words = [];
  let current = [];
  let first = null;

  function flush() {
    if (!current.length) return;
    words.push({ values: current.slice(), first, tape });
    current = [];
    first = null;
  }

  for (const page of pages) {
    const segment = parts[page >= 51 ? page - 1 : page] ?? "";
    const source = corpus.pages.find((entry) => entry.page === page).indices;
    let offset = 0;
    for (const char of segment) {
      const value = runeIndex.get(char);
      if (value !== undefined) {
        assert.equal(source[offset], value);
        if (!current.length) first = { page, local: offset };
        current.push(value);
        offset += 1;
      } else if (char === "/" || /\s/u.test(char)) {
        // wrapping is transparent
      } else {
        flush();
      }
    }
    assert.equal(offset, source.length);
  }
  flush();
  return words;
}

function multiply(x, y) {
  return [
    mod(x[0] * y[0] + 8 * x[1] * y[1]),
    mod(x[0] * y[1] + x[1] * y[0] + 3 * x[1] * y[1]),
  ];
}

function evaluate(values) {
  let total = [0, 0];
  let power = [1, 0];
  for (const coefficient of values) {
    total = [
      mod(total[0] + coefficient * power[0]),
      mod(total[1] + coefficient * power[1]),
    ];
    power = multiply(power, [0, 1]);
  }
  return total;
}

const dlog = new Map();
let state = [1, 0];
for (let exponent = 0; exponent < ORDER; exponent += 1) {
  dlog.set(state.join(","), exponent);
  state = multiply(state, [17, 24]);
}
assert.deepEqual(state, [1, 0]);

const tokens = grid.pages.flatMap((page) => page.tokens);
const alphabet = grid.alphabet;
function tokenValue60(token) {
  return alphabet.indexOf(token[0]) * 60 + alphabet.indexOf(token[1]);
}
function nextRoad(exponent) {
  return mod840(exponent + tokenValue60(tokens[exponent % MOD]));
}
function advance(exponent, steps) {
  for (let step = 0; step < steps; step += 1) exponent = nextRoad(exponent);
  return exponent;
}

function powMod(base, exponent, modulus) {
  let out = 1 % modulus;
  while (exponent > 0) {
    if (exponent & 1) out = (out * base) % modulus;
    base = (base * base) % modulus;
    exponent >>= 1;
  }
  return out;
}

const tapes = [
  seamWords(Array.from({ length: 50 }, (_, index) => index), "p0-49"),
  seamWords([51, 52, 53, 54, 55], "p51-55"),
];

const edges = [];
for (const tape of tapes) {
  for (let index = 0; index + 1 < tape.length; index += 1) {
    const left = tape[index];
    const right = tape[index + 1];
    const leftState = dlog.get(evaluate(left.values).join(","));
    const rightState = dlog.get(evaluate(right.values).join(","));
    if (leftState === undefined || rightState === undefined) continue;
    if (advance(leftState, left.values.length) !== rightState) continue;
    edges.push({
      from: left.first,
      to: right.first,
      left: left.values,
      right: right.values,
      visualTriple: {
        e: mod(right.values.reduce((sum, value) => sum + value, 0)),
        K: right.values.length,
        g: left.values.length + 1,
      },
    });
  }
}

assert.equal(edges.length, 6);
assert.deepEqual(
  edges.map((edge) => [
    edge.from.page,
    edge.from.local,
    edge.visualTriple.e,
    edge.visualTriple.K,
    edge.visualTriple.g,
  ]),
  [
    [12, 250, 15, 3, 5],
    [27, 28, 16, 3, 4],
    [41, 122, 23, 4, 9],
    [47, 38, 3, 2, 5],
    [52, 34, 3, 5, 5],
    [55, 70, 16, 3, 4],
  ],
);

const floral = { e: 3, K: 2, g: 5 };
const hits = edges.filter((edge) =>
  edge.visualTriple.e === floral.e
  && edge.visualTriple.K === floral.K
  && edge.visualTriple.g === floral.g);

assert.deepEqual(
  hits.map((edge) => [edge.from.page, edge.from.local, edge.to.local]),
  [[47, 38, 42]],
);

// The visual tuple plus the uniquely selected raw edge reconstructs the
// historical DH23 register without using solved p57 or the conditional group47.
const selected = hits[0];
const X = selected.left;
const Y = selected.right;
const sum29 = (values) => mod(values.reduce((sum, value) => sum + value, 0));
const product29 = (values) => values.reduce((product, value) => mod(product * value), 1);

const recovered = {
  q: X.length,
  p: sum29(X),
  a: product29(X),
  g: floral.g,
  K: floral.K,
  e: floral.e,
  b: X[2],
};
assert.deepEqual(X, [1, recovered.e, recovered.b, recovered.q]);
assert.equal(Y.length, recovered.K);
assert.equal(sum29(Y), recovered.e);
assert.equal(product29(Y), 1);
assert.equal((recovered.e * recovered.b) % (recovered.p - 1), 1);

recovered.A = powMod(recovered.g, recovered.a, recovered.p);
recovered.B = powMod(recovered.g, recovered.b, recovered.p);
const sharedFromA = powMod(recovered.A, recovered.b, recovered.p);
const sharedFromB = powMod(recovered.B, recovered.a, recovered.p);
assert.deepEqual(
  recovered,
  { q: 4, p: 23, a: 6, g: 5, K: 2, e: 3, b: 15, A: 8, B: 19 },
);
assert.equal(sharedFromA, recovered.K);
assert.equal(sharedFromB, recovered.K);


// Inside the decorated p40-p55 chapter there are four Q/ROAD edges.
// The 3/2/5 visual legend still selects only p47.
const regional = edges.filter((edge) => edge.from.page >= 40 && edge.from.page <= 55);
assert.deepEqual(regional.map((edge) => edge.from.page), [41, 47, 52, 55]);
assert.deepEqual(
  regional.filter((edge) =>
    edge.visualTriple.e === floral.e
    && edge.visualTriple.K === floral.K
    && edge.visualTriple.g === floral.g)
    .map((edge) => edge.from.page),
  [47],
);

console.log(JSON.stringify({
  schema: "lp2-floral-325-qedge-selector-v1",
  classification:
    "prospective visual-cardinality selector over the frozen Q/ROAD edge family; no plaintext",
  floral,
  edges,
  selected: hits[0],
  recovered_DH23: {
    ...recovered,
    sharedFromA,
    sharedFromB,
    edgeShape: "[1,e,b,q] | [K,e,product1]",
  },
  regional_edge_pages: regional.map((edge) => edge.from.page),
  decision:
    "The source-visible floral cardinalities e/K/g=3/2/5 select p47:38->42 uniquely among all six frozen Q/ROAD edges and among the four edges inside the decorated p40-p55 chapter. The selected raw pair then reconstructs q=4,p=23,a=6,b=15,A=8,B=19 and verifies shared K=2, without using solved p57 or group47. P52 shares e=3 and g=5 but fails K because its next word has length5.",
}, null, 2));
console.log("SFT PASS: floral 3/2/5 uniquely selects the p47 Q/ROAD edge");
