'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const Q = 29;
const mod = (x) => ((x % Q) + Q) % Q;
const sum = (v) => mod(v.reduce((a, b) => a + b, 0));
const product = (v) => v.reduce((a, b) => mod(a * b), 1);

/** @param {number[]} v */
function H(v) {
  const n = v.length;
  const m = Math.floor(n / 2);
  const out = [];
  for (let i = 0; i < m; i += 1) out.push(mod(v[i] - v[n - 1 - i]));
  if (n % 2) out.push(v[m]);
  for (let i = m - 1; i >= 0; i -= 1) out.push(mod(v[i] + v[n - 1 - i]));
  return out;
}

function inv(x) {
  for (let y = 1; y < Q; y += 1) if (mod(x * y) === 1) return y;
  throw new Error('noninvertible');
}

function powMod(base, exponent, modulus) {
  let out = 1;
  let b = ((base % modulus) + modulus) % modulus;
  let e = exponent;
  while (e > 0) {
    if (e & 1) out = (out * b) % modulus;
    b = (b * b) % modulus;
    e = Math.floor(e / 2);
  }
  return out;
}

function determinant29(matrix) {
  const rows = matrix.map((row) => row.map(mod));
  let determinant = 1;
  for (let col = 0; col < rows.length; col += 1) {
    let pivot = -1;
    for (let row = col; row < rows.length; row += 1) {
      if (rows[row][col] !== 0) {
        pivot = row;
        break;
      }
    }
    if (pivot < 0) return 0;
    if (pivot !== col) {
      [rows[pivot], rows[col]] = [rows[col], rows[pivot]];
      determinant = mod(-determinant);
    }
    const lead = rows[col][col];
    determinant = mod(determinant * lead);
    const scale = inv(lead);
    rows[col] = rows[col].map((x) => mod(x * scale));
    for (let row = col + 1; row < rows.length; row += 1) {
      if (!rows[row][col]) continue;
      const factor = rows[row][col];
      rows[row] = rows[row].map((x, j) => mod(x - factor * rows[col][j]));
    }
  }
  return determinant;
}

/** @param {number[][]} A @param {number[][]} B */
function matrixMultiply(A, B) {
  const n = A.length;
  const out = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      if (!A[i][k]) continue;
      for (let j = 0; j < n; j += 1) {
        out[i][j] = mod(out[i][j] + A[i][k] * B[k][j]);
      }
    }
  }
  return out;
}

/** @param {number[][]} A @param {number} exponent */
function matrixPower(A, exponent) {
  const n = A.length;
  let out = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Number(i === j))
  );
  let base = A.map((row) => row.map(mod));
  let e = exponent;
  while (e > 0) {
    if (e & 1) out = matrixMultiply(out, base);
    base = matrixMultiply(base, base);
    e = Math.floor(e / 2);
  }
  return out;
}

/** @param {number[][]} A */
function inverseMatrix29(A) {
  const n = A.length;
  const eye = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Number(i === j))
  );
  const rows = A.map((row, i) => row.map(mod).concat(eye[i]));
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    while (pivot < n && rows[pivot][col] === 0) pivot += 1;
    if (pivot === n) throw new Error('singular matrix');
    [rows[pivot], rows[col]] = [rows[col], rows[pivot]];
    const scale = inv(rows[col][col]);
    rows[col] = rows[col].map((x) => mod(x * scale));
    for (let row = 0; row < n; row += 1) {
      if (row === col || rows[row][col] === 0) continue;
      const factor = rows[row][col];
      rows[row] = rows[row].map((x, j) => mod(x - factor * rows[col][j]));
    }
  }
  return rows.map((row) => row.slice(n));
}

/** @param {number[][]} A */
function transpose(A) {
  return A[0].map((_, col) => A.map((row) => row[col]));
}

/** Characteristic polynomial coefficients [1,c1,...,cn] over GF(29). */
function characteristicCoefficients29(A) {
  const n = A.length;
  const traces = Array(n + 1).fill(0);
  let power = A.map((row) => row.map(mod));
  for (let k = 1; k <= n; k += 1) {
    traces[k] = mod(power.reduce((z, row, i) => z + row[i], 0));
    power = matrixMultiply(power, A);
  }
  const elementary = Array(n + 1).fill(0);
  elementary[0] = 1;
  for (let k = 1; k <= n; k += 1) {
    let acc = 0;
    for (let i = 1; i <= k; i += 1) {
      const term = mod(elementary[k - i] * traces[i]);
      acc = mod(acc + (i % 2 ? term : -term));
    }
    elementary[k] = mod(acc * inv(k));
  }
  return [1, ...Array.from({ length: n }, (_, i) =>
    mod((i + 1) % 2 ? -elementary[i + 1] : elementary[i + 1])
  )];
}

/** @param {number[]} left @param {number[]} right */
function polynomialMultiply(left, right) {
  const out = Array(left.length + right.length - 1).fill(0);
  for (let i = 0; i < left.length; i += 1) {
    for (let j = 0; j < right.length; j += 1) {
      out[i + j] = mod(out[i + j] + left[i] * right[j]);
    }
  }
  return out;
}

/** Companion matrix for x^3+c2*x^2+c1*x+c0. */
function cubicCompanion(coefficients) {
  const [c2, c1, c0] = coefficients;
  return [
    [0, 1, 0],
    [0, 0, 1],
    [mod(-c0), mod(-c1), mod(-c2)],
  ];
}

/** @param {number[]} coefficients @param {number[]} seed @param {number} length */
function lfsr(coefficients, seed, length) {
  const [c2, c1, c0] = coefficients;
  const out = seed.slice();
  while (out.length < length) {
    const i = out.length;
    out.push(mod(-c2 * out[i - 1] - c1 * out[i - 2] - c0 * out[i - 3]));
  }
  return out.slice(0, length);
}

/** @param {number[][]} A @param {number[]} v */
function matrixVector(A, v) {
  return A.map((row) => mod(row.reduce((z, x, i) => z + x * v[i], 0)));
}

/** Apply successive powers base^(block+origin) to 7-rune column blocks. */
function powerClock(base, body, origin) {
  assert.equal(body.length % 7, 0);
  const n = base.length;
  let power = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Number(i === j))
  );
  if (origin === 1) power = base.map((row) => row.slice());
  const out = [];
  for (let offset = 0; offset < body.length; offset += 7) {
    out.push(...matrixVector(power, body.slice(offset, offset + 7)));
    power = matrixMultiply(power, base);
  }
  return out;
}

/** Ascending-degree polynomial evaluation in GF29. */
function polynomialScalar(coefficients, value) {
  let out = 0;
  let power = 1;
  for (const coefficient of coefficients) {
    out = mod(out + coefficient * power);
    power = mod(power * value);
  }
  return out;
}

