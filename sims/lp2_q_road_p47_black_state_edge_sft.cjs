"use strict";

/**
 * SFT: transfer the frozen Q/table source-length ROAD rule onto the
 * independently selected p47 black body and charge the full adjacent-word
 * corpus.
 *
 * Run:
 *   node sims/lp2_q_road_p47_black_state_edge_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

const MOD = 29;
const ORDER = 840;
const mod = (value) => ((value % MOD) + MOD) % MOD;

/**
 * Parse complete source-aware words. Printed line/page wrapping is transparent;
 * punctuation terminates a word. p50 is nonrunic and splits the two tapes.
 * @param {number[]} pages
 * @param {string} tape
 */
function seamWords(pages, tape) {
  const words = [];
  let current = [];
  let first = null;

  function flush() {
    if (!current.length) return;
    words.push({ values: current.slice(), first, tape });
    current = [];
    first = null;
  }

  for (const page of pages) {
    const segment = parts[page >= 51 ? page - 1 : page] ?? "";
    const source = corpus.pages.find((entry) => entry.page === page).indices;
    let offset = 0;

    for (const char of segment) {
      const value = runeIndex.get(char);
      if (value !== undefined) {
        assert.equal(source[offset], value, `transcription mismatch p${page}:${offset}`);
        if (!current.length) first = { page, local: offset };
        current.push(value);
        offset += 1;
      } else if (char === "/" || /\s/u.test(char)) {
        // Printed wrapping remains inside the word.
      } else {
        flush();
      }
    }
    assert.equal(offset, source.length, `page length mismatch p${page}`);
  }
  flush();
  return words;
}

const tapes = [
  seamWords(Array.from({ length: 50 }, (_, index) => index), "p0-49"),
  seamWords([51, 52, 53, 54, 55], "p51-55"),
];
assert.deepEqual(tapes.map((tape) => tape.length), [2712, 184]);

/** @param {[number, number]} x @param {[number, number]} y */
function multiply(x, y) {
  return [
    mod(x[0] * y[0] + 8 * x[1] * y[1]),
    mod(x[0] * y[1] + x[1] * y[0] + 3 * x[1] * y[1]),
  ];
}

/** @param {number[]} values */
function evaluate(values) {
  let total = [0, 0];
  let power = [1, 0];
  for (const coefficient of values) {
    total = [
      mod(total[0] + coefficient * power[0]),
      mod(total[1] + coefficient * power[1]),
    ];
    power = multiply(power, [0, 1]);
  }
  return total;
}

const Q = [17, 24];
const dlog = new Map();
let fieldState = [1, 0];
for (let exponent = 0; exponent < ORDER; exponent += 1) {
  dlog.set(fieldState.join(","), exponent);
  fieldState = multiply(fieldState, Q);
}
assert.deepEqual(fieldState, [1, 0]);

const tokens = grid.pages.flatMap((page) => page.tokens);
const alphabet = grid.alphabet;

/** @param {string} token */
function tokenValue(token) {
  const high = alphabet.indexOf(token[0]);
  const low = alphabet.indexOf(token[1]);
  assert.ok(high >= 0 && low >= 0);
  return high * 60 + low;
}

/** @param {number} exponent */
function nextState(exponent) {
  const address = exponent % MOD;
  return ((exponent + tokenValue(tokens[address])) % ORDER + ORDER) % ORDER;
}

/** @param {number} exponent @param {number} steps */
function advance(exponent, steps) {
  for (let step = 0; step < steps; step += 1) exponent = nextState(exponent);
  return exponent;
}

/** @param {number} exponent @param {number} steps */
function pathFrom(exponent, steps) {
  const path0 = [exponent];
  for (let step = 0; step < steps; step += 1) {
    exponent = nextState(exponent);
    path0.push(exponent);
  }
  return path0;
}

/** @param {number[]} values */
function descriptor(values) {
  return [
    values.length,
    mod(values.reduce((sum, value) => sum + value, 0)),
    values.reduce((product, value) => mod(product * value), 1),
  ];
}

/** @param {number[]} left @param {number[]} right */
function cross(left, right) {
  return [
    mod(left[1] * right[2] - left[2] * right[1]),
    mod(left[2] * right[0] - left[0] * right[2]),
    mod(left[0] * right[1] - left[1] * right[0]),
  ];
}

/** @param {number[]} value @param {number[]} target */
function projectivelyEqual(value, target) {
  if (value.every((entry) => entry === 0)) return false;
  for (let scalar = 1; scalar < MOD; scalar += 1) {
    if (value.every((entry, index) => entry === mod(scalar * target[index]))) return true;
  }
  return false;
}

