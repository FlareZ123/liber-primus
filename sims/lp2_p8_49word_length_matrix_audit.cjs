#!/usr/bin/env node
"use strict";

// Reproduce the LP2 p8 49-fragment length matrix, its state-selected cubic,
// and the frozen tree-root eigenvector additive/subtractive receiver test.
// This script does NOT run the separate X^243 / X^18567 body-power test.

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");
const transcription = read("resources/liber-primus/lp2-transcription.txt").replace(/\r/g, "");
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const plaintextReference = read("resources/liber-primus/lp1-plaintext-reference.txt");
const mod = (x) => ((x % 29) + 29) % 29;

// 1. Recover the 49 black fragments from LP2 page 8 (physical image 25.jpg).
const pages = transcription.split(/^\s*%\s*$/m).slice(0, 55);
const page8 = pages[8];
assert.ok(page8, "LP2 p8 transcription block must exist");
const lines = page8.split("\n").filter(Boolean);
const groupsByLine = lines.map((line) => line.match(/[\u16A0-\u16FF]+/gu) || []);
const allRuns = groupsByLine.flatMap((groups, line) =>
  groups.map((value, group) => ({ value, line, group })),
);
const redSpan = ink.pages.find((page) => page.page === 8).red_spans[0];
assert.equal(redSpan.length, 12);
const redRuns = allRuns.slice(0, 2);
assert.deepEqual(redRuns.map(({ value }) => Array.from(value).length), [4, 8]);
assert.equal(redRuns.reduce((sum, run) => sum + Array.from(run.value).length, 0), 12);
assert.equal(allRuns.length, 56);

const blackRuns = allRuns.slice(2);
assert.equal(blackRuns.length, 54);
const joinBoundaries = lines.slice(0, -1).map((left, index) => {
  const right = lines[index + 1];
  const leftHasHyphenSeparator = /-\/\s*$/u.test(left);
  const rightHasHyphenSeparator = /^\s*-/u.test(right);
  return {
    afterLine: index,
    leftHasHyphenSeparator,
    rightHasHyphenSeparator,
    join: !leftHasHyphenSeparator && !rightHasHyphenSeparator,
  };
}).filter(({ join }) => join).map(({ afterLine }) => afterLine);
assert.deepEqual(joinBoundaries, [3, 5, 6, 8, 9]);

const joinSet = new Set(joinBoundaries);
const blackWords = [];
for (let i = 0; i < blackRuns.length; i++) {
  const current = blackRuns[i];
  const isLastRun = current.group === groupsByLine[current.line].length - 1;
  if (isLastRun && joinSet.has(current.line)) {
    const next = blackRuns[i + 1];
    assert.ok(next, "joined line boundary must have a next run");
    assert.equal(next.line, current.line + 1);
    assert.equal(next.group, 0);
    blackWords.push(current.value + next.value);
    i++;
  } else {
    blackWords.push(current.value);
  }
}
const wordLengths = blackWords.map((word) => Array.from(word).length);
assert.equal(blackWords.length, 49);
assert.equal(wordLengths.reduce((sum, n) => sum + n, 0), 243);
const body = corpus.pages[8].indices.slice(redSpan.length);
assert.equal(body.length, 243);
assert.equal(body.length, 3 ** 5);

const matrix = Array.from({ length: 7 }, (_, row) =>
  wordLengths.slice(row * 7, row * 7 + 7),
);
const expectedMatrix = [
  [3, 2, 3, 9, 4, 3, 4],
  [2, 2, 6, 3, 7, 3, 4],
  [3, 8, 4, 3, 4, 5, 5],
  [2, 3, 4, 4, 7, 5, 10],
  [6, 12, 4, 5, 3, 2, 6],
  [10, 4, 9, 6, 5, 6, 8],
  [8, 3, 2, 9, 6, 6, 1],
];
assert.deepEqual(matrix, expectedMatrix);

