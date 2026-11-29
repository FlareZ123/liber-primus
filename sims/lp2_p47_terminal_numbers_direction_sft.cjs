#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const page = (number) => corpus.pages.find((entry) => entry.page === number);
const mod29 = (value) => ((value % 29) + 29) % 29;

// Read the authenticated 2016 clear-signed source, rather than copying its
// word register into the experiment. The first 29 alphabetic words precede
// the instruction word DIRECTION.
const signedSource = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
).replace(/\r\n/g, "\n");
const marker = "Hash: SHA512\n\n";
const markerAt = signedSource.indexOf(marker);
assert.notEqual(markerAt, -1, "2016 clear-signed message marker missing");
const signedBody = signedSource
  .slice(markerAt + marker.length)
  .split("\n-----BEGIN PGP SIGNATURE-----")[0];
const signedWords = (signedBody.match(/\b[A-Za-z]+\b/g) || [])
  .map((word) => word.toUpperCase());
assert.equal(signedWords.length, 43);
const directionWordIndex = signedWords.indexOf("DIRECTION");
assert.equal(directionWordIndex, 29);
const wordRegister = signedWords.slice(0, directionWordIndex);
assert.equal(wordRegister.length, 29);

// Canonical longest-match GP29 tokenization. K->C is a chart alias.
// V->U is a derived normalization because the chart has no V symbol.
const gpTokens = corpus.translit
  .map((translit, index) => ({ translit, index }))
  .sort((left, right) => right.translit.length - left.translit.length);

function tokenizeGP(word) {
  const normalized = word.toUpperCase().replace(/K/g, "C").replace(/V/g, "U");
  const result = [];
  for (let offset = 0; offset < normalized.length;) {
    const token = gpTokens.find((entry) => normalized.startsWith(entry.translit, offset));
    assert.ok(token, "No GP29 token for " + word + " at offset " + offset);
    result.push(token.index);
    offset += token.translit.length;
  }
  return result;
}

const wordStats = wordRegister.map((word, index) => {
  const tokens = tokenizeGP(word);
  let primeSum = 0;
  let primeProductMod6 = 1;
  for (const token of tokens) {
    primeSum += corpus.prime[token];
    primeProductMod6 = (primeProductMod6 * (corpus.prime[token] % 6)) % 6;
  }
  return { index, word, tokens, primeSum, primeProductMod6, tokenLength: tokens.length };
});

// Six physical cells are numbered 1..6. Interpret a nonzero residue as
// its direction number and residue 0 as direction 6 (the usual 1-based
// modular wrap). Thus column = direction - 1 = (primeSum - 1) mod 6.
function oneBasedDirection(value) {
  const residue = ((value % 6) + 6) % 6;
  return residue === 0 ? 6 : residue;
}

const mainColumns = wordStats.map((entry) => oneBasedDirection(entry.primeSum) - 1);

function makeRows(pageNumber, start) {
  const sourcePage = page(pageNumber);
  assert.ok(sourcePage, "Missing page " + pageNumber);
  const segment = sourcePage.indices.slice(start, start + 174);
  if (segment.length !== 174) return null;
  return Array.from({ length: 29 }, (_, row) => segment.slice(row * 6, row * 6 + 6));
}

const rows = makeRows(47, 38);
assert.ok(rows);
assert.ok(rows.every((row) => row.length === 6));

function descriptor(values) {
  let sum = 0;
  let product = 1;
  for (const value of values) {
    sum = mod29(sum + value);
    product = mod29(product * value);
  }
  return [sum, product];
}

const descriptors = rows.map((row) => [
  descriptor(row),
  descriptor(row.slice(1, 5)),
  descriptor(row.slice(2, 4)),
]);
const layerNames = ["a", "q", "K"];

function summarize(next) {
  const visited = new Set();
  const cycles = [];
  for (let start = 0; start < next.length; start += 1) {
    if (visited.has(start)) continue;
    const path = [];
    const positions = new Map();
    let current = start;
    while (!visited.has(current) && !positions.has(current)) {
      positions.set(current, path.length);
      path.push(current);
      current = next[current];
    }
    if (positions.has(current)) cycles.push(path.slice(positions.get(current)));
    for (const node of path) visited.add(node);
  }

  const cycleOf = new Map();
  cycles.forEach((cycle, index) => {
    cycle.forEach((node) => cycleOf.set(node, index));
  });
  const basinSizes = cycles.map(() => 0);
  for (let start = 0; start < next.length; start += 1) {
    let current = start;
    const seen = new Set();
    while (!cycleOf.has(current) && !seen.has(current)) {
      seen.add(current);
      current = next[current];
    }
    if (cycleOf.has(current)) basinSizes[cycleOf.get(current)] += 1;
  }

  return {
    cycles: cycles.map((indices, index) => ({
      indices,
      words: indices.map((node) => wordRegister[node]),
      basin: basinSizes[index],
    })),
    basinSizes,
  };
}

