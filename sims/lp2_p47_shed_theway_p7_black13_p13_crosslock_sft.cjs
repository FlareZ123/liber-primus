"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const annotations = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-ink-annotations.json"), "utf8"),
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
assert.equal(sourceWords[7], "THE");
assert.equal(sourceWords[13], "WAY");
assert.equal(sourceWords[23], "ROAD");

const marks = [];
for (const page of annotations.pages) {
  for (const [offset, count, ink] of page.large_punctuation ?? []) {
    marks.push({ page: page.page, offset, count, ink });
  }
}
assert.equal(marks.length, 36);

const vocabulary = [...new Set(marks.map((mark) => mark.count))].sort((a,b)=>a-b);
assert.deepEqual(vocabulary, [10,13,23]);
assert.deepEqual(
  Object.fromEntries(
    [...new Set(marks.map((mark) => mark.count + ":" + mark.ink))]
      .sort()
      .map((key) => [key, marks.filter((mark) => mark.count + ":" + mark.ink === key).length]),
  ),
  {"10:red":4,"13:black":1,"13:red":30,"23:red":1},
);

// Complete recursive-SHED descriptor pairs from the source-selected p47 K-row.
const shedPairs = [
  { layer: "a=6", pair: [3,23] },
  { layer: "q=4", pair: [7,13] },
  { layer: "K=2", pair: [21,25] },
];

const localMatches = shedPairs.map(({layer,pair:[page,count]}) => ({
  layer,
  page,
  count,
  lexical: [
    sourceWords[page] ?? null,
    sourceWords[count] ?? null,
  ],
  matchingMarks: marks.filter((mark) => mark.page === page && mark.count === count),
}));

assert.deepEqual(localMatches.map((row) => row.matchingMarks.length), [0,3,0]);
assert.deepEqual(localMatches[1].lexical, ["THE","WAY"]);

const black13 = marks.filter((mark) => mark.count === 13 && mark.ink === "black");
assert.deepEqual(black13, [{page:7,offset:194,count:13,ink:"black"}]);
assert.ok(localMatches[1].matchingMarks.some((mark) => mark.ink === "black"));

console.log(JSON.stringify({
  punctuationVocabulary: vocabulary.map((index) => [index, sourceWords[index]]),
  totalLargeMarks: marks.length,
  shedPairs: localMatches,
  uniqueBlack13: black13[0],
}, null, 2));
