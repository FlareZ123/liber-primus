"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) =>
  fs.readFileSync(path.join(ROOT, relative), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const annotations = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");

const MOD = 29;
const mod = (value) => ((value % MOD) + MOD) % MOD;
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m);

const signedPrefix = signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const allSignedWords = signedPrefix.match(/[A-Za-z]+/g)
  .map((word) => word.toUpperCase());
const sourceWords = allSignedWords.slice(allSignedWords.indexOf("HELLO"), allSignedWords.indexOf("OPENPGP") + 1);
assert.equal(sourceWords.length, 43);

assert.deepEqual(sourceWords.slice(16, 21), [
  "ARE", "THE", "MAP", "THEIR", "MEANING",
]);
assert.deepEqual(sourceWords.slice(21, 26), [
  "IS", "THE", "ROAD", "AND", "THEIR",
]);

/** @param {number} page */
function pageText(page) {
  if (page === 50) return "";
  return parts[page < 50 ? page : page - 1] ?? "";
}

/** @param {number} page */
function pageWords(page) {
  const out = [];
  let local = 0;
  let current = [];
  let start = null;

  const flush = () => {
    if (!current.length) return;
    out.push({ page, start, end: local, values: current.slice() });
    current = [];
    start = null;
  };

  for (const character of pageText(page)) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      if (start === null) start = local;
      current.push(value);
      local += 1;
    } else if (character === "/" || /\s/u.test(character)) {
      // physical flow only
    } else {
      flush();
    }
  }
  flush();
  return out;
}

/** @param {number[]} values */
function sumProduct(values) {
  let sum = 0;
  let product = 1;
  for (const value of values) {
    sum = mod(sum + value);
    product = mod(product * value);
  }
  return [sum, product];
}

const p49Annotation = annotations.pages.find((page) => page.page === 49);
assert.deepEqual(p49Annotation.large_punctuation, [[66, 10, "red"]]);
const p49Word = pageWords(49).find((word) => word.end === 66);
assert.ok(p49Word);
assert.equal(p49Word.start, 60);
assert.deepEqual(p49Word.values, [22, 12, 7, 11, 13, 23]);

const outer = sumProduct(p49Word.values);
const inner4 = sumProduct(p49Word.values.slice(1, -1));
const coreValues = p49Word.values.slice(2, -2);
const core = sumProduct(coreValues);
assert.deepEqual(outer, [1, 20]);
assert.deepEqual(inner4, [14, 6]);
assert.deepEqual(coreValues, [7, 11]);
assert.deepEqual(core, [18, 19]);

const packet = [
  mod(10 + p49Word.values.length),
  outer[0],
  core[0],
  core[1],
  outer[1],
];
assert.deepEqual(packet, [16, 1, 18, 19, 20]);
assert.deepEqual(
  packet.map((value) => sourceWords[value]),
  sourceWords.slice(16, 21),
);
assert.deepEqual(
  packet.map((value) => value >= 1 ? sourceWords[value - 1] : null),
  ["WORDS", "HELLO", "THE", "MAP", "THEIR"],
);

// The already frozen p36 odd-word packet does not directly extend into p39.
const p39Hits = [];
for (const word of pageWords(39)) {
  if (word.values.length < 5 || word.values.length % 2 === 0) continue;
  const wordOuter = sumProduct(word.values);
  const center = word.values[(word.values.length - 1) / 2];
  for (let depth = 1; word.values.length - 2 * depth >= 3; depth += 1) {
    const inner = sumProduct(word.values.slice(depth, word.values.length - depth));
    const numbers = [wordOuter[0], wordOuter[1], center, inner[0], inner[1]];
    const tokens = numbers.map((value) => sourceWords[value]);
    if (tokens.join("|") === sourceWords.slice(16, 21).join("|")) {
      p39Hits.push({ start: word.start, depth, numbers });
    }
  }
}
assert.deepEqual(p39Hits, []);

const sourceWindows = new Map();
for (let index = 0; index + 4 < sourceWords.length; index += 1) {
  sourceWindows.set(sourceWords.slice(index, index + 5).join("|"), index);
}

