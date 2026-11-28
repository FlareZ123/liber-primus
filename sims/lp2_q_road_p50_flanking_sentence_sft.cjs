"use strict";

/**
 * Follow-up to Director #3476: test the already frozen complete p50-flanking
 * sentence windows under the independently selected source-length Q/table ROAD
 * grammar.
 *
 * Run:
 *   node sims/lp2_q_road_p50_flanking_sentence_sft.cjs
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) =>
  fs.readFileSync(path.join(ROOT, relative), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");

const MOD = 29;
const ORDER = 840;
const mod = (value) => ((value % MOD) + MOD) % MOD;
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

const signedWords = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) =>
    !["BEGIN", "PGP", "SIGNED", "MESSAGE", "Hash", "SHA"].includes(word))
  .map((word) => word.toUpperCase());

assert.equal(signedWords[17], "THE");
assert.equal(signedWords[13], "WAY");
assert.equal(signedWords[28], "THE");
assert.equal(signedWords[29], "DIRECTION");

/** @param {[number,number]} left @param {[number,number]} right */
function multiply(left, right) {
  return [
    mod(left[0] * right[0] + 8 * left[1] * right[1]),
    mod(
      left[0] * right[1] +
      left[1] * right[0] +
      3 * left[1] * right[1],
    ),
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

const dlog = new Map();
let qState = [1, 0];
for (let exponent = 0; exponent < ORDER; exponent += 1) {
  dlog.set(qState.join(","), exponent);
  qState = multiply(qState, [17, 24]);
}
assert.deepEqual(qState, [1, 0]);

const parts = transcription.split(/^\s*%\s*$/m);

/** @param {number} page */
function pageText(page) {
  if (page === 50) return "";
  return parts[page < 50 ? page : page - 1].replace(/[\/\r\n]/g, "");
}

const p48 = pageText(48);
const p49 = pageText(49);
const p51 = pageText(51);
const p52 = pageText(52);

const preText =
  p48.slice(p48.lastIndexOf(".") + 1) +
  p49.slice(0, p49.lastIndexOf(".") + 1);
const postText =
  p51 +
  p52.slice(0, p52.indexOf(".") + 1);

/** @param {string} text */
function windowWords(text) {
  const words = [];
  let current = [];
  const flush = () => {
    if (!current.length) return;
    words.push(current.slice());
    current = [];
  };
  for (const character of text) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      current.push(value);
    } else if (/\s/u.test(character) || character === "/") {
      continue;
    } else {
      flush();
    }
  }
  flush();
  return words;
}

const preWords = windowWords(preText);
const postWords = windowWords(postText);

assert.equal(preWords.length, 33);
assert.equal(preWords.reduce((sum, word) => sum + word.length, 0), 138);
assert.equal(postWords.length, 40);
assert.equal(postWords.reduce((sum, word) => sum + word.length, 0), 170);

const tokens = grid.pages.flatMap((page) => page.tokens);
const alphabet60 = grid.alphabet;
const alphabet59 = alphabet60.replace("f", "");

/**
 * @param {string} token
 * @param {string} alphabet
 * @param {number} radix
 */
function tokenValue(token, alphabet, radix) {
  const high = alphabet.indexOf(token[0]);
  const low = alphabet.indexOf(token[1]);
  if (high < 0 || low < 0) return null;
  return high * radix + low;
}

/**
 * @param {number} exponent
 * @param {number} steps
 * @param {number} radix
 * @param {string} alphabet
 * @param {0|1} origin
 * @param {1|-1} sign
 */
function advance(exponent, steps, radix, alphabet, origin, sign) {
  for (let step = 0; step < steps; step += 1) {
    const address = exponent % MOD + origin;
    const direction = tokenValue(tokens[address], alphabet, radix);
    if (direction === null) return null;
    exponent = ((exponent + sign * direction) % ORDER + ORDER) % ORDER;
  }
  return exponent;
}

/**
 * @param {string} name
 * @param {number[][]} words
 */
