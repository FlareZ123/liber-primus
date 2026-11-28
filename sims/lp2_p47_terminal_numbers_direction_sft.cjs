#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);

const page47 = corpus.pages.find((page) => page.page === 47);
assert.ok(page47);
const rectangle = page47.indices.slice(38, 212);
assert.equal(rectangle.length, 174);

const rows = Array.from(
  { length: 29 },
  (_, row) => rectangle.slice(row * 6, row * 6 + 6),
);
assert.ok(rows.every((row) => row.length === 6));

/** @param {number} x */
const mod = (x) => ((x % 29) + 29) % 29;

/** @param {number[]} values */
function descriptor(values) {
  return [
    mod(values.reduce((sum, value) => sum + value, 0)),
    values.reduce((product, value) => mod(product * value), 1),
  ];
}

/** @param {number[]} row */
function allLayers(row) {
  return [
    descriptor(row),
    descriptor(row.slice(1, -1)),
    descriptor(row.slice(2, -2)),
  ];
}

const descriptors = rows.map(allLayers);
const layerNames = ["a", "q", "K"];

const signedWords =
  "HELLO THE PATH LIES EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY ITS WORDS ARE THE MAP THEIR MEANING IS THE ROAD AND THEIR NUMBERS ARE THE DIRECTION SEEK AND YOU WILL BE FOUND GOOD LUCK BEWARE FALSE PATHS"
    .split(/\s+/);

const adjacent = new Set();
for (let index = 0; index + 1 < signedWords.length; index += 1) {
  adjacent.add(signedWords[index] + "|" + signedWords[index + 1]);
}

/** @param {number[]} pair */
function words(pair) {
  return [signedWords[pair[0]] || null, signedWords[pair[1]] || null];
}

/** @param {string[]} pair */
function isAdjacent(pair) {
  return adjacent.has(pair.join("|"));
}

assert.deepEqual(rows[28], [19,1,10,27,11,3]);
assert.deepEqual(rows[28].slice(2, -2), [10,27]);
assert.deepEqual(descriptors[28][2], [8,9]);
assert.deepEqual(words(descriptors[28][2]), ["DEVOTED","LIBER"]);
assert.ok(isAdjacent(words(descriptors[28][2])));

assert.deepEqual(descriptors[8][2], [28,18]);
assert.deepEqual(descriptors[9][2], [1,18]);
assert.deepEqual(words(descriptors[8][2]), ["THE","MAP"]);
assert.deepEqual(words(descriptors[9][2]), ["THE","MAP"]);
assert.ok(isAdjacent(words(descriptors[8][2])));
assert.ok(isAdjacent(words(descriptors[9][2])));

const convergences = [];
for (let row = 0; row < 29; row += 1) {
  for (let layer = 0; layer < 3; layer += 1) {
    const pair = descriptors[row][layer];
    const left = words(descriptors[pair[0]][layer]);
    const right = words(descriptors[pair[1]][layer]);
    if (left[0] !== right[0] || left[1] !== right[1]) continue;

    const sourceWords = words(pair);
    convergences.push({
      row,
      layer: layerNames[layer],
      pair,
      source_words: sourceWords,
      source_adjacent: isAdjacent(sourceWords),
      destination_rows: pair,
      destination_numeric: [
        descriptors[pair[0]][layer],
        descriptors[pair[1]][layer],
      ],
      destination_words: left,
      destination_adjacent: isAdjacent(left),
    });
  }
}

assert.equal(convergences.length, 4);
assert.deepEqual(
  convergences.map((entry) => [entry.row, entry.layer]),
  [[4,"a"],[12,"a"],[17,"q"],[28,"K"]],
);

const sourceToSource = convergences.filter(
  (entry) => entry.source_adjacent && entry.destination_adjacent,
);
assert.deepEqual(sourceToSource, [{
  row:28,
  layer:"K",
  pair:[8,9],
  source_words:["DEVOTED","LIBER"],
  source_adjacent:true,
  destination_rows:[8,9],
  destination_numeric:[[28,18],[1,18]],
  destination_words:["THE","MAP"],
  destination_adjacent:true,
}]);

console.log(JSON.stringify({
  schema: "lp2-p47-terminal-numbers-direction-v1",
  classification: "source/state-selected lexical instruction transition; no body plaintext inverse",
  terminal: {
    row:28,
    layer:"K",
    numeric:[8,9],
    words:["DEVOTED","LIBER"],
  },
  directions: {
    rows:[8,9],
    same_layer:"K",
    numeric:[[28,18],[1,18]],
    lexical:["THE","MAP"],
    invariant_word_number:18,
  },
  all_87_cell_convergences:convergences,
  unique_source_to_source:sourceToSource,
}, null, 2));
console.log("SFT PASS: DEVOTED LIBER numbers 8/9 -> same-layer THE MAP");
