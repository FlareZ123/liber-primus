#!/usr/bin/env node
'use strict';

// One preregistered candidate: p8 H8 state packet as period-8 additive GP29
// key on p40-p53. No phase, sign, reset, or key search.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const corpus = JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const ink = JSON.parse(read('resources/liber-primus/lp2-ink-annotations.json'));
const lp1Reference = read('resources/liber-primus/lp1-plaintext-reference.txt');
const page = (n) => corpus.pages.find((p) => p.page === n);
const inkPage = (n) => ink.pages.find((p) => p.page === n);
const mod = (x) => ((x % 29) + 29) % 29;

function H(values) {
  const n = values.length;
  const m = Math.floor(n / 2);
  const out = [];
  for (let i = 0; i < m; i += 1) out.push(mod(values[i] - values[n - 1 - i]));
  if (n % 2) out.push(values[m]);
  for (let i = m - 1; i >= 0; i -= 1) out.push(mod(values[i] + values[n - 1 - i]));
  return out;
}

const p8 = page(8);
const p8Red = inkPage(8)?.red_spans?.[0];
assert.ok(p8 && p8Red && p8Red.start === 0 && p8Red.length === 12);
const p8Red8 = p8.indices.slice(4, 12);
const key = H(p8Red8);
assert.deepEqual(p8Red8, [1, 14, 19, 5, 2, 13, 3, 17]);
assert.deepEqual(key, [13, 11, 6, 3, 7, 3, 17, 18]);

const p40 = page(40);
const p40Red = inkPage(40)?.red_spans?.[0];
assert.ok(p40 && p40Red && p40Red.start === 0 && p40Red.length === 8);
const pages = corpus.pages.filter((p) => p.page >= 40 && p.page <= 53);
assert.equal(pages.length, 14);
const originalSection = pages.flatMap((p) => p.indices);
assert.equal(originalSection.length, 3008);
const p40Header = originalSection.slice(0, 8);
assert.deepEqual(p40Header, [0, 9, 19, 26, 6, 23, 25, 8]);
assert.deepEqual([mod(8), mod(40)], [8, 11]);
const cipher = originalSection.slice(8);
assert.equal(cipher.length, 3000);

const p40Body = p40.indices.slice(8);
const holdout = pages.filter((p) => p.page >= 41).flatMap((p) => p.indices);
assert.equal(p40Body.length, 223);
assert.equal(holdout.length, 2777);
assert.equal(p40Body.length + holdout.length, cipher.length);

const decoded = cipher.map((c, i) => mod(c - key[i % key.length]));
const reencrypted = decoded.map((p, i) => mod(p + key[i % key.length]));
assert.deepEqual(reencrypted, cipher);

const latin = (values) => values.map((i) => corpus.translit[i]).join('');
const lp1Only = lp1Reference.split(/^### 56\s*$/m)[0];
const reference = lp1Only
  .split(/\r?\n/)
  .filter((line) => line.trim() &&
    !line.trim().startsWith('#') &&
    !line.trim().startsWith('[') &&
    !/^\d/.test(line.trim()))
  .join(' ')
  .toUpperCase()
  .replace(/[^A-Z]/g, '');
const counts = Array.from({ length: 26 }, () => Array(26).fill(0));
const totals = Array(26).fill(0);
for (let i = 1; i < reference.length; i += 1) {
  const a = reference.charCodeAt(i - 1) - 65;
  const b = reference.charCodeAt(i) - 65;
  counts[a][b] += 1;
  totals[a] += 1;
}
function bigramLogScore(text) {
  const s = text.toUpperCase().replace(/[^A-Z]/g, '');
  let total = 0;
  for (let i = 1; i < s.length; i += 1) {
    const a = s.charCodeAt(i - 1) - 65;
    const b = s.charCodeAt(i) - 65;
    total += Math.log((counts[a][b] + 1) / (totals[a] + 26));
  }
  return total / (s.length - 1);
}
function ioc(values) {
  const freq = Array(29).fill(0);
  for (const x of values) freq[x] += 1;
  return freq.reduce((sum, x) => sum + x * (x - 1), 0) /
    (values.length * (values.length - 1));
}

const p40Decoded = decoded.slice(0, p40Body.length);
const holdoutDecoded = decoded.slice(p40Body.length);
const p57 = page(57);
assert.ok(p57);
const scores = {
  originalFull: bigramLogScore(latin(cipher)),
  decodedFull: bigramLogScore(latin(decoded)),
  originalP40: bigramLogScore(latin(p40Body)),
  decodedP40: bigramLogScore(latin(p40Decoded)),
  originalHoldoutP41P53: bigramLogScore(latin(holdout)),
  decodedHoldoutP41P53: bigramLogScore(latin(holdoutDecoded)),
  clearP57: bigramLogScore(latin(p57.indices)),
};
const iocs = {
  originalFull: ioc(cipher),
  decodedFull: ioc(decoded),
  clearP57: ioc(p57.indices),
};

// Full receiver and untouched holdout both worsen. The short p40-only
// fluctuation is not accepted when the 2,777-rune holdout degrades.
assert.ok(scores.decodedFull < scores.originalFull - 0.01, JSON.stringify(scores));
assert.ok(scores.decodedHoldoutP41P53 < scores.originalHoldoutP41P53 - 0.01, JSON.stringify(scores));
assert.ok(scores.clearP57 > scores.decodedFull + 0.8, JSON.stringify(scores));
assert.ok(iocs.decodedFull < 0.035 && iocs.clearP57 > 0.06, JSON.stringify(iocs));

console.log(JSON.stringify({
  status: 'PASS',
  preregistration: 'workplace/agent14-p8-h8-to-p40-period8-prereg.md',
  sourceSelector: 'p57 inner8 -> p8; p8/p40 unique red-span pages without punctuation; page indices mod29 [A,A^-1]=[8,11]',
  keySource: 'H8(p8 red second word)',
  key,
  receiver: 'physical p40-p53, first eight red header runes excluded',
  p40Header,
  bodyRunes: cipher.length,
  p40BodyRunes: p40Body.length,
  holdoutP41P53Runes: holdout.length,
  clock: 'phase0, continuous across physical pages; p50 has no runes',
  operation: 'P[i]=(C[i]-K[i mod 8]) mod29',
  scores,
  iocs,
  exactForwardReencryption: true,
  decodedPrefix: latin(decoded).slice(0, 160),
  decision: 'Reject only the direct p8 H8 -> continuous p40-p53 period-8 additive GP29 transfer; preserve p8/p40 as a state/navigation relation.'
}, null, 2));
