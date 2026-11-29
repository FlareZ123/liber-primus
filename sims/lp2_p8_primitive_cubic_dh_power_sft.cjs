'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const Q = 29;
const ORDER = Q ** 3 - 1;
const EXPONENT = 243;
const mod = (x) => ((x % Q) + Q) % Q;
const ONE = [1, 0, 0];
const ALPHA = [0, 1, 0];

function gcd(a, b) {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function inverseMod(a, modulus) {
  let t = 0;
  let nextT = 1;
  let r = modulus;
  let nextR = a;
  while (nextR !== 0) {
    const q = Math.floor(r / nextR);
    [t, nextT] = [nextT, t - q * nextT];
    [r, nextR] = [nextR, r - q * nextR];
  }
  assert.equal(r, 1, 'exponent must be invertible modulo field order');
  return ((t % modulus) + modulus) % modulus;
}

// f(x)=x^3-4x^2+x+11; hence alpha^3=4*alpha^2-alpha-11.
function fieldMultiply(left, right) {
  const out = Array(5).fill(0);
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      out[i + j] = mod(out[i + j] + left[i] * right[j]);
    }
  }
  for (let degree = 4; degree >= 3; degree -= 1) {
    const coefficient = out[degree];
    if (coefficient === 0) continue;
    out[degree] = 0;
    out[degree - 1] = mod(out[degree - 1] + 4 * coefficient);
    out[degree - 2] = mod(out[degree - 2] - coefficient);
    out[degree - 3] = mod(out[degree - 3] - 11 * coefficient);
  }
  return out.slice(0, 3).map(mod);
}

function fieldPower(value, exponent) {
  let result = ONE.slice();
  let base = value.slice();
  let remaining = exponent;
  while (remaining > 0) {
    if (remaining % 2 === 1) result = fieldMultiply(result, base);
    base = fieldMultiply(base, base);
    remaining = Math.floor(remaining / 2);
  }
  return result;
}

function applyBlockPower(values, exponent) {
  assert.equal(values.length % 3, 0);
  const out = [];
  for (let offset = 0; offset < values.length; offset += 3) {
    out.push(...fieldPower(values.slice(offset, offset + 3), exponent));
  }
  return out;
}

function buildNativeScorer(corpus, nativeSource) {
  const sections = nativeSource.sections.map((section) =>
    [...section.source_text]
      .filter((character) => corpus.runes.includes(character))
      .map((character) => corpus.runes.indexOf(character))
  );
  const unigram = Array(Q).fill(0.5);
  const bigram = Array.from({ length: Q }, () => Array(Q).fill(0));
  for (const section of sections) {
    for (let i = 0; i < section.length; i += 1) {
      unigram[section[i]] += 1;
      if (i > 0) bigram[section[i - 1]][section[i]] += 1;
    }
  }
  const total = (values) => values.reduce((sum, value) => sum + value, 0);
  const probabilities = unigram.map((value) => value / total(unigram));
  const logUnigram = probabilities.map((value) => Math.log(Q * value));
  const logBigram = bigram.map((row) =>
    row.map((value, j) =>
      Math.log(Q * (value + 12 * probabilities[j]) / (total(row) + 12))
    )
  );
  const score = (values) => values.reduce(
    (sum, value, i) =>
      sum + (i === 0 ? logUnigram[value] : logBigram[values[i - 1]][value]),
    0
  ) / values.length;
  return { sections, score };
}

const corpus = JSON.parse(
  fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8')
);
const nativeSource = JSON.parse(
  fs.readFileSync(path.join(root, 'resources/external/relikd-solved-gp29-native-v1.json'), 'utf8')
);
const page8 = corpus.pages.find((page) => page.page === 8).indices;
const body = page8.slice(12);
assert.equal(page8.length, 255);
assert.equal(body.length, 243);
assert.equal(body.length / 3, 81);
assert.equal(new Set(body).size, 29);

const inverseExponent = inverseMod(EXPONENT, ORDER);
assert.equal(gcd(EXPONENT, ORDER), 1);
assert.equal(inverseExponent, 18567);
assert.equal((EXPONENT * inverseExponent) % ORDER, 1);

// Independently certify that alpha has full multiplicative order 29^3-1.
// The prime divisors of 24,388 are 2, 7, 13 and 67.
assert.deepEqual(fieldPower(ALPHA, ORDER), ONE);
const primitiveChecks = [2, 7, 13, 67].map((prime) => ({
  prime,
  power: fieldPower(ALPHA, ORDER / prime),
}));
for (const check of primitiveChecks) assert.notDeepEqual(check.power, ONE);

