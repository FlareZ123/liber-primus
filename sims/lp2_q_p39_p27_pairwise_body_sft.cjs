#!/usr/bin/env node
"use strict";

/**
 * Frozen original-input test for Director issue #3482.
 *
 * Tests the smallest length-preserving GF(29^2) body cipher licensed by the
 * independently reconstructed Q scalar: multiply adjacent ciphertext pairs by
 * Q or Q^-1 in the p3 field u^2 = 3u + 8. The finite presentation family is
 * scalar direction x start parity x traversal direction (8 total).
 *
 * Source-selected receivers are fixed before scoring:
 *   p39: black suffix immediately after red119 closes at rune122 (118 runes)
 *   p27: black body immediately after red19/red13 header at rune19 (215 runes)
 *
 * The p39 receiver selects a presentation by a GP-native tetragram score;
 * p27 is held out from presentation selection. All variants must exactly replay
 * their source ciphertext and pass solved-native synthetic round-trip controls.
 *
 * Run: node sims/lp2_q_p39_p27_pairwise_body_sft.cjs
 */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const gp = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const solved = JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const controlTexts = [
  read("resources/control/shakespeare_first300k.txt"),
  read("resources/control/gibran_prophet_58585.txt"),
  read("resources/control/emerson_essays_2944.txt"),
];

const M = 29;
const mod = (x) => ((x % M) + M) % M;
const page = (n) => gp.pages.find((p) => p.page === n).indices;
const translit = (a) => a.map((x) => gp.translit[x]).join("");

/** @param {[number, number]} x @param {[number, number]} y */
function mul(x, y) {
  const [a, b] = x;
  const [c, d] = y;
  return [mod(a * c + 8 * b * d), mod(a * d + b * c + 3 * b * d)];
}

/** @param {[number, number]} x */
function inverse(x) {
  for (let a = 0; a < M; a++) {
    for (let b = 0; b < M; b++) {
      if (a === 0 && b === 0) continue;
      if (mul(x, [a, b]).every((v, i) => v === [1, 0][i])) return [a, b];
    }
  }
  throw new Error("noninvertible field element");
}

/**
 * Apply the frozen pairwise field multiplication presentation.
 * Unpaired endpoint runes are carried unchanged, so the map is length-preserving.
 * @param {number[]} input
 * @param {[number, number]} scalar
 * @param {0|1} parity
 * @param {boolean} reverse
 */
function transform(input, scalar, parity, reverse) {
  const source = reverse ? [...input].reverse() : [...input];
  const output = [...source];
  for (let i = parity; i + 1 < source.length; i += 2) {
    const z = mul(scalar, [source[i], source[i + 1]]);
    output[i] = z[0];
    output[i + 1] = z[1];
  }
  return reverse ? output.reverse() : output;
}

function iocNumerator(a) {
  const h = Array(M).fill(0);
  for (const x of a) h[x]++;
  return h.reduce((s, v) => s + v * (v - 1), 0);
}

function ioc(a) {
  return iocNumerator(a) / (a.length * (a.length - 1));
}

const runeIndex = new Map(gp.runes.map((r, i) => [r, i]));
const solvedNative = solved.sections.map((s) => ({
  name: s.name,
  values: [...s.source_text].filter((ch) => runeIndex.has(ch)).map((ch) => runeIndex.get(ch)),
}));

function solvedWindowFloor(length) {
  let count = 0;
  let minNumerator = Infinity;
  let minSection = null;
  let minStart = null;
  for (const section of solvedNative) {
    for (let start = 0; start + length <= section.values.length; start++) {
      count++;
      const n = iocNumerator(section.values.slice(start, start + length));
      if (n < minNumerator) {
        minNumerator = n;
        minSection = section.name;
        minStart = start;
      }
    }
  }
  return {
    count,
    minNumerator,
    minIoc: minNumerator / (length * (length - 1)),
    minSection,
    minStart,
  };
}

