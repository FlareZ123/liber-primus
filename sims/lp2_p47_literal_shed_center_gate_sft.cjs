#!/usr/bin/env node
'use strict';

/**
 * Issue #3511 complete literal-SHED center gate.
 *
 * Stage A was committed/published before interpretation:
 * p47 lines10->12 literal fragment centers are frozen as FROZEN_TARGET.
 * This SFT asserts that freeze, then applies only:
 *   1) the authenticated zero-origin signed-word map;
 *   2) the already-fixed Q/GF(29^2) convention.
 * The unchanged operation is charged against the 89/22/20 framing controls
 * from #3500 and the independently selected p55 terminal bookend.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const signed = fs.readFileSync(path.join(root, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = raw.split(/^\s*%\s*$/m);

const words = signed
  .split('-----BEGIN PGP SIGNATURE-----')[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) => !['BEGIN', 'PGP', 'SIGNED', 'MESSAGE', 'Hash', 'SHA'].includes(word))
  .map((word) => word.toUpperCase());
assert.equal(words.length, 43);

const MOD = 29;
const Q = [17, 24];
const FROZEN_TARGET = [
  27,25,12,12,3,21,4,8,
  1,14,1,19,21,22,26,
  3,10,11,8,3,24,
];

/** @param {number} x */
function mod(x) {
  return ((x % MOD) + MOD) % MOD;
}

/** @param {[number,number]} x @param {[number,number]} y */
function mul(x, y) {
  return [
    mod(x[0] * y[0] + 8 * x[1] * y[1]),
    mod(x[0] * y[1] + x[1] * y[0] + 3 * x[1] * y[1]),
  ];
}

/** @param {number[]} coefficients */
function evaluate(coefficients) {
  /** @type {[number,number]} */
  let acc = [0, 0];
  /** @type {[number,number]} */
  let power = [1, 0];
  for (const coefficient of coefficients) {
    acc = [
      mod(acc[0] + coefficient * power[0]),
      mod(acc[1] + coefficient * power[1]),
    ];
    power = mul(power, [0, 1]);
  }
  return acc;
}

/** @param {number[]} coefficients */
function qRead(coefficients) {
  return mul(Q, evaluate(coefficients));
}

/** @param {number} page */
function physicalPart(page) {
  assert.notEqual(page, 50);
  return parts[page <= 49 ? page : page - 1] || '';
}

/** @param {number} page */
function pageGroups(page) {
  const groups = [];
  let current = null;
  let offset = 0;
  let line = 1;

  const finish = () => {
    if (current) groups.push(current);
    current = null;
  };

  for (const ch of physicalPart(page)) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current) current = { start: offset, sites: [] };
      current.sites.push({ offset, line, value });
      offset += 1;
    } else if (ch === '/') {
      line += 1;
    } else if (/\s/u.test(ch)) {
      // Ignore whitespace.
    } else {
      finish();
    }
  }
  finish();
  return groups;
}

/** @param {number} page @param {number} line */
function lineFragments(page, line) {
  return pageGroups(page)
    .filter((group) => group.sites.some((site) => site.line === line))
    .map((group) => {
      const sites = group.sites.filter((site) => site.line === line);
      return {
        sites,
        continuation: group.sites[0].line < line,
        continues: group.sites.at(-1).line > line,
        complete: group.sites[0].line === line && group.sites.at(-1).line === line,
      };
    });
}

/** @param {ReturnType<typeof lineFragments>} fragments */
function literalCenters(fragments) {
  return fragments.flatMap((fragment) => {
    const n = fragment.sites.length;
    if (n % 2 === 1) return [fragment.sites[(n - 1) / 2].value];
    return [fragment.sites[n / 2 - 1].value, fragment.sites[n / 2].value];
  });
}

const printedLines = [];
for (let page = 0; page <= 55; page += 1) {
  if (page === 50) continue;
  const groups = pageGroups(page);
  const lines = [...new Set(groups.flatMap((group) => group.sites.map((site) => site.line)))];
  for (const line of lines) {
    printedLines.push({ page, line, fragments: lineFragments(page, line) });
  }
}
assert.equal(printedLines.length, 594);

const lastLine = new Map();
for (const row of printedLines) {
  lastLine.set(row.page, Math.max(lastLine.get(row.page) || 0, row.line));
}

const classes = {
  10: printedLines.filter(({fragments}) =>
    fragments.length === 6 &&
    fragments[0].continuation &&
    fragments.at(-1).continues &&
    fragments.slice(1, -1).every((fragment) => fragment.complete)),
  11: printedLines.filter(({fragments}) =>
    fragments.length === 4 &&
    fragments[0].continuation &&
    fragments.at(-1).continues &&
    fragments.slice(1, -1).every((fragment) => fragment.complete)),
  12: printedLines.filter(({page, line, fragments}) =>
    line === lastLine.get(page) &&
    fragments.length === 5 &&
    fragments[0].continuation &&
    !fragments.some((fragment) => fragment.continues) &&
    fragments.slice(1).every((fragment) => fragment.complete)),
};
assert.equal(classes[10].length, 89);
assert.equal(classes[11].length, 22);
assert.equal(classes[12].length, 20);

const targetByLine = {
  10: literalCenters(lineFragments(47, 10)),
  11: literalCenters(lineFragments(47, 11)),
  12: literalCenters(lineFragments(47, 12)),
};
const target = [...targetByLine[10], ...targetByLine[11], ...targetByLine[12]];
assert.deepEqual(target, FROZEN_TARGET);

