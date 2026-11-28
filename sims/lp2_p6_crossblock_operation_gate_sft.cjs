'use strict';

/**
 * Director #3506: bounded common-operation gate for the p6 -> p32-p42 schedule.
 * SFT: node sims/lp2_p6_crossblock_operation_gate_sft.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r/g, '');
const mod = n => (n % 29 + 29) % 29;

const corpus = JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const signedText = read('resources/historical/cicada2016-4gq25-outguess.asc');
const gpTokens = corpus.translit
  .map((symbol, value) => ({symbol, value}))
  .sort((a, b) => b.symbol.length - a.symbol.length);

function gp(word) {
  const s = word.toUpperCase().replace(/QU/g, 'CW').replace(/V/g, 'U')
    .replace(/[KQ]/g, 'C').replace(/Z/g, 'S').replace(/[^A-Z]/g, '');
  const out = [];
  for (let i = 0; i < s.length;) {
    if (s.startsWith('ING', i)) { out.push(21); i += 3; continue; }
    if (s.startsWith('IO', i)) { out.push(27); i += 2; continue; }
    const hit = gpTokens.find(x => s.startsWith(x.symbol, i));
    assert.ok(hit, 'unmapped GP spelling: ' + s.slice(i));
    out.push(hit.value);
    i += hit.symbol.length;
  }
  return out;
}

function H(values) {
  const out = [];
  for (let left = 0, right = values.length - 1; left < right; left++, right--) {
    out.push(mod(values[left] - values[right]));
  }
  if (values.length % 2) out.push(values[Math.floor(values.length / 2)]);
  for (let left = Math.floor(values.length / 2) - 1; left >= 0; left--) {
    out.push(mod(values[left] + values[values.length - 1 - left]));
  }
  return out;
}

const clear = signedText.split('-----BEGIN PGP SIGNATURE-----')[0];
const signed = clear.slice(clear.indexOf('Hello.'))
  .split(/[^A-Za-z0-9]+/)
  .filter(token => /^[A-Za-z]+$/.test(token))
  .map((label, index) => ({index, label: label.toUpperCase(), gp: gp(label)}));
assert.equal(signed.length, 43);
assert.deepEqual(signed.slice(32, 43).map(x => x.label), [
  'YOU','WILL','BE','FOUND','GOOD','LUCK','BEWARE','FALSE','PATHS','VERIFY','OPENPGP'
]);

const p6 = corpus.pages.find(p => p.page === 6).indices;
const titleStarts = [71, 75, 76, 80];
const titleLengths = [4, 1, 4, 2];
const titleWords = titleStarts.map((start, i) => p6.slice(start, start + titleLengths[i]));
assert.deepEqual(titleWords, [
  [24,16,14,17], [19], [6,27,15,17], [14,12]
]);
assert.deepEqual(H(titleLengths), [2,26,5,6]);
const titleFlat = titleWords.flat();
assert.equal(titleFlat.length, 11);

const specs = [
  {page:32,start:30,len:3},
  {page:33,start:132,len:4},
  {page:34,start:4,len:2},
  {page:35,start:25,len:5},
  {page:36,start:169,len:5,drop:2},
  {page:37,start:146,len:4},
  {page:38,start:57,len:6},
  {page:39,start:132,len:5},
  {page:40,start:71,len:4},
  {page:41,start:178,len:7,drop:3},
  {page:42,start:211,len:8,drop:1},
];

const receivers = specs.map((spec, i) => {
  const page = corpus.pages.find(p => p.page === spec.page);
  assert.ok(page);
  const raw = page.indices.slice(spec.start, spec.start + spec.len);
  const prepared = spec.drop === undefined
    ? raw
    : raw.filter((_, j) => j !== spec.drop);
  const target = signed[32 + i];
  assert.equal(prepared.length, target.gp.length);
  return {...spec, raw, prepared, target};
});

assert.deepEqual(receivers.map(r => r.raw), [
  [0,3,2],
  [3,15,17,22],
  [12,23],
  [19,17,19,24,11],
  [2,22,4,1,20],
  [3,2,6,27],
  [8,25,14,2,17,22],
  [19,7,10,17,23],
  [4,15,14,21],
  [27,12,5,0,17,13,19],
  [10,0,14,1,3,26,8,2],
]);

const fittedKeys = receivers.map(r =>
  r.prepared.map((value, i) => mod(value - r.target.gp[i])));
const keySums = fittedKeys.map(key => key.reduce((a, b) => a + b, 0) % 29);
assert.deepEqual(keySums, [4,0,0,25,10,7,0,28,0,5,18]);
assert.deepEqual([
  keySums.slice(0,4),
  keySums.slice(4,5),
  keySums.slice(5,9),
  keySums.slice(9,11),
], [
  [4,0,0,25],
  [10],
  [7,0,28,0],
  [5,18],
]);
assert.deepEqual([
  H(keySums.slice(0,4)),
  H(keySums.slice(4,5)),
  H(keySums.slice(5,9)),
  H(keySums.slice(9,11)),
], [
  [8,0,0,0],
  [10],
  [7,1,28,7],
  [16,23],
]);

function exactPage(output, receiver) {
  return output.join(',') === receiver.target.gp.join(',');
}
function pageScalarSchedule(scalars) {
  const result = [];
  for (const sign of [-1, 1]) {
    let exact = 0;
    for (let i = 0; i < receivers.length; i++) {
      const out = receivers[i].prepared.map(v => mod(v + sign * scalars[i]));
      if (exactPage(out, receivers[i])) exact++;
    }
    result.push({sign, exactPages:exact});
  }
  return result;
}

const rawPageScalars = pageScalarSchedule(titleFlat);
const hLengthBlockScalars = titleLengths.flatMap((width, i) =>
  Array(width).fill(H(titleLengths)[i]));
assert.deepEqual(rawPageScalars, [{sign:-1,exactPages:0},{sign:1,exactPages:0}]);
assert.deepEqual(pageScalarSchedule(hLengthBlockScalars), [
  {sign:-1,exactPages:0},{sign:1,exactPages:0}
]);

const groups = [[0,4],[4,5],[5,9],[9,11]];
function blockVectorPageReset(keys) {
  const result = [];
  for (const sign of [-1, 1]) {
    let exact = 0;
    for (let b = 0; b < groups.length; b++) {
      const [start, end] = groups[b];
      const key = keys[b];
      for (let i = start; i < end; i++) {
        const out = receivers[i].prepared.map((v, j) => mod(v + sign * key[j % key.length]));
        if (exactPage(out, receivers[i])) exact++;
      }
    }
    result.push({sign, exactPages:exact});
  }
  return result;
}
function blockVectorContinuous(keys) {
  const result = [];
  for (const sign of [-1, 1]) {
    let exactPages = 0;
    let exactBlocks = 0;
    for (let b = 0; b < groups.length; b++) {
      const [start, end] = groups[b];
      const key = keys[b];
      let clock = 0;
      let blockOK = true;
      for (let i = start; i < end; i++) {
        const out = receivers[i].prepared.map(v => mod(v + sign * key[clock++ % key.length]));
        const ok = exactPage(out, receivers[i]);
        if (ok) exactPages++;
        else blockOK = false;
      }
      if (blockOK) exactBlocks++;
    }
    result.push({sign, exactPages, exactBlocks});
  }
  return result;
}
function globalPeriod(key) {
  const result = [];
  for (const sign of [-1, 1]) {
    let clock = 0, exactPages = 0;
    for (const r of receivers) {
      const out = r.prepared.map(v => mod(v + sign * key[clock++ % key.length]));
      if (exactPage(out, r)) exactPages++;
    }
    result.push({sign, exactPages});
  }
  return result;
}

const hTitleWords = titleWords.map(H);
const models = {
  rawTitleWordPageReset:blockVectorPageReset(titleWords),
  hTitleWordPageReset:blockVectorPageReset(hTitleWords),
  rawTitleWordBlockContinuous:blockVectorContinuous(titleWords),
  hTitleWordBlockContinuous:blockVectorContinuous(hTitleWords),
  rawTitlePeriod11:globalPeriod(titleFlat),
  hTitlePeriod11:globalPeriod(H(titleFlat)),
};
for (const entries of Object.values(models)) {
  assert.ok(entries.every(entry => entry.exactPages === 0));
}

function affineScan(xs, ys) {
  let best = -1;
  const winners = [];
  for (let A = 0; A < 29; A++) {
    for (let B = 0; B < 29; B++) {
      let hits = 0;
      for (let i = 0; i < xs.length; i++) {
        if (mod(A * xs[i] + B) === ys[i]) hits++;
      }
      if (hits > best) { best = hits; winners.length = 0; winners.push({A,B}); }
      else if (hits === best) winners.push({A,B});
    }
  }
  return {best, winners};
}

const rawAffine = affineScan(titleFlat, keySums);
const hBlockFlat = hTitleWords.flat();
const hAffine = affineScan(hBlockFlat, keySums);
assert.deepEqual(rawAffine, {best:4,winners:[{A:0,B:0}]});
assert.deepEqual(hAffine, {best:4,winners:[{A:0,B:0}]});

// Positive implementation controls: every tested additive schedule must invert its own plant.
function assertPlant(key, continuous) {
  for (const sign of [-1, 1]) {
    let clock = 0;
    for (const target of receivers.map(r => r.target.gp)) {
      const cipher = target.map((v, i) => {
        const k = continuous ? key[clock++ % key.length] : key[i % key.length];
        return mod(v - sign * k);
      });
      let localClock = continuous ? clock - target.length : 0;
      const recovered = cipher.map((v, i) => {
        const k = continuous ? key[localClock++ % key.length] : key[i % key.length];
        return mod(v + sign * k);
      });
      assert.deepEqual(recovered, target);
    }
  }
}
assertPlant(titleFlat, true);
assertPlant(H(titleFlat), true);

console.log(JSON.stringify({
  status:'PASS',
  source:{
    p6TitleWords:titleWords,
    p6TitleLengths:titleLengths,
    H4TitleLengths:H(titleLengths),
    sourceTargets:signed.slice(32,43).map(x => [x.index,x.label,x.gp]),
  },
  receivers:receivers.map(r => ({
    page:r.page,start:r.start,raw:r.raw,drop:r.drop ?? null,
    prepared:r.prepared,target:r.target.label,fittedKey:fittedKeys[r.page-32],
    fittedKeySum:keySums[r.page-32],
  })),
  fittedKeySumSchedule:{
    vector:keySums,
    blocks:[
      keySums.slice(0,4),keySums.slice(4,5),keySums.slice(5,9),keySums.slice(9,11)
    ],
    blockH:[
      H(keySums.slice(0,4)),H(keySums.slice(4,5)),
      H(keySums.slice(5,9)),H(keySums.slice(9,11)),
    ],
  },
  directModels:{
    rawPageScalars,
    hLengthBlockScalars:pageScalarSchedule(hLengthBlockScalars),
    ...models,
  },
  affinePageSumGate:{rawTitle:rawAffine,hPerTitleWord:hAffine},
  holdout:'p43-p47 not opened because no common p32-p42 model survived',
  decision:'bounded negative: p6 fixes the schedule and state vocabulary, but does not select a common additive serializer for the eleven local keys',
}, null, 2));
