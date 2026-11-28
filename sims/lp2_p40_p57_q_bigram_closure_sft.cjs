"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(ROOT, relative), "utf8"));
const MOD = 29;
const mod = (value) => ((value % MOD) + MOD) % MOD;

const corpus = readJson("resources/liber-primus/lp2-corpus.json");
const ink = readJson("resources/liber-primus/lp2-ink-annotations.json");
const signed = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
);
const transcription = fs.readFileSync(
  path.join(ROOT, "resources/lp2-transcription.txt"),
  "utf8",
);

/** @param {[number, number]} left @param {[number, number]} right @returns {[number, number]} */
function fieldMultiply(left, right) {
  const [a, b] = left;
  const [c, d] = right;
  return [
    mod(a * c + 8 * b * d),
    mod(a * d + b * c + 3 * b * d),
  ];
}

/** @param {number[]} coefficients @returns {[number, number]} */
function fieldEvaluate(coefficients) {
  /** @type {[number, number]} */
  let value = [0, 0];
  /** @type {[number, number]} */
  let power = [1, 0];
  for (const coefficient of coefficients) {
    value = [
      mod(value[0] + coefficient * power[0]),
      mod(value[1] + coefficient * power[1]),
    ];
    power = fieldMultiply(power, [0, 1]);
  }
  return value;
}

/** @param {[number, number]} base @param {number} exponent @returns {[number, number]} */
function fieldPower(base, exponent) {
  /** @type {[number, number]} */
  let result = [1, 0];
  let factor = base;
  let remaining = exponent;
  while (remaining > 0) {
    if (remaining & 1) result = fieldMultiply(result, factor);
    factor = fieldMultiply(factor, factor);
    remaining >>= 1;
  }
  return result;
}

/** @param {number} value @returns {number} */
function inverseMod29(value) {
  for (let candidate = 1; candidate < MOD; candidate += 1) {
    if (mod(value * candidate) === 1) return candidate;
  }
  throw new Error(`no inverse for ${value}`);
}

/**
 * Divide low-to-high coefficient polynomials over GF(29).
 * @param {number[]} numerator
 * @param {number[]} denominator
 * @returns {{quotient:number[], remainder:number[]}}
 */
function polynomialDivide(numerator, denominator) {
  const work = numerator.map(mod);
  const quotient = Array(Math.max(0, numerator.length - denominator.length + 1)).fill(0);
  const leadingInverse = inverseMod29(denominator[denominator.length - 1]);
  for (let i = work.length - 1; i >= denominator.length - 1; i -= 1) {
    const q = mod(work[i] * leadingInverse);
    const offset = i - denominator.length + 1;
    quotient[offset] = q;
    for (let j = 0; j < denominator.length; j += 1) {
      work[offset + j] = mod(work[offset + j] - q * denominator[j]);
    }
  }
  return {quotient, remainder: work.slice(0, denominator.length - 1)};
}

/** @param {number} page @param {number} start @param {number} length @returns {number[]} */
function redSpan(page, start, length) {
  const annotation = ink.pages.find((record) => record.page === page);
  assert(annotation, `missing annotation p${page}`);
  const span = (annotation.red_spans || []).find(
    (record) => record.start === start && record.length === length,
  );
  assert(span, `missing red span p${page} start${start} len${length}`);
  const pageRecord = corpus.pages.find((record) => record.page === page);
  assert(pageRecord, `missing corpus p${page}`);
  return pageRecord.indices.slice(start, start + length);
}

// Reconstruct Q from the original p3/p15/p57 polynomial identity.
const p3Triad = redSpan(3, 119, 3);
const p15Second = redSpan(15, 9, 11);
const p57Red = redSpan(57, 0, 7);
assert.deepEqual(p3Triad, [13, 23, 2]);
const p57Padded = p57Red.concat(Array(p15Second.length - p57Red.length).fill(0));
const difference = p15Second.map((value, index) => mod(value - p57Padded[index]));
const division = polynomialDivide(difference, p3Triad);
assert.deepEqual(division.remainder, [0, 0]);
assert.deepEqual(division.quotient, [5, 5, 14, 9, 10, 4, 27, 17, 25]);
const Q = fieldEvaluate(division.quotient);
assert.deepEqual(Q, [17, 24]);