/** Ascending-degree polynomial evaluation on a square GF29 matrix. */
function polynomialMatrix(coefficients, matrix) {
  const n = matrix.length;
  const identity = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Number(i === j))
  );
  let out = Array.from({ length: n }, () => Array(n).fill(0));
  let power = identity;
  for (const coefficient of coefficients) {
    out = out.map((row, i) =>
      row.map((value, j) => mod(value + coefficient * power[i][j]))
    );
    power = matrixMultiply(power, matrix);
  }
  return out;
}

function ioc(values) {
  const counts = Array(Q).fill(0);
  for (const value of values) counts[value] += 1;
  return counts.reduce((z, n) => z + n * (n - 1), 0) /
    (values.length * (values.length - 1));
}

const corpus = JSON.parse(
  fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8')
);
const ink = JSON.parse(
  fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8')
);
const transcription = fs
  .readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8')
  .replace(/\r/g, '');
const runeIndex = new Map(corpus.runes.map((r, i) => [r, i]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

function pageFragments(page) {
  const source = corpus.pages.find((x) => x.page === page).indices;
  const segment = parts[page >= 51 ? page - 1 : page];
  const fragments = [];
  let current = [];
  let start = 0;
  let offset = 0;
  const flush = () => {
    if (!current.length) return;
    fragments.push({ start, end: offset, values: current.slice() });
    current = [];
  };
  for (const ch of segment) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current.length) start = offset;
      assert.equal(source[offset], value, 'transcription mismatch p' + page + '@' + offset);
      current.push(value);
      offset += 1;
    } else if (ch === '/' || /\s/u.test(ch)) {
      continue;
    } else {
      flush();
    }
  }
  flush();
  assert.equal(offset, source.length, 'transcription length p' + page);
  return fragments;
}

// Independently published p15 lower-red/grid DH state reconstruction.
const p15 = corpus.pages.find((x) => x.page === 15);
const lower = p15.indices.slice(9, 20);
const lowerWords = [lower.slice(0, 4), lower.slice(4, 6), lower.slice(6, 11)];
const desc = lowerWords.map((v) => ({ L: v.length, S: sum(v), P: product(v) }));
assert.deepEqual(desc, [
  { L: 4, S: 22, P: 10 },
  { L: 2, S: 6, P: 5 },
  { L: 5, S: 5, P: 0 },
]);
const K = desc[1].L;
const a = desc[1].S;
const g = desc[1].P;
const q = desc[0].L;
const F = desc[2].P;
const p = desc[0].S + 1;
const A = powMod(g, a, p);
const grid = [
  [3258, 3222, 3152, 3038],
  [3278, 3299, 3298, 2838],
  [3288, 3294, 3296, 2472],
  [4516, 1206, 708, 1820],
];
const residues = grid.map((row) => row.map((x) => x % Q));
const columns = Array.from({ length: 4 }, (_, c) =>
  H(Array.from({ length: 4 }, (_, r) => residues[r][c]))
);
const bColumn = columns.filter(
  (v) => v[0] === p - g && v[2] === a * K && v[3] === K
);
assert.equal(bColumn.length, 1);
const B = bColumn[0][1];
let b = null;
for (let exponent = 0; exponent < p - 1; exponent += 1) {
  if (powMod(g, exponent, p) === B) {
    b = exponent;
    break;
  }
}
assert.equal(b, 15);
const e = (() => {
  for (let x = 1; x < p - 1; x += 1) if ((b * x) % (p - 1) === 1) return x;
  throw new Error('missing inverse exponent');
})();
assert.deepEqual({ p, g, a, b, A, B, K, e, q, F }, {
  p: 23, g: 5, a: 6, b: 15, A: 8, B: 19, K: 2, e: 3, q: 4, F: 0,
});

// P8 page composition is itself a state-selected source packet.
const pageCountRecords = [];
for (const pageObj of corpus.pages.filter((x) => x.page <= 55 && x.page !== 50)) {
  const fragments = pageFragments(pageObj.page);
  const ann = ink.pages.find((x) => x.page === pageObj.page);
  const spans = ann?.red_spans || [];
  const redRunes = spans.reduce((z, span) => z + span.length, 0);
  const redFragments = fragments.filter((fragment) =>
    spans.some(
      (span) =>
        fragment.start >= span.start &&
        fragment.end <= span.start + span.length
    )
  ).length;
  pageCountRecords.push({
    page: pageObj.page,
    totalRunes: pageObj.indices.length,
    totalFragments: fragments.length,
    redRunes,
    redFragments,
    blackRunes: pageObj.indices.length - redRunes,
    blackFragments: fragments.length - redFragments,
  });
}
const p8CountTarget = {
  redFragments: K,
  redRunes: a * K,
  totalFragments: e * (b + K),
  totalRunes: g * e * (b + K),
  blackFragments: (g + K) ** 2,
  blackRunes: e ** g,
};
assert.deepEqual(p8CountTarget, {
  redFragments: 2,
  redRunes: 12,
  totalFragments: 51,
  totalRunes: 255,
  blackFragments: 49,
  blackRunes: 243,
});
const countSignatureHits = pageCountRecords.filter((row) =>
  Object.entries(p8CountTarget).every(([key, value]) => row[key] === value)
);
assert.deepEqual(countSignatureHits.map((x) => x.page), [8]);
assert.deepEqual(
  pageCountRecords
    .filter((x) => x.redFragments === K && x.redRunes === a * K)
    .map((x) => x.page),
  [8]
);
assert.deepEqual(
  pageCountRecords
    .filter(
      (x) =>
        x.totalFragments === e * (b + K) &&
        x.totalRunes === g * e * (b + K)
    )
    .map((x) => x.page),
  [8]
);
assert.deepEqual(
  pageCountRecords
    .filter(
      (x) =>
        x.blackFragments === (g + K) ** 2 &&
        x.blackRunes === e ** g
    )
    .map((x) => x.page),
  [8]
);

// P8 has 49 page-local black fragments. The last is only the one-rune p8
// tail of a six-rune word that continues onto p9; this test intentionally
// preserves page-local fragment geometry rather than calling all 49 words.
const p8Fragments = pageFragments(8);
assert.deepEqual(p8Fragments.slice(0, 2).map((x) => x.values.length), [q, A]);
const blackFragments = p8Fragments.slice(2);
assert.equal(blackFragments.length, 49);
assert.equal(blackFragments.reduce((z, x) => z + x.values.length, 0), 243);
assert.equal(blackFragments.at(-1).values.length, 1);

