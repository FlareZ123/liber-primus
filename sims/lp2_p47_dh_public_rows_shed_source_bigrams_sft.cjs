"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const signed = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
);

const clear = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .slice(signed.indexOf("Hello."));
const sourceWords = clear
  .split(/[^A-Za-z0-9]+/u)
  .filter((token) => /^[A-Za-z]+$/u.test(token))
  .map((word) => word.toUpperCase());
assert.equal(sourceWords.length, 43);

const sourceBigrams = new Set(
  sourceWords.slice(0, -1).map((word, index) => word + " " + sourceWords[index + 1]),
);

const MOD = 29;
const mod29 = (value) => ((value % MOD) + MOD) % MOD;

/** @param {number[]} values */
function descriptor(values) {
  return [
    mod29(values.reduce((sum, value) => sum + value, 0)),
    values.reduce((product, value) => mod29(product * value), 1),
  ];
}

const p47 = corpus.pages.find((page) => page.page === 47);
assert(p47);
const rectangle = p47.indices.slice(38, 212);
assert.equal(rectangle.length, 29 * 6);

const state = Object.freeze({
  p: 23,
  g: 5,
  a: 6,
  b: 15,
  A: 8,
  B: 19,
  K: 2,
  e: 3,
  q: 4,
});
const stateValues = new Set(Object.values(state));
assert.equal(stateValues.size, 9);
const publicSharedRows = new Set([state.A, state.B, state.K]);

const rows = [];
for (let row = 0; row < 29; row += 1) {
  const values = rectangle.slice(row * 6, row * 6 + 6);
  const layers = [
    { name: "a=6", values },
    { name: "q=4", values: values.slice(1, -1) },
    { name: "K=2", values: values.slice(2, -2) },
  ];
  const outputs = layers.map((layer) => {
    const pair = descriptor(layer.values);
    const words = pair.map((index) => sourceWords[index]);
    return {
      layer: layer.name,
      pair,
      words,
      bigram: sourceBigrams.has(words.join(" ")),
    };
  });
  rows.push({
    row,
    stateNames: Object.entries(state)
      .filter(([, value]) => value === row)
      .map(([name]) => name),
    outputs,
    hitCount: outputs.filter((output) => output.bigram).length,
  });
}

const hits = rows.flatMap((row) =>
  row.outputs
    .filter((output) => output.bigram)
    .map((output) => ({ row: row.row, stateNames: row.stateNames, ...output }))
);
assert.equal(hits.length, 12);
assert.deepEqual(hits.map((hit) => [hit.row, hit.layer, hit.words.join(" ")]), [
  [1, "K=2", "ARE THE"],
  [2, "q=4", "THE WAY"],
  [8, "a=6", "HELLO THE"],
  [8, "K=2", "THE MAP"],
  [9, "K=2", "THE MAP"],
  [18, "q=4", "THE WAY"],
  [19, "a=6", "IS THE"],
  [19, "K=2", "WORDS ARE"],
  [21, "K=2", "THE ROAD"],
  [24, "q=4", "ARE THE"],
  [26, "q=4", "PRIMUS IS"],
  [28, "K=2", "DEVOTED LIBER"],
]);

const stateRows = rows.filter((row) => stateValues.has(row.row));
const stateHitRows = stateRows.filter((row) => row.hitCount > 0);
assert.deepEqual(
  stateHitRows.map((row) => [row.row, row.stateNames, row.hitCount]),
  [
    [2, ["K"], 1],
    [8, ["A"], 2],
    [19, ["B"], 2],
  ],
);
assert.equal(
  stateRows.filter((row) => !publicSharedRows.has(row.row))
    .reduce((sum, row) => sum + row.hitCount, 0),
  0,
);

const selected = rows.filter((row) => publicSharedRows.has(row.row));
const selectedHits = selected.flatMap((row) =>
  row.outputs.filter((output) => output.bigram).map((output) => output.words.join(" "))
);
assert.deepEqual(selectedHits.sort(), [
  "HELLO THE",
  "IS THE",
  "THE MAP",
  "THE WAY",
  "WORDS ARE",
].sort());

// Exact clause components are present.
assert.ok(selectedHits.includes("IS THE"));
assert.ok(selectedHits.includes("THE WAY"));
assert.ok(selectedHits.includes("WORDS ARE"));
assert.ok(selectedHits.includes("THE MAP"));
assert.equal("IS THE" + " " + "WAY", "IS THE WAY");
assert.equal("WORDS ARE" + " " + "THE MAP", "WORDS ARE THE MAP");

// Finite whole-rectangle triple charge.
const targetSet = [...selectedHits].sort().join("|");
let maxHits = -1;
let maxTriples = 0;
let exactTargetSetTriples = 0;
const exactTriples = [];
for (let x = 0; x < 27; x += 1) {
  for (let y = x + 1; y < 28; y += 1) {
    for (let z = y + 1; z < 29; z += 1) {
      const triple = [rows[x], rows[y], rows[z]];
      const tripleHits = triple.flatMap((row) =>
        row.outputs.filter((output) => output.bigram).map((output) => output.words.join(" "))
      );
      if (tripleHits.length > maxHits) {
        maxHits = tripleHits.length;
        maxTriples = 1;
      } else if (tripleHits.length === maxHits) {
        maxTriples += 1;
      }
      if (tripleHits.slice().sort().join("|") === targetSet) {
        exactTargetSetTriples += 1;
        exactTriples.push([x, y, z]);
      }
    }
  }
}
assert.equal(maxHits, 5);
assert.equal(maxTriples, 8);
assert.equal(exactTargetSetTriples, 2);
assert.deepEqual(exactTriples, [[2,8,19],[8,18,19]]);
assert.ok(exactTriples.some((triple) => triple.join(",") === "2,8,19"));

console.log(JSON.stringify({
  allCells: 29 * 3,
  allBigramHits: hits,
  stateRows: stateRows.map((row) => ({
    row: row.row,
    stateNames: row.stateNames,
    hitCount: row.hitCount,
    outputs: row.outputs,
  })),
  publicSharedRows: {
    A: state.A,
    B: state.B,
    K: state.K,
    hits: selectedHits,
    reconstructedClauses: ["IS THE WAY", "WORDS ARE THE MAP"],
  },
  tripleControl: {
    totalTriples: 3654,
    maximumBigramHits: maxHits,
    triplesAtMaximum: maxTriples,
    triplesWithExactFiveBigramSet: exactTargetSetTriples,
    exactTriples,
  },
}, null, 2));
