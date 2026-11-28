"use strict";

/**
 * SFT: solved-p57 SHED transfers onto two source-selected unknown-page words.
 *
 * P3 first red span ends in the sole red-span terminal word whose two official
 * Gematria totals twin an authenticated 2016 source word: PATH. Shedding that
 * three-rune word leaves source-index THE; its immediate red boundary mark is
 * source-index WAY.
 *
 * P5's exact center word is the already established unique dual-Gematria WAY
 * twin. Shedding it leaves another source-index THE. Across every complete
 * three-rune unknown word that dual-twins a signed source word, p3 and p5 are
 * the only objects whose shed-center token followed by the twin identity is
 * an authenticated source bigram: THE PATH and THE WAY.
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseSharedCorpus, physicalLP2Page } = require("./lp2_word_pages.cjs");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) =>
  fs.readFileSync(path.join(ROOT, relative), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const transcription = read("resources/lp2-transcription.txt");
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split("%");

const signedPrefix = signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const allSignedWords = signedPrefix.match(/[A-Za-z]+/g)
  .map((word) => word.toUpperCase());
const helloIndex = allSignedWords.indexOf("HELLO");
assert.ok(helloIndex >= 0);
const signedWords = allSignedWords.slice(helloIndex, helloIndex + 43);
assert.equal(signedWords.length, 43);

const gpTokens = corpus.translit
  .map((symbol, value) => ({ symbol, value }))
  .sort((left, right) => right.symbol.length - left.symbol.length);

/** @param {string} word @returns {number[]} */
function gpEnglish(word) {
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
    const hit = gpTokens.find((candidate) =>
      normalized.startsWith(candidate.symbol, offset));
    assert.ok(hit, `unmapped GP source word ${word} at ${offset}`);
    values.push(hit.value);
    offset += hit.symbol.length;
  }
  return values;
}

/** @param {number[]} values */
function gp0(values) {
  return values.reduce((sum, value) => sum + value, 0);
}

/** @param {number[]} values */
function gpPrime(values) {
  return values.reduce((sum, value) => sum + corpus.prime[value], 0);
}

/** @param {number} page */
function physicalPart(page) {
  return parts[page <= 49 ? page : page - 1] || "";
}

/**
 * @param {number} page
 * @returns {Array<{index:number,start:number,end:number,values:number[]}>}
 */
function pageWords(page) {
  const source = corpus.pages.find((entry) => entry.page === page).indices;
  const block = physicalPart(page);
  const words = [];
  let offset = 0;
  let start = 0;
  let current = [];
  function finish() {
    if (!current.length) return;
    words.push({
      index: words.length,
      start,
      end: offset,
      values: current.slice(),
    });
    current = [];
  }
  for (const character of block) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      assert.equal(source[offset], value);
      if (!current.length) start = offset;
      current.push(value);
      offset += 1;
    } else if (character === "/" || /\s/u.test(character)) {
      // Printed wrapping remains inside a word.
    } else {
      finish();
    }
  }
  finish();
  assert.equal(offset, source.length);
  return words;
}

const sourcePairs = new Map();
for (let index = 0; index < signedWords.length; index += 1) {
  const values = gpEnglish(signedWords[index]);
  const key = `${gp0(values)},${gpPrime(values)}`;
  if (!sourcePairs.has(key)) sourcePairs.set(key, []);
  sourcePairs.get(key).push({ index, word: signedWords[index] });
}
const sourceBigrams = new Set(
  signedWords.slice(0, -1)
    .map((word, index) => `${word} ${signedWords[index + 1]}`)
);

// Positive operator provenance from solved p57.
const p57Words = pageWords(57)
  .map((word) => word.values.map((value) => corpus.translit[value]).join(""));
assert.ok(p57Words.includes("SHED"));
assert.ok(p57Words.includes("CIRCUMFERENCES"));
assert.ok(p57Words.includes("WITHIN"));
assert.ok(p57Words.includes("EMERGE"));

// P3 first red span terminal object.
const p3Ink = ink.pages.find((entry) => entry.page === 3);
assert.ok(p3Ink);
assert.deepEqual(
  p3Ink.red_spans.map((span) => [span.start, span.length]),
  [[0, 16], [119, 3]],
);
const p3FirstBoundary = 16;
const p3Terminal = pageWords(3).find((word) => word.end === p3FirstBoundary);
assert.ok(p3Terminal);
assert.deepEqual(
  [p3Terminal.start, p3Terminal.end, p3Terminal.values],
  [13, 16, [16, 1, 22]],
);

const pathValues = gpEnglish("PATH");
assert.deepEqual(
  [gp0(p3Terminal.values), gpPrime(p3Terminal.values)],
  [gp0(pathValues), gpPrime(pathValues)],
);
assert.deepEqual(
  [gp0(pathValues), gpPrime(pathValues)],
  [39, 145],
);

const p3Shed = p3Terminal.values.slice(1, -1);
assert.deepEqual(p3Shed, [1]);
assert.equal(signedWords[p3Shed[0]], "THE");
assert.equal(signedWords.indexOf("PATH"), 2);

const p3BoundaryMarks = p3Ink.large_punctuation
  .filter(([offset]) => offset === p3FirstBoundary);
assert.deepEqual(p3BoundaryMarks, [[16, 13, "red"]]);
assert.equal(signedWords[13], "WAY");