function pathUntilRepeat(next, start) {
  const path = [];
  const seen = new Set();
  let current = start;
  while (!seen.has(current)) {
    seen.add(current);
    path.push(current);
    current = next[current];
  }
  return path;
}

function basinMembers(next, cycle) {
  const cycleSet = new Set(cycle);
  const members = [];
  for (let start = 0; start < next.length; start += 1) {
    let current = start;
    const seen = new Set();
    while (!seen.has(current) && !cycleSet.has(current)) {
      seen.add(current);
      current = next[current];
    }
    if (cycleSet.has(current)) members.push(start);
  }
  return members;
}

function canonicalCycleSets(summary) {
  return summary.cycles
    .map((cycle) => cycle.indices.slice().sort((a, b) => a - b))
    .sort((left, right) => left[0] - right[0]);
}

const rawNext = rows.map((row, index) => row[mainColumns[index]]);
const rawSummary = summarize(rawNext);
assert.deepEqual(canonicalCycleSets(rawSummary), [[6, 13, 15, 18, 20], [23]]);
assert.deepEqual(rawSummary.basinSizes.slice().sort((a, b) => a - b), [1, 28]);
assert.deepEqual(pathUntilRepeat(rawNext, 28), [28, 3, 25, 18, 20, 13, 6, 15]);
assert.equal(rawNext[15], 18); // WORDS -> MAP
assert.equal(rawNext[18], 20); // MAP -> MEANING
assert.equal(rawNext[20], 13); // MEANING -> WAY
assert.equal(rawNext[13], 6);  // WAY -> SEEKS
assert.equal(rawNext[6], 15);  // SEEKS -> WORDS
assert.equal(rawNext[23], 23); // ROAD is a fixed point
assert.deepEqual(basinMembers(rawNext, [23]), [23]);
assert.equal(rawNext[8], 12);  // DEVOTED -> THE
assert.equal(rawNext[9], 17);  // LIBER -> THE

// The previously established row-28 K-layer descriptor is DEVOTED/LIBER.
// Under the raw-cell map both enter the five-word cycle, not the ROAD fixed
// point. Preserve the exact paths so this distinction cannot be lost.
assert.deepEqual(descriptors[28][2], [8, 9]);
const devotedPath = pathUntilRepeat(rawNext, 8);
const liberPath = pathUntilRepeat(rawNext, 9);
assert.deepEqual(devotedPath, [8, 12, 25, 18, 20, 13, 6, 15]);
assert.deepEqual(liberPath, [9, 17, 27, 8, 12, 25, 18, 20, 13, 6, 15]);

// Competing receiver: use the same six directions, but select among the six
// nested SHED sum/product descriptors instead of the six raw rune cells.
const nestedNext = descriptors.map((layers, index) => layers.flat()[mainColumns[index]]);
const nestedSummary = summarize(nestedNext);
assert.deepEqual(canonicalCycleSets(nestedSummary), [[0]]);
assert.deepEqual(nestedSummary.basinSizes, [29]);

// Preserve the earlier K-layer terminal-number result and its 87-cell census.
const adjacent = new Set();
for (let index = 0; index + 1 < signedWords.length; index += 1) {
  adjacent.add(signedWords[index] + "|" + signedWords[index + 1]);
}
function pairWords(pair) {
  return [signedWords[pair[0]] || null, signedWords[pair[1]] || null];
}
function isAdjacent(pair) {
  return adjacent.has(pair.join("|"));
}
assert.deepEqual(rows[28], [19, 1, 10, 27, 11, 3]);
assert.deepEqual(rows[28].slice(2, 4), [10, 27]);
assert.deepEqual(descriptors[28][2], [8, 9]);
assert.deepEqual(pairWords(descriptors[28][2]), ["DEVOTED", "LIBER"]);
assert.ok(isAdjacent(pairWords(descriptors[28][2])));

assert.deepEqual(descriptors[8][2], [28, 18]);
assert.deepEqual(descriptors[9][2], [1, 18]);
assert.deepEqual(pairWords(descriptors[8][2]), ["THE", "MAP"]);
assert.deepEqual(pairWords(descriptors[9][2]), ["THE", "MAP"]);
assert.ok(isAdjacent(pairWords(descriptors[8][2])));
assert.ok(isAdjacent(pairWords(descriptors[9][2])));

