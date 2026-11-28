'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const annotations = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8'));
const transcription = fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);
const mod29 = (value) => ((value % 29) + 29) % 29;

function pageWords(page) {
  const source = corpus.pages.find((entry) => entry.page === page).indices;
  const segment = parts[page >= 51 ? page - 1 : page];
  const out = [];
  let offset = 0;
  let start = 0;
  let current = [];
  const flush = () => {
    if (!current.length) return;
    out.push({ start, end: offset, values: current.slice() });
    current = [];
  };
  for (const ch of segment) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current.length) start = offset;
      assert.equal(source[offset], value);
      current.push(value);
      offset += 1;
    } else if (ch === '/' || /\s/u.test(ch)) {
      continue;
    } else {
      flush();
    }
  }
  flush();
  assert.equal(offset, source.length);
  return out;
}

const rows = [];
for (const ann of annotations.pages) {
  if (ann.page > 55 || ann.red_spans?.length !== 1 || ann.red_spans[0].start !== 0) continue;
  const page = corpus.pages.find((entry) => entry.page === ann.page);
  const prefix = ann.red_spans[0].length;
  const body = page.indices.slice(prefix);
  assert.equal(body.length % 2, 1);
  const centerOffset = prefix + (body.length - 1) / 2;
  const word = pageWords(ann.page).find((candidate) => candidate.start <= centerOffset && centerOffset < candidate.end);
  assert.ok(word);
  rows.push({
    page: ann.page,
    prefix,
    bodyLength: body.length,
    centerOffset,
    centerRune: page.indices[centerOffset],
    centerWordStart: word.start,
    centerWordLength: word.values.length,
    centerWordSum: mod29(word.values.reduce((sum, value) => sum + value, 0)),
    centerWordProduct: word.values.reduce((product, value) => mod29(product * value), 1),
    atWordStart: centerOffset === word.start,
    atWordEnd: centerOffset === word.end - 1,
  });
}

assert.deepEqual(rows.map((row) => row.page), [0, 8, 23, 27, 40, 54]);
assert.deepEqual(rows.map((row) => row.centerRune), [14, 26, 4, 26, 21, 24]);
assert.deepEqual(rows.map((row) => row.centerWordSum), [18, 27, 18, 27, 22, 28]);

const divineCenters = rows.filter((row) => row.centerRune === 26);
assert.deepEqual(divineCenters.map((row) => row.page), [8, 27]);
assert.ok(divineCenters.every((row) => row.centerWordSum === 27));
assert.deepEqual(
  divineCenters.map((row) => [row.centerWordLength, row.atWordStart, row.atWordEnd]),
  [[10, false, true], [7, true, false]]
);

const oddWholePages = corpus.pages.filter((page) => page.page <= 55 && page.indices.length % 2 === 1);
const wholePageCenter26 = oddWholePages
  .filter((page) => page.indices[(page.indices.length - 1) / 2] === 26)
  .map((page) => page.page);
assert.equal(oddWholePages.length, 32);
assert.deepEqual(wholePageCenter26, []);

console.log(JSON.stringify({
  semanticTarget: {
    value: 26,
    source: 'historical Hebrew gematria YHWH; see resources/external/yhwh-gematria26-source-note.md',
    discoveryBoundary: 'recognized after p8 body-center26 was already known',
  },
  singleRedPrefixRows: rows,
  divineCenters,
  wholePageControl: { oddRunePages: oddWholePages.length, center26Pages: wholePageCenter26 },
  decision: 'p8 and p27 alone have post-red body center26; both center words sum27. Semantic/navigation cross-lock only, not a key or plaintext recovery.'
}, null, 2));
