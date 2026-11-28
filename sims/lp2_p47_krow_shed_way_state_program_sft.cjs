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

const page47 = corpus.pages.find((p) => p.page === 47);
assert.ok(page47);

const rectangle = page47.indices.slice(38, 212);
assert.equal(rectangle.length, 174);

const rows = Array.from(
  { length: 29 },
  (_, row) => rectangle.slice(row * 6, row * 6 + 6),
);
assert.ok(rows.every((row) => row.length === 6));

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

let windowCount = 0;
const wayHits = [];
const fullSignatureHits = [];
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
  }
}

assert.equal(windowCount, 3870);
assert.equal(wayHits.length, 8);
assert.deepEqual(fullSignatureHits, [{
  page: 47,
  start: 38,
  rowK: [27,26,18,3,18,27],
}]);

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
  },
  decision:
    "Recovered K selects row2 of the source-fixed p47 29x6 rectangle. Recursive SHED gives lengths a->q->K->F and descriptor pairs [e,p], [7,13], [p-K,p+K]. The q-layer reads THE WAY; the full nested signature is unique across all 3,870 same-sized page-local windows.",
}, null, 2));
console.log("SFT PASS: p47 row K -> SHED a/q/K/F -> THE WAY");