function chargeWindow(name, words) {
  const results = [];
  for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
    for (const origin of /** @type {const} */ ([0, 1])) {
      for (const sign of /** @type {const} */ ([1, -1])) {
        const hits = [];
        for (let index = 0; index + 1 < words.length; index += 1) {
          const firstExponent = dlog.get(evaluate(words[index]).join(","));
          const secondExponent = dlog.get(
            evaluate(words[index + 1]).join(","),
          );
          if (firstExponent === undefined || secondExponent === undefined) {
            continue;
          }
          if (
            advance(
              firstExponent,
              words[index].length,
              radix,
              alphabet,
              origin,
              sign,
            ) !== secondExponent
          ) {
            continue;
          }
          const coordinate = [
            Math.floor(secondExponent / MOD),
            secondExponent % MOD,
          ];
          hits.push({
            word_pair: [index, index + 1],
            first_values: words[index],
            second_values: words[index + 1],
            first_length: words[index].length,
            first_exponent: firstExponent,
            second_exponent: secondExponent,
            coordinate,
            signed_words: coordinate.map((value) => signedWords[value]),
          });
        }
        results.push({
          name,
          radix,
          address_origin: origin,
          direction: sign === 1 ? "forward" : "backward",
          hits,
        });
      }
    }
  }
  return results;
}

const preCharge = chargeWindow("pretable", preWords);
const postCharge = chargeWindow("posttable", postWords);
assert.equal(preCharge.flatMap((entry) => entry.hits).length, 0);

const postHits = postCharge.flatMap((entry) =>
  entry.hits.map((hit) => ({
    radix: entry.radix,
    address_origin: entry.address_origin,
    direction: entry.direction,
    ...hit,
  })));
assert.deepEqual(postHits, [{
  radix: 60,
  address_origin: 0,
  direction: "forward",
  word_pair: [28, 29],
  first_values: [2, 26, 20, 14],
  second_values: [28, 13, 25, 0, 24],
  first_length: 4,
  first_exponent: 20,
  second_exponent: 506,
  coordinate: [17, 13],
  signed_words: ["THE", "WAY"],
}]);

// Reconstruct the physical p52 word offsets independently of the sentence
// concatenation. The unique posttable edge lies wholly inside p52 before its
// first full stop at local offset78.
const rawP52 = parts[51];
const p52Words = [];
let local = 0;
let current = [];
let start = null;
const flushP52 = () => {
  if (!current.length) return;
  p52Words.push({ start, values: current.slice() });
  current = [];
  start = null;
};
for (const character of rawP52) {
  const value = runeIndex.get(character);
  if (value !== undefined) {
    if (start === null) start = local;
    current.push(value);
    local += 1;
  } else if (character === "/" || /\s/u.test(character)) {
    continue;
  } else {
    flushP52();
  }
}
flushP52();
assert.equal(local, 263);

const p52First = p52Words.find((word) => word.start === 34);
const p52Second = p52Words.find((word) => word.start === 38);
assert.deepEqual(p52First && p52First.values, [2, 26, 20, 14]);
assert.deepEqual(p52Second && p52Second.values, [28, 13, 25, 0, 24]);
assert.ok(38 < 78);


/** @param {number[]} values */
function descriptor(values) {
  let sum = 0;
  let product = 1;
  for (const value of values) {
    sum = (sum + value) % MOD;
    product = (product * value) % MOD;
  }
  return [values.length, sum, product];
}

assert.deepEqual(descriptor(p52First.values), [4, 4, 2]);
assert.deepEqual(descriptor(p52Second.values), [5, 3, 0]);

// Independent source-aware corpus control for the elementary
// (printed length, GP0 sum, GP0 product) descriptor grammar. Preserve ordinary
// page seams; p50 is nonrunic and separates the two unknown-rune tapes.
/**
 * @param {number[]} pages
 */
function completeWordsAcrossPages(pages) {
  const words = [];
  let current = [];
  let first = null;
  const flush = () => {
    if (!current.length) return;
    words.push({ values: current.slice(), first });
    current = [];
    first = null;
  };
  for (const page of pages) {
    const segment = parts[page >= 51 ? page - 1 : page];
    let local = 0;
    for (const character of segment) {
      const value = runeIndex.get(character);
      if (value !== undefined) {
        if (!current.length) first = { page, local };
        current.push(value);
        local += 1;
      } else if (character === "/" || /\\s/u.test(character)) {
        continue;
      } else {
        flush();
      }
    }
  }
  flush();
  return words;
}

