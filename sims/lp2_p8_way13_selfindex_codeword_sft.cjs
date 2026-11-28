'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const ink = JSON.parse(fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8'));
const transcription = fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');
const signed2016 = fs.readFileSync(path.join(ROOT, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);
const signedWords = signed2016
  .split('Hash: SHA1\n\n')[1]
  .split('\n-----BEGIN PGP SIGNATURE-----')[0]
  .match(/[A-Za-z]+/g)
  .slice(0, 43)
  .map((word) => word.toUpperCase());

assert.equal(signedWords[1], 'THE');
assert.equal(signedWords[8], 'DEVOTED');
assert.equal(signedWords[13], 'WAY');
assert.equal(signedWords[21], 'IS');

/** @param {number} page */
function pageFragments(page) {
  const segment = parts[page >= 51 ? page - 1 : page] ?? '';
  const source = corpus.pages.find((entry) => entry.page === page).indices;
  const fragments = [];
  let offset = 0;
  let start = 0;
  let current = [];
  const flush = () => {
    if (current.length === 0) return;
    fragments.push({ start, end: offset, values: current.slice() });
    current = [];
  };
  for (const char of segment) {
    const value = runeIndex.get(char);
    if (value !== undefined) {
      assert.equal(source[offset], value);
      if (current.length === 0) start = offset;
      current.push(value);
      offset += 1;
    } else if (char === '/' || /\s/u.test(char)) {
      continue;
    } else {
      flush();
    }
  }
  flush();
  assert.equal(offset, source.length);
  return fragments;
}

/** @param {number} page */
function blackFragments(page) {
  const annotation = ink.pages.find((entry) => entry.page === page);
  const red = new Set();
  for (const span of annotation?.red_spans ?? []) {
    for (let offset = span.start; offset < span.start + span.length; offset += 1) red.add(offset);
  }
  return pageFragments(page).filter((fragment) => {
    for (let offset = fragment.start; offset < fragment.end; offset += 1) {
      if (red.has(offset)) return false;
    }
    return true;
  });
}

/** @param {number[]} values */
function wordMap(values) {
  return values.map((value) => signedWords[value]);
}

const p8 = blackFragments(8);
assert.equal(pageFragments(8).length, 51);
assert.equal(p8.length, 49);
assert.deepEqual(p8[13], { start: 63, end: 67, values: [13, 21, 1, 13] });
assert.deepEqual(wordMap(p8[13].values), ['WAY', 'IS', 'THE', 'WAY']);
assert.deepEqual(p8[12].values, [28, 4, 12]);
assert.deepEqual(wordMap(p8[12].values), ['THE', 'EMPTY', 'THE']);

const selfIndexedBothEnds = [];
const exactWayOccurrences = [];
for (const pageEntry of corpus.pages.filter((entry) => entry.page <= 55 && entry.runic_count > 0)) {
  const fragments = blackFragments(pageEntry.page);
  for (let index = 0; index < fragments.length; index += 1) {
    const fragment = fragments[index];
    if (index < 29 && fragment.values[0] === index && fragment.values[fragment.values.length - 1] === index) {
      selfIndexedBothEnds.push({ page: pageEntry.page, index, start: fragment.start, values: fragment.values });
    }
    if (
      fragment.values.length === 4
      && fragment.values[0] === 13
      && fragment.values[1] === 21
      && fragment.values[2] === 1
      && fragment.values[3] === 13
    ) exactWayOccurrences.push({ page: pageEntry.page, index, start: fragment.start });
  }
}

assert.deepEqual(selfIndexedBothEnds, [
  { page: 2, index: 1, start: 2, values: [1] },
  { page: 8, index: 13, start: 63, values: [13, 21, 1, 13] },
  { page: 15, index: 26, start: 135, values: [26] },
  { page: 21, index: 28, start: 151, values: [28] },
]);
assert.deepEqual(selfIndexedBothEnds.filter((hit) => hit.values.length > 1), [
  { page: 8, index: 13, start: 63, values: [13, 21, 1, 13] },
]);
assert.deepEqual(exactWayOccurrences, [{ page: 8, index: 13, start: 63 }]);

const p26 = pageFragments(26).find((fragment) => fragment.start === 16);
assert.ok(p26);
assert.deepEqual(p26.values, [13, 28, 8, 27, 1]);
const p26Oriented = p26.values.slice(1).concat(p26.values[0]);
assert.deepEqual(wordMap(p26Oriented), ['THE', 'DEVOTED', 'ARE', 'THE', 'WAY']);

assert.equal(signedWords[14], 'ITS');
assert.equal(signedWords[23], 'ROAD');

const homologyPath = [13, 19, 25, 24];
const selectedFragments = homologyPath.map((index) => p8[index]);
const productMod29 = (values) => values.reduce(
  (product, value) => (product * value) % 29,
  1,
);
const channels = {
  first: selectedFragments.map((fragment) => fragment.values[0]),
  last: selectedFragments.map(
    (fragment) => fragment.values[fragment.values.length - 1],
  ),
  length: selectedFragments.map((fragment) => fragment.values.length),
  sum: selectedFragments.map(
    (fragment) => fragment.values.reduce((sum, value) => (sum + value) % 29, 0),
  ),
  product: selectedFragments.map((fragment) => productMod29(fragment.values)),
};
assert.deepEqual(channels, {
  first: [13, 28, 24, 3],
  last: [13, 21, 14, 23],
  length: [4, 5, 7, 4],
  sum: [19, 4, 17, 11],
  product: [11, 22, 13, 20],
});
assert.deepEqual(wordMap(channels.last), ['WAY', 'IS', 'ITS', 'ROAD']);
assert.deepEqual(
  Object.entries(channels)
    .filter(([, values]) => values[0] === 13 && values[values.length - 1] === 23)
    .map(([name]) => name),
  ['last'],
);

// The selected WAY cell is the first non-corner cell from the top of the
// right edge. Preserve that same side/rank while each circumference is shed.
const homologyRays = {
  topLeft: [1, 9, 17, 24],
  topRight: [5, 11, 17, 24],
  rightTop: [13, 19, 25, 24],
  rightBottom: [41, 33, 25, 24],
  bottomRight: [47, 39, 31, 24],
  bottomLeft: [43, 37, 31, 24],
  leftBottom: [35, 29, 23, 24],
  leftTop: [7, 15, 23, 24],
};
const rayTerminalWords = Object.fromEntries(Object.entries(homologyRays).map(
  ([name, indices]) => [
    name,
    wordMap(indices.map(
      (index) => p8[index].values[p8[index].values.length - 1],
    )),
  ],
));
assert.deepEqual(rayTerminalWords.rightTop, ['WAY', 'IS', 'ITS', 'ROAD']);
assert.equal(
  Object.entries(rayTerminalWords)
    .filter(([, words]) => words[0] === 'WAY')
    .length,
  1,
);

console.log(JSON.stringify({
  p8BlackFragments: p8.length,
  target: { page: 8, blackFragmentIndex: 13, runeOffset: 63, values: p8[13].values, decoded: wordMap(p8[13].values).join(' ') },
  oneBasedControl: { zeroBasedIndex: 12, values: p8[12].values, decoded: wordMap(p8[12].values).join(' ') },
  selfIndexedBothEnds,
  exactWayOccurrences,
  nestedCircumference: {
    path: homologyPath,
    channels,
    decodedTerminal: wordMap(channels.last).join(' '),
    rayTerminalWords,
  },
}, null, 2));
