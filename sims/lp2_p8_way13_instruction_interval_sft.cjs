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
const signedWords = signed2016.split('Hash: SHA1\n\n')[1].split('\n-----BEGIN PGP SIGNATURE-----')[0].match(/[A-Za-z]+/g).slice(0, 43).map((word) => word.toUpperCase());
assert.deepEqual(signedWords.slice(13, 24), ['WAY','ITS','WORDS','ARE','THE','MAP','THEIR','MEANING','IS','THE','ROAD']);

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
  const red = new Set();
  const annotation = ink.pages.find((entry) => entry.page === page);
  for (const span of annotation?.red_spans ?? []) {
    for (let i = span.start; i < span.start + span.length; i += 1) red.add(i);
  }
  return pageFragments(page).filter((fragment) => {
    for (let i = fragment.start; i < fragment.end; i += 1) if (red.has(i)) return false;
    return true;
  });
}

const rays = {
  topLeft: [1,9,17,24],
  topRight: [5,11,17,24],
  rightTop: [13,19,25,24],
  rightBottom: [41,33,25,24],
  bottomRight: [47,39,31,24],
  bottomLeft: [43,37,31,24],
  leftBottom: [35,29,23,24],
  leftTop: [7,15,23,24],
};
const modes = ['first','last','length','sum','product'];

/** @param {{values:number[]}} fragment @param {string} mode */
function descriptor(fragment, mode) {
  if (mode === 'first') return fragment.values[0];
  if (mode === 'last') return fragment.values[fragment.values.length - 1];
  if (mode === 'length') return fragment.values.length % 29;
  if (mode === 'sum') return fragment.values.reduce((a,b) => (a + b) % 29, 0);
  return fragment.values.reduce((a,b) => (a * b) % 29, 1);
}

let windows = 0;
let combinations = 0;
const intervalEndpointHits = [];
const exactHits = [];
const selectedPredicateHits = [];

for (const pageEntry of corpus.pages.filter((entry) => entry.page <= 55 && entry.runic_count > 0)) {
  const black = blackFragments(pageEntry.page);
  for (let window = 0; window + 49 <= black.length; window += 1) {
    windows += 1;
    const square = black.slice(window, window + 49);
    for (const [ray, indices] of Object.entries(rays)) {
      for (const mode of modes) {
        combinations += 1;
        const values = indices.map((index) => descriptor(square[index], mode));
        const inSpan = values.every((value) => value >= 13 && value <= 23);
        const endpoints = values.includes(13) && values.includes(23);
        if (inSpan && endpoints) intervalEndpointHits.push({ page: pageEntry.page, window, ray, mode, values });
        if (values.join(',') === '13,21,14,23') exactHits.push({ page: pageEntry.page, window, ray, mode });
      }
    }
    const cell13 = square[13];
    const selfIndexed = cell13.values.length > 1 && cell13.values[0] === 13 && cell13.values[cell13.values.length - 1] === 13;
    const selected = rays.rightTop.map((index) => descriptor(square[index], 'last'));
    if (selfIndexed && selected.every((value) => value >= 13 && value <= 23) && selected.includes(13) && selected.includes(23)) {
      selectedPredicateHits.push({ page: pageEntry.page, window, values: selected });
    }
  }
}

assert.equal(windows, 461);
assert.equal(combinations, 18440);
assert.equal(intervalEndpointHits.length, 26);
assert.deepEqual(exactHits, [{ page: 8, window: 0, ray: 'rightTop', mode: 'last' }]);
assert.deepEqual(selectedPredicateHits, [{ page: 8, window: 0, values: [13,21,14,23] }]);

const p8 = blackFragments(8).slice(0, 49);
const local = [];
for (const [ray, indices] of Object.entries(rays)) {
  for (const mode of modes) {
    const values = indices.map((index) => descriptor(p8[index], mode));
    if (values.every((value) => value >= 13 && value <= 23)) {
      local.push({ ray, mode, values, endpoints: values.includes(13) && values.includes(23) });
    }
  }
}
assert.deepEqual(local, [
  { ray: 'rightTop', mode: 'last', values: [13,21,14,23], endpoints: true },
  { ray: 'rightBottom', mode: 'product', values: [15,17,13,20], endpoints: false },
  { ray: 'bottomLeft', mode: 'last', values: [17,22,17,23], endpoints: false },
]);

console.log(JSON.stringify({
  signedInstructionSpan: signedWords.slice(13,24),
  windows,
  combinations,
  intervalEndpointHitCount: intervalEndpointHits.length,
  exactHits,
  selectedPredicateHits,
  p8AllInSpan: local,
}, null, 2));