// 2. Characteristic polynomial over F_29 using Newton identities.
function matrixMultiply(A, B) {
  return A.map((row) => B[0].map((_, column) =>
    mod(row.reduce((sum, value, k) => sum + value * B[k][column], 0)),
  ));
}
function matrixTrace(A) {
  return mod(A.reduce((sum, row, i) => sum + row[i], 0));
}
function identity(n) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
}
function inverseMod(a) {
  for (let x = 1; x < 29; x++) if (mod(a * x) === 1) return x;
  throw new Error("no inverse in F_29");
}
function characteristicPolynomial(A) {
  const n = A.length;
  const traces = [0];
  let power = identity(n);
  for (let k = 1; k <= n; k++) {
    power = matrixMultiply(power, A);
    traces[k] = matrixTrace(power);
  }
  const coefficients = [1];
  for (let k = 1; k <= n; k++) {
    let sum = 0;
    for (let i = 1; i <= k; i++) sum = mod(sum + coefficients[k - i] * traces[i]);
    coefficients[k] = mod(-sum * inverseMod(k));
  }
  return coefficients;
}
function polynomialMultiply(a, b) {
  const out = Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) out[i + j] = mod(out[i + j] + a[i] * b[j]);
  }
  return out;
}
function polynomialRemainder(dividend, divisor) {
  const remainder = dividend.map(mod);
  while (remainder.length >= divisor.length) {
    if (remainder[0] === 0) {
      remainder.shift();
      continue;
    }
    const leading = remainder[0];
    for (let i = 0; i < divisor.length; i++) {
      remainder[i] = mod(remainder[i] - leading * divisor[i]);
    }
    remainder.shift();
  }
  return remainder.map(mod);
}
function polynomialEvaluate(coefficients, x) {
  return coefficients.reduce((value, coefficient) => mod(value * x + coefficient), 0);
}
const q = 4, a = 6, g = 5, A = 8;
const inverseA = 11;
assert.equal(mod(A * inverseA), 1);
const linearFactor = [1, g];                  // x + g
const otherCubic = [1, g, mod(-q), a];        // x^3 + g x^2 - q x + a
const stateCubic = [1, mod(-q), 1, inverseA]; // x^3 - q x^2 + x + A^-1
const characteristic = characteristicPolynomial(matrix);
assert.deepEqual(characteristic, [1, 6, 11, 10, 14, 10, 21, 11]);
assert.deepEqual(
  polynomialMultiply(polynomialMultiply(linearFactor, otherCubic), stateCubic),
  characteristic,
);
assert.deepEqual(polynomialRemainder(characteristic, stateCubic), [0, 0, 0]);
const nativeRoots = Array.from({ length: 29 }, (_, x) => x)
  .filter((x) => polynomialEvaluate(characteristic, x) === 0);
assert.deepEqual(nativeRoots, [24]);

