"use strict";

/**
 * Director #3476: source-visible p50 MAP/ROAD L-path -> flanking-sentence gate.
 *
 * SFT:
 *   node sims/lp2_p50_maproad_lpath_sentence_sft.cjs
 *
 * The unique numeric p50 scaffold fixes a north-going MAP support and an
 * east-going ROAD support. This test freezes one continuous L-path before
 * reading either unknown sentence:
 *   cell219 north through cell43, then east through cell47.
 * MAP cells use the source-visible base60 values; after the turn, ROAD cells
 * use the unique absent-f base59 values. Values reduce mod29 to a period-27
 * additive GP key. The non-rune table does not consume the rune clock.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8")
  .replace(/\r\n/g, "\n");

const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const solvedReference = read("resources/liber-primus/lp1-plaintext-reference.txt");

const tokens = grid.pages.flatMap((page) => page.tokens);
assert.equal(tokens.length, 256);
assert.equal(grid.alphabet.length, 60);
const alphabet59 = grid.alphabet.replace("f", "");
assert.equal(alphabet59.length, 59);

/** @param {string} token @param {string} alphabet */
function decodeToken(token, alphabet) {
  const high = alphabet.indexOf(token[0]);
  const low = alphabet.indexOf(token[1]);
  assert.ok(high >= 0 && low >= 0, `token outside alphabet: ${token}`);
  return high * alphabet.length + low;
}

const pathCells = [];
for (let row = 27; row >= 5; row -= 1) pathCells.push(row * 8 + 3);
for (let column = 4; column < 8; column += 1) pathCells.push(5 * 8 + column);
assert.deepEqual(pathCells, [
  219, 211, 203, 195, 187, 179, 171, 163, 155,
  147, 139, 131, 123, 115, 107, 99, 91, 83, 75,
  67, 59, 51, 43, 44, 45, 46, 47,
]);

// The first 23 cells are the north-going MAP support through the intersection.
// The four cells after the turn continue east under the ROAD-selected radix.
const key = pathCells.map((cell, index) => (
  index < 23
    ? grid.bytes[cell] % 29
    : decodeToken(tokens[cell], alphabet59) % 29
));
assert.deepEqual(key, [
  1, 3, 10, 2, 23, 1, 25, 24, 25, 28, 13, 4, 25, 15,
  15, 5, 20, 19, 3, 18, 11, 1, 15, 23, 18, 22, 17,
]);

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

/** @param {string} text */
function numbers(text) {
  return [...text].flatMap((character) =>
    runeIndex.has(character) ? [runeIndex.get(character)] : []);
}

const segments = transcription.split(/^%$/m);
assert.equal(segments.length, 57);

/** @param {number} page */
function pageText(page) {
  if (page === 50) return "";
  return segments[page < 50 ? page : page - 1].replace(/[\/\r\n]/g, "");
}

/** @param {string} text */
function runeWords(text) {
  return text.split(/[-.&$§]/u).map(numbers).filter((word) => word.length > 0);
}

const p48 = pageText(48);
const p49 = pageText(49);
const p51 = pageText(51);
const p52 = pageText(52);
const beforeText =
  p48.slice(p48.lastIndexOf(".") + 1) +
  p49.slice(0, p49.lastIndexOf(".") + 1);
const afterText = p51 + p52.slice(0, p52.indexOf(".") + 1);
const before = numbers(beforeText);
const after = numbers(afterText);
const beforeLengths = runeWords(beforeText).map((word) => word.length);
const afterLengths = runeWords(afterText).map((word) => word.length);

assert.equal(before.length, 138);
assert.equal(after.length, 170);
assert.equal(beforeLengths.length, 33);
assert.equal(afterLengths.length, 40);
assert.equal(before.length % key.length, 3);

/**
 * Add a frozen repeating key to a rune sequence.
 * @param {number[]} input
 * @param {1|-1} sign
 * @param {number} phase
 */
