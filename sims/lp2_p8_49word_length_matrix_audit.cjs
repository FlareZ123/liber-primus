#!/usr/bin/env node
"use strict";

// Source-selection audit for Agent12's p8 primitive-cubic preregistration.
// This tests only the most direct 49-word / 7x7 parse of p8. It does not
// run the proposed X^243 body transform.

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");
const transcription = fs.readFileSync(
  path.join(ROOT, "resources/liber-primus/lp2-transcription.txt"),
  "utf8",
).replace(/\r/g, "");
const ink = JSON.parse(fs.readFileSync(
  path.join(ROOT, "resources/liber-primus/lp2-ink-annotations.json"),
  "utf8",
));
const corpus = JSON.parse(fs.readFileSync(
  path.join(ROOT, "resources/liber-primus/lp2-corpus.json"),
  "utf8",
));

const mod = (x) => ((x % 29) + 29) % 29;
const pages = transcription.split(/^\s*%\s*$/m).slice(0, 55);
const page8 = pages[8];
assert.ok(page8, "p8 transcription block must exist");

const lines = page8.split("\n").filter(Boolean);
const groupsByLine = lines.map(
  (line) => line.match(/[\u16A0-\u16FF]+/gu) || [],
);
const allRuns = groupsByLine.flatMap((groups, line) =>
  groups.map((value, group) => ({ value, line, group })),
);
const redSpan = ink.pages.find((page) => page.page === 8).red_spans[0];
assert.equal(redSpan.length, 12);
const redRuns = allRuns.slice(0, 2);
assert.deepEqual(redRuns.map(({ value }) => Array.from(value).length), [4, 8]);
assert.equal(redRuns.reduce((sum, run) => sum + Array.from(run.value).length, 0), redSpan.length);

const blackRuns = allRuns.slice(2);
assert.equal(allRuns.length, 56);
assert.equal(blackRuns.length, 54);

// A possible printed-word parse: a trailing hyphen immediately before the
// slash line marker joins the final run on that line to the first run below.
// The same hyphen is also used as an intra-line delimiter, so this is a
// hypothesis to expose, not an authenticated tokenization rule.
const lineEndJoinLines = lines
  .map((line, index) => ({ line, index }))
  .filter(({ line }) => /-\/\s*$/u.test(line))
  .map(({ index }) => index);
assert.deepEqual(lineEndJoinLines, [1, 2, 4, 7, 10]);
const joinSet = new Set(lineEndJoinLines);
const joinedWords = [];
for (let i = 0; i < blackRuns.length; i++) {
  const current = blackRuns[i];
  const isFinalRunOnJoinedLine =
    joinSet.has(current.line) &&
    current.group === groupsByLine[current.line].length - 1;
  if (isFinalRunOnJoinedLine) {
    const next = blackRuns[i + 1];
    assert.ok(next, "hyphenated line must have a following run");
    assert.equal(next.line, current.line + 1);
    assert.equal(next.group, 0);
    joinedWords.push(current.value + next.value);
    i++;
  } else {
    joinedWords.push(current.value);
  }
}
const wordLengths = joinedWords.map((word) => Array.from(word).length);
assert.equal(joinedWords.length, 49);
assert.equal(wordLengths.reduce((sum, n) => sum + n, 0), 243);
const bodyRunes = corpus.pages[8].indices.length - redSpan.length;
assert.equal(bodyRunes, 243);
assert.equal(bodyRunes, 3 ** 5);

const matrix = Array.from({ length: 7 }, (_, row) =>
  wordLengths.slice(row * 7, row * 7 + 7),
);
assert.ok(matrix.every((row) => row.length === 7));

// Characteristic polynomial via Newton identities, all arithmetic in F_29.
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
    for (let i = 1; i <= k; i++) {
      sum = mod(sum + coefficients[k - i] * traces[i]);
    }
    coefficients[k] = mod(-sum * inverseMod(k));
  }
  return coefficients;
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
function polynomialMultiply(a, b) {
  const out = Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) out[i + j] = mod(out[i + j] + a[i] * b[j]);
  }
  return out;
}

const stateSelectedCubic = [1, mod(-4), 1, 11]; // x^3 - 4x^2 + x + 11
const rowMajorCharacteristic = characteristicPolynomial(matrix);
const rowMajorRemainder = polynomialRemainder(
  rowMajorCharacteristic,
  stateSelectedCubic,
);
assert.deepEqual(rowMajorCharacteristic, [1, 8, 18, 11, 25, 10, 16, 6]);
assert.deepEqual(rowMajorRemainder, [7, 6, 5]);

// Independently check the reported factorization of the row-major polynomial.
const rowMajorFactors = [
  [1, 19],                 // x - 10
  [1, 0, 12],              // x^2 + 12
  [1, 18, 12, 6, 13],      // x^4 - 11x^3 + 12x^2 + 6x + 13
];
const factorProduct = rowMajorFactors.reduce(
  (product, factor) => polynomialMultiply(product, factor),
  [1],
);
assert.deepEqual(factorProduct, rowMajorCharacteristic);

function rotate90(A) {
  return A[0].map((_, i) => A.map((row) => row[A.length - 1 - i]));
}
function reflectHorizontal(A) {
  return A.map((row) => row.slice().reverse());
}
const orientations = [];
let rotated = matrix;
for (let k = 0; k < 4; k++) {
  orientations.push(rotated, reflectHorizontal(rotated));
  rotated = rotate90(rotated);
}
const orientationResults = orientations.map((A, index) => {
  const characteristic = characteristicPolynomial(A);
  return {
    orientation: index,
    characteristic,
    remainderByStateCubic: polynomialRemainder(characteristic, stateSelectedCubic),
  };
});
assert.equal(orientationResults.length, 8);
assert.ok(orientationResults.every(
  ({ remainderByStateCubic }) => remainderByStateCubic.some((x) => x !== 0),
));
const distinctOrientationPolynomials = [
  ...new Map(orientationResults.map((entry) => [
    entry.characteristic.join(","),
    entry.characteristic,
  ])).values(),
];
assert.equal(distinctOrientationPolynomials.length, 2);