// 3. Verify the two cubic factors' orders in F_(29^3).
function fieldOperations(reduction) {
  function multiply(a, b) {
    const product = Array(5).fill(0);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) product[i + j] = mod(product[i + j] + a[i] * b[j]);
    }
    for (let k = 4; k >= 3; k--) {
      const coefficient = product[k];
      product[k] = 0;
      product[k - 3] = mod(product[k - 3] + reduction[0] * coefficient);
      product[k - 2] = mod(product[k - 2] + reduction[1] * coefficient);
      product[k - 1] = mod(product[k - 1] + reduction[2] * coefficient);
    }
    return product.slice(0, 3);
  }
  function power(value, exponent) {
    let result = [1, 0, 0];
    let base = value.slice();
    let n = exponent;
    while (n > 0) {
      if (n % 2) result = multiply(result, base);
      base = multiply(base, base);
      n = Math.floor(n / 2);
    }
    return result;
  }
  return { multiply, power };
}
function cubicOrderAudit(coefficients, reduction) {
  const { power } = fieldOperations(reduction);
  const order = 29 ** 3 - 1;
  const primeDivisors = [2, 7, 13, 67];
  const roots = Array.from({ length: 29 }, (_, x) => x)
    .filter((x) => polynomialEvaluate(coefficients, x) === 0);
  const alphaToOrder = power([0, 1, 0], order);
  const alphaPrimeQuotients = Object.fromEntries(
    primeDivisors.map((prime) => [prime, power([0, 1, 0], order / prime)]),
  );
  const primitive = roots.length === 0 &&
    alphaToOrder.join(",") === "1,0,0" &&
    Object.values(alphaPrimeQuotients).every(
      (value) => value.join(",") !== "1,0,0",
    );
  return { roots, alphaToOrder, alphaPrimeQuotients, primitive };
}
const stateCubicAudit = cubicOrderAudit(stateCubic, [18, 28, 4]);
const otherCubicAudit = cubicOrderAudit(otherCubic, [23, 4, 24]);
assert.equal(stateCubicAudit.primitive, true);
assert.equal(otherCubicAudit.primitive, false);

// 4. Verify the pretarget tree-root eigenvectors and the red scale anchor.
const right = [18, 9, 9, 8, 28, 0, 1];
const left = [18, 6, 18, 12, 27, 6, 1];
const rightTop = [14, 7, 7, 3, 25, 0, 4];
const leftTop = [14, 24, 14, 19, 21, 24, 4];
const eigenvalue = 24;
const scale = 4;
const p8FirstRune = corpus.pages[8].indices[0];
assert.equal(p8FirstRune, 14);
function matrixVector(M, v) {
  return M.map((row) => mod(row.reduce((sum, value, i) => sum + value * v[i], 0)));
}
function vectorMatrix(v, M) {
  return M[0].map((_, column) =>
    mod(v.reduce((sum, value, i) => sum + value * M[i][column], 0)),
  );
}
assert.deepEqual(matrixVector(matrix, right), right.map((x) => mod(eigenvalue * x)));
assert.deepEqual(vectorMatrix(left, matrix), left.map((x) => mod(eigenvalue * x)));
assert.deepEqual(matrixVector(matrix, rightTop), rightTop.map((x) => mod(eigenvalue * x)));
assert.deepEqual(vectorMatrix(leftTop, matrix), leftTop.map((x) => mod(eigenvalue * x)));
assert.deepEqual(rightTop, right.map((x) => mod(scale * x)));
assert.deepEqual(leftTop, left.map((x) => mod(scale * x)));
assert.equal(mod(scale * right[0]), p8FirstRune);

// 5. Test exactly the frozen additive/subtractive receiver family on p8's
// 243 black runes. No phase shifts, key rotations, or key permutations.
const baseKeys = {
  R_top: rightTop,
  L_top: leftTop,
  R_bottom: [20, 10, 10, 25, 15, 0, 14],
  L_bottom: [20, 26, 20, 23, 1, 26, 14],
};
const keys = { ...baseKeys };
for (const [name, key] of Object.entries(baseKeys)) keys[name + "_reversed"] = key.slice().reverse();
function indexOfCoincidence(values) {
  const counts = Array(29).fill(0);
  for (const value of values) counts[value]++;
  return counts.reduce((sum, n) => sum + n * (n - 1), 0) /
    (values.length * (values.length - 1));
}
const decodes = [];
for (const [name, key] of Object.entries(keys)) {
  for (const sign of [1, -1]) {
    const decoded = body.map((value, index) => mod(value + sign * key[index % 7]));
    decodes.push({
      key: name,
      sign: sign === 1 ? "+" : "-",
      output: decoded,
      ioc: indexOfCoincidence(decoded),
    });
  }
}

