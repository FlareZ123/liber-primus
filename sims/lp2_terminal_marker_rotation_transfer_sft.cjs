'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MOD = 29;
const mod = (n) => ((n % MOD) + MOD) % MOD;

const corpus = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'),
  'utf8',
));
const annotations = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'),
  'utf8',
));
const transcription = fs.readFileSync(
  path.join(ROOT, 'resources/liber-primus/lp2-transcription.txt'),
  'utf8',
);
const signed2016 = fs.readFileSync(
  path.join(ROOT, 'resources/historical/cicada2016-4gq25-outguess.asc'),
  'utf8',
);

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const transcriptionParts = transcription.split(/^\s*%\s*$/m);
const pages = corpus.pages
  .filter((page) => page.page >= 0 && page.page <= 55)
  .sort((a, b) => a.page - b.page);
const annotationByPage = new Map(annotations.pages.map((page) => [page.page, page]));

assert.equal(pages.length, 56);

const signedParts = signed2016.split(/Hash: SHA1\\r?\\n\\r?\\n/);
assert.equal(signedParts.length, 2);
const messageBody = signedParts[1].split(/\\r?\\n-----BEGIN PGP SIGNATURE-----/)[0];
const sourceWords = messageBody.match(/[A-Za-z]+/g)
  .slice(0, 43)
  .map((word) => word.toUpperCase());
assert.equal(sourceWords.length, 43);

const sourceBigrams = new Set(
  sourceWords.slice(0, -1).map((word, index) =>
    `${word} ${sourceWords[index + 1]}`
  ),
);

function physicalPart(page) {
  if (page === 50) return '';
  return transcriptionParts[page >= 51 ? page - 1 : page] ?? '';
}

function canonicalWords(page) {
  const out = [];
  let offset = 0;
  let start = 0;
  let current = [];

  function finish() {
    if (current.length === 0) return;
    out.push({ page, start, values: current.slice() });
    current = [];
  }

  for (const char of physicalPart(page)) {
    const value = runeIndex.get(char);
    if (value !== undefined) {
      if (current.length === 0) start = offset;
      current.push(value);
      offset += 1;
    } else if ((char === '-' || char === '.') && current.length > 0) {
      finish();
    }
  }
  finish();
  return out;
}

function seamWords(pageRange) {
  const words = [];
  let current = [];
  let first = null;

  function flush() {
    if (current.length === 0) return;
    words.push({ values: current.slice(), first });
    current = [];
    first = null;
  }

  for (const page of pageRange) {
    const source = corpus.pages.find((entry) => entry.page === page).indices;
    const segment = transcriptionParts[page >= 51 ? page - 1 : page] ?? '';
    let offset = 0;

    for (const char of segment) {
      const value = runeIndex.get(char);
      if (value !== undefined) {
        assert.equal(source[offset], value);
        if (current.length === 0) first = { page, local: offset };
        current.push(value);
        offset += 1;
      } else if (char === '/' || /\s/u.test(char)) {
        // Physical line/page continuation is not a word boundary.
      } else {
        flush();
      }
    }
    assert.equal(offset, source.length);
  }
  flush();
  return words;
}

function rotate(values, amount) {
  return values.slice(amount).concat(values.slice(0, amount));
}

function descriptor(values) {
  return [
    values.length,
    mod(values.reduce((sum, value) => sum + value, 0)),
    values.reduce((product, value) => mod(product * value), 1),
  ];
}

function zeroBasedTokens(values) {
  return values.map((value) => sourceWords[value]);
}

function oneBasedTokens(values) {
  return values.map((value) => (value >= 1 ? sourceWords[value - 1] : null));
}

function bigramScore(tokens) {
  let score = 0;
  for (let index = 0; index + 1 < tokens.length; index += 1) {
    if (
      tokens[index] !== null
      && tokens[index + 1] !== null
      && sourceBigrams.has(`${tokens[index]} ${tokens[index + 1]}`)
    ) {
      score += 1;
    }
  }
  return score;
}

// Frozen transfer rule from the p26 candidate:
// on a page with a terminal large mark, if a canonical word begins with exactly
// one rune whose GP0 value equals that mark count, preserve printed direction
// and move that leading marker-matched rune to the terminal word position.
const leadingMarkerCandidates = [];
const uniqueMarkerCandidates = [];