// Census: every annotated red-span terminal word, no page preselection.
const redSpanTerminalRows = [];
for (const annotation of ink.pages) {
  const words = pageWords(annotation.page);
  for (const span of annotation.red_spans || []) {
    const boundary = span.start + span.length;
    const terminal = words.find((word) => word.end === boundary);
    if (!terminal) continue;
    const matches =
      sourcePairs.get(`${gp0(terminal.values)},${gpPrime(terminal.values)}`)
      || [];
    redSpanTerminalRows.push({
      page: annotation.page,
      spanStart: span.start,
      spanLength: span.length,
      boundary,
      wordStart: terminal.start,
      values: terminal.values,
      matches,
    });
  }
}
assert.equal(redSpanTerminalRows.length, 18);
assert.deepEqual(
  redSpanTerminalRows
    .filter((row) => row.matches.length)
    .map((row) => [
      row.page,
      row.spanStart,
      row.spanLength,
      row.wordStart,
      row.values,
      row.matches,
    ]),
  [[3, 0, 16, 13, [16, 1, 22], [{ index: 2, word: "PATH" }]]],
);

// P5 exact center object.
const p5Count = corpus.pages.find((entry) => entry.page === 5).runic_count;
assert.equal(p5Count, 263);
const p5Center = (p5Count - 1) / 2;
assert.equal(p5Center, 131);
const p5CenterWord = pageWords(5)
  .find((word) => word.start <= p5Center && p5Center < word.end);
assert.ok(p5CenterWord);
assert.deepEqual(
  [p5CenterWord.start, p5CenterWord.end, p5CenterWord.values],
  [130, 133, [5, 28, 24]],
);
const wayValues = gpEnglish("WAY");
assert.deepEqual(
  [gp0(p5CenterWord.values), gpPrime(p5CenterWord.values)],
  [gp0(wayValues), gpPrime(wayValues)],
);
assert.deepEqual([gp0(wayValues), gpPrime(wayValues)], [57, 219]);
const p5Shed = p5CenterWord.values.slice(1, -1);
assert.deepEqual(p5Shed, [28]);
assert.equal(signedWords[p5Shed[0]], "THE");
assert.equal(signedWords.indexOf("WAY"), 13);

// Whole-corpus charged transfer. Among complete three-rune words whose two
// official Gematria totals twin any authenticated source word, keep the word's
// center rune under solved SHED and ask whether center-token + twin identity is
// an actual authenticated source bigram. Exactly p3 and p5 survive.
const shared = parseSharedCorpus();
assert.equal(shared.words.length, 2896);
const threeRuneTwinRows = [];
for (const word of shared.words) {
  const values = [...word.runes].map((rune) => {
    const value = runeIndex.get(rune);
    assert.notEqual(value, undefined);
    return value;
  });
  if (values.length !== 3) continue;
  const matches =
    sourcePairs.get(`${gp0(values)},${gpPrime(values)}`) || [];
  if (!matches.length) continue;
  const centerValue = values[1];
  const centerWord = signedWords[centerValue] || null;
  for (const match of matches) {
    const phrase = centerWord ? `${centerWord} ${match.word}` : null;
    threeRuneTwinRows.push({
      page: physicalLP2Page(word.startPage),
      values,
      centerValue,
      centerWord,
      identityIndex: match.index,
      identityWord: match.word,
      phrase,
      authenticatedBigram: phrase ? sourceBigrams.has(phrase) : false,
    });
  }
}
assert.deepEqual(
  threeRuneTwinRows
    .filter((row) => row.authenticatedBigram)
    .map((row) => [
      row.page,
      row.values,
      row.centerValue,
      row.centerWord,
      row.identityIndex,
      row.identityWord,
      row.phrase,
    ]),
  [
    [3, [16, 1, 22], 1, "THE", 2, "PATH", "THE PATH"],
    [5, [5, 28, 24], 28, "THE", 13, "WAY", "THE WAY"],
  ],
);

console.log(JSON.stringify({
  schema: "lp2-p3-p5-shed-source-bigram-transfer-v1",
  classification:
    "source-selected SHED/codeword transfer; authenticated instruction payloads, not body plaintext",
  operatorSource: {
    page: 57,
    words: ["SHED", "CIRCUMFERENCES", "WITHIN", "EMERGE"],
  },
  p3: {
    redSpan: [0, 16],
    terminalWord: p3Terminal,
    dualIdentity: "PATH",
    shedCenter: { value: p3Shed[0], word: "THE" },
    boundaryMark: { value: 13, word: "WAY" },
    readout: ["THE", "PATH", "WAY"],
  },
  p5: {
    pageCenter: p5Center,
    centerWord: p5CenterWord,
    dualIdentity: "WAY",
    shedCenter: { value: p5Shed[0], word: "THE" },
    readout: "THE WAY",
  },
  controls: {
    redSpanTerminalCount: redSpanTerminalRows.length,
    dualSourceRedSpanTerminals:
      redSpanTerminalRows.filter((row) => row.matches.length),
    threeRuneTwinCount: threeRuneTwinRows.length,
    authenticatedBigramHits:
      threeRuneTwinRows.filter((row) => row.authenticatedBigram),
  },
  decision:
    "Solved p57 SHED transfers without retuning to two independently selected source objects. P3's first red-span terminal is the sole red-span terminal dual-twin of an authenticated word: PATH; shedding it yields THE and its immediate red boundary mark13 is WAY. P5's exact center is the unique WAY dual twin and shedding it yields THE. Across all three-rune dual-source twins, only these two produce authenticated source bigrams THE PATH and THE WAY. Preserve as a source-selected instruction/codeword layer; it does not decrypt unknown body prose.",
}, null, 2));

console.log("SFT PASS: p57 SHED -> p3 THE PATH / p5 THE WAY");