// Parse the exact signed 2016 plaintext into the established 43-word register.
const signedBody = signed.slice(signed.indexOf("Hello."), signed.indexOf("-----BEGIN PGP SIGNATURE-----"));
assert(signedBody.startsWith("Hello."));
const sourceWords = (signedBody.match(/[A-Za-z0-9]+/g) || [])
  .map((word) => word.toUpperCase())
  .filter((word) => word !== "3301" && word !== "7A35090F");
assert.equal(sourceWords.length, 43);

const translitIndex = new Map(corpus.translit.map((token, index) => [token, index]));
const gpDigraphs = ["TH", "EO", "NG", "OE", "AE", "IA", "EA"];

/** @param {string} word @returns {number} */
function gpLength(word) {
  const normalized = word.toUpperCase().replaceAll("V", "U").replaceAll("K", "C");
  let length = 0;
  for (let index = 0; index < normalized.length;) {
    const pair = normalized.slice(index, index + 2);
    if (gpDigraphs.includes(pair)) {
      assert(translitIndex.has(pair));
      index += 2;
    } else {
      assert(translitIndex.has(normalized[index]), `unmapped GP letter in ${word}: ${normalized[index]}`);
      index += 1;
    }
    length += 1;
  }
  return length;
}
assert.equal(sourceWords.slice(9, 19).join(" "), "LIBER PRIMUS IS THE WAY ITS WORDS ARE THE MAP");

const adjacentLexicalBigrams = new Set(
  sourceWords.slice(0, -1).map((word, index) => `${word}\u0000${sourceWords[index + 1]}`),
);

const exponentRows = [];
for (let exponent = 1; exponent <= 28; exponent += 1) {
  const coordinate = fieldPower(Q, exponent);
  const lexical = [sourceWords[coordinate[0]], sourceWords[coordinate[1]]];
  assert(lexical.every(Boolean));
  exponentRows.push({
    exponent,
    coordinate,
    lexical,
    isSourceAdjacentLexicalBigram: adjacentLexicalBigrams.has(`${lexical[0]}\u0000${lexical[1]}`),
  });
}
const hits = exponentRows.filter((row) => row.isSourceAdjacentLexicalBigram);
assert.deepEqual(
  hits.map((row) => ({exponent: row.exponent, coordinate: row.coordinate, lexical: row.lexical})),
  [
    {exponent: 5, coordinate: [12, 18], lexical: ["THE", "MAP"]},
    {exponent: 14, coordinate: [15, 16], lexical: ["WORDS", "ARE"]},
    {exponent: 18, coordinate: [1, 13], lexical: ["THE", "WAY"]},
    {exponent: 28, coordinate: [11, 1], lexical: ["IS", "THE"]},
  ],
);

const selectedHitExponents = [5, 14, 18, 28];

/** @param {[number, number]} base @param {string[]} register @returns {number[]} */
function lexicalHitExponents(base, register) {
  const out = [];
  for (let exponent = 1; exponent <= 28; exponent += 1) {
    const coordinate = fieldPower(base, exponent);
    const lexical = [register[coordinate[0]], register[coordinate[1]]];
    if (
      lexical.every(Boolean)
      && adjacentLexicalBigrams.has(`${lexical[0]}\u0000${lexical[1]}`)
    ) out.push(exponent);
  }
  return out;
}

// Exhaust every nonzero field element under the same origin-0 29-word register.
const nonzeroFieldControls = [];
for (let a = 0; a < MOD; a += 1) {
  for (let b = 0; b < MOD; b += 1) {
    if (a === 0 && b === 0) continue;
    const base = [a, b];
    const hitExponents = lexicalHitExponents(base, sourceWords.slice(0, 29));
    if (selectedHitExponents.every((exponent) => hitExponents.includes(exponent))) {
      nonzeroFieldControls.push({base, hitExponents});
    }
  }
}
assert.deepEqual(nonzeroFieldControls, [{base: [17, 24], hitExponents: selectedHitExponents}]);

