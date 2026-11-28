"use strict";

/**
 * Full-book large-punctuation cardinality -> authenticated signed-2016 word
 * index census.
 *
 * SFT:
 *   node sims/lp2_signed_punctuation_wordindex_sft.cjs
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");

const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");

const words = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) =>
    !["BEGIN", "PGP", "SIGNED", "MESSAGE", "Hash", "SHA"].includes(word))
  .map((word) => word.toUpperCase());

assert.equal(words.length, 43);
assert.equal(words[10], "PRIMUS");
assert.equal(words[13], "WAY");
assert.equal(words[23], "ROAD");

const marks = [];
for (const page of ink.pages) {
  for (const mark of page.large_punctuation || []) {
    marks.push({
      page: page.page,
      offset: mark[0],
      dots: mark[1],
      color: mark[2],
    });
  }
}
assert.equal(marks.length, 36);

const distinctDotCounts = [...new Set(marks.map((mark) => mark.dots))]
  .sort((left, right) => left - right);
assert.deepEqual(distinctDotCounts, [10, 13, 23]);

const distribution = {};
for (const mark of marks) {
  const key = `${mark.dots}/${mark.color}`;
  distribution[key] = (distribution[key] || 0) + 1;
}
assert.deepEqual(distribution, {
  "13/red": 30,
  "13/black": 1,
  "10/red": 4,
  "23/red": 1,
});

const zeroBased = distinctDotCounts.map((dots) => ({
  dots,
  index: dots,
  word: words[dots],
  occurrences: marks.filter((mark) => mark.dots === dots).length,
}));
assert.deepEqual(zeroBased, [
  { dots: 10, index: 10, word: "PRIMUS", occurrences: 4 },
  { dots: 13, index: 13, word: "WAY", occurrences: 31 },
  { dots: 23, index: 23, word: "ROAD", occurrences: 1 },
]);

const oneBased = distinctDotCounts.map((dots) => ({
  dots,
  index: dots - 1,
  word: words[dots - 1],
}));
assert.deepEqual(oneBased, [
  { dots: 10, index: 9, word: "LIBER" },
  { dots: 13, index: 12, word: "THE" },
  { dots: 23, index: 22, word: "THE" },
]);

const pageMarks = (page) => marks
  .filter((mark) => mark.page === page)
  .map((mark) => ({
    offset: mark.offset,
    dots: mark.dots,
    word: words[mark.dots],
    color: mark.color,
  }));

assert.deepEqual(pageMarks(56), [
  { offset: 5, dots: 13, word: "WAY", color: "red" },
  { offset: 45, dots: 10, word: "PRIMUS", color: "red" },
  { offset: 85, dots: 13, word: "WAY", color: "red" },
]);
assert.deepEqual(pageMarks(57), [
  { offset: 7, dots: 13, word: "WAY", color: "red" },
  { offset: 95, dots: 23, word: "ROAD", color: "red" },
]);
assert.deepEqual(pageMarks(15), [
  { offset: 0, dots: 13, word: "WAY", color: "red" },
  { offset: 9, dots: 13, word: "WAY", color: "red" },
  { offset: 20, dots: 13, word: "WAY", color: "red" },
]);
assert.deepEqual(pageMarks(6), [
  { offset: 71, dots: 13, word: "WAY", color: "red" },
  { offset: 82, dots: 13, word: "WAY", color: "red" },
]);

const output = {
  classification:
    "exact full-book source cross-lock; zero-based signed-word interpretation, not plaintext recovery",
  large_punctuation: {
    count: marks.length,
    distribution,
    distinct_dot_counts: distinctDotCounts,
  },
  signed_zero_based: zeroBased,
  signed_one_based_control: oneBased,
  solved_pages: {
    p56: pageMarks(56),
    p57: pageMarks(57),
  },
  route_pages: {
    p6: pageMarks(6),
    p15: pageMarks(15),
  },
  interpretation_boundary:
    "The cardinalities and word indices are exact. Zero-based indexing is independently used by the Q/table map; the semantic reading PRIMUS/WAY/ROAD was recognized after the authenticated 2016 text was aligned, so it is navigation evidence rather than a decryption proof.",
};

const json = JSON.stringify(output, null, 2);
console.log(json);
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(
    path.join(process.env.RUNNER_TEMP, "source-test-output.json"),
    json,
  );
}
