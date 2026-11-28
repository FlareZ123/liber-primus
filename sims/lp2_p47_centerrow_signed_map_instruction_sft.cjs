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
const words = clear
  .split(/[^A-Za-z0-9]+/u)
  .filter((token) => /^[A-Za-z]+$/u.test(token))
  .map((word) => word.toUpperCase());
assert.equal(words.length, 43);

assert.deepEqual(
  words.slice(14, 30),
  [
    "ITS","WORDS","ARE","THE","MAP",
    "THEIR","MEANING","IS","THE","ROAD",
    "AND","THEIR","NUMBERS","ARE","THE","DIRECTION",
  ],
);

// Conditional p47/group47 rectangle: p47[38..212) = 29 x 6.
const p47 = corpus.pages.find((page) => page.page === 47);
assert(p47);
const selectedStart = 38;
const width = 6;
const height = 29;
const span = width * height;
const rectangle = p47.indices.slice(selectedStart, selectedStart + span);
assert.equal(rectangle.length, span);
const rows = Array.from(
  { length: height },
  (_, row) => rectangle.slice(row * width, (row + 1) * width),
);

// Recursive circumference shedding down all six columns selects row14.
const centerRow = Math.floor(height / 2);
assert.equal(centerRow, 14);
assert.equal(words[centerRow], "ITS");
assert.deepEqual(centerRow === 14 ? rows[centerRow] : null, [28,18,15,23,20,5]);
assert.deepEqual(rows[centerRow].map((value) => words[value]), [
  "THE","MAP","WORDS","ROAD","MEANING","EPIPHANY",
]);

// The forward row labels from the geometric center run through the exact
// signed-source metalinguistic instruction and stop one word before DIRECTION.
assert.deepEqual(
  Array.from({length: 15}, (_, offset) => words[centerRow + offset]),
  [
    "ITS","WORDS","ARE","THE","MAP",
    "THEIR","MEANING","IS","THE","ROAD",
    "AND","THEIR","NUMBERS","ARE","THE",
  ],
);
assert.equal(words[height], "DIRECTION");

// Five in-range metalinguistic nouns from the authenticated instruction.
// DIRECTION=29 is deliberately outside GP29 / the row domain.
const nounIndices = new Set([15,18,20,23,26]); // WORDS MAP MEANING ROAD NUMBERS
const centerNouns = [...new Set(rows[centerRow].filter((value) => nounIndices.has(value)))];
assert.deepEqual(centerNouns.sort((a,b)=>a-b), [15,18,20,23]);
assert.equal(rows[centerRow][0], 28);
assert.equal(rows[centerRow][1], 18);
assert.equal(words[28] + " " + words[18], "THE MAP");

// Complete row charge inside selected rectangle.
const selectedRowStats = rows.map((values, row) => {
  const uniqueNouns = [...new Set(values.filter((value) => nounIndices.has(value)))];
  return {
    row,
    label: words[row],
    values,
    uniqueNouns,
    nounCount: uniqueNouns.length,
    startsTheMap: values[0] === 28 && values[1] === 18,
  };
});
assert.equal(Math.max(...selectedRowStats.map((row) => row.nounCount)), 4);
assert.deepEqual(
  selectedRowStats.filter((row) => row.nounCount === 4).map((row) => row.row),
  [14],
);
assert.deepEqual(
  selectedRowStats.filter((row) => row.startsTheMap).map((row) => row.row),
  [14],
);

// Whole-book charge over every page-local 174-rune window.
let windows = 0;
const nounRich = [];
const theMap = [];
const conjunction = [];
for (const page of corpus.pages.filter((page) => page.page <= 55 && page.indices.length >= span)) {
  for (let start = 0; start + span <= page.indices.length; start += 1) {
    windows += 1;
    const center = page.indices.slice(
      start + centerRow * width,
      start + (centerRow + 1) * width,
    );
    const uniqueNouns = [...new Set(center.filter((value) => nounIndices.has(value)))];
    const nounCount = uniqueNouns.length;
    const startsTheMap = center[0] === 28 && center[1] === 18;
    const record = { page: page.page, start, center, nounCount, startsTheMap };
    if (nounCount >= 4) nounRich.push(record);
    if (startsTheMap) theMap.push(record);
    if (nounCount >= 4 && startsTheMap) conjunction.push(record);
  }
}
assert.equal(windows, 3870);
assert.equal(nounRich.length, 12);
assert.equal(theMap.length, 4);
assert.deepEqual(conjunction, [{
  page: 47,
  start: 38,
  center: [28,18,15,23,20,5],
  nounCount: 4,
  startsTheMap: true,
}]);

console.log(JSON.stringify({
  status: "PASS",
  conditionalRectangle: {page:47,start:38,height,width},
  signedBoundary: {
    centerRow,
    centerLabel: words[centerRow],
    centerThroughLastRow: words.slice(centerRow, height),
    firstOutsideRowDomain: [height, words[height]],
  },
  centerPayload: {
    raw: rows[centerRow],
    lexical: rows[centerRow].map((value) => words[value]),
    instructionNouns: centerNouns.map((value) => words[value]),
  },
  wholeBookControl: {
    windows,
    centersWithAtLeastFourInstructionNouns: nounRich.length,
    centersStartingTheMap: theMap.length,
    conjunctionHits: conjunction,
  },
}, null, 2));
