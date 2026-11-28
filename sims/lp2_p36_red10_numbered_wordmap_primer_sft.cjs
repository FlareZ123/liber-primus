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
const allSignedWords = signedPrefix.match(/[A-Za-z]+/g).map((word) => word.toUpperCase());
const sourceWords = allSignedWords.slice(allSignedWords.indexOf("HELLO"), allSignedWords.indexOf("OPENPGP") + 1);
assert.equal(sourceWords.length, 43);
assert.deepEqual(sourceWords.slice(0, 16), [
  "HELLO", "THE", "PATH", "LIES", "EMPTY", "EPIPHANY", "SEEKS", "THE",
  "DEVOTED", "LIBER", "PRIMUS", "IS", "THE", "WAY", "ITS", "WORDS",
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
      // Physical line/page flow is not a word boundary.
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

/** @param {number[]} values */
function recursiveLayers(values) {
  const out = [];
  let layer = values.slice();
  while (layer.length) {
    const [sum, product] = sumProduct(layer);
    out.push({
      values: layer.slice(),
      length: layer.length,
      sum,
      product,
      center: layer.length % 2 ? layer[(layer.length - 1) / 2] : null,
    });
    if (layer.length <= 2) break;
    layer = layer.slice(1, -1);
  }
  return out;
}

const p36Words = pageWords(36);
const opening = p36Words.find((word) => word.start === 92);
assert.ok(opening);
assert.equal(opening.end, 99);
assert.deepEqual(opening.values, [10, 2, 3, 8, 27, 6, 8]);

const p36Marks = annotations.pages
  .find((page) => page.page === 36).large_punctuation;
assert.deepEqual(p36Marks, [[99, 10, "red"]]);

const layers = recursiveLayers(opening.values);
assert.deepEqual(layers.map((layer) => layer.length), [7, 5, 3, 1]);
assert.deepEqual(layers.map((layer) => layer.product), [1, 4, 10, 8]);
const selectedInner = layers.filter((layer) => layer.product === 10);
assert.equal(selectedInner.length, 1);
assert.equal(selectedInner[0].length, 3);
assert.deepEqual(selectedInner[0].values, [3, 8, 27]);

const outerPair = sumProduct(opening.values);
const center = opening.values[(opening.values.length - 1) / 2];
const innerPair = sumProduct(selectedInner[0].values);
assert.deepEqual(outerPair, [6, 1]);
assert.equal(center, 8);
assert.deepEqual(innerPair, [9, 10]);

const packet = [...outerPair, center, ...innerPair];
assert.deepEqual(packet, [6, 1, 8, 9, 10]);
const packetTokens = packet.map((value) => sourceWords[value]);
assert.deepEqual(packetTokens, sourceWords.slice(6, 11));
assert.deepEqual(packetTokens, ["SEEKS", "THE", "DEVOTED", "LIBER", "PRIMUS"]);

// The visible numbered labels are preserved literally in the transcription.
const numberedLabels = [36, 37, 38]
  .flatMap((page) => [...pageText(page).matchAll(/(?:^|\n)([1-5])-/g)]
    .map((match) => Number(match[1])));
assert.deepEqual(numberedLabels, [1, 2, 3, 4, 5]);

const firstWindow = numberedLabels.map((value) => sourceWords[value]);
const shiftedWindow = numberedLabels.map((value) => sourceWords[10 + value]);
assert.deepEqual(firstWindow, sourceWords.slice(1, 6));
assert.deepEqual(shiftedWindow, sourceWords.slice(11, 16));
assert.deepEqual(
  [...firstWindow, ...packetTokens, ...shiftedWindow],
  sourceWords.slice(1, 16),
);

// One-based lookup cannot reproduce the middle continuation.
const oneBasedPacket = packet.map((value) => value >= 1 ? sourceWords[value - 1] : null);
assert.deepEqual(oneBasedPacket, ["EPIPHANY", "HELLO", "THE", "DEVOTED", "LIBER"]);
assert.notDeepEqual(oneBasedPacket, sourceWords.slice(5, 10));
assert.equal(
  oneBasedPacket.filter((token, index) => token === sourceWords[5 + index]).length,
  4,
);

// Direct red10 receiver selection across unknown p0-p55.
const red10Before = [];
for (const pageAnnotation of annotations.pages) {
  if (pageAnnotation.page > 55) continue;
  const words = pageWords(pageAnnotation.page);
  for (const [offset, count, ink] of pageAnnotation.large_punctuation ?? []) {
    if (count !== 10) continue;
    const before = words.find((word) => word.end === offset);
    red10Before.push({
      page: pageAnnotation.page,
      offset,
      ink,
      before: before ? before.values : null,
      start: before ? before.start : null,
    });
  }
}
assert.deepEqual(red10Before.map((row) => [row.page, row.offset]), [
  [36, 99], [38, 186], [49, 66],
]);
assert.deepEqual(
  red10Before.filter((row) => row.before && row.before[0] === 10)
    .map((row) => [row.page, row.start]),
  [[36, 92]],
);

// Full natural-presentation family charge.
const pageLocalWords = [];
for (let page = 0; page <= 55; page += 1) {
  if (page !== 50) pageLocalWords.push(...pageWords(page));
}
assert.equal(pageLocalWords.length, 2928);

const sourceWindows = new Set();
for (let index = 0; index + 4 < sourceWords.length; index += 1) {
  sourceWindows.add(sourceWords.slice(index, index + 5).join("|"));
}
const blockPermutations = [
  [0, 1, 2], [0, 2, 1], [1, 0, 2],
  [1, 2, 0], [2, 0, 1], [2, 1, 0],
];
const familyHits = [];

for (const word of pageLocalWords) {
  if (word.values.length < 5 || word.values.length % 2 === 0) continue;
  const outer = sumProduct(word.values);
  const wordCenter = word.values[(word.values.length - 1) / 2];

  for (let depth = 1; word.values.length - 2 * depth >= 3; depth += 1) {
    const innerValues = word.values.slice(depth, word.values.length - depth);
    const inner = sumProduct(innerValues);

    for (const swapOuter of [false, true]) {
      for (const swapInner of [false, true]) {
        const outerBlock = swapOuter ? [outer[1], outer[0]] : outer;
        const innerBlock = swapInner ? [inner[1], inner[0]] : inner;
        const blocks = [outerBlock, [wordCenter], innerBlock];

        for (const blockOrder of blockPermutations) {
          const numbers = blockOrder.flatMap((index) => blocks[index]);
          for (const origin of [0, 1]) {
            const tokens = numbers.map((value) => {
              if (origin === 0) return sourceWords[value];
              return value >= 1 ? sourceWords[value - 1] : null;
            });
            if (tokens.some((token) => token === null)) continue;
            if (!sourceWindows.has(tokens.join("|"))) continue;

            familyHits.push({
              page: word.page,
              start: word.start,
              end: word.end,
              depth,
              swapOuter,
              swapInner,
              blockOrder,
              origin,
              numbers,
              tokens,
            });
          }
        }
      }
    }
  }
}

assert.deepEqual(familyHits, [{
  page: 36,
  start: 92,
  end: 99,
  depth: 2,
  swapOuter: false,
  swapInner: false,
  blockOrder: [0, 1, 2],
  origin: 0,
  numbers: [6, 1, 8, 9, 10],
  tokens: ["SEEKS", "THE", "DEVOTED", "LIBER", "PRIMUS"],
}]);

assert.equal(familyHits.filter(row => row.numbers.every((v, i) => v === row.numbers[0] + i)).length, 0);

// Independent closing-bracket checksum.
const p38Words = pageWords(38);
const closing = p38Words.find((word) => word.end === 186);
assert.ok(closing);
assert.deepEqual(closing.values, [8, 5]);
assert.deepEqual(closing.values, [center, numberedLabels.length]);

const exact85 = pageLocalWords.filter((word) =>
  word.values.length === 2 && word.values[0] === 8 && word.values[1] === 5);
assert.deepEqual(exact85.map((word) => [word.page, word.start]), [
  [0, 235], [38, 184],
]);
assert.deepEqual(
  red10Before.filter((row) =>
    row.before && row.before.length === 2 && row.before[0] === 8 && row.before[1] === 5)
    .map((row) => [row.page, row.start]),
  [[38, 184]],
);

// Solved p56 red10 control does not instantiate the p36 packet.
const p56Annotation = annotations.pages.find((page) => page.page === 56);
const p56Mark = p56Annotation.large_punctuation.find((entry) => entry[1] === 10);
assert.deepEqual(p56Mark, [45, 10, "red"]);
const p56Words = pageWords(56);
assert.deepEqual(p56Words.find((word) => word.end === 45).values, [5, 25]);
assert.deepEqual(p56Words.find((word) => word.start === 45).values, [5, 23]);

const output = {
  classification:
    "strong source-selected p36-p38 signed-register/codeword primer; not native unknown-page plaintext or a general body cipher",
  opening_receiver: {
    page: 36,
    start: 92,
    end: 99,
    values: opening.values,
    recursive_products: layers.map((layer) => layer.product),
    selected_inner: selectedInner[0].values,
    packet,
    packet_tokens: packetTokens,
  },
  numbered_block: {
    labels: numberedLabels,
    words_1_to_5: firstWindow,
    mark_plus_labels: numberedLabels.map((value) => 10 + value),
    words_11_to_15: shiftedWindow,
    reconstructed_words_1_to_15: [...firstWindow, ...packetTokens, ...shiftedWindow],
  },
  family_charge: {
    page_local_words: pageLocalWords.length,
    presentations_per_word_depth: 48,
    exact_forward_source_window_hits: familyHits,
  },
  closing_checksum: {
    page: 38,
    start: closing.start,
    values: closing.values,
    equals_opening_center_and_passage_count: true,
    corpus_exact_8_5_hits: exact85.map((word) => [word.page, word.start]),
  },
};

console.log(JSON.stringify(output, null, 2));
