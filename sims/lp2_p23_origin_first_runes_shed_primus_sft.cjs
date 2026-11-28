"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const raw = fs
  .readFileSync(path.join(ROOT, "resources/transcriptions/lp2-image-corrected.txt"), "utf8")
  .replace(/\r/g, "");
const signed = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
);
const annotations = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-ink-annotations.json"), "utf8"),
);

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

const clear = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .slice(signed.indexOf("Hello."));
const sourceWords = clear
  .split(/[^A-Za-z0-9]+/u)
  .filter((token) => /^[A-Za-z]+$/u.test(token))
  .map((word) => word.toUpperCase());
assert.equal(sourceWords.length, 43);

const theIndices = sourceWords
  .map((word, index) => (word === "THE" ? index : null))
  .filter((value) => value !== null);
assert.deepEqual(theIndices, [1,7,12,17,22,28]);
assert.equal(sourceWords[10], "PRIMUS");

/** @param {string} line */
function lineWords(line) {
  return line
    .split(/[.\-]/u)
    .filter(Boolean)
    .map((word) =>
      [...word]
        .map((rune) => runeIndex.get(rune))
        .filter((value) => value !== undefined)
    )
    .filter((word) => word.length);
}

const pages = raw.split("%").map((page) => page.trim()).filter(Boolean);
const fiveWordLines = [];
for (let page = 0; page < pages.length; page += 1) {
  const lines = pages[page]
    .split("/")
    .map((line) => line.replace(/\s+/g, "").trim())
    .filter(Boolean);
  for (let line = 0; line < lines.length; line += 1) {
    const words = lineWords(lines[line]);
    if (words.length !== 5) continue;
    const lengths = words.map((word) => word.length);
    const origins = words.map((word) => word[0]);
    const lexical = origins.map((value) => sourceWords[value] ?? null);
    fiveWordLines.push({
      page,
      line: line + 1,
      lengths,
      origins,
      lexical,
      originPrimusPalindrome:
        origins[2] === 10 &&
        [0,1,3,4].every((index) => theIndices.includes(origins[index])),
    });
  }
}
assert.equal(fiveWordLines.length, 188);

const stateLengthHits = fiveWordLines.filter(
  (entry) => JSON.stringify(entry.lengths) === "[2,6,3,5,4]",
);
assert.deepEqual(
  stateLengthHits.map((entry) => [entry.page, entry.line]),
  [[23,1]],
);

const p23 = stateLengthHits[0];
assert.deepEqual(p23.origins, [1,7,10,12,28]);
assert.deepEqual(p23.lexical, ["THE","THE","PRIMUS","THE","THE"]);

const middleWordPrimusEndpointHits = [];
for (let page = 0; page < pages.length; page += 1) {
  const lines = pages[page]
    .split("/")
    .map((line) => line.replace(/\s+/g, "").trim())
    .filter(Boolean);
  for (let line = 0; line < lines.length; line += 1) {
    const words = lineWords(lines[line]);
    if (words.length !== 5) continue;
    const middle = words[2];
    if (middle[0] === 10 && middle[middle.length - 1] === 10) {
      middleWordPrimusEndpointHits.push({
        page,
        line: line + 1,
        middle,
        lengths: words.map((word) => word.length),
      });
    }
  }
}
assert.deepEqual(middleWordPrimusEndpointHits, [{
  page:23,
  line:1,
  middle:[10,17,10],
  lengths:[2,6,3,5,4],
}]);

const palindromeHits = fiveWordLines.filter((entry) => entry.originPrimusPalindrome);
assert.deepEqual(
  palindromeHits.map((entry) => [entry.page, entry.line]),
  [[23,1]],
);

// Literal recursive SHED on the five-word ORIGIN vector: remove one item from
// each circumference until only the center remains.
let shed = p23.origins.slice();
const shedLayers = [shed.slice()];
while (shed.length > 1) {
  shed = shed.slice(1, -1);
  shedLayers.push(shed.slice());
}
assert.deepEqual(shedLayers, [
  [1,7,10,12,28],
  [7,10,12],
  [10],
]);
assert.equal(sourceWords[shed[0]], "PRIMUS");


// Supplementary cross-object check only: the independently established p47
// terminal/K descriptor is [8,9]=DEVOTED LIBER. P23's shed center10 is the
// immediate next source index, completing DEVOTED LIBER PRIMUS.
const mod29 = (value) => ((value % 29) + 29) % 29;
const p47 = corpus.pages.find((page) => page.page === 47);
const rectangle = p47.indices.slice(38, 212);
assert.equal(rectangle.length, 174);
const terminalRow = rectangle.slice(28 * 6, 29 * 6);
const terminalK = terminalRow.slice(2, -2);
const terminalDescriptor = [
  mod29(terminalK.reduce((sum, value) => sum + value, 0)),
  terminalK.reduce((product, value) => mod29(product * value), 1),
];
assert.deepEqual(terminalDescriptor, [8,9]);
assert.deepEqual(
  terminalDescriptor.concat(shed[0]).map((index) => sourceWords[index]),
  ["DEVOTED","LIBER","PRIMUS"],
);

// Downstream physical-page self-lock was frozen before inspecting p10:
// PRIMUS=10 would nominate physical p10; demand an authored large-10 mark.
// The complete annotation census rejects that consequence.
const large10 = annotations.pages.flatMap((page) =>
  (page.large_punctuation ?? [])
    .filter((mark) => mark[1] === 10)
    .map((mark) => ({ page: page.page, start: mark[0], ink: mark[2] }))
);
assert.deepEqual(
  large10.map((entry) => entry.page),
  [36,38,49,56],
);
assert.equal(large10.some((entry) => entry.page === 10), false);

// The canonical p50 cell10 is also not an in-source successor.
const grid = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-grid-256.json"), "utf8"),
);
assert.equal(grid.pages[0].tokens[10], "2a");
assert.equal(grid.bytes[10], 156);
assert.ok(grid.bytes[10] >= sourceWords.length);

console.log(JSON.stringify({
  status: "PASS",
  fiveWordLineCount: fiveWordLines.length,
  uniqueStateLengthLine: p23,
  originRegister: {
    theIndices,
    primusIndex: 10,
    lexical: p23.lexical,
    uniqueWholeBookHits: palindromeHits.map((entry) => [entry.page, entry.line]),
    uniqueMiddleWordPrimusEndpoints: middleWordPrimusEndpointHits,
  },
  shedLayers,
  selectedCenter: [10, sourceWords[10]],
  supplementaryP47Adjacency: {
    terminalDescriptor,
    sourceIndices: terminalDescriptor.concat(shed[0]),
    words: terminalDescriptor.concat(shed[0]).map((index) => sourceWords[index]),
  },
  downstreamFrozenChecks: {
    physicalP10Large10: false,
    large10Pages: large10,
    p50Cell10: { token: grid.pages[0].tokens[10], value: grid.bytes[10] },
  },
}, null, 2));