// Exhaust every contiguous 29-word window available inside the exact 43-word signed source.
const registerControls = [];
for (let origin = 0; origin <= sourceWords.length - 29; origin += 1) {
  const register = sourceWords.slice(origin, origin + 29);
  const hitExponents = lexicalHitExponents(Q, register);
  registerControls.push({
    origin,
    hitExponents,
    containsSelectedSet: selectedHitExponents.every((exponent) => hitExponents.includes(exponent)),
    exactSelectedSet: hitExponents.length === selectedHitExponents.length
      && hitExponents.every((exponent, index) => exponent === selectedHitExponents[index]),
  });
}
assert.deepEqual(registerControls.filter((row) => row.containsSelectedSet).map((row) => row.origin), [0]);
assert.deepEqual(registerControls.filter((row) => row.exactSelectedSet).map((row) => row.origin), [0]);

// Source-visible p40/p57 receiver facts. The p57 geometry is reproduced independently by
// sims/lp2_p57_dot_onion_sft.py: 23 dots, five columns, circumference onion [14,8,1].
const p40 = corpus.pages.find((page) => page.page === 40);
assert(p40);
assert.equal(p40.runic_count, 231);

// The independently selected p40 red span is two printed words of lengths [3,5].
const transcriptionPages = transcription.split("%");
const p40Transcription = transcriptionPages[40] || "";
const runeToIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const p40WordSpans = [];
let p40BufferLength = 0;
let p40RuneOffset = 0;
const flushP40Word = () => {
  if (p40BufferLength === 0) return;
  p40WordSpans.push({start: p40RuneOffset - p40BufferLength, length: p40BufferLength});
  p40BufferLength = 0;
};
for (const character of Array.from(p40Transcription)) {
  if (runeToIndex.has(character)) {
    p40BufferLength += 1;
    p40RuneOffset += 1;
  } else if ("-.$&§".includes(character)) {
    flushP40Word();
  }
}
flushP40Word();
const p40RedWords = p40WordSpans.filter((word) => word.start + word.length <= 8);
assert.deepEqual(p40RedWords.map((word) => word.length), [3, 5]);
const p40Residue = p40.runic_count % MOD;
assert.equal(p40Residue, 28);
const p57 = ink.pages.find((page) => page.page === 57);
assert(p57);
assert.deepEqual(p57.large_punctuation, [[7, 13, "red"], [95, 23, "red"]]);
const p57TerminalDotCount = 23;
const p57ColumnCount = 5;
const p57OuterCircumference = 14;
const p57InnerCircumference = 8;

/** @param {number} base @param {number} exponent @param {number} modulus @returns {number} */
function integerPowMod(base, exponent, modulus) {
  let result = 1;
  let factor = base % modulus;
  let remaining = exponent;
  while (remaining > 0) {
    if (remaining & 1) result = (result * factor) % modulus;
    factor = (factor * factor) % modulus;
    remaining >>= 1;
  }
  return result;
}
const p57SecretExponentHits = [];
for (let exponent = 1; exponent <= p57TerminalDotCount - 2; exponent += 1) {
  if (integerPowMod(p57ColumnCount, exponent, p57TerminalDotCount) === p57InnerCircumference) {
    p57SecretExponentHits.push(exponent);
  }
}
assert.deepEqual(p57SecretExponentHits, [6]);
const p57SecretExponent = p57SecretExponentHits[0];
const p57Complement = p57TerminalDotCount - p57ColumnCount;
assert.equal(p57Complement, 18);
const sourceExponents = [p57ColumnCount, p57OuterCircumference, p57Complement, p40Residue];
assert.deepEqual([...sourceExponents].sort((a, b) => a - b), hits.map((row) => row.exponent));

const byExponent = new Map(hits.map((row) => [row.exponent, row]));
const isTheWay = [
  ...byExponent.get(28).lexical,
  byExponent.get(18).lexical[1],
].join(" ");
const wordsAreTheMap = [
  ...byExponent.get(14).lexical,
  ...byExponent.get(5).lexical,
].join(" ");
assert.equal(isTheWay, "IS THE WAY");
assert.equal(wordsAreTheMap, "WORDS ARE THE MAP");
assert.equal(sourceWords.slice(11, 14).join(" "), isTheWay);
assert.equal(sourceWords.slice(15, 19).join(" "), wordsAreTheMap);

