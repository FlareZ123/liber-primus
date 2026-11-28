#!/usr/bin/env node
"use strict";

/**
 * Held-out p27/p55 bookend test for the Q/table ROAD grammar.
 *
 * The six-rune bookend was independently identified before this test as the
 * only repeated six-rune source block at p27:28 and p55:70. Source-aware word
 * parsing shows that it is exactly two consecutive 3-rune printed words:
 *
 *   [23,11,1] | [17,18,10]
 *
 * Freeze the already established Q/table navigation family from the p15 route:
 * field u^2=3u+8, generator Q=[17,24], table radix 59/60, address origin 0/1,
 * and forward/backward table values. For each first word, evaluate its rune
 * polynomial in the field, convert to a Q discrete-log state, and advance by
 * its visible rune length. The held-out prediction is the second word's state.
 *
 * Run: node sims/lp2_q_road_p27_p55_bookend_wordedge_sft.cjs
 */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");

const MOD = 29;
const ORDER = 840;
const mod = (x) => ((x % MOD) + MOD) % MOD;
const runeIndex = new Map(corpus.runes.map((r, i) => [r, i]));

/** @param {[number,number]} x @param {[number,number]} y */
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
let qState = [1, 0];
for (let exponent = 0; exponent < ORDER; exponent += 1) {
  dlog.set(qState.join(","), exponent);
  qState = multiply(qState, Q);
}
assert.deepEqual(qState, [1, 0]);

const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

/**
 * Parse complete printed words across physical page seams. P50 is nonrunic and
 * separates the p0-49 and p51-55 tapes, matching the established source parser.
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
    const source = corpus.pages.find((x) => x.page === page).indices;
    const segment = parts[page >= 51 ? page - 1 : page];
    let offset = 0;
    for (const ch of segment) {
      const value = runeIndex.get(ch);
      if (value !== undefined) {
        if (!current.length) first = { page, local: offset };
        assert.equal(source[offset], value, "transcription mismatch");
        current.push(value);
        offset += 1;
      } else if (ch === "/" || /\s/u.test(ch)) {
        continue;
      } else {
        flush();
      }
    }
    assert.equal(offset, source.length, "page transcription length mismatch");
  }
  flush();
  return words;
}

const tapes = [
  seamWords(Array.from({ length: 50 }, (_, i) => i), "p0-49"),
  seamWords([51, 52, 53, 54, 55], "p51-55"),
];
assert.deepEqual(tapes.map((x) => x.length), [2712, 184]);

const tokens = grid.pages.flatMap((p) => p.tokens);
const alphabet60 = grid.alphabet;
const alphabet59 = alphabet60.replace("f", "");

/** @param {string} token @param {string} alphabet @param {number} radix */
function tokenValue(token, alphabet, radix) {
  const high = alphabet.indexOf(token[0]);
  const low = alphabet.indexOf(token[1]);
  if (high < 0 || low < 0) return null;
  return high * radix + low;
}

/**
 * @param {number} exponent
 * @param {number} radix
 * @param {string} alphabet
 * @param {0|1} origin
 * @param {1|-1} sign
 */
function nextState(exponent, radix, alphabet, origin, sign) {
  const address = exponent % MOD + origin;
  const direction = tokenValue(tokens[address], alphabet, radix);
  assert.notEqual(direction, null);
  return ((exponent + sign * direction) % ORDER + ORDER) % ORDER;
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
  for (let i = 0; i < steps; i += 1) {
    exponent = nextState(exponent, radix, alphabet, origin, sign);
  }
  return exponent;
}

const firstWord = [23, 11, 1];
const secondWord = [17, 18, 10];
const firstExponent = dlog.get(evaluate(firstWord).join(","));
const secondExponent = dlog.get(evaluate(secondWord).join(","));
assert.equal(firstExponent, 70);
assert.equal(secondExponent, 429);