// Confirm that the state-selected cubic is itself primitive in F_(29^3).
function fieldMultiply(a, b) {
  const product = Array(5).fill(0);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) product[i + j] = mod(product[i + j] + a[i] * b[j]);
  }
  // f(alpha)=0 => alpha^3 = 18 + 28 alpha + 4 alpha^2.
  for (let k = 4; k >= 3; k--) {
    const coefficient = product[k];
    product[k] = 0;
    product[k - 3] = mod(product[k - 3] + 18 * coefficient);
    product[k - 2] = mod(product[k - 2] + 28 * coefficient);
    product[k - 1] = mod(product[k - 1] + 4 * coefficient);
  }
  return product.slice(0, 3);
}
function fieldPower(value, exponent) {
  let result = [1, 0, 0];
  let base = value.slice();
  let n = exponent;
  while (n > 0) {
    if (n % 2) result = fieldMultiply(result, base);
    base = fieldMultiply(base, base);
    n = Math.floor(n / 2);
  }
  return result;
}
const groupOrder = 29 ** 3 - 1;
const primeDivisors = [2, 7, 13, 67];
const alpha = [0, 1, 0];
const alphaFullOrder = fieldPower(alpha, groupOrder);
const alphaPrimeQuotients = primeDivisors.map((prime) =>
  fieldPower(alpha, groupOrder / prime),
);
const rootsInBaseField = Array.from({ length: 29 }, (_, x) => x).filter(
  (x) => mod(x ** 3 - 4 * x ** 2 + x + 11) === 0,
);
assert.deepEqual(alphaFullOrder, [1, 0, 0]);
assert.deepEqual(rootsInBaseField, []);
assert.ok(alphaPrimeQuotients.every(
  (value) => value.some((coefficient, i) => coefficient !== (i === 0 ? 1 : 0)),
));

// Uniform monic-polynomial baseline only; this is not a random-matrix null.
const phiGroupOrder = 9504;
const primitiveCubicCount = phiGroupOrder / 3;
const probabilityAnyPrimitiveCubic =
  primitiveCubicCount / (29 ** 3) -
  (primitiveCubicCount * (primitiveCubicCount - 1) / 2) / (29 ** 6);
const probabilityFixedCubic = 1 / (29 ** 3);
assert.equal(primitiveCubicCount, 3168);

const output = {
  source: {
    transcription: "resources/liber-primus/lp2-transcription.txt, p8 block",
    annotations: "resources/liber-primus/lp2-ink-annotations.json, p8 red span",
    corpus: "resources/liber-primus/lp2-corpus.json, p8 rune count",
  },
  segmentation: {
    totalRunicRuns: allRuns.length,
    redRunLengths: redRuns.map(({ value }) => Array.from(value).length),
    redRuneCount: redSpan.length,
    strictBlackRunCount: blackRuns.length,
    lineEndJoinLinesZeroBased: lineEndJoinLines,
    mergedBlackWordCount: joinedWords.length,
    blackRuneCount: bodyRunes,
    wordLengthSum: wordLengths.reduce((sum, n) => sum + n, 0),
    wordLengths,
    matrix,
    warning: "The 49-word parse treats five trailing line-end hyphens as continuations. The transcription also uses hyphens as intra-line delimiters, so the join rule is a hypothesis, not an authenticated tokenization.",
  },
  stateSelectedCubic: {
    polynomialDescendingCoefficients: stateSelectedCubic,
    irreducible: rootsInBaseField.length === 0,
    multiplicativeGroupOrder: groupOrder,
    alphaOrderWitness: {
      alphaToGroupOrder: alphaFullOrder,
      alphaToPrimeQuotients: Object.fromEntries(
        primeDivisors.map((prime, i) => [prime, alphaPrimeQuotients[i]]),
      ),
    },
    primitive: true,
  },
  rowMajorMatrixTest: {
    characteristicDescendingCoefficients: rowMajorCharacteristic,
    factorizationOverF29: "(x - 10)(x^2 + 12)(x^4 - 11x^3 + 12x^2 + 6x + 13)",
    remainderByStateSelectedCubic: rowMajorRemainder,
    containsStateSelectedCubic: false,
  },
  dihedralOrientationTest: {
    orientations: orientationResults,
    distinctCharacteristicPolynomials: distinctOrientationPolynomials,
    noneContainsStateSelectedCubic: true,
  },
  nullCalibration: {
    primitiveCubicsOverF29: primitiveCubicCount,
    uniformMonicDegree7ProbabilityAnyPrimitiveCubic: probabilityAnyPrimitiveCubic,
    uniformMonicDegree7ProbabilityThisFixedCubic: probabilityFixedCubic,
    caveat: "The uniform monic degree-7 polynomial calculation is a baseline, not the exact distribution of characteristic polynomials of random 7x7 matrices.",
  },
  conclusion: "The direct 49-word length matrix does not reproduce the preregistered cubic, even under its eight dihedral orientations. The 7x7 matrix construction in the preregistration therefore needs exact source-visible fragment boundaries and ordering. This does not test or reject the separate X^243 body operation.",
};

console.log(JSON.stringify(output, null, 2));