const sourceTapes = [
  completeWordsAcrossPages(Array.from({ length: 50 }, (_, index) => index)),
  completeWordsAcrossPages([51, 52, 53, 54, 55]),
];
assert.deepEqual(sourceTapes.map((tape) => tape.length), [2712, 184]);

const descriptorA = [4, 4, 2];
const descriptorB = [5, 3, 0];
const sameDescriptor = (left, right) =>
  left.length === right.length &&
  left.every((value, index) => value === right[index]);

const descriptorAHits = sourceTapes.flat().filter((word) =>
  sameDescriptor(descriptor(word.values), descriptorA));
assert.deepEqual(
  descriptorAHits.map((word) => word.first),
  [{ page: 52, local: 34 }],
);

const descriptorBHits = sourceTapes.flat().filter((word) =>
  sameDescriptor(descriptor(word.values), descriptorB));
assert.deepEqual(
  descriptorBHits.map((word) => word.first),
  [
    { page: 11, local: 168 },
    { page: 20, local: 39 },
    { page: 40, local: 171 },
    { page: 52, local: 38 },
  ],
);

const descriptorPairHits = [];
for (const tape of sourceTapes) {
  for (let index = 0; index + 1 < tape.length; index += 1) {
    if (
      sameDescriptor(descriptor(tape[index].values), descriptorA) &&
      sameDescriptor(descriptor(tape[index + 1].values), descriptorB)
    ) {
      descriptorPairHits.push({
        first: tape[index].first,
        second: tape[index + 1].first,
      });
    }
  }
}
assert.deepEqual(descriptorPairHits, [{
  first: { page: 52, local: 34 },
  second: { page: 52, local: 38 },
}]);

// Post-selection algebraic observation only: arranging the two already fixed
// descriptors as rows of a 2x3 matrix gives ordered 2x2 minors [-A,B,p] for
// the independently authenticated DH23 tuple. No source instruction selecting
// minors is claimed.
const minors = [
  mod(descriptorA[0] * descriptorB[1] - descriptorA[1] * descriptorB[0]),
  mod(descriptorA[0] * descriptorB[2] - descriptorA[2] * descriptorB[0]),
  mod(descriptorA[1] * descriptorB[2] - descriptorA[2] * descriptorB[1]),
];
assert.deepEqual(minors, [21, 19, 23]);

let traceState = 20;
const trace = [];
for (let step = 0; step < 4; step += 1) {
  const address = traceState % MOD;
  const value = grid.bytes[address];
  const next = (traceState + value) % ORDER;
  trace.push({
    step: step + 1,
    state: traceState,
    coordinate: [Math.floor(traceState / MOD), traceState % MOD],
    address,
    token: tokens[address],
    value,
    next,
  });
  traceState = next;
}
assert.equal(traceState, 506);

const output = {
  classification:
    "positive source-selected structural hit on the pre-frozen p50 posttable sentence; not plaintext recovery",
  frozen_windows: {
    pretable: { runes: 138, words: 33, family_hits: 0 },
    posttable: { runes: 170, words: 40, family_hits: postHits.length },
  },
  unique_hit: {
    ...postHits[0],
    physical_page: 52,
    physical_offsets: [34, 38],
    p52_first_full_stop: 78,
    source_pair_ordinal_words: [
      signedWords[postHits[0].word_pair[0]],
      signedWords[postHits[0].word_pair[1]],
    ],
    descriptors: {
      first: descriptorA,
      second: descriptorB,
      first_descriptor_corpus_hits: descriptorAHits.map((word) => word.first),
      second_descriptor_corpus_hits: descriptorBHits.map((word) => word.first),
      adjacent_pair_hits: descriptorPairHits,
      post_selection_2x2_minors: minors,
    },
    trace,
  },
  evidence_boundary:
    "The 138/170-rune punctuation windows were frozen for Director #3476 before the source-length ROAD grammar was found. The operation and canonical base60/zero/forward presentation were selected independently by p15/p6 and the held-out p27/p55 bookend. The semantic readout THE WAY was inspected only after the exact family charge. This is a navigation/state cross-lock, not decrypted body prose.",
};

const json = JSON.stringify(output, null, 2);
console.log(json);
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(
    path.join(process.env.RUNNER_TEMP, "source-test-output.json"),
    json,
  );
}
