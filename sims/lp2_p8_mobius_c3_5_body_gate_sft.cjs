#!/usr/bin/env node
'use strict';

// Bounded LP1 p05 MOBIUS -> LP2 p8 3^5 product-poset transform test.
// Reads only the checked-in original corpus, ink annotations and GP trigram model.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const annotations = read('resources/liber-primus/lp2-ink-annotations.json');
const corpus = read('resources/liber-primus/lp2-corpus.json');
const model = read('resources/control/latin-vulgate-gp-trigrams.json');

const page = corpus.pages.find(p => p.page === 8);
const ink = annotations.pages.find(p => p.page === 8);
assert(page && ink, 'p8 source records must exist');
assert.equal(page.indices.length, 255);
assert.equal(ink.red_spans.length, 1);
assert.equal(ink.red_spans[0].start, 0);
assert.equal(ink.red_spans[0].length, 12);

const blackStart = Math.max(...ink.red_spans.map(s => s.start + s.length));
const source = page.indices.slice(blackStart);
assert.equal(blackStart, 12);
assert.equal(source.length, 243);
assert.deepEqual([...new Set(source)].sort((a, b) => a - b), Array.from({length: 29}, (_, i) => i));
assert.equal(corpus.translit.length, 29);

// C3^5 product-poset Mobius inversion. Each C3 coordinate uses
// g(0)=f(0), g(1)=f(1)-f(0), g(2)=f(2)-f(1), modulo 29.
// Its inverse is the zeta transform (prefix sums) on each coordinate.
// The five tensor strides are fixed by ordinary base-3 row-major order.
function transform(input, inverse) {
  let a = input.slice();
  for (const stride of [1, 3, 9, 27, 81]) {
    const b = a.slice();
    for (let base = 0; base < 243; base += 3 * stride) {
      for (let j = 0; j < stride; j++) {
        const x0 = a[base + j];
        const x1 = a[base + stride + j];
        const x2 = a[base + 2 * stride + j];
        if (inverse) {
          b[base + j] = x0;
          b[base + stride + j] = (x1 + x0) % 29;
          b[base + 2 * stride + j] = (x2 + x1 + x0) % 29;
        } else {
          b[base + j] = x0;
          b[base + stride + j] = (x1 - x0 + 29) % 29;
          b[base + 2 * stride + j] = (x2 - x1 + 29) % 29;
        }
      }
    }
    a = b;
  }
  return a;
}

assert.deepEqual(transform(transform(source, false), true), source);
assert.deepEqual(transform(transform(source, true), false), source);

const trigramCounts = new Map(model.t.map(([k, v]) => [k, v]));
const denominator = model.n + 29 ** 3;
function trigramScore(a) {
  let total = 0;
  for (let i = 0; i < a.length - 2; i++) {
    const key = a[i] * 841 + a[i + 1] * 29 + a[i + 2];
    total += Math.log(((trigramCounts.get(key) || 0) + 1) / denominator);
  }
  return total / (a.length - 2);
}
function ioc(a) {
  const counts = Array(29).fill(0);
  for (const x of a) counts[x]++;
  return counts.reduce((s, n) => s + n * (n - 1), 0) / (a.length * (a.length - 1));
}
function xorshift32(seed) {
  let x = seed >>> 0;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}
function quantile(values, q) {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.floor(q * (sorted.length - 1))];
}
function matchedShuffleNull(candidate, seed, N = 10000) {
  const random = xorshift32(seed);
  const observed = trigramScore(candidate);
  const scores = [];
  for (let n = 0; n < N; n++) {
    const shuffled = candidate.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    scores.push(trigramScore(shuffled));
  }
  return {
    N,
    q50: quantile(scores, 0.50),
    q95: quantile(scores, 0.95),
    q99: quantile(scores, 0.99),
    max: Math.max(...scores),
    empiricalUpperTail: (1 + scores.filter(s => s >= observed).length) / (N + 1)
  };
}

const mobius = transform(source, false);
const zeta = transform(source, true);
const summarize = (a, seed) => ({
  ioc: ioc(a),
  gpTrigramLogScore: trigramScore(a),
  first40: a.slice(0, 40).map(x => corpus.translit[x]).join(' '),
  matchedUnigramShuffle: matchedShuffleNull(a, seed)
});

const result = {
  receiver: 'p8 black body, original rune offsets 12..254',
  dimensions: '3x3x3x3x3, row-major, strides 1/3/9/27/81',
  sourceRunes: source.length,
  alphabetCoverage: 29,
  scoreModel: {
    source: 'resources/control/latin-vulgate-gp-trigrams.json',
    language: model.sourceLanguage,
    trigrams: model.n,
    smoothing: 'add-one over 29^3'
  },
  source: { ioc: ioc(source), gpTrigramLogScore: trigramScore(source) },
  mobius: summarize(mobius, 0x23a5),
  zeta: summarize(zeta, 0x23a6),
  exactInverseControls: true
};
process.stdout.write(JSON.stringify(result, null, 2) + '\n');