const lengths = blackFragments.map((x) => x.values.length);
const matrix = Array.from({ length: 7 }, (_, r) => lengths.slice(7 * r, 7 * r + 7));
assert.deepEqual(matrix, [
  [3,2,3,9,4,3,4],
  [2,2,6,3,7,3,4],
  [3,8,4,3,4,5,5],
  [2,3,4,4,7,5,10],
  [6,12,4,5,3,2,6],
  [10,4,9,6,5,6,8],
  [8,3,2,9,6,6,1],
]);
const rowRaw = matrix.map((row) => row.reduce((x, y) => x + y, 0));
const rowMod = rowRaw.map((x) => x % Q);
const colRaw = Array.from({ length: 7 }, (_, c) =>
  matrix.reduce((z, row) => z + row[c], 0)
);
const colMod = colRaw.map((x) => x % Q);
assert.deepEqual(rowRaw, [28,27,32,35,38,48,35]);
assert.deepEqual(rowMod, [28,27,e,a,q+g,B,a]);
assert.deepEqual(colRaw, [34,34,32,39,36,30,38]);
assert.deepEqual(colMod, [g,g,e,K*g,g+K,1,q+g]);
const rowHTarget = [p-1,A,p,a,a*K,b+K,g];
const colHTarget = [mod(-q),q,mod(-q),K*g,K*g,a,mod(-b)];
assert.deepEqual(H(rowMod), rowHTarget);
assert.deepEqual(H(colMod), colHTarget);
assert.equal(determinant29(matrix), p - g);

// Stronger algebraic self-description: the full characteristic polynomial is
// predicted by the independently reconstructed p15/p8 DH state.
const characteristicTarget = [
  1,
  a,
  inv(A),
  K * g,
  mod(-b),
  K * g,
  mod(-A),
  inv(A),
].map(mod);
assert.deepEqual(characteristicCoefficients29(matrix), characteristicTarget);

const factorLinear = [1, g];
const factorCubicA = [1, g, mod(-q), a];
const factorCubicB = [1, mod(-q), 1, inv(A)];
const factored = polynomialMultiply(
  polynomialMultiply(factorLinear, factorCubicA),
  factorCubicB
);
assert.deepEqual(factored, characteristicTarget);

// P57's newly recovered "IN THE INNER" instruction now source-selects a
// previously untested operation on this 7x7 matrix: recursively remove one
// outer row/column circumference, giving centered 7->5->3->1 squares.
/** @param {number[][]} A @returns {number[]} */
function circumferenceValues(A) {
  const n = A.length;
  if (n === 1) return [A[0][0]];
  return [
    ...A[0],
    ...Array.from({ length: n - 2 }, (_, i) => A[i + 1][n - 1]),
    ...A[n - 1].slice().reverse(),
    ...Array.from({ length: n - 2 }, (_, i) => A[n - 2 - i][0]),
  ];
}

/** @param {number[][]} A @returns {number[][]} */
function centeredInner(A) {
  if (A.length <= 1) return [];
  return A.slice(1, -1).map((row) => row.slice(1, -1));
}

/** Evaluate descending-degree coefficients at x in GF29. */
function polynomialEvaluateDescending(coefficients, value) {
  let out = 0;
  for (const coefficient of coefficients) out = mod(out * value + coefficient);
  return out;
}

const nestedSquares = [matrix];
while (nestedSquares.at(-1).length > 1) {
  nestedSquares.push(centeredInner(nestedSquares.at(-1)));
}
assert.deepEqual(nestedSquares.map((square) => square.length), [7, 5, 3, 1]);
assert.deepEqual(nestedSquares[1], [
  [2,6,3,7,3],
  [8,4,3,4,5],
  [3,4,4,7,5],
  [12,4,5,3,2],
  [4,9,6,5,6],
]);
assert.deepEqual(nestedSquares[2], [
  [q,e,q],
  [q,q,g+K],
  [q,g,e],
]);
assert.deepEqual(nestedSquares[3], [[q]]);

const nestedCharacteristic = nestedSquares.map(characteristicCoefficients29);
assert.deepEqual(nestedCharacteristic, [
  characteristicTarget,
  [1,10,13,12,26,16],
  [1,18,6,28],
  [1,25],
]);

// Inner5 factorization:
// (x+a)(x^4 + q*x^3 + (p-g)*x^2 + (p-e)*x + (p-1)).
const inner5Target = polynomialMultiply(
  [1, a],
  [1, q, mod(p - g), mod(p - e), mod(p - 1)]
);
assert.deepEqual(inner5Target, nestedCharacteristic[1]);

// Inner3 factorization:
// (x-A)(x-a)(x+e), with roots [A,a,-e]=[8,6,26].
const inner3Target = polynomialMultiply(
  polynomialMultiply([1, mod(-A)], [1, mod(-a)]),
  [1, e]
);
assert.deepEqual(inner3Target, nestedCharacteristic[2]);

const nestedTrace = nestedSquares.map((square) =>
  mod(square.reduce((z, row, i) => z + row[i], 0))
);
const nestedDeterminant = nestedSquares.map(determinant29);
assert.deepEqual(nestedTrace, [p, B, inv(A), q]);
assert.deepEqual(nestedDeterminant, [p - g, b - K, 1, q]);
assert.deepEqual(H(nestedTrace), [B, A, 1, mod(-K)]);
assert.deepEqual(H(nestedDeterminant), [mod(-b), a * K, mod(-b), p - 1]);

// Literal shed circumferences: summarize each removed ring before entering the
// next inner square. Geometry and data both close on the frozen DH state.
const nestedCircumferences = nestedSquares.map(circumferenceValues);
const circumferenceLengths = nestedCircumferences.map((ring) => ring.length);
const circumferenceSums = nestedCircumferences.map(sum);
const circumferenceProducts = nestedCircumferences.map(product);
assert.deepEqual(circumferenceLengths, [24, 16, 8, 1]);
assert.deepEqual(circumferenceSums, [e, mod(-1), g, q]);
assert.deepEqual(circumferenceProducts, [mod(-b), K * g, mod(-(q + g)), q]);
assert.deepEqual(H(circumferenceLengths.map(mod)), [p, A, mod(-g), mod(-q)]);
assert.deepEqual(H(circumferenceSums), [mod(-1), p, q, g + K]);
assert.deepEqual(H(circumferenceProducts), [K * g, B, 1, p - g]);

// The wording then says "within AND emerge": reverse the shed-ring order and
// walk from the center outward. The raw sums become [q,g,-1,e].
const emergeLengths = circumferenceLengths.slice().reverse().map(mod);
const emergeSums = circumferenceSums.slice().reverse();
const emergeProducts = circumferenceProducts.slice().reverse();
assert.deepEqual(emergeSums, [q, g, mod(-1), e]);
assert.deepEqual(emergeProducts, [q, mod(-(q + g)), K * g, mod(-b)]);
assert.deepEqual(H(emergeLengths), [a, mod(-A), mod(-g), mod(-q)]);
assert.deepEqual(H(emergeSums), [1, a, q, g + K]);
assert.deepEqual(H(emergeProducts), [B, K * g, 1, p - g]);

// Equivalent retained-inner view: after each circumference shed, summarize
// the square that remains. These are cumulative forms of the ring descriptors,
// so preserve them as a clearer readout without claiming independent evidence.
const retainedSums = nestedSquares.map((square) =>
  mod(square.reduce((z, row) => z + row.reduce((x, y) => x + y, 0), 0))
);
const retainedProducts = nestedSquares.map((square) =>
  square.reduce((z, row) => mod(z * row.reduce((x, y) => mod(x * y), 1)), 1)
);
assert.deepEqual(retainedSums, [inv(A), A, q + g, q]);
assert.deepEqual(retainedProducts, [a, b + K, p - 1, q]);
assert.deepEqual(H(retainedSums), [g + K, mod(-1), b + K, b]);
assert.deepEqual(H(retainedProducts), [K, mod(-g), K * g, K * g]);