function transform(input, sign, phase) {
  return input.map((value, index) =>
    ((value + sign * key[(phase + index) % key.length]) % 29 + 29) % 29);
}

/** @param {number[]} input */
function ioc(input) {
  const counts = Array(29).fill(0);
  for (const value of input) counts[value] += 1;
  return counts.reduce((sum, n) => sum + n * (n - 1), 0) /
    (input.length * (input.length - 1));
}

/** @param {number[]} values @param {number[]} lengths */
function splitByLengths(values, lengths) {
  let offset = 0;
  return lengths.map((length) => {
    const word = values.slice(offset, offset + length);
    offset += length;
    return word;
  });
}

const gpTokens = corpus.translit
  .map((symbol, value) => ({ symbol, value }))
  .sort((left, right) => right.symbol.length - left.symbol.length);

/** @param {string} word */
function gpValues(word) {
  const normalized = word.toUpperCase()
    .replace(/QU/g, "CW")
    .replace(/[KQ]/g, "C")
    .replace(/V/g, "U")
    .replace(/Z/g, "S")
    .replace(/[^A-Z]/g, "");

  const values = [];
  for (let offset = 0; offset < normalized.length;) {
    if (normalized.startsWith("ING", offset)) {
      values.push(21);
      offset += 3;
      continue;
    }
    if (normalized.startsWith("IO", offset)) {
      values.push(27);
      offset += 2;
      continue;
    }
    const token = gpTokens.find((candidate) =>
      normalized.startsWith(candidate.symbol, offset));
    assert.ok(token, `unmapped GP token in ${word} at ${offset}`);
    values.push(token.value);
    offset += token.symbol.length;
  }
  return values;
}