// Census all adjacent complete-word pairs. The independently known p27/p55
// bookend is also the only repeated adjacent complete-word pair in the corpus.
const pairCopies = new Map();
let validAdjacent = 0;
for (const tape of tapes) {
  for (let i = 0; i + 1 < tape.length; i += 1) {
    const a = tape[i];
    const b = tape[i + 1];
    const ea = dlog.get(evaluate(a.values).join(","));
    const eb = dlog.get(evaluate(b.values).join(","));
    if (ea !== undefined && eb !== undefined) validAdjacent += 1;

    const key = a.values.join(",") + "|" + b.values.join(",");
    if (!pairCopies.has(key)) pairCopies.set(key, []);
    pairCopies.get(key).push({ a, b });
  }
}
assert.equal(validAdjacent, 2884);

const repeated = [...pairCopies.entries()].filter(([, copies]) => copies.length >= 2);
assert.equal(repeated.length, 1);
assert.equal(repeated[0][0], firstWord.join(",") + "|" + secondWord.join(","));
assert.deepEqual(
  repeated[0][1].map(({ a, b }) => [a.first, b.first]),
  [
    [{ page: 27, local: 28 }, { page: 27, local: 31 }],
    [{ page: 55, local: 70 }, { page: 55, local: 73 }],
  ],
);

// Charge the complete 2x2x2 source family. Only the canonical p15 variant
// maps the first word to the second in exactly the first word's visible length.
const variants = [];
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const origin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      let allWordHits = 0;
      let threeRuneHits = 0;
      let threeRuneTrials = 0;
      for (const tape of tapes) {
        for (let i = 0; i + 1 < tape.length; i += 1) {
          const a = tape[i];
          const b = tape[i + 1];
          const ea = dlog.get(evaluate(a.values).join(","));
          const eb = dlog.get(evaluate(b.values).join(","));
          if (ea === undefined || eb === undefined) continue;
          if (a.values.length === 3) threeRuneTrials += 1;
          if (advance(ea, a.values.length, radix, alphabet, origin, sign) === eb) {
            allWordHits += 1;
            if (a.values.length === 3) threeRuneHits += 1;
          }
        }
      }

      const path = [firstExponent];
      const stepDetails = [];
      let state = firstExponent;
      for (let step = 0; step < firstWord.length; step += 1) {
        const address = state % MOD + origin;
        const direction = tokenValue(tokens[address], alphabet, radix);
        const next = nextState(state, radix, alphabet, origin, sign);
        stepDetails.push({
          state,
          coordinate: [Math.floor(state / MOD), state % MOD],
          address,
          token: tokens[address],
          direction,
          next,
        });
        state = next;
        path.push(state);
      }

      variants.push({
        radix,
        address_origin: origin,
        direction: sign === 1 ? "forward" : "backward",
        lands_on_second_word: state === secondExponent,
        path,
        steps: stepDetails,
        corpus_adjacent_hits: allWordHits,
        corpus_three_rune_hits: threeRuneHits,
        corpus_three_rune_trials: threeRuneTrials,
      });
    }
  }
}
const matching = variants.filter((x) => x.lands_on_second_word);
assert.equal(matching.length, 1);
assert.deepEqual(
  [matching[0].radix, matching[0].address_origin, matching[0].direction],
  [60, 0, "forward"],
);
assert.deepEqual(matching[0].path, [70, 317, 342, 429]);
assert.deepEqual(
  matching[0].steps.map((x) => [x.address, x.token, x.direction]),
  [[12, "47", 247], [27, "0P", 25], [23, "1R", 87]],
);

// Scope control: the grammar is not a general adjacent-word decoder. The
// canonical variant has only six hits among 2,884 evaluable adjacent pairs;
// the evidence is the preselected repeated bookend, not global enrichment.
assert.equal(matching[0].corpus_adjacent_hits, 6);
assert.equal(matching[0].corpus_three_rune_hits, 2);
assert.equal(matching[0].corpus_three_rune_trials, 716);

