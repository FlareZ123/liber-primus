"use strict";

/**
 * Prospective holdout for the source-visible length = Q/table ROAD-step grammar.
 *
 * Upstream work selected physical p12 from the independently fixed Q-tail
 * output [12,2] = THE/PATH before this test was opened. This SFT asks whether
 * p12 contains an adjacent complete-word edge under the already frozen
 * visible-length ROAD rule, and charges the complete eight-presentation family
 * over every evaluable adjacent complete-word pair before interpreting output.
 *
 * Run:
 *   node sims/lp2_q_road_p12_path_to_road_sft.cjs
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

const signedWords = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) =>
    !["BEGIN", "PGP", "SIGNED", "MESSAGE", "Hash", "SHA"].includes(word))
  .map((word) => word.toUpperCase());

assert.equal(signedWords.length, 43);
assert.equal(signedWords[12], "THE");
assert.equal(signedWords[23], "ROAD");

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

/** @param {[number, number]} left @param {[number, number]} right */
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

const Q = [17, 24];
const dlog = new Map();
let qState = [1, 0];
for (let exponent = 0; exponent < ORDER; exponent += 1) {
  dlog.set(qState.join(","), exponent);
  qState = multiply(qState, Q);
}
assert.deepEqual(qState, [1, 0]);

const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

/**
 * Preserve complete printed words across ordinary page seams. P50 is nonrunic
 * and therefore separates the p0..49 and p51..55 tapes.
 * @param {number[]} pages
 * @param {string} tape
 */
function seamWords(pages, tape) {
  const words = [];
  let current = [];
  let first = null;

  const flush = () => {
    if (!current.length) return;
    words.push({ values: current.slice(), first, tape });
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
      } else if (character === "/" || /\s/u.test(character)) {
        continue;
      } else {
        flush();
      }
    }
    const source = corpus.pages.find((candidate) => candidate.page === page);
    assert.ok(source);
    assert.equal(local, source.indices.length);
  }
  flush();
  return words;
}

const tapes = [
  seamWords(Array.from({ length: 50 }, (_, index) => index), "p0-49"),
  seamWords([51, 52, 53, 54, 55], "p51-55"),
];
assert.deepEqual(tapes.map((tape) => tape.length), [2712, 184]);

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

const hits = [];
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const origin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      for (const tape of tapes) {
        for (let index = 0; index + 1 < tape.length; index += 1) {
          const first = tape[index];
          const second = tape[index + 1];
          const firstExponent = dlog.get(evaluate(first.values).join(","));
          const secondExponent = dlog.get(evaluate(second.values).join(","));
          if (firstExponent === undefined || secondExponent === undefined) {
            continue;
          }
          const destination = advance(
            firstExponent,
            first.values.length,
            radix,
            alphabet,
            origin,
            sign,
          );
          if (destination !== secondExponent) continue;

          const coordinate = [
            Math.floor(secondExponent / MOD),
            secondExponent % MOD,
          ];
          const page = first.first.page;
          hits.push({
            radix,
            address_origin: origin,
            direction: sign === 1 ? "forward" : "backward",
            page,
            first_offset: first.first.local,
            second_offset: second.first.local,
            first_length: first.values.length,
            first_values: first.values,
            second_values: second.values,
            first_exponent: firstExponent,
            second_exponent: secondExponent,
            destination_coordinate: coordinate,
            destination_words: coordinate.map((value) => signedWords[value]),
            page_road_lock:
              page < MOD &&
              coordinate[0] === page &&
              coordinate[1] === 23,
          });
        }
      }
    }
  }
}

assert.equal(hits.length, 24);

const pageRoadLocks = hits.filter((hit) => hit.page_road_lock);
assert.deepEqual(pageRoadLocks, [{
  radix: 60,
  address_origin: 0,
  direction: "forward",
  page: 12,
  first_offset: 250,
  second_offset: 254,
  first_length: 4,
  first_values: [0, 9, 27, 5],
  second_values: [15, 22, 7],
  first_exponent: 762,
  second_exponent: 371,
  destination_coordinate: [12, 23],
  destination_words: ["THE", "ROAD"],
  page_road_lock: true,
}]);

const p12Hits = hits.filter((hit) => hit.page === 12);
assert.deepEqual(p12Hits, pageRoadLocks);

const p2Hits = hits.filter((hit) => hit.page === 2);
assert.deepEqual(p2Hits, []);

const canonicalHits = hits.filter((hit) =>
  hit.radix === 60 &&
  hit.address_origin === 0 &&
  hit.direction === "forward");
assert.equal(canonicalHits.length, 6);
assert.deepEqual(
  canonicalHits.map((hit) => [
    hit.page,
    hit.first_offset,
    hit.second_offset,
    hit.first_length,
    hit.destination_coordinate,
  ]),
  [
    [12, 250, 254, 4, [12, 23]],
    [27, 28, 31, 3, [14, 23]],
    [41, 122, 130, 8, [6, 17]],
    [47, 38, 42, 4, [11, 16]],
    [52, 34, 38, 4, [17, 13]],
    [55, 70, 73, 3, [14, 23]],
  ],
);

// Exact step trace for the source-selected p12 edge.
let state = 762;
const trace = [];
for (let step = 0; step < 4; step += 1) {
  const address = state % MOD;
  const direction = grid.bytes[address];
  const next = (state + direction) % ORDER;
  trace.push({
    step,
    state,
    coordinate: [Math.floor(state / MOD), state % MOD],
    address,
    token: tokens[address],
    direction,
    next,
  });
  state = next;
}
assert.equal(state, 371);

const output = {
  classification:
    "prospective source-selected p12 holdout for visible-length Q/table ROAD navigation; no body plaintext",
  upstream_selector:
    "prior committed Q-tail result fixes [12,2]=THE/PATH and therefore physical p12 before this adjacent-word output is interpreted",
  family: {
    total_length_rule_hits_across_eight_presentations: hits.length,
    canonical_hits: canonicalHits,
    page_road_locks: pageRoadLocks,
  },
  path_branch_control: {
    upstream_pages: [12, 2],
    p12_hits: p12Hits.length,
    p2_hits: p2Hits.length,
  },
  p12: {
    first_word: [0, 9, 27, 5],
    first_offset: 250,
    first_length: 4,
    first_q_exponent: 762,
    trace,
    second_word: [15, 22, 7],
    second_offset: 254,
    second_q_exponent: 371,
    destination_coordinate: [12, 23],
    signed_words: ["THE", "ROAD"],
    direction_interpretation:
      "[12,23] reuses physical p12 and independently established ROAD23/p23",
  },
  evidence_boundary:
    "P12 is independently preselected by THE/PATH. The complete eight-presentation adjacent-word family is charged here; the only hit whose destination coordinate is [physical page, ROAD23] is p12 under the already selected canonical base60/zero/forward presentation. This is navigation evidence, not a universal word decoder.",
};

const json = JSON.stringify(output, null, 2);
console.log(json);
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(
    path.join(process.env.RUNNER_TEMP, "source-test-output.json"),
    json,
  );
}