const convergences = [];
for (let row = 0; row < 29; row += 1) {
  for (let layer = 0; layer < 3; layer += 1) {
    const pair = descriptors[row][layer];
    const left = pairWords(descriptors[pair[0]][layer]);
    const right = pairWords(descriptors[pair[1]][layer]);
    if (left[0] !== right[0] || left[1] !== right[1]) continue;
    const sourceWords = pairWords(pair);
    convergences.push({
      row,
      layer: layerNames[layer],
      pair,
      source_words: sourceWords,
      source_adjacent: isAdjacent(sourceWords),
      destination_rows: pair,
      destination_numeric: [descriptors[pair[0]][layer], descriptors[pair[1]][layer]],
      destination_words: left,
      destination_adjacent: isAdjacent(left),
    });
  }
}
assert.equal(convergences.length, 4);
assert.deepEqual(
  convergences.map((entry) => [entry.row, entry.layer]),
  [[4, "a"], [12, "a"], [17, "q"], [28, "K"]],
);
const sourceToSource = convergences.filter(
  (entry) => entry.source_adjacent && entry.destination_adjacent,
);
assert.deepEqual(sourceToSource, [{
  row: 28,
  layer: "K",
  pair: [8, 9],
  source_words: ["DEVOTED", "LIBER"],
  source_adjacent: true,
  destination_rows: [8, 9],
  destination_numeric: [[28, 18], [1, 18]],
  destination_words: ["THE", "MAP"],
  destination_adjacent: true,
}]);

function mapForWindow(pageNumber, start, columnForWord) {
  const controlRows = makeRows(pageNumber, start);
  if (!controlRows) return { page: pageNumber, start, available: page(pageNumber).indices.slice(start).length };
  const next = controlRows.map((row, index) => row[columnForWord(index)]);
  return { page: pageNumber, start, ...summarize(next) };
}

const mainSelector = (index) => mainColumns[index];
const windowControls = [
  mapForWindow(47, 32, mainSelector),
  mapForWindow(47, 44, mainSelector),
  mapForWindow(27, 28, mainSelector),
  mapForWindow(52, 34, mainSelector),
];

const selectorControls = {
  zeroBasedPrimeSum: mapForWindow(
    47, 38, (index) => wordStats[index].primeSum % 6,
  ),
  primeProductOneBased: mapForWindow(
    47, 38, (index) => oneBasedDirection(wordStats[index].primeProductMod6) - 1,
  ),
  wordLengthOneBased: mapForWindow(
    47, 38, (index) => oneBasedDirection(wordStats[index].tokenLength) - 1,
  ),
  wordOrdinalOneBased: mapForWindow(
    47, 38, (index) => oneBasedDirection(index + 1) - 1,
  ),
};

const terminalPair = descriptors[28][2];
const rawCycle = rawSummary.cycles.find((cycle) => cycle.indices.length === 5);
const roadCycle = rawSummary.cycles.find((cycle) => cycle.indices.length === 1);

console.log(JSON.stringify({
  schema: "lp2-p47-terminal-numbers-direction-v2",
  classification: "provisional word-navigation graph; no unknown-page plaintext inverse",
  source: {
    artifact: "resources/historical/cicada2016-4gq25-outguess.asc",
    signed_word_count: signedWords.length,
    direction_word_index_zero_based: directionWordIndex,
    word_register: wordRegister,
    aliases: {
      "K->C": "2013 GP29 chart alias",
      "V->U": "derived normalization; chart has no V symbol",
    },
  },
  selection: {
    page: 47,
    rune_start_zero_based: 38,
    rune_end_exclusive: 212,
    rows: 29,
    columns: 6,
    direction_rule: "GP prime-sum mod 6; residue 0 wraps to direction 6; directions are one-based",
  },
  raw_cell_map: {
    prime_sums: wordStats.map((entry) => entry.primeSum),
    directions: wordStats.map((entry) => oneBasedDirection(entry.primeSum)),
    next_indices: rawNext,
    cycles: rawSummary.cycles,
    basin_sizes: rawSummary.basinSizes,
    five_word_cycle: rawCycle,
    road_fixed_point: roadCycle,
    path_from_final_prefix_word: pathUntilRepeat(rawNext, 28),
    devoted_path: devotedPath,
    liber_path: liberPath,
    road_basin_members: basinMembers(rawNext, [23]),
  },
  nested_descriptor_alternative: {
    rule: "same prime-sum directions select among aΣ,aΠ,qΣ,qΠ,KΣ,KΠ",
    next_indices: nestedNext,
    cycles: nestedSummary.cycles,
    basin_sizes: nestedSummary.basinSizes,
  },
  previous_k_layer_terminal: {
    row: 28,
    descriptor: terminalPair,
    words: pairWords(terminalPair),
    raw_map_paths: { DEVOTED: devotedPath, LIBER: liberPath },
  },
  controls: {
    alternative_selectors: selectorControls,
    alternative_windows: windowControls,
  },
  previous_87_cell_census: {
    all_convergences: convergences,
    unique_source_to_source: sourceToSource,
  },
}, null, 2));
console.log("SFT PASS: p47 raw-cell prime-sum map, competing nested receiver, and K-layer census");
