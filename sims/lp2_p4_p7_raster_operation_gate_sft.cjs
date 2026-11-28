'use strict';

/**
 * Director #3506: source-selected operation gate for the p4-p7 32x29 raster.
 * SFT: node sims/lp2_p4_p7_raster_operation_gate_sft.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

const corpus = JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const lp1Text = read('resources/liber-primus/lp1-plaintext-reference.txt');
const mod = n => (n % 29 + 29) % 29;
const ioc = xs => {
  const h = Array(29).fill(0);
  for (const x of xs) h[x]++;
  return h.reduce((s, n) => s + n * (n - 1), 0) / (xs.length * (xs.length - 1));
};

const tape = [4, 5, 6, 7]
  .flatMap(page => corpus.pages.find(p => p.page === page).indices);
assert.equal(tape.length, 928);
assert.equal(928, 32 * 29);
const rows = Array.from({length: 32}, (_, row) => tape.slice(row * 29, row * 29 + 29));

const red = [
  {page: 6, offset: 595, row: 20, column: 15, length: 11},
  {page: 7, offset: 914, row: 31, column: 15, length: 14},
];
for (const x of red) {
  assert.equal(Math.floor(x.offset / 29), x.row);
  assert.equal(x.offset % 29, x.column);
}
assert.equal(red[1].column + red[1].length, 29);
assert.equal(red[1].offset + red[1].length, tape.length);

function mirrorAggregate({row, column, length}) {
  const source = rows[row];
  const right = source.slice(column, column + length);
  const leftMirror = right.map((_, i) => source[28 - (column + i)]);
  const R = right.reduce((a, b) => a + b, 0) % 29;
  const L = leftMirror.reduce((a, b) => a + b, 0) % 29;
  return {L, R, D:mod(R - L), S:mod(R + L)};
}

const p6 = mirrorAggregate(red[0]);
const p7 = mirrorAggregate(red[1]);
assert.deepEqual(p6, {L:19,R:7,D:17,S:26});
assert.deepEqual(p7, {L:1,R:6,D:5,S:7});

const state = {p:23, g:5, a:6, b:15, A:8, B:19, K:2, e:3, q:4};
assert.equal(p6.L, state.B);
assert.equal(p6.D, state.b + state.K);
assert.equal(p6.S, mod(-state.e));
assert.equal(p7.R, state.a);
assert.equal(p7.D, state.g);
assert.equal(p7.S, state.g + state.K);

const key = [p6.D, p6.S, p7.D, p7.S];
assert.deepEqual(key, [17, 26, 5, 7]);

const reflected = rows.flatMap(row => row.slice().reverse());
const reflectedTwice = Array.from({length: 32}, (_, row) =>
  reflected.slice(row * 29, row * 29 + 29).reverse()).flat();
assert.deepEqual(reflectedTwice, tape);
assert.equal(ioc(reflected), ioc(tape));

const nativeTokens = corpus.translit.map((token, i) => ({token, i}))
  .sort((a, b) => b.token.length - a.token.length);
function encodeEditorialGP(text) {
  const normalized = text.toUpperCase().replace(/QU/g, 'CW')
    .replace(/[VKZQ]/g, ch => ({V:'U', K:'C', Z:'S', Q:'C'})[ch]);
  const out = [];
  for (let offset = 0; offset < normalized.length;) {
    const hit = nativeTokens.find(({token}) => normalized.startsWith(token, offset));
    if (hit) { out.push(hit.i); offset += hit.token.length; }
    else offset++;
  }
  return out;
}
const lp1Lines = lp1Text.split(/\r?\n/)
  .filter(line => line && !/^\s*(#|\[|\d)/.test(line));
const lp1 = encodeEditorialGP(lp1Lines.join(' '));
assert.equal(lp1.length, 3107);
const controlIocs = [];
for (let i = 0; i + tape.length <= lp1.length; i++) {
  controlIocs.push(ioc(lp1.slice(i, i + tape.length)));
}
assert.equal(controlIocs.length, 2180);
const controlMin = Math.min(...controlIocs);
assert.ok(Math.abs(controlMin - 0.060570341851727855) < 1e-14);

const candidates = [];
for (const sign of [-1, 1]) {
  for (let phase = 0; phase < key.length; phase++) {
    const output = tape.map((x, i) => mod(x + sign * key[(i + phase) % key.length]));
    const replay = output.map((p, i) => mod(p - sign * key[(i + phase) % key.length]));
    assert.deepEqual(replay, tape);

    const native = lp1.slice(0, tape.length);
    const plantedCipher = native.map((p, i) => mod(p - sign * key[(i + phase) % key.length]));
    const recoveredPlant = plantedCipher.map((x, i) => mod(x + sign * key[(i + phase) % key.length]));
    assert.deepEqual(recoveredPlant, native);

    const score = ioc(output);
    candidates.push({
      sign,
      phase,
      ioc: score,
      solvedLp1WindowsAtOrBelow: controlIocs.filter(value => value <= score).length,
      transliterationPrefix: output.slice(0, 90).map(v => corpus.translit[v]).join(''),
    });
  }
}
assert.equal(candidates.length, 8);
assert.ok(candidates.every(candidate => candidate.ioc < controlMin));
assert.ok(candidates.every(candidate => candidate.solvedLp1WindowsAtOrBelow === 0));

console.log(JSON.stringify({
  status: 'PASS',
  raster: {pages:[4,5,6,7], shape:[32,29], centerColumn:14, red},
  mirrorAggregate: {p6, p7, key, typedAs:'[b+K,-e,g,g+K]'},
  coordinateReflection: {
    operation:'c -> 28-c', involutive:true,
    rawIoC:ioc(tape), reflectedIoC:ioc(reflected),
  },
  solvedControl:{lp1Runes:lp1.length,windows928:controlIocs.length,minimumIoC:controlMin},
  candidates,
  decision:'source-selected mirror aggregate exists, but its direct period-4 GP29 additive inverse is solved-control negative and no other reversible value combiner is source-selected',
}, null, 2));