const pairs = [];
for (const tape of tapes) {
  for (let index = 0; index + 1 < tape.length; index += 1) {
    const left = tape[index];
    const right = tape[index + 1];
    const leftState = dlog.get(evaluate(left.values).join(","));
    const rightState = dlog.get(evaluate(right.values).join(","));
    const leftDescriptor = descriptor(left.values);
    const rightDescriptor = descriptor(right.values);
    pairs.push({
      left,
      right,
      leftState,
      rightState,
      leftDescriptor,
      rightDescriptor,
      cross: cross(leftDescriptor, rightDescriptor),
      qEdge: leftState !== undefined
        && rightState !== undefined
        && advance(leftState, left.values.length) === rightState,
    });
  }
}
assert.equal(pairs.length, 2894);

const qEdges = pairs.filter((pair) => pair.qEdge);
assert.equal(qEdges.length, 6);
assert.deepEqual(
  qEdges.map((pair) => [
    pair.left.first.page,
    pair.left.first.local,
    pair.right.first.page,
    pair.right.first.local,
  ]),
  [
    [12, 250, 12, 254],
    [27, 28, 27, 31],
    [41, 122, 41, 130],
    [47, 38, 47, 42],
    [52, 34, 52, 38],
    [55, 70, 55, 73],
  ],
);

const p47 = qEdges.find((pair) => pair.left.first.page === 47);
assert.ok(p47);
assert.deepEqual(p47.left.values, [1, 3, 15, 4]);
assert.deepEqual(p47.right.values, [7, 25]);
assert.equal(p47.leftState, 690);
assert.equal(p47.rightState, 335);
assert.deepEqual(pathFrom(p47.leftState, p47.left.values.length), [690, 777, 24, 133, 335]);

const DH = { p: 23, g: 5, a: 6, b: 15, A: 8, B: 19, K: 2, e: 3, q: 4, F: 0 };
assert.deepEqual(p47.leftDescriptor, [DH.q, DH.p, DH.a]);
assert.deepEqual(p47.rightDescriptor, [DH.K, DH.e, 1]);

const columnwiseH = p47.leftDescriptor.flatMap((value, index) => [
  mod(value - p47.rightDescriptor[index]),
  mod(value + p47.rightDescriptor[index]),
]);
assert.deepEqual(columnwiseH, [
  DH.K, DH.a,
  mod(DH.q * DH.g), mod(-DH.e),
  DH.g, mod(DH.g + DH.K),
]);

const packetHits = pairs.filter((pair) =>
  pair.leftDescriptor.join(",") === p47.leftDescriptor.join(",")
  && pair.rightDescriptor.join(",") === p47.rightDescriptor.join(","));
assert.deepEqual(
  packetHits.map((pair) => [pair.left.first.page, pair.left.first.local]),
  [[47, 38]],
);

const targetCross = [DH.g, DH.A, mod(-DH.g)];
assert.deepEqual(p47.cross, targetCross);
const exactCrossHits = pairs.filter((pair) => pair.cross.join(",") === targetCross.join(","));
assert.deepEqual(
  exactCrossHits.map((pair) => [pair.left.first.page, pair.left.first.local]),
  [[47, 38]],
);

const projectiveCrossHits = pairs.filter((pair) => projectivelyEqual(pair.cross, targetCross));
assert.deepEqual(
  projectiveCrossHits.map((pair) => [pair.left.first.page, pair.left.first.local]),
  [[13, 225], [20, 183], [38, 89], [47, 38]],
);
assert.deepEqual(
  qEdges.filter((pair) => projectivelyEqual(pair.cross, targetCross))
    .map((pair) => [pair.left.first.page, pair.left.first.local]),
  [[47, 38]],
);

console.log(JSON.stringify({
  schema: "lp2-q-road-p47-black-state-edge-v1",
  classification:
    "held-out Q/ROAD transfer onto independently selected p47 black text; exact state packet, no plaintext",
  corpus: {
    completeWords: tapes.map((tape) => tape.length),
    adjacentPairs: pairs.length,
    qRoadOwnLengthEdges: qEdges.map((pair) => ({
      from: pair.left.first,
      to: pair.right.first,
      descriptors: [pair.leftDescriptor, pair.rightDescriptor],
    })),
  },
  p47: {
    from: { ...p47.left.first, values: p47.left.values, qState: p47.leftState },
    to: { ...p47.right.first, values: p47.right.values, qState: p47.rightState },
    roadPath: pathFrom(p47.leftState, p47.left.values.length),
    descriptors: [p47.leftDescriptor, p47.rightDescriptor],
    stateLabels: [["q", "p", "a"], ["K", "e", "1"]],
    columnwiseH,
    columnwiseHLabels: ["K", "a", "qg", "-e", "g", "g+K"],
    cross: p47.cross,
    crossLabels: ["g", "A", "-g"],
  },
  charge: {
    exactDescriptorPacketHits: packetHits.length,
    exactCrossHits: exactCrossHits.length,
    projectiveCrossHits: projectiveCrossHits.length,
    qEdgeProjectiveCrossHits: 1,
  },
  limitation:
    "The frozen Q/ROAD edge is prospective on p47 and the descriptor packet is target-blind. DH labels and the cross-product interpretation are post-read algebraic classification; no unknown plaintext or authored body-cipher inverse is claimed.",
}, null, 2));