// Location controls inside the fixed 7x7: the central 5x5 is the only
// contiguous 5x5 whose characteristic polynomial has root p=23.
const fiveWindowPRootHits = [];
for (let r = 0; r <= 2; r += 1) {
  for (let col = 0; col <= 2; col += 1) {
    const square = matrix.slice(r, r + 5).map((row) => row.slice(col, col + 5));
    const coefficients = characteristicCoefficients29(square);
    if (polynomialEvaluateDescending(coefficients, p) === 0) {
      fiveWindowPRootHits.push([r, col]);
    }
  }
}
assert.deepEqual(fiveWindowPRootHits, [[1, 1]]);

// Likewise, the central 3x3 is the only contiguous 3x3 with the exact
// state factor (x-A)(x-a)(x+e).
const threeWindowStateHits = [];
for (let r = 0; r <= 4; r += 1) {
  for (let col = 0; col <= 4; col += 1) {
    const square = matrix.slice(r, r + 3).map((row) => row.slice(col, col + 3));
    if (JSON.stringify(characteristicCoefficients29(square)) === JSON.stringify(inner3Target)) {
      threeWindowStateHits.push([r, col]);
    }
  }
}
assert.deepEqual(threeWindowStateHits, [[2, 2]]);

const cubicA = factorCubicA.slice(1);
const cubicB = factorCubicB.slice(1);
const companionA = cubicCompanion(cubicA);
const companionB = cubicCompanion(cubicB);
const identity3 = Array.from({ length: 3 }, (_, i) =>
  Array.from({ length: 3 }, (_, j) => Number(i === j))
);
assert.deepEqual(matrixPower(companionA, 469), identity3);
for (const primeFactor of [7, 67]) {
  assert.notDeepEqual(matrixPower(companionA, 469 / primeFactor), identity3);
}
assert.deepEqual(matrixPower(companionB, 24388), identity3);
for (const primeFactor of [2, 7, 13, 67]) {
  assert.notDeepEqual(matrixPower(companionB, 24388 / primeFactor), identity3);
}

// Direct order certificate. Since M^24388=I and division by every prime
// factor of 24388 breaks identity, ord(M)=24388=29^3-1 exactly.
const identity7 = Array.from({ length: 7 }, (_, i) =>
  Array.from({ length: 7 }, (_, j) => Number(i === j))
);
const matrixOrder = 29 ** 3 - 1;
assert.equal(matrixOrder, 24388);
assert.deepEqual(matrixPower(matrix, matrixOrder), identity7);
for (const primeFactor of [2, 7, 13, 67]) {
  assert.notDeepEqual(matrixPower(matrix, matrixOrder / primeFactor), identity7);
}

// Adjacent-page bridge: the already-established five p7 red products are the
// ascending coefficients of P(x). Starting at GP0 and iterating once per
// marked p7 red word reaches g after exactly five steps; the next seven states
// are the unique source-frozen cycle used here as p8 column weights.
const p7Polynomial = [inv(A), inv(B), A, inv(K), K];
assert.deepEqual(p7Polynomial, [11, 26, 8, 15, 2]);
const zeroPath = [F];
for (let i = 0; i < 5; i += 1) {
  zeroPath.push(polynomialScalar(p7Polynomial, zeroPath.at(-1)));
}
assert.deepEqual(zeroPath, [F, inv(A), p, b + K, p - g, g]);

const p7Orbit = [g];
for (let i = 1; i < 7; i += 1) {
  p7Orbit.push(polynomialScalar(p7Polynomial, p7Orbit.at(-1)));
}
assert.deepEqual(p7Orbit, [g, b, mod(-1), q + g, K * g, mod(-g), g + K]);
assert.equal(polynomialScalar(p7Polynomial, p7Orbit.at(-1)), p7Orbit[0]);

const p7WeightedRows = matrixVector(matrix, p7Orbit);
const p7WeightedColumns = matrixVector(transpose(matrix), p7Orbit);
assert.deepEqual(p7WeightedRows, [K, mod(-1), g, mod(-1), p, mod(-1), mod(-K)]);
assert.deepEqual(
  p7WeightedColumns,
  [K * g, a, 1, e, mod(-1), mod(K - b), p - g]
);

// First genuinely source-selected receiver from the p7->p8 transfer.
// Read the weighted-row output in its exact signed state form and use it as
// one page-local fragment index for each physical page p8..p14. Positive
// values are GP0 fragment indices; -1 is the final fragment and -K=-2 is the
// penultimate fragment. The selected fragment contents are held out from the
// construction of the schedule.
const p7SignedFragmentSchedule = [K, -1, g, -1, p, -1, -K];
assert.deepEqual(p7SignedFragmentSchedule.map(mod), p7WeightedRows);
const selectedChapterFragments = p7SignedFragmentSchedule.map((signedIndex, i) => {
  const page = 8 + i;
  const fragments = pageFragments(page);
  const index = signedIndex >= 0 ? signedIndex : fragments.length + signedIndex;
  assert.ok(index >= 0 && index < fragments.length);
  return { page, signedIndex, index, fragment: fragments[index] };
});
const selectedFragmentLengths = selectedChapterFragments.map(
  (x) => x.fragment.values.length
);
const selectedFragmentSums = selectedChapterFragments.map(
  (x) => sum(x.fragment.values)
);
const selectedFragmentProducts = selectedChapterFragments.map(
  (x) => product(x.fragment.values)
);
assert.deepEqual(selectedFragmentLengths, [e, K * g, K, e, K, a, K]);
assert.deepEqual(
  selectedFragmentSums,
  [p, F, K, K * g, mod(-K), mod(K - b), b - K]
);
assert.deepEqual(
  selectedFragmentProducts,
  [K, A, mod(-g), b + K, b + K, g + K, g]
);

const selectedChapterOperand = selectedChapterFragments.flatMap(
  (x) => x.fragment.values
);
assert.equal(selectedChapterOperand.length, mod(-1));
assert.equal(sum(selectedChapterOperand), q);
assert.equal(product(selectedChapterOperand), mod(K - b));
assert.deepEqual(H(selectedFragmentLengths), [1, q, F, e, q, mod(K - b), g]);
assert.deepEqual(
  H(selectedFragmentSums),
  [K * g, b - K, q, K * g, F, mod(K - b), g + K]
);
assert.deepEqual(
  H(selectedFragmentProducts),
  [inv(B), 1, g + K, b + K, a * K, b, g + K]
);

