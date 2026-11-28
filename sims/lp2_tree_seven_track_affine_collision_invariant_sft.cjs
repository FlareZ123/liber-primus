"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const WIDTH = 137;
const TRACKS = 7;
const CONTROL_COUNT = 10000;
const corpus = JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json", "utf8"));
const native = JSON.parse(fs.readFileSync("resources/external/relikd-solved-gp29-native-v1.json", "utf8"));
const shakespeareText = fs.readFileSync("resources/control/shakespeare_first300k.txt", "utf8");

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const original = Array.from({ length: TRACKS }, (_, track) => {
  const page = corpus.pages.find((item) => item.page === 8 + track);
  assert.ok(page, "missing physical page " + (8 + track));
  const start = track === 0 ? 12 : 0;
  const tape = page.indices.slice(start, start + WIDTH);
  assert.equal(tape.length, WIDTH, "frozen track length mismatch");
  return tape;
});

function collisionStats(tapes) {
  assert.equal(tapes.length, TRACKS);
  let total = 0;
  const perColumn = Array(WIDTH).fill(0);
  for (let column = 0; column < WIDTH; column += 1) {
    for (let left = 0; left < TRACKS; left += 1) {
      for (let right = left + 1; right < TRACKS; right += 1) {
        if (tapes[left][column] === tapes[right][column]) {
          total += 1;
          perColumn[column] += 1;
        }
      }
    }
  }
  return { total, perColumn };
}

function summarize(values) {
  const sorted = Array.from(values).sort((a, b) => a - b);
  const quantile = (p) => sorted[Math.floor((sorted.length - 1) * p)];
  return {
    n: sorted.length,
    min: sorted[0],
    q01: quantile(0.01),
    q05: quantile(0.05),
    q25: quantile(0.25),
    median: quantile(0.5),
    mean: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
    q75: quantile(0.75),
    q95: quantile(0.95),
    q99: quantile(0.99),
    max: sorted[sorted.length - 1],
    atOrBelowOriginal: sorted.filter((value) => value <= 100).length,
  };
}

function encodeShakespeare(text) {
  const alphabet = corpus.translit
    .map((spelling, index) => ({ spelling, index }))
    .sort((a, b) => b.spelling.length - a.spelling.length);
  const words = text
    .toUpperCase()
    .replace(/QU/g, "CW")
    .replace(/V/g, "U")
    .replace(/[KQ]/g, "C")
    .replace(/Z/g, "S")
    .match(/[A-Z]+/g) || [];
  const output = [];
  for (const word of words) {
    for (let offset = 0; offset < word.length;) {
      if (word.startsWith("ING", offset)) {
        output.push(21);
        offset += 3;
      } else if (word.startsWith("IO", offset)) {
        output.push(27);
        offset += 2;
      } else {
        const match = alphabet.find((item) => word.startsWith(item.spelling, offset));
        if (!match) throw new Error("Unmapped Shakespeare spelling: " + word.slice(offset));
        output.push(match.index);
        offset += match.spelling.length;
      }
    }
  }
  return output;
}

const originalStats = collisionStats(original);
const histogram = {};
for (const count of originalStats.perColumn) {
  histogram[count] = (histogram[count] || 0) + 1;
}

// Every column receives one common affine bijection across all seven tracks.
const affinePlant = original.map((tape) => tape.slice());
for (let column = 0; column < WIDTH; column += 1) {
  const slope = ((7 * column + 3) % 28) + 1;
  const translation = (11 * column + 4) % 29;
  for (let track = 0; track < TRACKS; track += 1) {
    affinePlant[track][column] = (slope * affinePlant[track][column] + translation) % 29;
  }
}
const affinePlantStats = collisionStats(affinePlant);
assert.equal(affinePlantStats.total, originalStats.total);
assert.deepEqual(affinePlantStats.perColumn, originalStats.perColumn);

const pool = native.sections
  .map((section) => [
    section.name,
    Array.from(section.source_text, (rune) => runeIndex.get(rune)).filter((value) => value !== undefined),
  ])
  .filter(([, tape]) => tape.length >= WIDTH);
assert.equal(pool.length, 6, "the pinned solved-Cicada control pool changed");

const shakespeare = encodeShakespeare(shakespeareText);
assert.equal(shakespeare.length, 217106, "pinned Shakespeare GP29 length changed");