// 6. Calibrate language quality against the repository's solved LP1/LP2
// plaintext reference using longest-match GP29 tokenization.
const wantedPages = new Set([1, 3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 56, 57]);
const headings = [...plaintextReference.matchAll(/^###\s+(\d+)\s*$/gm)];
const selectedSections = [];
for (let i = 0; i < headings.length; i++) {
  if (!wantedPages.has(Number(headings[i][1]))) continue;
  const start = headings[i].index + headings[i][0].length;
  const end = i + 1 < headings.length ? headings[i + 1].index : plaintextReference.length;
  selectedSections.push(plaintextReference.slice(start, end));
}
const referenceWords = selectedSections.join("\n")
  .split(/\r?\n/)
  .filter((line) => line.trim() && !line.startsWith("[") && !line.includes("(continued"))
  .join(" ")
  .toUpperCase()
  .match(/[A-Z]+/gu) || [];
const aliases = [
  ["ING", 21], ["TH", 2], ["EO", 12], ["AE", 25], ["OE", 22],
  ["NG", 21], ["IA", 27], ["IO", 27], ["EA", 28],
  ["F", 0], ["U", 1], ["V", 1], ["O", 3], ["R", 4], ["C", 5],
  ["K", 5], ["G", 6], ["W", 7], ["H", 8], ["N", 9], ["I", 10],
  ["J", 11], ["P", 13], ["X", 14], ["S", 15], ["Z", 15],
  ["T", 16], ["B", 17], ["E", 18], ["M", 19], ["L", 20],
  ["D", 23], ["A", 24], ["Y", 26],
].sort((a, b) => b[0].length - a[0].length);
function tokenizeWord(word) {
  const tokens = [];
  let offset = 0;
  while (offset < word.length) {
    const match = aliases.find(([spelling]) => word.startsWith(spelling, offset));
    if (!match) return null;
    tokens.push(match[1]);
    offset += match[0].length;
  }
  return tokens;
}
const referenceTokens = [];
let skippedReferenceWords = 0;
for (const word of referenceWords) {
  const tokens = tokenizeWord(word);
  if (tokens) referenceTokens.push(...tokens);
  else skippedReferenceWords++;
}
assert.equal(skippedReferenceWords, 0);

const unigram = Array(29).fill(0);
const bigram = new Map();
const trigram = new Map();
const pairKey = (a, b) => String(a) + "," + String(b);
const tripleKey = (a, b, c) => String(a) + "," + String(b) + "," + String(c);
for (let i = 0; i < referenceTokens.length; i++) {
  unigram[referenceTokens[i]]++;
  if (i >= 1) {
    const key = pairKey(referenceTokens[i - 1], referenceTokens[i]);
    bigram.set(key, (bigram.get(key) || 0) + 1);
  }
  if (i >= 2) {
    const key = tripleKey(referenceTokens[i - 2], referenceTokens[i - 1], referenceTokens[i]);
    trigram.set(key, (trigram.get(key) || 0) + 1);
  }
}
const smoothing = 0.25;
function languageScore(sequence) {
  let bigramLog = 0, trigramLog = 0;
  for (let i = 1; i < sequence.length; i++) {
    const previous = sequence[i - 1], current = sequence[i];
    const count = bigram.get(pairKey(previous, current)) || 0;
    bigramLog += Math.log((count + smoothing) / (unigram[previous] + smoothing * 29));
  }
  for (let i = 2; i < sequence.length; i++) {
    const a0 = sequence[i - 2], a1 = sequence[i - 1], a2 = sequence[i];
    const count = trigram.get(tripleKey(a0, a1, a2)) || 0;
    const previousCount = bigram.get(pairKey(a0, a1)) || 0;
    trigramLog += Math.log((count + smoothing) / (previousCount + smoothing * 29));
  }
  return {
    bigram: bigramLog / (sequence.length - 1),
    trigram: trigramLog / (sequence.length - 2),
  };
}
const nativeWindows = [];
for (let i = 0; i + body.length <= referenceTokens.length; i++) {
  nativeWindows.push(languageScore(referenceTokens.slice(i, i + body.length)));
}
function quantile(values, probability) {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) * probability)];
}
const calibration = {
  referenceWords: referenceWords.length,
  referenceTokens: referenceTokens.length,
  skippedReferenceWords,
  windowCount: nativeWindows.length,
  bigram: {
    p05: quantile(nativeWindows.map((x) => x.bigram), 0.05),
    median: quantile(nativeWindows.map((x) => x.bigram), 0.50),
    p95: quantile(nativeWindows.map((x) => x.bigram), 0.95),
  },
  trigram: {
    p05: quantile(nativeWindows.map((x) => x.trigram), 0.05),
    median: quantile(nativeWindows.map((x) => x.trigram), 0.50),
    p95: quantile(nativeWindows.map((x) => x.trigram), 0.95),
  },
};
const decodeScores = decodes.map(({ output, ...meta }) => ({
  ...meta,
  ...languageScore(output),
}));
assert.equal(decodeScores.length, 16);
assert.ok(decodeScores.every((x) => x.trigram < calibration.trigram.p05));
assert.ok(decodeScores.every((x) => x.bigram < calibration.bigram.p05));