// Calibrating corpus: solved LP1/LP2 reference, excluding metadata and explicit
// continuation annotations. This is a discriminator, not an independent proof.
const nativeWords = [];
for (const line of solvedReference.split("\n")) {
  if (/^\s*(#|\[|\()/u.test(line)) continue;
  for (const word of line.match(/[A-Za-z]+/g) || []) {
    nativeWords.push(gpValues(word));
  }
}
assert.equal(nativeWords.length, 815);

const BOUNDARY = 29;
const VOCABULARY = 30;
const ALPHA = 0.25;

/** @param {number[][]} words */
function flattenWords(words) {
  const sequence = [];
  words.forEach((word, index) => {
    sequence.push(...word);
    if (index + 1 < words.length) sequence.push(BOUNDARY);
  });
  return sequence;
}

const training = flattenWords(nativeWords);
assert.equal(training.length, 4025);
const pairCounts = new Map();
const tripleCounts = new Map();
for (let index = 0; index + 1 < training.length; index += 1) {
  const pair = `${training[index]},${training[index + 1]}`;
  pairCounts.set(pair, (pairCounts.get(pair) || 0) + 1);
}
for (let index = 0; index + 2 < training.length; index += 1) {
  const triple =
    `${training[index]},${training[index + 1]},${training[index + 2]}`;
  tripleCounts.set(triple, (tripleCounts.get(triple) || 0) + 1);
}

/** @param {number[]} sequence */
function trigramMean(sequence) {
  let total = 0;
  let count = 0;
  for (let index = 0; index + 2 < sequence.length; index += 1) {
    const pair = `${sequence[index]},${sequence[index + 1]}`;
    const triple = `${pair},${sequence[index + 2]}`;
    total += Math.log(
      ((tripleCounts.get(triple) || 0) + ALPHA) /
      ((pairCounts.get(pair) || 0) + ALPHA * VOCABULARY),
    );
    count += 1;
  }
  return total / count;
}

const nativeDictionary = new Set(nativeWords.map((word) => word.join(",")));

/** @param {number[]} values @param {number[]} lengths */
function languageSummary(values, lengths) {
  const words = splitByLengths(values, lengths);
  return {
    trigram_mean: trigramMean(flattenWords(words)),
    dictionary_hits: words.filter((word) =>
      nativeDictionary.has(word.join(","))).length,
    words: words.length,
    ioc: ioc(values),
  };
}

/** @param {number} wordCount */
function nativeWindowScores(wordCount) {
  const scores = [];
  for (let offset = 0; offset + wordCount <= nativeWords.length; offset += 1) {
    scores.push(trigramMean(flattenWords(
      nativeWords.slice(offset, offset + wordCount),
    )));
  }
  return scores.sort((left, right) => left - right);
}

const native33 = nativeWindowScores(33);
const native40 = nativeWindowScores(40);
assert.equal(native33.length, 783);
assert.equal(native40.length, 776);
assert.ok(Math.abs(native33[0] - (-2.1911651618641956)) < 1e-12);
assert.ok(Math.abs(native40[0] - (-2.117237957505956)) < 1e-12);

const postPhase = before.length % key.length;
const candidates = {};
for (const sign of /** @type {const} */ ([-1, 1])) {
  const prePlain = transform(before, sign, 0);
  const postPlain = transform(after, sign, postPhase);

  // Every candidate must exactly reproduce the original ciphertext.
  assert.deepEqual(transform(prePlain, /** @type {1|-1} */ (-sign), 0), before);
  assert.deepEqual(
    transform(postPlain, /** @type {1|-1} */ (-sign), postPhase),
    after,
  );

  const pre = languageSummary(prePlain, beforeLengths);
  const post = languageSummary(postPlain, afterLengths);
  assert.ok(pre.trigram_mean < native33[0]);
  assert.ok(post.trigram_mean < native40[0]);
  candidates[sign === -1 ? "subtract" : "add"] = { pre, post };
}

// Positive control: the exact same split, key, and carried clock on a native
// solved-p57 rune stream repeated to 308 signs.
const p57 = corpus.pages.find((page) => page.page === 57);
assert.ok(p57);
const plantPlain = Array.from(
  { length: 308 },
  (_, index) => p57.indices[index % p57.indices.length],
);
const plantCipher = [
  ...transform(plantPlain.slice(0, 138), 1, 0),
  ...transform(plantPlain.slice(138), 1, postPhase),
];
const plantRecovered = [
  ...transform(plantCipher.slice(0, 138), -1, 0),
  ...transform(plantCipher.slice(138), -1, postPhase),
];
assert.deepEqual(plantRecovered, plantPlain);

const p57SolvedWords =
  "PARABLE LIKE THE INSTAR TUNNELING TO THE SURFACE WE MUST SHED OUR OWN " +
  "CIRCUMFERENCES FIND THE DIVINITY WITHIN AND EMERGE";
const p57Score = trigramMean(flattenWords(
  p57SolvedWords.split(/\s+/u).map(gpValues),
));
assert.ok(Math.abs(p57Score - (-1.797569601053674)) < 1e-12);

const output = {
  classification:
    "finite source-selected additive MAP/ROAD L-path negative; geometry preserved",
  path: {
    cells: pathCells,
    rule:
      "cell219 north through cell43 under base60; turn east to cell47 under base59",
    key_mod29: key,
    key_length: key.length,
  },
  source_windows: {
    pretable: { runes: before.length, words: beforeLengths.length, phase: 0 },
    posttable: {
      runes: after.length,
      words: afterLengths.length,
      phase: postPhase,
    },
    table_consumes_rune_clock: false,
  },
  calibration: {
    native_words: nativeWords.length,
    native_33_word_windows: {
      count: native33.length,
      minimum: native33[0],
    },
    native_40_word_windows: {
      count: native40.length,
      minimum: native40[0],
    },
    solved_p57_score: p57Score,
    plant_exact_recovery: true,
  },
  original: {
    ciphertext_ioc: { pretable: ioc(before), posttable: ioc(after) },
    candidates,
  },
};

console.log(JSON.stringify(output, null, 2));