// The same residues also have the direct GP0 interpretation, without signed
// lifting. It selects a second held-out 28-rune operand.
const p7RawFragmentSchedule = p7WeightedRows.slice();
const rawSelectedChapterFragments = p7RawFragmentSchedule.map((index, i) => {
  const page = 8 + i;
  const fragments = pageFragments(page);
  assert.ok(index >= 0 && index < fragments.length);
  return { page, index, fragment: fragments[index] };
});
const rawSelectedFragmentLengths = rawSelectedChapterFragments.map(
  (x) => x.fragment.values.length
);
const rawSelectedFragmentSums = rawSelectedChapterFragments.map(
  (x) => sum(x.fragment.values)
);
const rawSelectedFragmentProducts = rawSelectedChapterFragments.map(
  (x) => product(x.fragment.values)
);
assert.deepEqual(rawSelectedFragmentLengths, [e, e, K, q + g, K, e, a]);
assert.deepEqual(
  rawSelectedFragmentSums,
  [p, F, K, p - g, mod(-K), b, b + K]
);
assert.deepEqual(
  rawSelectedFragmentProducts,
  [K, mod(-K), mod(-g), F, b + K, q + g, mod(-A)]
);
const rawSelectedChapterOperand = rawSelectedChapterFragments.flatMap(
  (x) => x.fragment.values
);
assert.equal(rawSelectedChapterOperand.length, mod(-1));
assert.equal(sum(rawSelectedChapterOperand), b);
assert.equal(product(rawSelectedChapterOperand), F);

// Both branches are exactly 28 runes, so their coordinate-wise +/- combination
// is source-defined and yields two more aggregate state closures.
const operandDifference = rawSelectedChapterOperand.map((x, i) =>
  mod(x - selectedChapterOperand[i])
);
const operandSum = rawSelectedChapterOperand.map((x, i) =>
  mod(x + selectedChapterOperand[i])
);
assert.deepEqual(
  [operandDifference.length, sum(operandDifference), product(operandDifference)],
  [mod(-1), inv(A), F]
);
assert.deepEqual(
  [operandSum.length, sum(operandSum), product(operandSum)],
  [mod(-1), B, a]
);

// The p7 polynomial can itself act directly on the p8 matrix.
const p7OfP8Matrix = polynomialMatrix(p7Polynomial, matrix);
const p7OfP8Characteristic = [
  1,
  g,
  b - K,
  B,
  mod(-K),
  1,
  mod(-(q + g)),
  mod(K - b),
];
assert.deepEqual(
  characteristicCoefficients29(p7OfP8Matrix),
  p7OfP8Characteristic
);
const p7OfP8Factored = polynomialMultiply(
  [1, mod(-(g + K))],
  polynomialMultiply(
    [1, K, mod(-1), inv(A)],
    [1, K * g, mod(-(q + g)), B]
  )
);
assert.deepEqual(p7OfP8Factored, p7OfP8Characteristic);
assert.equal(determinant29(p7OfP8Matrix), b - K);

// Charge every same-page 49-fragment window.
let windows49 = 0;
const rowHits = [];
const colHits = [];
const jointHits = [];
const characteristicHits = [];
const p7OrbitRowHits = [];
const p7OrbitColumnHits = [];
const p7OrbitShapeHits = [];
const p7OrbitNaturalOrientationShapeHits = [];
const circumferenceDescriptorHits = [];
const p7NaturalOrientations = [];
for (const reversed of [false, true]) {
  const source = reversed ? p7Orbit.slice().reverse() : p7Orbit.slice();
  for (let rotation = 0; rotation < 7; rotation += 1) {
    p7NaturalOrientations.push({
      reversed,
      rotation,
      values: source.slice(rotation).concat(source.slice(0, rotation)),
    });
  }
}
assert.equal(p7NaturalOrientations.length, 14);
for (const pageObj of corpus.pages.filter((x) => x.page <= 55 && x.page !== 50)) {
  const fragments = pageFragments(pageObj.page);
  const lens = fragments.map((x) => x.values.length);
  for (let start = 0; start + 49 <= lens.length; start += 1) {
    windows49 += 1;
    const values = lens.slice(start, start + 49);
    const candidate = Array.from({ length: 7 }, (_, r) => values.slice(7*r, 7*r+7));
    const rows = candidate.map((row) => row.reduce((x,y) => x+y, 0) % Q);
    const cols = Array.from({ length: 7 }, (_, c) =>
      candidate.reduce((z, row) => z + row[c], 0) % Q
    );
    const rowOK = H(rows).every((x, i) => x === rowHTarget[i]);
    const colOK = H(cols).every((x, i) => x === colHTarget[i]);
    if (rowOK) rowHits.push([pageObj.page, start, fragments[start].start]);
    if (colOK) colHits.push([pageObj.page, start, fragments[start].start]);
    if (rowOK && colOK) {
      jointHits.push([
        pageObj.page,
        start,
        fragments[start].start,
        determinant29(candidate),
      ]);
    }
    if (
      characteristicCoefficients29(candidate).every(
        (x, i) => x === characteristicTarget[i]
      )
    ) {
      characteristicHits.push([pageObj.page, start, fragments[start].start]);
    }
    const candidateNested = [candidate];
    while (candidateNested.at(-1).length > 1) {
      candidateNested.push(centeredInner(candidateNested.at(-1)));
    }
    const candidateRings = candidateNested.map(circumferenceValues);
    const candidateRingSums = candidateRings.map(sum);
    const candidateRingProducts = candidateRings.map(product);
    if (
      H(candidateRingSums).every((x, i) => x === H(circumferenceSums)[i]) &&
      H(candidateRingProducts).every((x, i) => x === H(circumferenceProducts)[i])
    ) {
      circumferenceDescriptorHits.push([pageObj.page, start, fragments[start].start]);
    }
    const weightedRows = matrixVector(candidate, p7Orbit);
    const weightedColumns = matrixVector(transpose(candidate), p7Orbit);
    if (weightedRows.every((x, i) => x === p7WeightedRows[i])) {
      p7OrbitRowHits.push([pageObj.page, start, fragments[start].start]);
    }
    if (weightedColumns.every((x, i) => x === p7WeightedColumns[i])) {
      p7OrbitColumnHits.push([pageObj.page, start, fragments[start].start]);
    }
    if (
      weightedRows[1] === weightedRows[3] &&
      weightedRows[3] === weightedRows[5] &&
      mod(weightedRows[0] + weightedRows[6]) === 0
    ) {
      p7OrbitShapeHits.push([
        pageObj.page,
        start,
        fragments[start].start,
        weightedRows,
      ]);
    }
    for (const orientation of p7NaturalOrientations) {
      const candidateRows = matrixVector(candidate, orientation.values);
      if (
        candidateRows[1] === candidateRows[3] &&
        candidateRows[3] === candidateRows[5] &&
        mod(candidateRows[0] + candidateRows[6]) === 0
      ) {
        p7OrbitNaturalOrientationShapeHits.push([
          pageObj.page,
          start,
          fragments[start].start,
          orientation.reversed,
          orientation.rotation,
          candidateRows,
        ]);
      }
    }
  }
}
assert.equal(windows49, 479);
assert.deepEqual(rowHits, [[8,2,12]]);
assert.deepEqual(colHits, [[8,2,12]]);
assert.deepEqual(jointHits, [[8,2,12,p-g]]);
assert.deepEqual(characteristicHits, [[8,2,12]]);
assert.deepEqual(circumferenceDescriptorHits, [[8,2,12]]);
assert.deepEqual(p7OrbitRowHits, [[8,2,12]]);
assert.deepEqual(p7OrbitColumnHits, [[8,2,12]]);
assert.deepEqual(
  p7OrbitShapeHits.map((x) => x.slice(0, 3)),
  [[8,2,12]]
);
assert.deepEqual(
  p7OrbitNaturalOrientationShapeHits.map((x) => x.slice(0, 5)),
  [[8,2,12,false,0]]
);