// GP-native word tokenizer matching the project's existing control convention.
const tokens = gp.translit.map((s, i) => ({ s, i })).sort((a, b) => b.s.length - a.s.length);
function controlWords(text) {
  const out = [];
  for (let word of text.toUpperCase().match(/[A-Z]+/g) || []) {
    word = word.replace(/QU/g, "CW").replace(/V/g, "U").replace(/[KQ]/g, "C").replace(/Z/g, "S");
    const values = [];
    let valid = true;
    for (let j = 0; j < word.length;) {
      let token;
      if (word.startsWith("ING", j)) token = { s: "ING", i: 21 };
      else if (word.startsWith("IO", j)) token = { s: "IO", i: 27 };
      else token = tokens.find((t) => word.startsWith(t.s, j));
      if (!token) {
        valid = false;
        break;
      }
      values.push(token.i);
      j += token.s.length;
    }
    if (valid && values.length) out.push(values);
  }
  return out;
}

const controlWordSets = controlTexts.map(controlWords);
const tetraCounts = new Map();
const contextCounts = new Map();
const ALPHA = 0.15;
for (const words of controlWordSets) {
  const cut = Math.floor(words.length * 0.57);
  for (const word of words.slice(0, cut)) {
    for (let i = 0; i + 3 < word.length; i++) {
      const [a, b, c, d] = word.slice(i, i + 4);
      const key = ((a * M + b) * M + c) * M + d;
      const context = (a * M + b) * M + c;
      tetraCounts.set(key, (tetraCounts.get(key) || 0) + 1);
      contextCounts.set(context, (contextCounts.get(context) || 0) + 1);
    }
  }
}

function tetragramScore(values) {
  let score = 0;
  let n = 0;
  for (let i = 0; i + 3 < values.length; i++) {
    const [a, b, c, d] = values.slice(i, i + 4);
    const key = ((a * M + b) * M + c) * M + d;
    const context = (a * M + b) * M + c;
    score += Math.log(((tetraCounts.get(key) || 0) + ALPHA) /
      ((contextCounts.get(context) || 0) + ALPHA * M));
    n++;
  }
  return score / Math.max(n, 1);
}

const p27Ink = ink.pages.find((p) => p.page === 27);
const p39Ink = ink.pages.find((p) => p.page === 39);
assert.deepEqual(p27Ink.red_spans, [{
  start: 0,
  length: 19,
  runes: "ᛗᛈᚣᛚᛋᚩᚪᚫᚻᛚᛖᛇᛁᛗᛚᛚᛋᚳᛈ",
}]);
assert(p27Ink.large_punctuation.some((x) => x[0] === 19 && x[1] === 13 && x[2] === "red"));
assert(p39Ink.red_spans.some((x) => x.start === 119 && x.length === 3));
assert(p39Ink.large_punctuation.some((x) => x[0] === 122 && x[1] === 13 && x[2] === "red"));

const p39 = page(39).slice(122);
const p27 = page(27).slice(19);
assert.equal(p39.length, 118);
assert.equal(p27.length, 215);
assert.deepEqual(page(39).slice(132, 137), [19, 7, 10, 17, 23]);
assert.deepEqual(page(27).slice(31, 34), [17, 18, 10]);

const Q = [17, 24];
const Qinv = inverse(Q);
assert.deepEqual(Qinv, [22, 26]);
assert.deepEqual(mul(Q, Qinv), [1, 0]);

const solvedFloor39 = solvedWindowFloor(p39.length);
const solvedFloor27 = solvedWindowFloor(p27.length);
assert.deepEqual(
  [solvedFloor39.count, solvedFloor39.minNumerator, solvedFloor27.count, solvedFloor27.minNumerator],
  [2008, 676, 1513, 2464]
);

const falseWord = [0, 24, 20, 15, 18];
const scalarChoices = [
  { name: "Q", value: Q, inverse: Qinv },
  { name: "Qinv", value: Qinv, inverse: Q },
];
const variants = [];