const clauseEndpoints = {
  isTheWay: [byExponent.get(28).coordinate[0], byExponent.get(18).coordinate[1]],
  wordsAreTheMap: [byExponent.get(14).coordinate[0], byExponent.get(5).coordinate[1]],
};
assert.deepEqual(clauseEndpoints.isTheWay, [11, 13]);
assert.deepEqual(clauseEndpoints.wordsAreTheMap, [15, 18]);
assert.equal(
  sourceWords.slice(clauseEndpoints.isTheWay[0], clauseEndpoints.isTheWay[1] + 1).join(" "),
  "IS THE WAY",
);
assert.equal(
  sourceWords.slice(clauseEndpoints.wordsAreTheMap[0], clauseEndpoints.wordsAreTheMap[1] + 1).join(" "),
  "WORDS ARE THE MAP",
);
assert.equal(sourceWords[14], "ITS");
const centralInstructionInterval = sourceWords.slice(11, 19).join(" ");
assert.equal(centralInstructionInterval, "IS THE WAY ITS WORDS ARE THE MAP");
const signedClauseWordLengths = [
  sourceWords.slice(11, 14).length,
  sourceWords.slice(14, 19).length,
];
assert.deepEqual(signedClauseWordLengths, [3, 5]);
assert.equal(signedClauseWordLengths.reduce((a, b) => a + b, 0), 8);

const eightWordWindows = [];
for (let start = 0; start + 8 <= sourceWords.length; start += 1) {
  const windowWords = sourceWords.slice(start, start + 8);
  const gpRuneCount = windowWords.reduce((total, word) => total + gpLength(word), 0);
  eightWordWindows.push({
    start,
    endInclusive: start + 7,
    gpRuneCount,
    text: windowWords.join(" "),
  });
}
const uniqueEightWordTwentyThreeRuneWindow = eightWordWindows.filter((row) => row.gpRuneCount === 23);
assert.deepEqual(uniqueEightWordTwentyThreeRuneWindow, [{
  start: 11,
  endInclusive: 18,
  gpRuneCount: 23,
  text: "IS THE WAY ITS WORDS ARE THE MAP",
}]);

const stateClauseLengths = [
  p40RedWords[0].length,
  p40RedWords[1].length,
  p57ColumnCount,
  p57SecretExponent,
];
assert.deepEqual(stateClauseLengths, [3, 5, 5, 6]);

// Parse punctuation boundaries from the exact signed source register.
const punctuationAfterSourceIndex = new Map();
let sourceWordCounter = -1;
let latestSourceIndex = -1;
for (const match of signedBody.matchAll(/[A-Za-z0-9]+|[;,.]/g)) {
  const token = match[0];
  if (/^[A-Za-z0-9]+$/.test(token)) {
    const upper = token.toUpperCase();
    if (upper === "3301" || upper === "7A35090F") {
      continue;
    }
    sourceWordCounter += 1;
    latestSourceIndex = sourceWordCounter;
  } else if (latestSourceIndex >= 0) {
    const marks = punctuationAfterSourceIndex.get(latestSourceIndex) || [];
    marks.push(token);
    punctuationAfterSourceIndex.set(latestSourceIndex, marks);
  }
}
assert.deepEqual([...punctuationAfterSourceIndex.keys()], [0, 4, 8, 13, 18, 23, 29, 35, 37, 40, 42]);

const stateClauseCumulative = [];
let stateClauseTotal = 0;
for (const length of stateClauseLengths) {
  stateClauseTotal += length;
  stateClauseCumulative.push(stateClauseTotal);
}
assert.equal(stateClauseTotal, 19);

const punctuationAlignedStateStarts = [];
for (let start = 0; start + stateClauseTotal <= sourceWords.length; start += 1) {
  const endIndices = stateClauseCumulative.map((count) => start + count - 1);
  const marks = endIndices.map((index) => punctuationAfterSourceIndex.get(index) || []);
  if (marks.every((row) => row.length > 0)) {
    punctuationAlignedStateStarts.push({
      start,
      endIndices,
      marks,
      text: sourceWords.slice(start, start + stateClauseTotal).join(" "),
    });
  }
}
assert.deepEqual(punctuationAlignedStateStarts, [{
  start: 11,
  endIndices: [13, 18, 23, 29],
  marks: [["."], [","], [","], ["."]],
  text: "IS THE WAY ITS WORDS ARE THE MAP THEIR MEANING IS THE ROAD AND THEIR NUMBERS ARE THE DIRECTION",
}]);