// Seven-page physical chapter counts, base29 quotient/remainder state packet.
const pageCounts = Array.from({ length: 7 }, (_, i) =>
  corpus.pages.find((x) => x.page === 8 + i).indices.length
);
assert.deepEqual(pageCounts, [255,268,263,273,261,272,137]);
const quotients = pageCounts.map((x) => Math.floor(x / Q));
const remainders = pageCounts.map((x) => x % Q);
const quotientTarget = [A,q+g,q+g,q+g,q+g,q+g,q];
const remainderTarget = [p,g+K,K,a*K,F,inv(A),mod(-A)];
assert.deepEqual(quotients, quotientTarget);
assert.deepEqual(remainders, remainderTarget);
assert.deepEqual(H(quotients), [q,F,F,q+g,p-g,p-g,a*K]);
assert.deepEqual(H(remainders), [K,mod(-q),K,a*K,K,p-g,b]);

const chapterTotal = pageCounts.reduce((x,y) => x+y, 0);
assert.equal(chapterTotal, 1729);
assert.equal(chapterTotal, (g+K) * (b-K) * B);

let intervalCount = 0;
const exactIntervals = [];
const hIntervals = [];
const totalIntervals = [];
const targetHQ = H(quotientTarget);
const targetHR = H(remainderTarget);
for (let start = 0; start + 6 <= 55; start += 1) {
  intervalCount += 1;
  const counts = Array.from({ length: 7 }, (_, i) =>
    corpus.pages.find((x) => x.page === start + i).indices.length
  );
  const qs = counts.map((x) => Math.floor(x / Q));
  const rs = counts.map((x) => x % Q);
  if (
    qs.every((x,i) => x === quotientTarget[i]) &&
    rs.every((x,i) => x === remainderTarget[i])
  ) exactIntervals.push([start,start+6]);
  if (
    H(qs).every((x,i) => x === targetHQ[i]) &&
    H(rs).every((x,i) => x === targetHR[i])
  ) hIntervals.push([start,start+6]);
  if (counts.reduce((x,y) => x+y,0) === chapterTotal) totalIntervals.push([start,start+6]);
}
assert.equal(intervalCount, 50);
assert.deepEqual(exactIntervals, [[8,14]]);
assert.deepEqual(hIntervals, [[8,14]]);
assert.deepEqual(totalIntervals, [[8,14]]);

// Two direct consumers are finite negatives rather than open cipher families.
// (1) Successive powers of the source 7x7 matrix across all 247 chapter blocks.
const chapterBody = [];
for (let page = 8; page <= 14; page += 1) {
  chapterBody.push(...corpus.pages.find((x) => x.page === page).indices);
}
assert.equal(chapterBody.length, 1729);
assert.equal(chapterBody.length / 7, 247);

const matrixInverse = inverseMatrix29(matrix);
const matrixTranspose = transpose(matrix);
const matrixTransposeInverse = inverseMatrix29(matrixTranspose);
const powerVariants = {};
for (const [orientation, plus, minus] of [
  ['column', matrix, matrixInverse],
  ['row', matrixTranspose, matrixTransposeInverse],
]) {
  for (const [direction, base] of [['plus', plus], ['minus', minus]]) {
    for (const origin of [0, 1]) {
      const name = orientation + '_' + direction + '_origin' + origin;
      const decoded = powerClock(base, chapterBody, origin);
      const replayBase = direction === 'plus' ? minus : plus;
      assert.deepEqual(powerClock(replayBase, decoded, origin), chapterBody);
      powerVariants[name] = decoded;
    }
  }
}

// (2) Literal page-length BASE29 affine inverse P=a^-1(C-b), where
// page length = 29*a+b. This varies by physical page and is distinct from a
// single fixed Hill7 key.
const pageAffine = [];
for (let page = 8; page <= 14; page += 1) {
  const source = corpus.pages.find((x) => x.page === page).indices;
  const quotient = Math.floor(source.length / Q);
  const remainder = source.length % Q;
  const scale = inv(quotient);
  const decoded = source.map((x) => mod(scale * (x - remainder)));
  assert.deepEqual(
    decoded.map((x) => mod(quotient * x + remainder)),
    source
  );
  pageAffine.push(...decoded);
}

// Established native-GP scorer used by neighboring receiver gates.
const nativeSource = JSON.parse(
  fs.readFileSync(
    path.join(root, 'resources/external/relikd-solved-gp29-native-v1.json'),
    'utf8'
  )
);
const nativeSections = nativeSource.sections.map((section) =>
  [...section.source_text].filter((ch) => runeIndex.has(ch)).map((ch) => runeIndex.get(ch))
);
const unigram = Array(Q).fill(0.5);
const bigram = Array.from({ length: Q }, () => Array(Q).fill(0));
for (const section of nativeSections) {
  for (let i = 0; i < section.length; i += 1) {
    unigram[section[i]] += 1;
    if (i) bigram[section[i - 1]][section[i]] += 1;
  }
}
const total = (array) => array.reduce((x, y) => x + y, 0);
const probabilities = unigram.map((x) => x / total(unigram));
const logUni = probabilities.map((x) => Math.log(Q * x));
const logBi = bigram.map((row) =>
  row.map((x, j) => Math.log(Q * (x + 12 * probabilities[j]) / (total(row) + 12)))
);
const score = (values) => values.reduce(
  (z, x, i) => z + (i ? logBi[values[i - 1]][x] : logUni[x]),
  0
) / values.length;
const nativeScores = nativeSections.map(score);
const nativeMin = Math.min(...nativeScores);
const powerScores = Object.fromEntries(
  Object.entries(powerVariants).map(([name, values]) => [
    name,
    { score: score(values), ioc: ioc(values) },
  ])
);
assert.ok(Object.values(powerScores).every((x) => x.score < nativeMin));
const pageAffineResult = { score: score(pageAffine), ioc: ioc(pageAffine) };
assert.ok(pageAffineResult.score < nativeMin);

