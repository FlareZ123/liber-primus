#!/usr/bin/env node
'use strict';

// Source-locked direct-consumer test for the p40–53 receiver.
// Inputs: canonical LP2 rune indices and the source-derived p50 base-60 byte table.
// No seed, phase, alignment, or key search is performed.

const fs = require('fs');
const corpus = JSON.parse(fs.readFileSync('resources/liber-primus/lp2-corpus.json', 'utf8'));
const grid = JSON.parse(fs.readFileSync('resources/liber-primus/lp2-grid-256.json', 'utf8'));

const MOD = 29;
const ORDER = 840;
const Q = [17, 24];                 // GF(29^2), u^2 = 3u + 8
const START_EXPONENT = 5 * 29 + 8;  // p40 red state [punctuation count, red-span length]

const mod = n => ((n % MOD) + MOD) % MOD;
const fieldMul = ([a, b], [c, d]) => [
  mod(a * c + 8 * b * d),
  mod(a * d + b * c + 3 * b * d),
];

function fieldPow(base, exponent) {
  let e = ((exponent % ORDER) + ORDER) % ORDER;
  let acc = [1, 0];
  let x = base.slice();
  while (e > 0) {
    if (e & 1) acc = fieldMul(acc, x);
    x = fieldMul(x, x);
    e = Math.floor(e / 2);
  }
  return acc;
}

if (fieldPow(Q, ORDER)[0] !== 1 || fieldPow(Q, ORDER)[1] !== 0) {
  throw new Error('Q^840 != 1');
}
if (fieldPow(Q, 29).join(',') !== '2,5') {
  throw new Error('unexpected Frobenius value Q^29');
}
if (fieldPow(Q, START_EXPONENT).join(',') !== '18,21') {
  throw new Error('p40 state [5,8] does not resolve to Q^153=[18,21]');
}

const pages = [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 52, 53];
const body = corpus.pages[40].indices.slice(8).concat(
  ...pages.slice(1).map(p => corpus.pages[p].indices)
);
if (body.length !== 3000) {
  throw new Error(`expected 3000 receiver runes, got ${body.length}`);
}
if (!Array.isArray(grid.bytes) || grid.bytes.length !== 256) {
  throw new Error('expected 256 source-derived p50 base-60 bytes');
}

function summarize(name, output, metadata = {}) {
  const counts = Array(MOD).fill(0);
  for (const x of output) counts[x]++;
  const n = output.length;
  const ioc = counts.reduce((s, c) => s + c * (c - 1), 0) / (n * (n - 1));
  return {
    name,
    length: n,
    ioc,
    uniform29Baseline: 1 / MOD,
    first80: output.slice(0, 80).map(x => corpus.translit[x]).join(' '),
    ...metadata,
  };
}

function applyPairOperation(source, key, operation, sign) {
  if (operation === 'add') {
    return [mod(source[0] + sign * key[0]), mod(source[1] + sign * key[1])];
  }
  const multiplier = sign > 0 ? key : fieldPow(key, -1);
  return fieldMul(multiplier, source);
}

function constantKeyTest(name, key, operation, sign) {
  const out = [];
  for (let i = 0; i + 1 < body.length; i += 2) {
    out.push(...applyPairOperation(body.slice(i, i + 2), key, operation, sign));
  }
  if (body.length % 2) out.push(body[body.length - 1]);
  return summarize(name, out, { key, operation, sign });
}

function statefulTest(name, operation, sign) {
  const out = [];
  let state = START_EXPONENT;
  for (let i = 0; i + 1 < body.length; i += 2) {
    const key = fieldPow(Q, state);
    out.push(...applyPairOperation(body.slice(i, i + 2), key, operation, sign));
    state = (state + grid.bytes[state % 29]) % ORDER;
  }
  if (body.length % 2) out.push(body[body.length - 1]);
  return summarize(name, out, { startState: START_EXPONENT, endState: state, operation, sign });
}

const results = [];
for (const operation of ['add', 'multiply']) {
  for (const sign of [-1, 1]) {
    results.push(statefulTest(`stateful-Q^k-${operation}-${sign}`, operation, sign));
    results.push(constantKeyTest(`constant-Q-${operation}-${sign}`, Q, operation, sign));
    results.push(constantKeyTest(`constant-Q153-${operation}-${sign}`, fieldPow(Q, START_EXPONENT), operation, sign));
  }
}

console.log(JSON.stringify({
  field: { modulus: MOD, polynomial: 'u^2 = 3u + 8', Q, order: ORDER, Q29: fieldPow(Q, 29) },
  receiver: { pages, p40RedState: [5, 8], startExponent: START_EXPONENT, p40BodyOffset: 8, runeCount: body.length, pairCount: Math.floor(body.length / 2) },
  directionRule: 'k_next = (k + p50_base60_bytes[k mod 29]) mod 840',
  results,
}, null, 2));