const lexicalBigrams = new Set(
  Array.from({length: words.length - 1}, (_, index) => words[index] + '\0' + words[index + 1]),
);

/** @param {number[]} values */
function directWords(values) {
  return values.map((value) => words[value]);
}

/** @param {number[]} values */
function directAdjacentScore(values) {
  const mapped = directWords(values);
  let score = 0;
  for (let index = 0; index + 1 < mapped.length; index += 1) {
    if (lexicalBigrams.has(mapped[index] + '\0' + mapped[index + 1])) score += 1;
  }
  return score;
}

/** @param {[number,number]} pair */
function qIsSignedAdjacent(pair) {
  return lexicalBigrams.has(words[pair[0]] + '\0' + words[pair[1]]);
}

const lineResults = {};
for (const line of [10, 11, 12]) {
  const targetValues = targetByLine[line];
  const targetQ = qRead(targetValues);
  const targetScore = directAdjacentScore(targetValues);
  const rows = classes[line].map((row) => {
    const values = literalCenters(row.fragments);
    const output = qRead(values);
    return {
      page: row.page,
      line: row.line,
      centerCount: values.length,
      directAdjacentScore: directAdjacentScore(values),
      q: output,
      qSignedAdjacent: qIsSignedAdjacent(output),
    };
  });

  lineResults[line] = {
    target: {
      centers: targetValues,
      directWords: directWords(targetValues),
      directAdjacentScore: targetScore,
      q: targetQ,
      qWords: directWords(targetQ),
      qSignedAdjacent: qIsSignedAdjacent(targetQ),
    },
    controlClassSize: rows.length,
    qExactHits: rows
      .filter((row) => row.q[0] === targetQ[0] && row.q[1] === targetQ[1])
      .map((row) => [row.page, row.line]),
    qSignedAdjacentCount: rows.filter((row) => row.qSignedAdjacent).length,
    directScoreAtLeastTarget: rows.filter((row) => row.directAdjacentScore >= targetScore).length,
    directScoreMaximum: Math.max(...rows.map((row) => row.directAdjacentScore)),
  };
}

assert.deepEqual(lineResults[10].target.q, [2, 16]);
assert.deepEqual(lineResults[10].qExactHits, [[44, 3], [47, 10]]);
assert.equal(lineResults[10].qSignedAdjacentCount, 8);
assert.equal(lineResults[10].target.directAdjacentScore, 0);
assert.equal(lineResults[10].directScoreAtLeastTarget, 89);
assert.equal(lineResults[10].directScoreMaximum, 5);

assert.deepEqual(lineResults[11].target.q, [3, 27]);
assert.deepEqual(lineResults[11].qExactHits, [[47, 11]]);
assert.equal(lineResults[11].qSignedAdjacentCount, 3);
assert.equal(lineResults[11].target.directAdjacentScore, 1);
assert.equal(lineResults[11].directScoreAtLeastTarget, 14);
assert.equal(lineResults[11].directScoreMaximum, 2);

assert.deepEqual(lineResults[12].target.q, [25, 14]);
assert.deepEqual(lineResults[12].qExactHits, [[47, 12]]);
assert.equal(lineResults[12].qSignedAdjacentCount, 1);
assert.equal(lineResults[12].target.directAdjacentScore, 1);
assert.equal(lineResults[12].directScoreAtLeastTarget, 8);
assert.equal(lineResults[12].directScoreMaximum, 2);

const fullQ = qRead(target);
const fullDirect = directWords(target);
assert.deepEqual(fullQ, [20, 28]);
assert.deepEqual(directWords(fullQ), ['MEANING', 'THE']);
assert.equal(qIsSignedAdjacent(fullQ), false);
assert.equal(directAdjacentScore(target), 2);

// Independently selected p55 duplicated terminal two-word bookend.
const p55 = corpus.pages.find((page) => page.page === 55).indices;
assert(p55);
const p55Footer = p55.slice(-6);
assert.deepEqual(p55Footer, [23, 11, 1, 17, 18, 10]);
const p55Centers = [p55Footer[1], p55Footer[4]];
const p55Q = qRead(p55Centers);
assert.deepEqual(p55Centers, [11, 18]);
assert.deepEqual(directWords(p55Centers), ['IS', 'MAP']);
assert.deepEqual(p55Q, [18, 10]);
assert.deepEqual(directWords(p55Q), ['MAP', 'PRIMUS']);
assert.equal(qIsSignedAdjacent(p55Q), false);

const output = {
  status: 'PASS',
  classification: 'finite negative for the exact all-fragment literal-SHED channel; no plaintext/key',
  frozenTarget: {
    values: target,
    directWords: fullDirect,
    directAdjacentScore: directAdjacentScore(target),
    qResidue: evaluate(target),
    qOutput: fullQ,
    qWords: directWords(fullQ),
    qSignedAdjacent: qIsSignedAdjacent(fullQ),
  },
  matchedFramingControls: lineResults,
  withheldP55: {
    footer: p55Footer,
    centers: p55Centers,
    directWords: directWords(p55Centers),
    qOutput: p55Q,
    qWords: directWords(p55Q),
    qSignedAdjacent: qIsSignedAdjacent(p55Q),
  },
  decision: 'The exact literal center stream produces no coherent signed-source message and fixed Q produces MEANING THE, not an authenticated adjacent phrase. Every p47 target line is equaled or beaten by multiple matched controls under the source-bigram direct-read metric, and none of the three target Q outputs is an authenticated adjacent phrase. P55 gives IS MAP / MAP PRIMUS and does not validate the channel. Close this exact all-fragment SHED channel; retain the separately established center27 navigation result.',
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