// The next physical page supplies an exact boundary tile for the new 28-rune
// operand: its final red rune is -A, and that rune plus all 139 black runes
// gives exactly g=5 repeats of the operand length. Freeze phase zero and test
// only ordinary add/subtract; both are direct negatives.
const p15Page = corpus.pages.find((x) => x.page === 15).indices;
assert.equal(p15Page[19], mod(-A));
const p15BoundaryReceiver = p15Page.slice(19);
assert.equal(p15BoundaryReceiver.length, g * selectedChapterOperand.length);
assert.equal(p15BoundaryReceiver.length, 140);
const p15OperandResults = [];
for (const [branch, key] of [
  ['signed', selectedChapterOperand],
  ['raw-gp0', rawSelectedChapterOperand],
]) {
  for (const sign of [-1, 1]) {
    const decoded = p15BoundaryReceiver.map((x, i) =>
      mod(x + sign * key[i % key.length])
    );
    const replay = decoded.map((x, i) =>
      mod(x - sign * key[i % key.length])
    );
    assert.deepEqual(replay, p15BoundaryReceiver);
    p15OperandResults.push({
      branch,
      sign,
      score: score(decoded),
      ioc: ioc(decoded),
    });
  }
}
assert.ok(p15OperandResults.every((x) => x.score < nativeMin));

// The factorization itself suggests a 3-state recurrence. Freeze the minimal
// cross-seeded construction: one cubic's ordered nonleading coefficients seed
// the other. Test only the two additive signs on p8 black and p8-p14.
const p8Black = corpus.pages.find((x) => x.page === 8).indices.slice(a * K);
assert.equal(p8Black.length, e ** g);

// The same p57 "IN THE INNER" operation acts directly on the p8 black body.
// Its source-fixed length is 243=3^5, so recursively retain the central third:
// 243 -> 81 -> 27 -> 9 -> 3 -> 1.
/** @param {number[]} values */
function centralThirdProfile(values) {
  const lengths = [];
  const sums = [];
  const products = [];
  const centers = [];
  let current = values.slice();
  while (true) {
    lengths.push(current.length % Q);
    sums.push(sum(current));
    products.push(product(current));
    centers.push(current[Math.floor(current.length / 2)]);
    if (current.length === 1) break;
    assert.equal(current.length % e, 0);
    const third = current.length / e;
    current = current.slice(third, 2 * third);
  }
  return { lengths, sums, products, centers };
}
const p8InnerBody = centralThirdProfile(p8Black);
assert.deepEqual(p8InnerBody.lengths, [inv(A), p, mod(-K), q + g, e, 1]);
assert.deepEqual(p8InnerBody.sums, [mod(-q), g + K, a, A, K, mod(-e)]);
assert.deepEqual(p8InnerBody.products, [F, F, a, K, p - g, mod(-e)]);
assert.deepEqual(p8InnerBody.centers, Array(6).fill(mod(-e)));
assert.deepEqual(H(p8InnerBody.lengths), [
  K * g, q * g, p - g, g + K, mod(-e), a * K,
]);
assert.deepEqual(H(p8InnerBody.sums), [
  mod(-1), g, mod(-K), mod(-b), q + g, p - 1,
]);
assert.deepEqual(H(p8InnerBody.products), [
  e, inv(A), q, A, p - g, mod(-e),
]);

// Full page-local control. Charge every 243-rune window on physical p0-p55.
// The SUM and PRODUCT profiles independently select exactly the known p8
// black-body boundary start12.
let innerBodyWindows = 0;
const innerBodySumHits = [];
const innerBodyProductHits = [];
const innerBodyJointHits = [];
for (const pageObj of corpus.pages.filter((x) => x.page < 56)) {
  for (let start = 0; start + p8Black.length <= pageObj.indices.length; start += 1) {
    innerBodyWindows += 1;
    const candidate = centralThirdProfile(
      pageObj.indices.slice(start, start + p8Black.length)
    );
    const sumHit = candidate.sums.every((x, i) => x === p8InnerBody.sums[i]);
    const productHit = candidate.products.every(
      (x, i) => x === p8InnerBody.products[i]
    );
    if (sumHit) innerBodySumHits.push([pageObj.page, start]);
    if (productHit) innerBodyProductHits.push([pageObj.page, start]);
    if (sumHit && productHit) innerBodyJointHits.push([pageObj.page, start]);
  }
}
assert.equal(innerBodyWindows, 887);
assert.deepEqual(innerBodySumHits, [[8, 12]]);
assert.deepEqual(innerBodyProductHits, [[8, 12]]);
assert.deepEqual(innerBodyJointHits, [[8, 12]]);

// Direct body consumer for the newly recovered six-level profiles. Freeze
// phase zero and the literal inward ordering; test only +/- GP29 repetition.
const innerBodyPeriodicResults = [];
for (const [keyName, key] of [
  ['lengths', p8InnerBody.lengths],
  ['sums', p8InnerBody.sums],
  ['products', p8InnerBody.products],
  ['H-lengths', H(p8InnerBody.lengths)],
  ['H-sums', H(p8InnerBody.sums)],
  ['H-products', H(p8InnerBody.products)],
]) {
  for (const sign of [-1, 1]) {
    const decoded = p8Black.map((x, i) => mod(x + sign * key[i % key.length]));
    innerBodyPeriodicResults.push({
      key: keyName,
      sign,
      score: score(decoded),
      ioc: ioc(decoded),
    });
  }
}
assert.ok(innerBodyPeriodicResults.every((x) => x.score < nativeMin));

const lfsrResults = [];
for (const [polyName, polynomial, seedName, seed] of [
  ['A', cubicA, 'B', cubicB],
  ['B', cubicB, 'A', cubicA],
]) {
  for (const [receiverName, receiver] of [
    ['p8black', p8Black],
    ['chapter', chapterBody],
  ]) {
    const key = lfsr(polynomial, seed, receiver.length);
    for (const sign of [-1, 1]) {
      const decoded = receiver.map((x, i) => mod(x + sign * key[i]));
      const replay = decoded.map((x, i) => mod(x - sign * key[i]));
      assert.deepEqual(replay, receiver);
      lfsrResults.push({
        polynomial: polyName,
        seedFrom: seedName,
        receiver: receiverName,
        sign,
        score: score(decoded),
        ioc: ioc(decoded),
      });
    }
  }
}
assert.ok(lfsrResults.every((x) => x.score < nativeMin));

// P57 now selects the centered 3x3, and p8 has exactly 243 black runes = 81*3.
const inner3 = nestedSquares[2];
assert.deepEqual(inner3[1], [q, q, g + K]);
assert.deepEqual(transpose(inner3)[1], [e, q, g]);

// Its characteristic polynomial supplies a source-selected cubic recurrence.
// Freeze the two most literal seeds from the selected inner square: printed
// center row and printed center column. Test only ordinary +/- consumption.
const inner3Recurrence = nestedCharacteristic[2].slice(1);
const inner3RecurrenceResults = [];
for (const [seedName, seed] of [
  ['center-row', inner3[1]],
  ['center-column', transpose(inner3)[1]],
]) {
  const key = lfsr(inner3Recurrence, seed, p8Black.length);
  for (const sign of [-1, 1]) {
    const decoded = p8Black.map((x, i) => mod(x + sign * key[i]));
    inner3RecurrenceResults.push({
      seed: seedName,
      sign,
      score: score(decoded),
      ioc: ioc(decoded),
    });
  }
}
assert.ok(inner3RecurrenceResults.every((x) => x.score < nativeMin));