for (const page of pages) {
  const terminalMarks = (annotationByPage.get(page.page)?.large_punctuation ?? [])
    .filter(([offset]) => offset === page.runic_count);

  for (const [, mark, ink] of terminalMarks) {
    for (const word of canonicalWords(page.page)) {
      const markerPositions = word.values
        .map((value, index) => (value === mark ? index : -1))
        .filter((index) => index >= 0);

      if (markerPositions.length !== 1) continue;

      const rotated = rotate(word.values, (markerPositions[0] + 1) % word.values.length);
      const zeroTokens = zeroBasedTokens(rotated);
      const oneTokens = oneBasedTokens(rotated);
      const row = {
        page: page.page,
        start: word.start,
        mark,
        ink,
        values: word.values,
        markerPosition: markerPositions[0],
        rotated,
        zeroTokens,
        zeroScore: bigramScore(zeroTokens),
        oneTokens,
        oneScore: bigramScore(oneTokens),
        maxScore: Math.max(0, rotated.length - 1),
      };

      uniqueMarkerCandidates.push(row);
      if (markerPositions[0] === 0) leadingMarkerCandidates.push(row);
    }
  }
}

assert.equal(uniqueMarkerCandidates.length, 49);
assert.equal(leadingMarkerCandidates.length, 11);

const zeroPerfectUnique = uniqueMarkerCandidates.filter((row) =>
  row.maxScore > 0 && row.zeroScore === row.maxScore
);
assert.deepEqual(zeroPerfectUnique.map((row) => [row.page, row.start]), [[39, 110]]);

const zeroPerfectLeading = leadingMarkerCandidates.filter((row) =>
  row.maxScore > 0 && row.zeroScore === row.maxScore
);
assert.deepEqual(zeroPerfectLeading.map((row) => [row.page, row.start]), [[39, 110]]);

const onePerfectLeading = leadingMarkerCandidates.filter((row) =>
  row.maxScore > 0 && row.oneScore === row.maxScore
);
assert.deepEqual(onePerfectLeading, []);

const p39 = leadingMarkerCandidates.find((row) => row.page === 39 && row.start === 110);
assert(p39);
assert.deepEqual(p39.values, [13, 6, 17]);
assert.deepEqual(p39.rotated, [6, 17, 13]);
assert.deepEqual(p39.zeroTokens, ['SEEKS', 'THE', 'WAY']);
assert.equal(p39.zeroScore, 2);
assert.deepEqual(p39.oneTokens, ['EPIPHANY', 'ARE', 'THE']);
assert.equal(p39.oneScore, 1);

const p39Core = p39.rotated.slice(0, -1);
assert.deepEqual(descriptor(p39Core), [2, 23, 15]);

// Independent DH23 packet already established elsewhere in the repository.
const DH = { p: 23, g: 5, a: 6, b: 15, A: 8, B: 19, K: 2, e: 3, q: 4 };
assert.deepEqual(descriptor(p39Core), [DH.K, DH.p, DH.b]);

const dhAtoms = new Set(Object.values(DH));
const languageFreeLeadingChecks = leadingMarkerCandidates.map((row) => {
  const core = row.rotated.slice(0, -1);
  const coreDescriptor = descriptor(core);
  return {
    page: row.page,
    start: row.start,
    core,
    coreDescriptor,
    startResidue: mod(row.start),
    coreSum: coreDescriptor[1],
    startEqualsCoreSum: mod(row.start) === coreDescriptor[1],
    descriptorAllDhAtoms: coreDescriptor.every((value) => dhAtoms.has(value)),
  };
});

assert.deepEqual(
  languageFreeLeadingChecks
    .filter((row) => row.startEqualsCoreSum)
    .map((row) => [row.page, row.start, row.startResidue, row.coreSum]),
  [[39, 110, 23, 23]],
);
assert.deepEqual(
  languageFreeLeadingChecks
    .filter((row) => row.descriptorAllDhAtoms)
    .map((row) => [row.page, row.start, row.coreDescriptor]),
  [[39, 110, [2, 23, 15]]],
);

const allCompleteWords = [
  ...seamWords(Array.from({ length: 50 }, (_, index) => index)),
  ...seamWords([51, 52, 53, 54, 55]),
];
assert.equal(allCompleteWords.length, 2896);

const trailingCoreKpb = allCompleteWords.filter((word) =>
  word.values.length >= 3
  && descriptor(word.values.slice(1)).join(',') === [DH.K, DH.p, DH.b].join(',')
);
assert.deepEqual(
  trailingCoreKpb.map((word) => [word.first.page, word.first.local, word.values]),
  [[39, 110, [13, 6, 17]]],
);