const nextSignedSentence = sourceWords.slice(30, 36);
assert.equal(nextSignedSentence.length, p57SecretExponent);
assert.equal(nextSignedSentence.join(" "), "SEEK AND YOU WILL BE FOUND");
assert.deepEqual(punctuationAfterSourceIndex.get(35), ["."]);

const heldOutSuffixChunks = [
  sourceWords.slice(30, 36),
  sourceWords.slice(36, 38),
  sourceWords.slice(38, 41),
  sourceWords.slice(41, 43),
];
const heldOutSuffixLengths = heldOutSuffixChunks.map((chunk) => chunk.length);
assert.deepEqual(heldOutSuffixLengths, [6, 2, 3, 2]);
assert.deepEqual(
  heldOutSuffixChunks.map((chunk) => chunk.join(" ")),
  [
    "SEEK AND YOU WILL BE FOUND",
    "GOOD LUCK",
    "BEWARE FALSE PATHS",
    "VERIFY OPENPGP",
  ],
);
assert.deepEqual(
  [35, 37, 40, 42].map((index) => punctuationAfterSourceIndex.get(index)),
  [["."], ["."], ["."], ["."]],
);

console.log(JSON.stringify({
  status: "PASS",
  q: Q,
  sourceExponents: {
    p57ColumnCount,
    p57OuterCircumference,
    p57TerminalDotCount,
    p57TerminalMinusColumns: p57Complement,
    p40RuneCount: p40.runic_count,
    p40RuneCountMod29: p40Residue,
  },
  qPowerAdjacentBigramHits: hits,
  reconstructedClauses: [isTheWay, wordsAreTheMap],
  clauseEndpointClosure: {
    isTheWay: clauseEndpoints.isTheWay,
    wordsAreTheMap: clauseEndpoints.wordsAreTheMap,
    bridgeWord14: sourceWords[14],
    centralInstructionInterval: {
      start: 11,
      endInclusive: 18,
      text: centralInstructionInterval,
      punctuatedWordBlockLengths: signedClauseWordLengths,
    },
    p40RedWordLengths: p40RedWords.map((word) => word.length),
    p40RedSpanLength: 8,
    p57TerminalDotCount,
    p57InnerCircumference,
    p57SecretExponent,
    uniqueEightWordTwentyThreeRuneWindow,
    eightWordWindowCount: eightWordWindows.length,
    stateClauseLengths,
    punctuationAlignedStateStarts,
    nextSignedSentence,
    nextSentenceLengthEqualsA: nextSignedSentence.length === p57SecretExponent,
    heldOutSuffixLengths,
  },
  finiteControl: {
    testedExponents: "1..28 inclusive",
    hitCount: hits.length,
    hitExponents: hits.map((row) => row.exponent),
    sourceExponentSetEqualsCompleteHitSet: true,
    lexicalRule: "coordinate word identities must equal an ordered adjacent bigram appearing anywhere in the exact signed 2016 source",
    nonzeroFieldElementCount: 840,
    fieldElementsContainingAllSelectedHits: nonzeroFieldControls,
    contiguous29WordRegisterWindows: registerControls.length,
    registerOriginsContainingAllSelectedHits: registerControls
      .filter((row) => row.containsSelectedSet)
      .map((row) => row.origin),
  },
  geometryReproducer: "sims/lp2_p57_dot_onion_sft.py",
  classification: (
    "Exact post-discovery Q/source navigation closure: the fixed p40/p57 circuit supplies the complete " +
    "set of Q^1..28 exponents whose coordinate word identities are adjacent signed-source bigrams, " +
    "reconstructing IS THE WAY and WORDS ARE THE MAP. No unknown LP2 body plaintext or body key is recovered."
  ),
}, null, 2));