// Freeze the four ordinary Hill presentations: M, M^-1 and their transposes,
// applied to consecutive printed triples with no phase, shift, or fitted key.
const inner3Inverse = inverseMatrix29(inner3);
const hillBlocks = (operator, receiver) => {
  assert.equal(receiver.length % operator.length, 0);
  const out = [];
  for (let offset = 0; offset < receiver.length; offset += operator.length) {
    out.push(...matrixVector(operator, receiver.slice(offset, offset + operator.length)));
  }
  return out;
};
const inner3HillResults = Object.fromEntries(
  [
    ['M', inner3],
    ['Minv', inner3Inverse],
    ['MT', transpose(inner3)],
    ['MinvT', transpose(inner3Inverse)],
  ].map(([name, operator]) => {
    const decoded = hillBlocks(operator, p8Black);
    return [name, { score: score(decoded), ioc: ioc(decoded) }];
  })
);
assert.ok(Object.values(inner3HillResults).every((x) => x.score < nativeMin));

console.log(JSON.stringify({
  hiddenInnerNested: {
    sizes: nestedSquares.map((square) => square.length),
    characteristic: nestedCharacteristic,
    inner5Factor: [[1,a],[1,q,p-g,p-e,p-1].map(mod)],
    inner3Roots: [A,a,mod(-e)],
    traces: nestedTrace,
    determinants: nestedDeterminant,
    hTraces: H(nestedTrace),
    hDeterminants: H(nestedDeterminant),
    circumferenceLengths,
    circumferenceSums,
    circumferenceProducts,
    hCircumferenceLengths: H(circumferenceLengths.map(mod)),
    hCircumferenceSums: H(circumferenceSums),
    hCircumferenceProducts: H(circumferenceProducts),
    emergeLengths,
    emergeSums,
    emergeProducts,
    hEmergeLengths: H(emergeLengths),
    hEmergeSums: H(emergeSums),
    hEmergeProducts: H(emergeProducts),
    retainedSums,
    retainedProducts,
    hRetainedSums: H(retainedSums),
    hRetainedProducts: H(retainedProducts),
    fiveWindowPRootHits,
    threeWindowStateHits,
    inner3StateTile: inner3,
    inner3RecurrenceResults,
    directInner3Hill: inner3HillResults,
    centralThirdBody: {
      profile: p8InnerBody,
      hLengths: H(p8InnerBody.lengths),
      hSums: H(p8InnerBody.sums),
      hProducts: H(p8InnerBody.products),
      windows: innerBodyWindows,
      sumHits: innerBodySumHits,
      productHits: innerBodyProductHits,
      jointHits: innerBodyJointHits,
      periodicResults: innerBodyPeriodicResults
    }
  },
  status: 'PASS',
  classification: 'source-only p8/chapter state-layout serialization; no plaintext or cipher',
  state: { p,g,a,b,A,B,K,e,q,F },
  p8PageComposition: {
    target:p8CountTarget,
    countSignatureHits:countSignatureHits.map((x) => x.page),
  },
  p8FragmentLengthSquare: {
    matrix,rowRaw,rowMod,rowH:H(rowMod),colRaw,colMod,colH:H(colMod),
    determinant:determinant29(matrix),
    characteristic:{
      coefficients:characteristicCoefficients29(matrix),
      target:characteristicTarget,
      factors:[factorLinear,factorCubicA,factorCubicB],
      cubicOrders:[469,24388],
      order:matrixOrder,
    },
    p7Bridge:{
      polynomial:p7Polynomial,
      zeroPath,
      orbit:p7Orbit,
      weightedRows:p7WeightedRows,
      weightedColumns:p7WeightedColumns,
      signedFragmentReceiver:{
        schedule:p7SignedFragmentSchedule,
        selections:selectedChapterFragments.map((x) => ({
          page:x.page,
          signedIndex:x.signedIndex,
          index:x.index,
          start:x.fragment.start,
          values:x.fragment.values,
        })),
        lengths:selectedFragmentLengths,
        sums:selectedFragmentSums,
        products:selectedFragmentProducts,
        operand:{
          length:selectedChapterOperand.length,
          sum:sum(selectedChapterOperand),
          product:product(selectedChapterOperand),
          values:selectedChapterOperand,
        },
        rawGp0:{
          schedule:p7RawFragmentSchedule,
          lengths:rawSelectedFragmentLengths,
          sums:rawSelectedFragmentSums,
          products:rawSelectedFragmentProducts,
          operand:{
            length:rawSelectedChapterOperand.length,
            sum:sum(rawSelectedChapterOperand),
            product:product(rawSelectedChapterOperand),
            values:rawSelectedChapterOperand,
          },
        },
        branchAlgebra:{
          difference:{
            length:operandDifference.length,
            sum:sum(operandDifference),
            product:product(operandDifference),
          },
          sum:{
            length:operandSum.length,
            sum:sum(operandSum),
            product:product(operandSum),
          },
        },
      },
      polynomialOfMatrixCharacteristic:p7OfP8Characteristic,
    },
    census:{
      windows49,rowHits,colHits,jointHits,characteristicHits,circumferenceDescriptorHits,
      p7OrbitRowHits,p7OrbitColumnHits,p7OrbitShapeHits,
      p7OrbitNaturalOrientationShapeHits,
    },
  },
  chapterPageLengths: {
    pageCounts,quotients,remainders,
    hQuotients:H(quotients),hRemainders:H(remainders),
    total:chapterTotal,
    stateFactorization:[g+K,b-K,B],
    intervalCensus:{intervalCount,exactIntervals,hIntervals,totalIntervals},
  },
  directConsumers:{
    nativeScoreRange:[Math.min(...nativeScores),Math.max(...nativeScores)],
    rawChapter:{score:score(chapterBody),ioc:ioc(chapterBody)},
    matrixPowerClock:powerScores,
    pageLengthAffineInverse:pageAffineResult,
    p15BoundaryOperand:{
      boundaryRune:p15Page[19],
      receiverLength:p15BoundaryReceiver.length,
      repeats:p15BoundaryReceiver.length / selectedChapterOperand.length,
      results:p15OperandResults,
    },
    crossSeededCubicLfsr:lfsrResults,
  },
  boundary:
    'The 49-fragment and 1729-rune geometries were already known. New evidence is their coupled serialization of the independently reconstructed DH state: page composition, characteristic polynomial, and page-length BASE29 packet. The 7x7 grid is an inferred reshape, not a visibly drawn grid on original 25.jpg. Fixed Hill7 is already excluded; changing matrix powers, page-length affine inversion, and the minimal cross-seeded cubic LFSR are tested here and remain ciphertext-like.',
},null,2));