const decodeIfCipherPower243 = applyBlockPower(body, inverseExponent);
const decodeIfCipherPower18567 = applyBlockPower(body, EXPONENT);
const replayForward = applyBlockPower(decodeIfCipherPower243, EXPONENT);
const replayInverse = applyBlockPower(decodeIfCipherPower18567, inverseExponent);
assert.deepEqual(replayForward, body);
assert.deepEqual(replayInverse, body);

// Positive controls: plant native text under each direction and recover it.
const { sections: nativeSections, score } = buildNativeScorer(corpus, nativeSource);
const plant = nativeSections.find((section) => section.length >= 243).slice(0, 243);
assert.equal(plant.length, 243);
assert.deepEqual(
  applyBlockPower(applyBlockPower(plant, EXPONENT), inverseExponent),
  plant
);
assert.deepEqual(
  applyBlockPower(applyBlockPower(plant, inverseExponent), EXPONENT),
  plant
);

const nativeWindowScores = [];
for (const section of nativeSections) {
  for (let start = 0; start + 243 <= section.length; start += 1) {
    nativeWindowScores.push(score(section.slice(start, start + 243)));
  }
}
assert.ok(nativeWindowScores.length > 0);
const nativeMin = Math.min(...nativeWindowScores);
const nativeMax = Math.max(...nativeWindowScores);
const percentile = (candidate) =>
  nativeWindowScores.filter((value) => value <= candidate).length / nativeWindowScores.length;
const candidateForwardScore = score(decodeIfCipherPower243);
const candidateInverseScore = score(decodeIfCipherPower18567);
assert.ok(candidateForwardScore < nativeMin);
assert.ok(candidateInverseScore < nativeMin);

const transliterate = (values) => values.map((value) => corpus.translit[value]).join(' ');
const ioc = (values) => {
  const counts = Array(Q).fill(0);
  for (const value of values) counts[value] += 1;
  return counts.reduce((sum, count) => sum + count * (count - 1), 0) /
    (values.length * (values.length - 1));
};

const result = {
  schema: 1,
  classification: 'bounded source-motivated negative; no unknown plaintext or authenticated body opcode',
  inputs: {
    corpus: 'resources/liber-primus/lp2-corpus.json',
    nativeReference: 'resources/external/relikd-solved-gp29-native-v1.json',
    physicalPage: 8,
    pageRunes: page8.length,
    blackBodyStart: 12,
    blackBodyRunes: body.length,
    blocks: body.length / 3,
    alphabetCoverage: new Set(body).size,
    indices: body,
  },
  field: {
    prime: Q,
    polynomialAscending: [11, 1, 25, 1],
    polynomial: 'x^3 - 4x^2 + x + 11',
    alphaRelation: 'alpha^3 = 18 + 28*alpha + 4*alpha^2 (mod 29)',
    multiplicativeOrder: ORDER,
    alphaOrderCertificate: {
      fullPower: fieldPower(ALPHA, ORDER),
      primeDivisorChecks: primitiveChecks,
    },
  },
  exponent: {
    value: EXPONENT,
    sourceExpression: 'e^g = 3^5 = 243',
    inverseModuloFieldOrder: inverseExponent,
    gcd: gcd(EXPONENT, ORDER),
  },
  scorer: {
    model: 'pinned solved-native GP29 bigram model; 12-count interpolation',
    nativeWindowCount: nativeWindowScores.length,
    nativeScoreRange: [nativeMin, nativeMax],
    rawBodyScore: score(body),
  },
  candidates: {
    ciphertextEqualsPlaintextToPower243: {
      decryptionExponent: inverseExponent,
      score: candidateForwardScore,
      nativeWindowPercentile: percentile(candidateForwardScore),
      ioc: ioc(decodeIfCipherPower243),
      exactReencryption: replayForward.every((value, i) => value === body[i]),
      decodedIndices: decodeIfCipherPower243,
      decodedTransliteration: transliterate(decodeIfCipherPower243),
    },
    ciphertextEqualsPlaintextToPower18567: {
      decryptionExponent: EXPONENT,
      score: candidateInverseScore,
      nativeWindowPercentile: percentile(candidateInverseScore),
      ioc: ioc(decodeIfCipherPower18567),
      exactReencryption: replayInverse.every((value, i) => value === body[i]),
      decodedIndices: decodeIfCipherPower18567,
      decodedTransliteration: transliterate(decodeIfCipherPower18567),
    },
  },
  positiveControls: {
    nativeTextEncodedWith243ThenDecodedWith18567: true,
    nativeTextEncodedWith18567ThenDecodedWith243: true,
  },
};
console.log(JSON.stringify(result, null, 2));
