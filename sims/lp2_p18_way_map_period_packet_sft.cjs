"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const transcription = fs.readFileSync(
  path.join(ROOT, "resources/lp2-transcription.txt"),
  "utf8",
);
const signed = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
);

const signedBody = signed.slice(
  signed.indexOf("Hello."),
  signed.indexOf("-----BEGIN PGP SIGNATURE-----"),
);
const sourceWords = (signedBody.match(/[A-Za-z0-9]+/g) || [])
  .map((word) => word.toUpperCase())
  .filter((word) => word !== "3301" && word !== "7A35090F");
assert.equal(sourceWords.length, 43);
assert.deepEqual(
  [12, 13, 15, 18].map((index) => sourceWords[index]),
  ["THE", "WAY", "WORDS", "MAP"],
);

const parts = transcription.split("%");
const runeSet = new Set(corpus.runes);

/** @param {number} page @returns {string} */
function physicalPart(page) {
  if (page === 50) return "";
  return parts[page <= 49 ? page : page - 1] || "";
}

/**
 * @typedef {{
 *   page:number,
 *   periodOrdinal:number,
 *   runeOffsetAfter:number,
 *   runeMod29:number,
 *   completedWordCount:number,
 *   wordMod29:number
 * }} PeriodRow
 */

/** @param {number} page @returns {PeriodRow[]} */
function periodRows(page) {
  let runeOffset = 0;
  let completedWords = 0;
  let inWord = false;
  let periodOrdinal = 0;
  /** @type {PeriodRow[]} */
  const rows = [];

  for (const character of Array.from(physicalPart(page))) {
    if (runeSet.has(character)) {
      runeOffset += 1;
      inWord = true;
      continue;
    }

    if ("-.$&§".includes(character)) {
      if (inWord) {
        completedWords += 1;
        inWord = false;
      }
      if (character === ".") {
        rows.push({
          page,
          periodOrdinal,
          runeOffsetAfter: runeOffset,
          runeMod29: runeOffset % 29,
          completedWordCount: completedWords,
          wordMod29: completedWords % 29,
        });
        periodOrdinal += 1;
      }
    }
  }
  return rows;
}

const byPage = new Map();
const allPeriods = [];
for (let page = 0; page <= 55; page += 1) {
  const rows = periodRows(page);
  byPage.set(page, rows);
  allPeriods.push(...rows);
}
assert.equal(allPeriods.length, 175);

const wayMapHits = allPeriods.filter(
  (row) => row.runeMod29 === 13 && row.wordMod29 === 18,
);
const theWordsHits = allPeriods.filter(
  (row) => row.runeMod29 === 12 && row.wordMod29 === 15,
);

assert.deepEqual(wayMapHits, [{
  page: 18,
  periodOrdinal: 0,
  runeOffsetAfter: 71,
  runeMod29: 13,
  completedWordCount: 18,
  wordMod29: 18,
}]);

assert.deepEqual(theWordsHits, [{
  page: 18,
  periodOrdinal: 1,
  runeOffsetAfter: 186,
  runeMod29: 12,
  completedWordCount: 44,
  wordMod29: 15,
}]);

const p18Periods = byPage.get(18);
assert.deepEqual(p18Periods, [wayMapHits[0], theWordsHits[0]]);

// Reverse the authored period order to place the source starts above their ends.
// Columns then read THE/WAY and WORDS/MAP.
const sourceMapMatrix = [
  [p18Periods[1].runeMod29, p18Periods[1].wordMod29],
  [p18Periods[0].runeMod29, p18Periods[0].wordMod29],
];
assert.deepEqual(sourceMapMatrix, [[12, 15], [13, 18]]);
assert.deepEqual(
  sourceMapMatrix.map((row) => row.map((index) => sourceWords[index])),
  [["THE", "WORDS"], ["WAY", "MAP"]],
);
assert.deepEqual(
  [
    [sourceMapMatrix[0][0], sourceMapMatrix[1][0]],
    [sourceMapMatrix[0][1], sourceMapMatrix[1][1]],
  ].map((column) => column.map((index) => sourceWords[index]).join(" ")),
  ["THE WAY", "WORDS MAP"],
);

const pagesContainingBothPackets = [];
for (const [page, rows] of byPage.entries()) {
  const packets = new Set(rows.map((row) => `${row.runeMod29},${row.wordMod29}`));
  if (packets.has("13,18") && packets.has("12,15")) pagesContainingBothPackets.push(page);
}
assert.deepEqual(pagesContainingBothPackets, [18]);

console.log(JSON.stringify({
  status: "PASS",
  chargedFamily: {
    pages: "unknown physical p0..p55",
    fullStopCount: allPeriods.length,
    descriptor: "[cumulative rune count mod29, cumulative complete-word count mod29]",
  },
  p18Periods,
  uniquePackets: {
    wayMap: wayMapHits,
    theWords: theWordsHits,
  },
  sourceMapMatrix: {
    numeric: sourceMapMatrix,
    lexicalRows: sourceMapMatrix.map((row) => row.map((index) => sourceWords[index])),
    lexicalColumns: ["THE WAY", "WORDS MAP"],
  },
  pagesContainingBothPackets,
  classification: (
    "Exact post-discovery original-punctuation/source cross-lock. " +
    "It closes the MAP18 navigation endpoint and encodes THE WAY / WORDS MAP, " +
    "but it does not decrypt p18 body runes."
  ),
}, null, 2));
