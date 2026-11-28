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

const signedParts = signed2016.split(/Hash: SHA1\r?\n\r?\n/);
assert.equal(signedParts.length, 2);
const messageBody = signedParts[1].split(/\r?\n-----BEGIN PGP SIGNATURE-----/)[0];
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

function H2(x, y) {
  return [mod(x - y), mod(x + y)];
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

const first29Words = sourceWords.slice(0, 29);
const thePositions = first29Words
  .map((word, index) => (word === 'THE' ? index : -1))
  .filter((index) => index >= 0);
assert.deepEqual(thePositions, [1, 7, 12, 17, 22, 28]);

// Among strict leading13 candidates, only the two independently addressed
// receivers p26:16 and p39:110 put a THE-index immediately before terminal WAY13.
const terminalTheWayCandidates = leadingMarkerCandidates.filter((row) =>
  row.mark === 13
  && row.rotated.length >= 2
  && row.rotated[row.rotated.length - 1] === 13
  && thePositions.includes(row.rotated[row.rotated.length - 2])
);
assert.deepEqual(
  terminalTheWayCandidates.map((row) => [row.page, row.start]),
  [[26, 16], [39, 110]],
);

// Exact calibration for a pre-fixed four-distinct-value receiver under a
// random bijection from GP0 values to the first29 authenticated source positions.
let fourTokenBigramChains = 0;
for (let i = 0; i < 29; i += 1) {
  for (let j = 0; j < 29; j += 1) {
    if (j === i) continue;
    for (let k = 0; k < 29; k += 1) {
      if (k === i || k === j) continue;
      for (let l = 0; l < 29; l += 1) {
        if (l === i || l === j || l === k) continue;
        const tokens = [
          first29Words[i],
          first29Words[j],
          first29Words[k],
          first29Words[l],
        ];
        if (bigramScore(tokens) === 3) fourTokenBigramChains += 1;
      }
    }
  }
}
assert.equal(fourTokenBigramChains, 644);
assert.equal(29 * 28 * 27 * 26, 570024);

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

// The older p39 route had already selected the g=5 word at offset105.
// Its next canonical word boundary is therefore fixed at110 before this
// marker-transfer interpretation is read.
const p39Words = canonicalWords(39);
const priorP39Index = p39Words.findIndex((word) => word.start === 105);
assert(priorP39Index >= 0);
const priorP39 = p39Words[priorP39Index];
assert.deepEqual(priorP39.values, [8, 6, 4, 12, 16]);
assert.equal(priorP39.values.length, DH.g);
assert.equal(p39Words[priorP39Index + 1].start, 110);
assert.deepEqual(p39Words[priorP39Index + 1].values, p39.values);

// The raw p39 word is a symmetric DH packet before any English mapping.
assert.deepEqual(
  p39.values,
  [mod(DH.b - DH.K), DH.a, mod(DH.b + DH.K)],
);
const p39Discriminant = mod(
  p39Core[0] * p39Core[0]
  - 2 * p39Core[0] * p39Core[1]
  + p39Core[1] * p39Core[1],
);
assert.equal(p39Discriminant, DH.g);
assert.deepEqual(H2(p39Core[0], p39Core[1]), [mod(DH.p - DH.g), DH.p]);

// The pre-existing g=5 receiver supplies the subject under the already-audited
// zero-based authenticated-source register.
const p39ContinuousValues = [DH.g, ...p39.rotated];
const p39ContinuousTokens = zeroBasedTokens(p39ContinuousValues);
assert.deepEqual(p39ContinuousTokens, ['EPIPHANY', 'SEEKS', 'THE', 'WAY']);
assert.equal(bigramScore(p39ContinuousTokens), 3);
const p39ContinuousOneBased = oneBasedTokens(p39ContinuousValues);
assert.deepEqual(p39ContinuousOneBased, ['EMPTY', 'EPIPHANY', 'ARE', 'THE']);

// Original p39 visibly repeats red13 at the upper-block boundary and page end.
const p39Red13Offsets = (annotationByPage.get(39)?.large_punctuation ?? [])
  .filter(([, mark, ink]) => mark === 13 && ink === 'red')
  .map(([offset]) => offset);
assert.deepEqual(p39Red13Offsets, [119, 122, 240]);

// A second already-documented p39 WAY codeword lives at the red mark boundary.
const p39BoundaryCodeword = leadingMarkerCandidates.find(
  (row) => row.page === 39 && row.start === 122,
);
assert(p39BoundaryCodeword);
assert.deepEqual(
  p39BoundaryCodeword.zeroTokens,
  ['ROAD', 'WORDS', 'ARE', 'WAY'],
);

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
    priorReceiver: {
      page: 39,
      start: priorP39.start,
      values: priorP39.values,
      type: 'g=5',
      nextCanonicalWordStart: p39Words[priorP39Index + 1].start,
    },
    rawStatePacket: {
      values: p39.values,
      labels: ['b-K', 'a', 'b+K'],
      discriminant: p39Discriminant,
      H: H2(...p39Core),
    },
    continuousTypedReadout: {
      values: p39ContinuousValues,
      zeroBasedWords: p39ContinuousTokens,
      oneBasedWords: p39ContinuousOneBased,
      exactFourTokenBigramClass: {
        successes: fourTokenBigramChains,
        presentations: 29 * 28 * 27 * 26,
      },
    },
    red13Offsets: p39Red13Offsets,
    siblingP39WayCodeword: {
      start: p39BoundaryCodeword.start,
      values: p39BoundaryCodeword.rotated,
      words: p39BoundaryCodeword.zeroTokens,
    },
    terminalTheWayCandidates: terminalTheWayCandidates.map((row) => ({
      page: row.page,
      start: row.start,
      values: row.rotated,
      words: row.zeroTokens,
    })),
    priorTwoPageH: H(...incoming),
    independentlyAddressedByP26StyleH: false,
  },
  decision:
    'The frozen forward WAY-header rule now transfers onto a pre-existing p39 boundary: the older g=5 receiver at p39:105 fixes the next canonical word at110, whose raw [13,6,17]=[b-K,a,b+K] rotates to SEEKS THE WAY. Prefixing the already-typed g=5 receiver yields EPIPHANY SEEKS THE WAY. P39:110 is the sole perfect authenticated-2016 bigram chain among all 49 uniquely marker-bearing terminal-page words, its stripped-core descriptor [K,p,b]=[2,23,15] is unique over all 2,896 complete words, and among strict leading13 candidates only p26:16 and p39:110 terminate in THE WAY. P39 also contains the previously established sibling codeword ROAD WORDS ARE WAY at122. This materially upgrades the WAY-header layer, but the next-word continuation/cross-link was recognized post-discovery and the source/state readouts share the same authenticated register; keep the strings as strong candidate codewords rather than established unknown-page plaintext.',
}, null, 2));