const scalarRules = [
  ["mark+length", (mark, length) => mod(mark + length)],
  ["mark-length", (mark, length) => mod(mark - length)],
  ["length-mark", (mark, length) => mod(length - mark)],
  ["mark*length", (mark, length) => mod(mark * length)],
  ["mark", (mark) => mark],
  ["length", (_mark, length) => mod(length)],
];

const candidates = [];
for (const pageAnnotation of annotations.pages) {
  if (pageAnnotation.page > 57) continue;
  const words = pageWords(pageAnnotation.page);

  for (const [offset, mark, ink] of pageAnnotation.large_punctuation ?? []) {
    for (const side of ["before", "after"]) {
      const word = words.find((entry) =>
        side === "before" ? entry.end === offset : entry.start === offset);
      if (!word || word.values.length < 2 || word.values.length % 2 !== 0) {
        continue;
      }

      const wordOuter = sumProduct(word.values);
      const middle = word.values.length / 2;
      const wordCoreValues = word.values.slice(middle - 1, middle + 1);
      const wordCore = sumProduct(wordCoreValues);

      candidates.push({
        page: pageAnnotation.page,
        offset,
        mark,
        ink,
        side,
        start: word.start,
        values: word.values,
        outer: wordOuter,
        coreValues: wordCoreValues,
        core: wordCore,
      });
    }
  }
}
assert.equal(candidates.length, 34);

const hits = [];
for (const row of candidates) {
  const length = row.values.length;
  for (const [scalarName, scalarRule] of scalarRules) {
    const scalar = scalarRule(row.mark, length);

    for (const swapOuter of [false, true]) {
      for (const swapCore of [false, true]) {
        const outerPair = swapOuter
          ? [row.outer[1], row.outer[0]]
          : row.outer;
        const corePair = swapCore
          ? [row.core[1], row.core[0]]
          : row.core;

        for (const scalarPosition of ["prefix", "suffix"]) {
          const numbers = scalarPosition === "prefix"
            ? [scalar, outerPair[0], corePair[0], corePair[1], outerPair[1]]
            : [outerPair[0], corePair[0], corePair[1], outerPair[1], scalar];

          for (const origin of [0, 1]) {
            const tokens = numbers.map((value) => {
              if (origin === 0) return sourceWords[value];
              return value >= 1 ? sourceWords[value - 1] : null;
            });
            if (tokens.some((token) => token === null)) continue;
            const sourceStart = sourceWindows.get(tokens.join("|"));
            if (sourceStart === undefined) continue;

            hits.push({
              page: row.page,
              offset: row.offset,
              mark: row.mark,
              side: row.side,
              start: row.start,
              values: row.values,
              scalarName,
              swapOuter,
              swapCore,
              scalarPosition,
              origin,
              numbers,
              tokens,
              sourceStart,
            });
          }
        }
      }
    }
  }
}

assert.deepEqual(hits, [{
  page: 49,
  offset: 66,
  mark: 10,
  side: "before",
  start: 60,
  values: [22, 12, 7, 11, 13, 23],
  scalarName: "mark+length",
  swapOuter: false,
  swapCore: false,
  scalarPosition: "prefix",
  origin: 0,
  numbers: [16, 1, 18, 19, 20],
  tokens: ["ARE", "THE", "MAP", "THEIR", "MEANING"],
  sourceStart: 16,
}]);

assert.equal(hits.filter(row => row.numbers.every((v, i) => v === row.numbers[0] + i)).length, 0);

const output = {
  classification:
    "prospectively target-locked signed-register continuation; not native plaintext or a general cipher",
  p49_receiver: {
    mark: 10,
    start: p49Word.start,
    values: p49Word.values,
    outer,
    inner4,
    coreValues,
    core,
    packet,
    tokens: packet.map((value) => sourceWords[value]),
  },
  family_charge: {
    boundary_receivers: candidates.length,
    scalar_rules: scalarRules.map(([name]) => name),
    presentations: candidates.length * 6 * 2 * 2 * 2 * 2,
    exact_source_window_hits: hits,
  },
  next_locked_target: {
    source_indices: [21, 22, 23, 24, 25],
    tokens: sourceWords.slice(21, 26),
  },
};

console.log(JSON.stringify(output, null, 2));