let seed = 3545;
function randomInt(limit) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed / 4294967296) * limit);
}

// Each mixed control uses one independently sampled segment from each of the
// six solved-Cicada sections plus one independently sampled Shakespeare segment.
const mixedNativeControls = [];
for (let sample = 0; sample < CONTROL_COUNT; sample += 1) {
  const tapes = pool.map(([, source]) => {
    const start = randomInt(source.length - WIDTH + 1);
    return source.slice(start, start + WIDTH);
  });
  const shakespeareStart = randomInt(shakespeare.length - WIDTH + 1);
  tapes.push(shakespeare.slice(shakespeareStart, shakespeareStart + WIDTH));
  mixedNativeControls.push(collisionStats(tapes).total);
}

// Exhaust every possible contiguous seven-page (7 * 137 rune) Shakespeare window.
function contiguousCollisionCount(source, start) {
  let total = 0;
  for (let column = 0; column < WIDTH; column += 1) {
    const position = start + column;
    const x0 = source[position];
    const x1 = source[position + WIDTH];
    const x2 = source[position + 2 * WIDTH];
    const x3 = source[position + 3 * WIDTH];
    const x4 = source[position + 4 * WIDTH];
    const x5 = source[position + 5 * WIDTH];
    const x6 = source[position + 6 * WIDTH];
    total +=
      (x0 === x1) + (x0 === x2) + (x0 === x3) + (x0 === x4) + (x0 === x5) + (x0 === x6) +
      (x1 === x2) + (x1 === x3) + (x1 === x4) + (x1 === x5) + (x1 === x6) +
      (x2 === x3) + (x2 === x4) + (x2 === x5) + (x2 === x6) +
      (x3 === x4) + (x3 === x5) + (x3 === x6) +
      (x4 === x5) + (x4 === x6) +
      (x5 === x6);
  }
  return total;
}

const contiguousWindowCount = shakespeare.length - TRACKS * WIDTH + 1;
const contiguousShakespeare = new Uint16Array(contiguousWindowCount);
for (let start = 0; start < contiguousWindowCount; start += 1) {
  contiguousShakespeare[start] = contiguousCollisionCount(shakespeare, start);
}

// Uniform controls use the same deterministic PRNG after the mixed controls.
const uniformControls = [];
for (let sample = 0; sample < CONTROL_COUNT; sample += 1) {
  const tapes = Array.from({ length: TRACKS }, () =>
    Array.from({ length: WIDTH }, () => randomInt(29))
  );
  uniformControls.push(collisionStats(tapes).total);
}

const result = {
  seed: 3545,
  model: "C[j,i] = a[i] * P[j,i] + b[i] mod 29; one common nonzero affine map across seven tracks per column",
  frozenAlignment: {
    physicalPages: [8, 9, 10, 11, 12, 13, 14],
    startOffsets: [12, 0, 0, 0, 0, 0, 0],
    width: WIDTH,
  },
  original: {
    collisionCount: originalStats.total,
    perColumnCollisionHistogram: histogram,
  },
  affinePlant: {
    collisionCount: affinePlantStats.total,
    perColumnVectorPreserved: true,
  },
  mixedNativeControls: summarize(mixedNativeControls),
  contiguousShakespeare: {
    gp29Runes: shakespeare.length,
    windows: contiguousWindowCount,
    ...summarize(contiguousShakespeare),
  },
  uniformControls: summarize(uniformControls),
  inputs: [
    ["resources/liber-primus/lp2-corpus.json", "054f2a0f780b7d46901acbe3d9bf4f0ac1801165"],
    ["resources/external/relikd-solved-gp29-native-v1.json", "1b064ef6d85819b7d96adaff31a82d1ec551598f"],
    ["resources/control/shakespeare_first300k.txt", "94c677ad9dd50771c6670e0c4e4dad9052b46d85"],
  ],
};
assert.equal(result.original.collisionCount, 100);
assert.equal(result.mixedNativeControls.min, 122);
assert.equal(result.mixedNativeControls.atOrBelowOriginal, 0);
assert.equal(result.contiguousShakespeare.min, 115);
assert.equal(result.contiguousShakespeare.atOrBelowOriginal, 0);
assert.equal(result.uniformControls.median, 99);
console.log(JSON.stringify(result, null, 2));