// Charge every cyclic start in both directions for the 11 marker-leading words.
// This identifies the strongest rival if traversal direction is allowed to float.
const allOrientations = [];
for (const row of leadingMarkerCandidates) {
  for (const reversed of [false, true]) {
    const base = reversed ? [...row.values].reverse() : row.values;
    for (let amount = 0; amount < base.length; amount += 1) {
      const values = rotate(base, amount);
      const tokens = zeroBasedTokens(values);
      const score = bigramScore(tokens);
      if (score === values.length - 1 && values.length > 1) {
        allOrientations.push({
          page: row.page,
          start: row.start,
          reversed,
          amount,
          values,
          tokens,
        });
      }
    }
  }
}
assert.deepEqual(allOrientations, [
  {
    page: 26,
    start: 208,
    reversed: true,
    amount: 0,
    values: [21, 22, 13],
    tokens: ['IS', 'THE', 'WAY'],
  },
  {
    page: 39,
    start: 110,
    reversed: false,
    amount: 1,
    values: [6, 17, 13],
    tokens: ['SEEKS', 'THE', 'WAY'],
  },
]);

// The transfer candidate is not independently source-addressed by the same
// previous-two-page terminal H geometry that selected p26.
const p37 = pages.find((page) => page.page === 37);
const p38 = pages.find((page) => page.page === 38);
const p39Page = pages.find((page) => page.page === 39);
assert.deepEqual(
  [p37.runic_count, p38.runic_count, p39Page.runic_count],
  [228, 228, 240],
);
const incoming = [
  mod(p39Page.runic_count - p38.runic_count),
  mod(p39Page.runic_count - p37.runic_count),
];
const H = (x, y) => [mod(x - y), mod(x + y)];
assert.deepEqual(incoming, [12, 12]);
assert.deepEqual(H(...incoming), [0, 24]);
assert.notDeepEqual(H(...incoming), [mod(39), mod(110)]);

console.log(JSON.stringify({
  frozenRule:
    'terminal-page word with unique leading marker-matched rune; preserve printed direction and move that rune to terminal',
  charge: {
    uniqueMarkerCandidates: uniqueMarkerCandidates.length,
    leadingMarkerCandidates: leadingMarkerCandidates.length,
    zeroBasedPerfectUniqueMarkerChains: zeroPerfectUnique.map((row) => ({
      page: row.page,
      start: row.start,
      tokens: row.zeroTokens,
    })),
    oneBasedPerfectLeadingChains: onePerfectLeading.length,
    allPerfectCyclicReverseLeadingPresentations: allOrientations,
  },
  p39Transfer: {
    source: { page: 39, start: 110, values: p39.values, terminalMark: p39.mark },
    rotated: p39.rotated,
    zeroBasedWords: p39.zeroTokens,
    oneBasedWords: p39.oneTokens,
    strippedCore: p39Core,
    strippedCoreDescriptor: descriptor(p39Core),
    dhLabels: ['K', 'p', 'b'],
    completeWordUniverse: allCompleteWords.length,
    matchingTrailingCoreDescriptors: trailingCoreKpb.map((word) => ({
      page: word.first.page,
      start: word.first.local,
      values: word.values,
    })),
    languageFreeLeadingChecks: {
      startEqualsCoreSum: languageFreeLeadingChecks
        .filter((row) => row.startEqualsCoreSum)
        .map((row) => ({
          page: row.page,
          start: row.start,
          residue: row.startResidue,
        })),
      descriptorAllDhAtoms: languageFreeLeadingChecks
        .filter((row) => row.descriptorAllDhAtoms)
        .map((row) => ({
          page: row.page,
          start: row.start,
          descriptor: row.coreDescriptor,
        })),
    },
    priorTwoPageH: H(...incoming),
    independentlyAddressedByP26StyleH: false,
  },
  decision:
    'The exact forward marker-to-terminal rule transfers from p26 to a second terminal-mark page: p39:110 is the sole perfect authenticated-2016 bigram chain among all 49 uniquely marker-bearing terminal-page words. Within the stricter 11 marker-leading candidates it is also uniquely selected by the language-free checksum start mod29 = stripped-core sum =23 and is the only stripped core whose full (length,sum,product) descriptor consists entirely of established DH atoms, [K,p,b]=[2,23,15]. Across all 2,896 complete words, that trailing-core descriptor occurs only at p39:110. This strengthens transfer but does not authenticate zero-based source-word origin; the p39 page is independently route-selected elsewhere, while this exact local checksum was recognized post-discovery, so keep both plaintext phrases conditional.',
}, null, 2));