for (const scalar of scalarChoices) {
  for (const parity of [0, 1]) {
    for (const reverse of [false, true]) {
      const decoded39 = transform(p39, scalar.value, parity, reverse);
      const decoded27 = transform(p27, scalar.value, parity, reverse);

      assert.deepEqual(transform(decoded39, scalar.inverse, parity, reverse), p39);
      assert.deepEqual(transform(decoded27, scalar.inverse, parity, reverse), p27);

      const native39 = solvedNative.find((s) => s.values.length >= p39.length).values.slice(0, p39.length);
      const native27 = solvedNative.find((s) => s.values.length >= p27.length).values.slice(0, p27.length);
      const planted39 = transform(native39, scalar.inverse, parity, reverse);
      const planted27 = transform(native27, scalar.inverse, parity, reverse);
      assert.deepEqual(transform(planted39, scalar.value, parity, reverse), native39);
      assert.deepEqual(transform(planted27, scalar.value, parity, reverse), native27);

      const ioc39 = ioc(decoded39);
      const ioc27 = ioc(decoded27);
      assert(ioc39 < solvedFloor39.minIoc);
      assert(ioc27 < solvedFloor27.minIoc);

      const falseReceiver = decoded39.slice(132 - 122, 137 - 122);
      variants.push({
        scalar: scalar.name,
        parity,
        direction: reverse ? "reverse" : "forward",
        p39: {
          tetragram: tetragramScore(decoded39),
          ioc: ioc39,
          first80: translit(decoded39.slice(0, 80)),
          typedFalseReceiver: {
            indices: falseReceiver,
            transliteration: translit(falseReceiver),
            equalsFALSE: falseReceiver.every((x, i) => x === falseWord[i]),
          },
        },
        p27Holdout: {
          tetragram: tetragramScore(decoded27),
          ioc: ioc27,
          first80: translit(decoded27.slice(0, 80)),
          selectedCell254Fragment: {
            indices: decoded27.slice(31 - 19, 34 - 19),
            transliteration: translit(decoded27.slice(31 - 19, 34 - 19)),
          },
        },
        exactForwardReplay: true,
        solvedNativePlantRoundTrip: true,
      });
    }
  }
}

variants.sort((a, b) => b.p39.tetragram - a.p39.tetragram);
const selected = variants[0];
assert.deepEqual(
  [selected.scalar, selected.parity, selected.direction],
  ["Q", 0, "forward"]
);
assert(!variants.some((v) => v.p39.typedFalseReceiver.equalsFALSE));

console.log(JSON.stringify({
  schema: "lp2-q-p39-p27-pairwise-body-gate-v1",
  source: {
    field: "GF(29^2), u^2=3u+8",
    Q,
    Qinv,
    p39Receiver: { start: 122, length: p39.length, reason: "black suffix after red119/red13 close" },
    p27Holdout: { start: 19, length: p27.length, reason: "black body after red19/red13 header" },
    p39TypedFalseReceiver: { start: 132, endExclusive: 137, ciphertext: page(39).slice(132, 137) },
    p27Cell254Fragment: { start: 31, endExclusive: 34, ciphertext: page(27).slice(31, 34) },
  },
  finiteFamily: "Q or Q^-1 x parity0/1 x forward/reverse traversal = 8 presentations; no offsets, rotations, exponents, constants, F masks, page resets, or beam search",
  controls: {
    solvedNative118: solvedFloor39,
    solvedNative215: solvedFloor27,
  },
  selector: {
    rule: "maximize p39 GP-native tetragram score only; p27 is untouched holdout",
    selected: [selected.scalar, selected.parity, selected.direction],
  },
  variants,
  decision: "NEGATIVE: every direct pairwise Q/Q^-1 original inverse has IoC below every same-length authenticated solved-native GP window; the p39-selected presentation does not generalize to p27, and no variant recovers the prospectively typed p39 FALSE word. Close this direct additive-free GF(29^2) body-cipher family on the p39/p27 source-boundary receivers.",
}, null, 2));