// Post-selection continuation: after the unique bookend edge has fixed the
// canonical presentation, take one and two additional ROAD steps from the
// second word. They land on two independently existing original red spans.
function redExponent(page, start, length) {
  const pageInk = ink.pages.find((x) => x.page === page);
  const span = pageInk.red_spans.find((x) => x.start === start && x.length === length);
  assert.ok(span, "missing original red span");
  const values = [...span.runes].map((r) => runeIndex.get(r));
  return dlog.get(evaluate(values).join(","));
}
const p39RedExponent = redExponent(39, 119, 3);
const p7RedExponent = redExponent(7, 194, 14);
assert.equal(p39RedExponent, 516);
assert.equal(p7RedExponent, 603);

const continuation = [
  secondExponent,
  nextState(secondExponent, 60, alphabet60, 0, 1),
];
continuation.push(nextState(continuation[1], 60, alphabet60, 0, 1));
continuation.push(nextState(continuation[2], 60, alphabet60, 0, 1));
assert.deepEqual(continuation, [429, 516, 603, 690]);
assert.equal(continuation[1], p39RedExponent);
assert.equal(continuation[2], p7RedExponent);

// Matched scope control: among all complete 3-rune words, seven canonical
// three-step paths have red states at both first and second successors.
// Therefore the red/red continuation is corroboration on the independently
// preselected bookend, not a corpus-wide uniqueness claim.
const redStates = new Set();
for (const pageInk of ink.pages) {
  for (const span of pageInk.red_spans || []) {
    const values = [...span.runes].map((r) => runeIndex.get(r));
    const value = evaluate(values);
    if (value[0] === 0 && value[1] === 0) continue;
    redStates.add(dlog.get(value.join(",")));
  }
}
let completeThreeRuneWords = 0;
let firstTwoSuccessorsRed = 0;
for (const tape of tapes) {
  for (const word of tape) {
    if (word.values.length !== 3) continue;
    const exponent = dlog.get(evaluate(word.values).join(","));
    if (exponent === undefined) continue;
    completeThreeRuneWords += 1;
    const first = nextState(exponent, 60, alphabet60, 0, 1);
    const second = nextState(first, 60, alphabet60, 0, 1);
    if (redStates.has(first) && redStates.has(second)) firstTwoSuccessorsRed += 1;
  }
}
assert.equal(completeThreeRuneWords, 724);
assert.equal(firstTwoSuccessorsRed, 7);

console.log(JSON.stringify({
  schema: "lp2-q-road-p27-p55-bookend-wordedge-v1",
  source: {
    bookend_words: [firstWord, secondWord],
    bookend_copies: repeated[0][1].map(({ a, b }) => [a.first, b.first]),
    first_q_exponent: firstExponent,
    second_q_exponent: secondExponent,
    first_word_length: firstWord.length,
  },
  corpus_control: {
    complete_word_counts: tapes.map((x) => x.length),
    evaluable_adjacent_pairs: validAdjacent,
    repeated_adjacent_pair_types: repeated.length,
    complete_three_rune_words: completeThreeRuneWords,
    three_rune_words_with_first_two_successors_red: firstTwoSuccessorsRed,
  },
  charged_variants: variants,
  unique_match: matching[0],
  continuation: {
    path: continuation,
    first_successor: { exponent: p39RedExponent, original_red_span: "p39@119+3" },
    second_successor: { exponent: p7RedExponent, original_red_span: "p7@194+14" },
  },
  decision:
    "POSITIVE CROSS-LOCK: the independently preselected p27/p55 two-word bookend is the only repeated adjacent complete-word pair in the unknown corpus, and only the independently selected base60/zero-address/forward Q-table ROAD presentation advances its first word to its second in exactly the visible first-word length (3) steps. Once that presentation is fixed, the next two ROAD states are exactly the original p39 red3 and p7 red14 states. The same grammar is not globally enriched across ordinary adjacent words, and 7/724 complete three-rune words have red/red first successors, so retain this as a local bookend/navigation convergence rather than a universal word decoder.",
}, null, 2));
