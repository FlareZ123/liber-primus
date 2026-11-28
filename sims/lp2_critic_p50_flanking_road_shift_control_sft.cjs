"use strict";

/**
 * Critic matched cyclic destination-shift control for the frozen p50-flanking
 * Q/ROAD sentence windows.
 *
 * Run:
 *   node sims/lp2_critic_p50_flanking_road_shift_control_sft.cjs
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

const MOD = 29;
const ORDER = 840;
const mod = (value) => ((value % MOD) + MOD) % MOD;
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

/** @param {[number, number]} left @param {[number, number]} right */
function multiply(left, right) {
  return [
    mod(left[0] * right[0] + 8 * left[1] * right[1]),
    mod(left[0] * right[1] + left[1] * right[0] + 3 * left[1] * right[1]),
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
const postText = p51 + p52.slice(0, p52.indexOf(".") + 1);

/** @param {string} text */
function windowWords(text) {
  const words = [];
  let current = [];
  const flush = () => {
    if (!current.length) return;
    words.push(current);
    current = [];
  };
  for (const character of text) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      current.push(value);
    } else if (!(/\s/u.test(character) || character === "/")) {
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

/** @param {string} token @param {string} alphabet @param {number} radix */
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

const presentations = [];
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const origin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      presentations.push({ radix, alphabet, origin, sign });
    }
  }
}

/** @param {number[][]} words */
function exponents(words) {
  return words.map((word) => {
    const exponent = dlog.get(evaluate(word).join(","));
    assert.notEqual(exponent, undefined);
    return /** @type {number} */ (exponent);
  });
}

/**
 * Keep the N-1 source trials fixed and cyclically shift only destination word.
 * delta=1 is the authentic adjacent pairing.
 * @param {number[][]} words
 */
function chargeShifts(words) {
  const states = exponents(words);
  const rows = [];
  for (let delta = 1; delta < words.length; delta += 1) {
    let familyHits = 0;
    let canonicalHits = 0;
    for (const presentation of presentations) {
      for (let source = 0; source < words.length - 1; source += 1) {
        const destination = (source + delta) % words.length;
        const landing = advance(
          states[source],
          words[source].length,
          presentation.radix,
          presentation.alphabet,
          /** @type {0|1} */ (presentation.origin),
          /** @type {1|-1} */ (presentation.sign),
        );
        if (landing !== states[destination]) continue;
        familyHits += 1;
        if (
          presentation.radix === 60 &&
          presentation.origin === 0 &&
          presentation.sign === 1
        ) {
          canonicalHits += 1;
        }
      }
    }
    rows.push({ delta, familyHits, canonicalHits });
  }
  return rows;
}

/** @param {object[]} rows @param {"familyHits"|"canonicalHits"} key */
function histogram(rows, key) {
  const result = {};
  for (const row of rows) {
    const value = row[key];
    result[value] = (result[value] || 0) + 1;
  }
  return result;
}

/** @param {{delta:number,familyHits:number,canonicalHits:number}[]} rows */
function summarize(rows) {
  const actual = rows.find((row) => row.delta === 1);
  assert.ok(actual);
  return {
    shifts: rows.length,
    actual,
    familyHistogram: histogram(rows, "familyHits"),
    canonicalHistogram: histogram(rows, "canonicalHits"),
    familyAtLeastActual: rows.filter((row) => row.familyHits >= actual.familyHits).length,
    canonicalAtLeastActual: rows.filter((row) => row.canonicalHits >= actual.canonicalHits).length,
  };
}

const pre = summarize(chargeShifts(preWords));
const post = summarize(chargeShifts(postWords));

assert.deepEqual(pre, {
  shifts: 32,
  actual: { delta: 1, familyHits: 0, canonicalHits: 0 },
  familyHistogram: { 0: 23, 1: 5, 2: 4 },
  canonicalHistogram: { 0: 30, 1: 2 },
  familyAtLeastActual: 32,
  canonicalAtLeastActual: 32,
});
assert.deepEqual(post, {
  shifts: 39,
  actual: { delta: 1, familyHits: 1, canonicalHits: 1 },
  familyHistogram: { 0: 21, 1: 14, 2: 3, 3: 1 },
  canonicalHistogram: { 0: 34, 1: 4, 2: 1 },
  familyAtLeastActual: 18,
  canonicalAtLeastActual: 5,
});

console.log(JSON.stringify({
  classification:
    "matched-control correction: exact p52 canonical edge, modest adjacency discrimination",
  pretable: pre,
  posttable: post,
  decision:
    "Actual posttable adjacency has one family/canonical Q-ROAD hit, but 18/39 cyclic destination shifts match or exceed the full-family count and 5/39 match or exceed the canonical count.",
}, null, 2));
console.log("SFT PASS: p50 flanking Q/ROAD matched destination-shift control");