const groupOrder = 29 ** 3 - 1;
const inverseExponent = 18567;
assert.equal((243 * inverseExponent) % groupOrder, 1);

const output = {
  source: {
    transcription: "resources/liber-primus/lp2-transcription.txt, LP2 page 8",
    originalImage: "resources/liber-primus/25.jpg",
    annotations: "resources/liber-primus/lp2-ink-annotations.json",
    corpus: "resources/liber-primus/lp2-corpus.json",
    pretarget: "workplace/lp2-p8-tree-root-eigenvector-pretarget.md",
    plaintextCalibration: "resources/liber-primus/lp1-plaintext-reference.txt",
  },
  segmentation: {
    totalRunicRuns: allRuns.length,
    redRunLengths: redRuns.map(({ value }) => Array.from(value).length),
    redRuneCount: redSpan.length,
    strictBlackRuns: blackRuns.length,
    joinedLineBoundariesZeroBased: joinBoundaries,
    blackFragmentCount: blackWords.length,
    blackRuneCount: body.length,
    fragmentLengths: wordLengths,
    matrix,
  },
  characteristicPolynomial: {
    descendingCoefficients: characteristic,
    factorization: "(x + 5)(x^3 + 5x^2 - 4x + 6)(x^3 - 4x^2 + x + 11)",
    nativeRoots,
    stateCubic,
    stateCubicRemainder: polynomialRemainder(characteristic, stateCubic),
    stateCubicAudit,
    otherCubic,
    otherCubicAudit,
  },
  treeRootEigenvectors: {
    eigenvalue,
    firstRedRune: p8FirstRune,
    right,
    left,
    scale,
    rightTop,
    leftTop,
  },
  additiveSubtractiveReceiver: {
    testedBodyLength: body.length,
    keyLength: 7,
    candidateCount: decodeScores.length,
    primaryRTop: decodeScores.filter((x) => x.key === "R_top"),
    allScoresSorted: decodeScores.slice().sort((a, b) => b.trigram - a.trigram),
    calibration,
    conclusion: "All 16 frozen key/sign candidates score below the 5th percentile of solved-native 243-token windows. Reject this additive/subtractive body receiver; do not tune phase, rotations, or key permutations.",
  },
  separatePowerHypothesis: {
    e: 3,
    g: 5,
    bodyLength: body.length,
    ePowG: 3 ** 5,
    extensionFieldOrder: groupOrder,
    forwardExponent: 243,
    inverseExponent,
    inverseCheck: (243 * inverseExponent) % groupOrder,
    bodyTransformRun: false,
    note: "This is Agent12's separate frozen experiment; it is intentionally not executed here.",
  },
};

console.log(JSON.stringify(output, null, 2));
