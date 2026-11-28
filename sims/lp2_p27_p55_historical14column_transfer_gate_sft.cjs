"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const annotations = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-ink-annotations.json"), "utf8"),
);

// Exact historical 2014 implementation:
// decrypt([2,8,9,1,12,13,11,4,5,7,3,0,6,10], line)
// emits line[key[i]] for i=0..13 on each exact 14-character line.
const KEY = [2,8,9,1,12,13,11,4,5,7,3,0,6,10];
const historicalCipher = [
  "IDGTKUMLOOARWO",
  "ERTHISUTETLHUT",
  "IATSLLOUIMNITE",
  "LNJ7TFYVOIUAUS",
  "NOCO5JI4MEODZZ",
];
const historicalPlain = [
  "GOODWORKULTIMA",
  "TETRUTHISTHEUL",
  "TIMATEILLUSION",
  "JOINUSATFV7LYU",
  "CMEOZZD5J4ONIO",
];
for (let row = 0; row < historicalCipher.length; row += 1) {
  assert.equal(historicalCipher[row].length, 14);
  assert.equal(
    KEY.map((index) => historicalCipher[row][index]).join(""),
    historicalPlain[row],
  );
}

// The original implementation has no keyword, padding, short-row or rolling
// cross-row semantics. Every input line is exactly length14.
assert.equal(KEY.length, 14);

/** Non-historical bounded extension used only as a negative control:
 *  permute complete 14-rune rows from page start and leave a ragged tail unchanged.
 * @param {number[]} values
 */
function completeRowsPlusLiteralTail(values) {
  const out = [];
  const complete = Math.floor(values.length / 14) * 14;
  for (let start = 0; start < complete; start += 14) {
    const row = values.slice(start, start + 14);
    out.push(...KEY.map((index) => row[index]));
  }
  out.push(...values.slice(complete));
  return out;
}

/** @param {number[]} a @param {number[]} b */
function maxCommonRun(a, b) {
  let best = {length:0,a:-1,b:-1,values:[]};
  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) {
      let k = 0;
      while (i+k < a.length && j+k < b.length && a[i+k] === b[j+k]) k += 1;
      if (k > best.length) best = {length:k,a:i,b:j,values:a.slice(i,i+k)};
    }
  }
  return best;
}

const p27 = corpus.pages.find((page) => page.page === 27);
const p55 = corpus.pages.find((page) => page.page === 55);
assert(p27 && p55);
assert.equal(p27.runic_count, 234);
assert.equal(p55.runic_count, 76);
assert.equal(p27.runic_count % 14, 10);
assert.equal(p55.runic_count % 14, 6);

const copy = [23,11,1,17,18,10];
assert.deepEqual(p27.indices.slice(28,34), copy);
assert.deepEqual(p55.indices.slice(70,76), copy);
assert.equal(28 % 14, 0);
assert.equal(70 % 14, 0);

// Crucial historical-transfer gate: the p55 copy is exactly the ragged tail.
// The authentic function has no way to evaluate it because several key indices
// exceed 5.
assert.deepEqual(p55.indices.slice(70), copy);
assert.ok(KEY.some((index) => index >= copy.length));

// Exact source-visible red/black framing does not preserve the modulo-14 match.
const a27 = annotations.pages.find((page) => page.page === 27);
const a55 = annotations.pages.find((page) => page.page === 55);
assert.deepEqual(a27.red_spans.map((span) => [span.start,span.length]), [[0,19]]);
assert.equal(a55.red_spans, undefined);
assert.equal((28 - 19) % 14, 9);
assert.equal(70 % 14, 0);

// Nor does a book-global rune clock.
let offset = 0;
const pageStart = new Map();
for (const page of corpus.pages.filter((page) => page.page <= 55)) {
  pageStart.set(page.page, offset);
  offset += page.runic_count;
}
const global27 = pageStart.get(27) + 28;
const global55 = pageStart.get(55) + 70;
assert.equal(global27, 6555);
assert.equal(global55, 12950);
assert.deepEqual([global27 % 14, global55 % 14], [3,0]);

// Bounded conventional extension.
const t27 = completeRowsPlusLiteralTail(p27.indices);
const t55 = completeRowsPlusLiteralTail(p55.indices);
assert.deepEqual(
  t27.slice(28,42),
  [1,13,25,11,4,19,2,18,10,0,17,23,25,13],
);
assert.deepEqual(t55.slice(70), copy); // untouched ragged tail
const transformedBookend = maxCommonRun(t27,t55);
assert.deepEqual(transformedBookend, {
  length:3,a:36,b:19,values:[10,0,17],
});

// Charge all 28 mirrored page pairs under the same extension.
const mirrored = [];
for (let page = 0; page < 28; page += 1) {
  const left = corpus.pages.find((entry) => entry.page === page);
  const right = corpus.pages.find((entry) => entry.page === page + 28);
  assert(left && right);
  const raw = maxCommonRun(left.indices,right.indices);
  const transformed = maxCommonRun(
    completeRowsPlusLiteralTail(left.indices),
    completeRowsPlusLiteralTail(right.indices),
  );
  mirrored.push({
    page,
    pair:[page,page+28],
    rawLength:raw.length,
    transformedLength:transformed.length,
  });
}
assert.equal(Math.max(...mirrored.map((row) => row.rawLength)), 6);
assert.deepEqual(
  mirrored.filter((row) => row.rawLength === 6).map((row) => row.pair),
  [[27,55]],
);
assert.equal(Math.max(...mirrored.map((row) => row.transformedLength)), 4);
assert.deepEqual(
  mirrored.filter((row) => row.transformedLength === 4).map((row) => row.pair),
  [[4,32]],
);
assert.equal(mirrored.find((row) => row.page === 27).transformedLength, 3);

console.log(JSON.stringify({
  status:"PASS",
  historicalOperation:{
    width:14,
    key:KEY,
    keyword:null,
    padding:null,
    shortRowRule:null,
    reset:"each explicit 14-character row",
    positive:[historicalCipher,historicalPlain],
  },
  bookend:{
    copy,
    pageStartResidues:[28%14,70%14],
    redBlackResidues:[(28-19)%14,70%14],
    bookGlobalResidues:[global27%14,global55%14],
    p55TailLength:p55.runic_count%14,
  },
  nonHistoricalCompleteRowsLiteralTailControl:{
    p27Row28:t27.slice(28,42),
    p55Tail:t55.slice(70),
    transformedBookend,
    mirroredMaximum:Math.max(...mirrored.map((row) => row.transformedLength)),
    maximumPairs:mirrored.filter((row) => row.transformedLength===4).map((row)=>row.pair),
  },
}, null, 2));
