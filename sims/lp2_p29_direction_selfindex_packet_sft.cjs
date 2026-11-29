"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) =>
  fs.readFileSync(path.join(root, relative), "utf8").replace(/\r/g, "");
const readJson = (relative) => JSON.parse(read(relative));

const corpus = readJson("resources/liber-primus/lp2-corpus.json");
const transcription = read("resources/liber-primus/lp2-transcription.txt");
const signed2016 = read("resources/historical/cicada2016-4gq25-outguess.asc");

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = transcription.split(/^\s*%\s*$/m);

function mod29(value) {
  return ((value % 29) + 29) % 29;
}

/**
 * @param {number} base
 * @param {number} exponent
 * @param {number} modulus
 */
function modPow(base, exponent, modulus) {
  let result = 1 % modulus;
  let x = ((base % modulus) + modulus) % modulus;
  let e = exponent;
  while (e > 0) {
    if (e & 1) result = (result * x) % modulus;
    x = (x * x) % modulus;
    e = Math.floor(e / 2);
  }
  return result;
}

/**
 * @param {number} value
 * @param {number} modulus
 */
function inverse(value, modulus) {
  for (let candidate = 1; candidate < modulus; candidate += 1) {
    if ((value * candidate) % modulus === 1) return candidate;
  }
  return null;
}

/** @param {number} value */
function isPrime(value) {
  if (value < 2) return false;
  for (let divisor = 2; divisor * divisor <= value; divisor += 1) {
    if (value % divisor === 0) return false;
  }
  return true;
}

/** @param {number} a @param {number} b */
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return a;
}

/**
 * Canonical unknown-word parser. Printed line wraps and physical page breaks
 * may continue a word. Retain only words wholly contained on one unknown page.
 */
const unknownSegments = parts.slice(0, 55);
const canonicalPages = unknownSegments.map((text, segment) => ({
  page: segment >= 50 ? segment + 1 : segment,
  words: [],
  offset: 0,
  runeCount: 0,
  histogram: Array(29).fill(0),
  firstRune: null,
  lastRune: null,
  lineCount: text.split(/\r?\n/u).filter((line) =>
    [...line].some((char) => runeIndex.has(char))
  ).length,
  carryIn: 0,
  carryOut: 0,
}));
let currentWord = [];
let startSegment = 0;
let endSegment = 0;
let startOffset = 0;
let currentWordSegmentCounts = new Map();
const crossPageWords = [];

function flushCanonicalWord() {
  if (!currentWord.length) return;
  if (startSegment === endSegment) {
    const page = canonicalPages[startSegment];
    page.words.push({
      index: page.words.length,
      ordinal: page.words.length + 1,
      start: startOffset,
      end: startOffset + currentWord.length - 1,
      values: currentWord.slice(),
    });
  } else {
    const segments = [...currentWordSegmentCounts.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([segment, count]) => ({page: canonicalPages[segment].page, count}));
    const from = canonicalPages[startSegment];
    const to = canonicalPages[endSegment];
    from.carryOut = segments[0].count;
    to.carryIn = segments[segments.length - 1].count;
    crossPageWords.push({
      startPage: from.page,
      endPage: to.page,
      segments,
      values: currentWord.slice(),
    });
  }
  currentWord = [];
  currentWordSegmentCounts = new Map();
}

for (let segment = 0; segment < unknownSegments.length; segment += 1) {
  for (const char of [...unknownSegments[segment]]) {
    const value = runeIndex.get(char);
    if (value !== undefined) {
      if (!currentWord.length) {
        startSegment = segment;
        startOffset = canonicalPages[segment].offset;
        currentWordSegmentCounts = new Map();
      }
      endSegment = segment;
      currentWord.push(value);
      currentWordSegmentCounts.set(
        segment,
        (currentWordSegmentCounts.get(segment) || 0) + 1
      );
      canonicalPages[segment].offset += 1;
      canonicalPages[segment].runeCount += 1;
      canonicalPages[segment].histogram[value] += 1;
      if (canonicalPages[segment].firstRune === null) {
        canonicalPages[segment].firstRune = value;
      }
      canonicalPages[segment].lastRune = value;
    } else if (char === "/" || /\s/u.test(char)) {
      // Printed line/page wrap can continue a word.
    } else {
      flushCanonicalWord();
    }
  }
}
flushCanonicalWord();

const p29Boundary = crossPageWords.find(
  (word) => word.startPage === 29 && word.endPage === 30
);
assert.ok(p29Boundary);
assert.deepEqual(p29Boundary.segments, [
  {page: 29, count: 3},
  {page: 30, count: 4},
]);
assert.equal(p29Boundary.values.length, 7);
assert.equal(crossPageWords.length, 32);
const split34Boundaries = crossPageWords.filter((word) =>
  word.segments.length === 2 &&
  word.segments[0].count === 3 &&
  word.segments[1].count === 4
);
assert.deepEqual(
  split34Boundaries.map((word) => [word.startPage, word.endPage]),
  [[29, 30]]
);
assert.equal(canonicalPages.find((page) => page.page === 29).carryOut, 3);
assert.equal(canonicalPages.find((page) => page.page === 30).carryIn, 4);

const canonicalWords = canonicalPages.flatMap((page) =>
  page.words.map((word) => ({page: page.page, ...word}))
);
const wordsByPage = new Map(
  canonicalPages.map((page) => [page.page, page.words])
);

function pageWords(page) {
  return wordsByPage.get(page) || [];
}

/**
 * Canonical two-rune H serialization.
 *
 * @param {number[]} values
 */
function H2(values) {
  assert.equal(values.length, 2);
  return [
    mod29(values[0] - values[1]),
    mod29(values[0] + values[1]),
  ];
}

/**
 * Canonical outside-in four-rune H serialization:
 * H(k0,k3) || H(k1,k2).
 *
 * @param {number[]} values
 */
function H4(values) {
  assert.equal(values.length, 4);
  return [
    mod29(values[0] - values[3]),
    mod29(values[1] - values[2]),
    mod29(values[1] + values[2]),
    mod29(values[0] + values[3]),
  ];
}

/**
 * High-first polynomial derivative evaluated modulo29.
 *
 * @param {number[]} coefficients
 * @param {number} x
 * @param {number} order
 */
function derivativeValue(coefficients, x, order) {
  let current = coefficients.slice();
  for (let step = 0; step < order; step += 1) {
    const degree = current.length - 1;
    current = current
      .slice(0, -1)
      .map((coefficient, index) =>
        mod29(coefficient * (degree - index))
      );
  }

  let value = 0;
  for (const coefficient of current) {
    value = mod29(value * x + coefficient);
  }
  return value;
}

const clear = signed2016
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .split(/\n\n/u)
  .slice(1)
  .join("\n");

const sourceWords = clear
  .split(/[^A-Za-z0-9]+/u)
  .filter((token) => /^[A-Za-z]+$/u.test(token))
  .map((word, index) => ({ index, ordinal: index + 1, word: word.toUpperCase() }));

assert.equal(sourceWords.length, 43);
assert.deepEqual(
  sourceWords.slice(28, 31).map((row) => [row.ordinal, row.word]),
  [
    [29, "THE"],
    [30, "DIRECTION"],
    [31, "SEEK"],
  ]
);
assert.equal(sourceWords.slice(0, 29).length, 29);
assert.deepEqual(
  [2, 3, 4, 5, 6, 8, 15, 19, 23].map((index) => sourceWords[index].word),
  ["PATH", "LIES", "EMPTY", "EPIPHANY", "SEEKS", "DEVOTED", "WORDS", "THEIR", "ROAD"]
);

// Page-local fragment numbering includes the carried groups at page seams.
const localPages = unknownSegments.map((segment, i) => {
  const groups = [];
  let values = [], offset = 0, start = 0;
  function flush() { if (values.length) groups.push({start, values}); values = []; }
  for (const ch of [...segment]) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!values.length) start = offset;
      values.push(value); offset++;
    } else if (ch !== "/" && !/\s/u.test(ch)) flush();
  }
  flush();
  return {page: i >= 50 ? i + 1 : i, groups};
});
const p28Local = localPages.find(p => p.page === 28).groups;
assert.equal(p28Local[28].start, 140);
assert.deepEqual(p28Local[28].values, [24,25]);
assert.equal(pageWords(28)[27].start, 140);
assert.deepEqual(pageWords(28)[27].values, [24,25]);
assert.deepEqual(p28Local[0].values, [13,5]);
const localPairs = localPages.flatMap(({page,groups}) =>
  groups[page-1] && groups[page] ? [{page,prior:groups[page-1],current:groups[page]}] : []);
assert.equal(localPairs.length, 48);
const localTwos = localPairs.filter(row => row.prior.values.length === 2);
assert.equal(localTwos.length, 6);
assert.deepEqual(localTwos.filter(row => {
  const [a,b] = H2(row.prior.values);
  return b === a+1;
}).map(row=>row.page), [29]);
const localNumbered = localPages.flatMap(({page,groups})=>groups[page]?[{page,word:groups[page]}]:[]);
assert.equal(localNumbered.length,49);
const localFours = localNumbered.filter(row=>row.word.values.length===4);
assert.equal(localFours.length,7);
assert.deepEqual(localFours.filter(row=>H4(row.word.values)[3]===0).map(row=>row.page),[29]);
assert.deepEqual([22,23].map(i=>sourceWords[i-1].word),["IS","THE"]);
assert.deepEqual(sourceWords.filter(row=>row.word==="THE").map(row=>row.ordinal),[2,8,13,18,23,29]);

// Project p29 is physical LP2 page30. The p28 candidate READ OUT THE uses
// carry-inclusive word29 to select source word29 THE;
// its immediate authenticated follower is one-based word30 DIRECTION.
// Use that same one-based 30 on physical page30.
const projectPage = 29;
const physicalPage = projectPage + 1;
const directionSource = sourceWords[29];
assert.equal(physicalPage, 30);
assert.deepEqual(directionSource, {
  index: 29,
  ordinal: 30,
  word: "DIRECTION",
});

const p29Words = pageWords(projectPage);

// READ OUT THE DIRECTION names one-based source words29 THE and30 DIRECTION.
// Once DIRECTION's number30 selects physical page30/project p29, retain both
// source-numbered canonical objects on that page.
const theSource = sourceWords[28];
assert.deepEqual(theSource, {index: 28, ordinal: 29, word: "THE"});
const theObject = p29Words[theSource.ordinal - 1];
assert.ok(theObject);
assert.equal(theObject.ordinal, 29);
assert.equal(theObject.start, 106);
assert.deepEqual(theObject.values, [8, 15]);
const roadPacket = H2(theObject.values);
assert.deepEqual(roadPacket, [22, 23]);
assert.deepEqual(roadPacket.map((index) => sourceWords[index].word), ["THE", "ROAD"]);

const directionObject = p29Words[directionSource.ordinal - 1];
assert.ok(directionObject);
assert.equal(directionObject.ordinal, 30);
assert.equal(directionObject.start, 108);
assert.deepEqual(directionObject.values, [11, 26, 11, 18]);

const packet = H4(directionObject.values);
assert.deepEqual(packet, [22, 15, 8, 0]);

// Read the packet as [p-1,b,A,F]. These values independently occur as
// authenticated 2016 source positions for ROAD, WORDS, DEVOTED and the
// zero sentinel.
const [groupOrder, b, A, sentinel] = packet;
assert.equal(sentinel, 0);
const p = groupOrder + 1;
const e = inverse(b, groupOrder);
const K = modPow(A, b, p);

assert.equal(p, 23);
assert.equal(b, 15);
assert.equal(A, 8);
assert.equal(e, 3);
assert.equal(K, 2);

// Independent p47 Q/ROAD state: q=4 and a=6. The p29 first word and
// p29->p30 physical carry split are held out from the H4 word30 extraction.
const qState = 4;
const aState = 6;
const gState = qState + 1;
const BState = modPow(gState, b, p);
const p29FirstWord = p29Words[0];
assert.deepEqual(p29FirstWord.values, [K, p, aState]);
assert.equal(p29FirstWord.values.length, e);
assert.equal(modPow(gState, aState, p), A);
assert.equal(BState, 19);
assert.equal(modPow(BState, aState, p), K);

const p29PageRecord = canonicalPages.find((page) => page.page === 29);
const p30PageRecord = canonicalPages.find((page) => page.page === 30);
assert.equal(p29PageRecord.lineCount, 12);
assert.equal(p29PageRecord.runeCount, 277);
assert.equal(p29PageRecord.lineCount, e * qState);
assert.equal(p29PageRecord.runeCount, e * qState * p + 1);
assert.equal(p29PageRecord.carryOut, e);
assert.equal(p30PageRecord.carryIn, qState);
const p29CarryPrefix = p29Boundary.values.slice(0, 3);
const p30CarrySuffix = p29Boundary.values.slice(3);
assert.deepEqual(p29CarryPrefix, [aState, A, BState]);
assert.equal(p30CarrySuffix.length, qState);
assert.equal(p30CarrySuffix[0], p);
assert.equal(p29PageRecord.firstRune, K);
assert.equal(p29PageRecord.lastRune, BState);
const sourceWord = (index) => sourceWords[index].word;
assert.deepEqual(p29FirstWord.values.map(sourceWord), ["PATH", "ROAD", "SEEKS"]);
assert.deepEqual(roadPacket.map(sourceWord), ["THE", "ROAD"]);
assert.deepEqual(packet.map(sourceWord), ["THE", "WORDS", "DEVOTED", "HELLO"]);
assert.deepEqual(
  p29Boundary.values.map(sourceWord),
  ["SEEKS", "DEVOTED", "THEIR", "ROAD", "AND", "WAY", "MAP"]
);
const dhStateSourceWords = [K, e, qState, gState, aState, A, b, BState, p]
  .map(sourceWord);
assert.deepEqual(
  dhStateSourceWords,
  ["PATH", "LIES", "EMPTY", "EPIPHANY", "SEEKS", "DEVOTED", "WORDS", "THEIR", "ROAD"]
);

const byWord = new Map(sourceWords.map((row) => [row.word, row.index]));
assert.equal(byWord.get("ROAD"), p);
assert.equal(byWord.get("WORDS"), b);
assert.equal(byWord.get("DEVOTED"), A);
assert.equal(byWord.get("LIES"), e);
assert.equal(byWord.get("PATH"), K);

// Object-family control: for each project page p0..p55, take the one-based
// word whose ordinal equals that page's physical LP2 page number p+1.
const numberedObjects = [];
for (let page = 0; page <= 55; page += 1) {
  const physical = page + 1;
  const word = pageWords(page)[physical - 1];
  if (!word) continue;
  numberedObjects.push({
    page,
    physical,
    ordinal: word.ordinal,
    start: word.start,
    values: word.values,
    h4: word.values.length === 4 ? H4(word.values) : null,
  });
}
assert.equal(numberedObjects.length, 49);
const numberedFourRune = numberedObjects.filter((row) => row.h4);
assert.equal(numberedFourRune.length, 7);
const dhCarryCandidates = numberedFourRune.map((row) => {
  const [pMinus1, privateExponent, publicShare] = row.h4;
  const candidateP = pMinus1 + 1;
  const modulus = pMinus1;
  const pageRecord = canonicalPages.find((page) => page.page === row.page);
  const candidateE =
    isPrime(candidateP) && gcd(privateExponent, modulus) === 1
      ? inverse(privateExponent, modulus)
      : null;
  return {
    page: row.page,
    p: candidateP,
    b: privateExponent,
    A: publicShare,
    e: candidateE,
    carryOut: pageRecord.carryOut,
    carryIn: pageRecord.carryIn,
    matches: candidateE !== null && candidateE === pageRecord.carryOut,
  };
});
const primeDhCarryCandidates = dhCarryCandidates.filter((row) => row.e !== null);
assert.deepEqual(
  primeDhCarryCandidates.map(({page, p, b, e, carryOut}) =>
    ({page, p, b, e, carryOut})
  ),
  [
    {page: 27, p: 29, b: 5, e: 17, carryOut: 3},
    {page: 29, p: 23, b: 15, e: 3, carryOut: 3},
  ]
);
const inverseCarryMatches = dhCarryCandidates.filter((row) => row.matches);
assert.deepEqual(inverseCarryMatches.map((row) => row.page), [29]);

// Check the H4 packet against independent page-local descriptive statistics.
// The statistic family is descriptive/post-discovery, not a significance test.
const pageStatRows = numberedFourRune.map((row) => {
  const pageRecord = canonicalPages.find((page) => page.page === row.page);
  const [pMinus1, bStat, AStat, FStat] = row.h4;
  const pStat = pMinus1 + 1;
  const maxFrequency = Math.max(...pageRecord.histogram);
  const zeroCount = pageRecord.histogram[0];
  const minRune = pageRecord.histogram.findIndex((count) => count > 0);
  const meanFloor = Math.floor(pageRecord.runeCount / pageRecord.lineCount);
  const remainder = pageRecord.runeCount % pageRecord.lineCount;
  const matches = {
    p: pStat === meanFloor,
    b: bStat === maxFrequency,
    A: AStat === zeroCount,
    F: FStat === minRune,
  };
  return {
    page: row.page,
    packet: row.h4,
    p: pStat,
    meanFloor,
    remainder,
    b: bStat,
    maxFrequency,
    A: AStat,
    zeroCount,
    F: FStat,
    minRune,
    matches,
    allMatch: Object.values(matches).every(Boolean),
  };
});
assert.deepEqual(pageStatRows.filter((row) => row.allMatch).map((row) => row.page), [29]);
const allPageStatRows = canonicalPages
  .filter((page) => page.lineCount > 0)
  .map((page) => ({
    page: page.page,
    meanFloor: Math.floor(page.runeCount / page.lineCount),
    maxFrequency: Math.max(...page.histogram),
    zeroCount: page.histogram[0],
    minRune: page.histogram.findIndex((count) => count > 0),
  }));
const jointPageStatMatches = allPageStatRows.filter((row) =>
  row.meanFloor === 23 &&
  row.maxFrequency === 15 &&
  row.zeroCount === 8 &&
  row.minRune === 0
);
assert.deepEqual(jointPageStatMatches.map((row) => row.page), [29]);
const p29StatRow = pageStatRows.find((row) => row.page === 29);
assert.deepEqual(p29StatRow.matches, {p: true, b: true, A: true, F: true});
assert.deepEqual(
  {
    meanFloor: p29StatRow.meanFloor,
    remainder: p29StatRow.remainder,
    maxFrequency: p29StatRow.maxFrequency,
    zeroCount: p29StatRow.zeroCount,
    minRune: p29StatRow.minRune,
  },
  {meanFloor: 23, remainder: 1, maxFrequency: 15, zeroCount: 8, minRune: 0}
);
const numberedZeroOuterSum = numberedFourRune.filter((row) => row.h4[3] === 0);
assert.deepEqual(
  numberedZeroOuterSum.map((row) => [
    row.page,
    row.physical,
    row.ordinal,
    row.start,
    row.h4,
  ]),
  [[29, 30, 30, 108, [22, 15, 8, 0]]]
);

// Pair-family control: on each project page with physical one-based number n,
// retain canonical words n-1 and n. Seven predecessor objects have length2;
// only p29/physical30 maps under H2 to an increasing consecutive source pair.
const numberedPairs = [];
for (let page = 0; page <= 55; page += 1) {
  const physical = page + 1;
  const words = pageWords(page);
  const prior = words[physical - 2];
  const current = words[physical - 1];
  if (!prior || !current) continue;
  numberedPairs.push({page, physical, prior, current});
}
assert.equal(numberedPairs.length, 48);
const twoRunePredecessors = numberedPairs.filter((row) => row.prior.values.length === 2);
assert.equal(twoRunePredecessors.length, 7);
const increasingSourcePairHits = twoRunePredecessors
  .map((row) => ({...row, h2: H2(row.prior.values)}))
  .filter((row) =>
    row.h2[0] >= 0 &&
    row.h2[1] < sourceWords.length &&
    row.h2[1] === row.h2[0] + 1
  );
assert.deepEqual(increasingSourcePairHits.map((row) => ({
  page: row.page,
  physical: row.physical,
  priorOrdinal: row.prior.ordinal,
  priorStart: row.prior.start,
  h2: row.h2,
  words: row.h2.map((index) => sourceWords[index].word),
  currentOrdinal: row.current.ordinal,
  currentLength: row.current.values.length,
})), [{
  page: 29,
  physical: 30,
  priorOrdinal: 29,
  priorStart: 106,
  h2: [22, 23],
  words: ["THE", "ROAD"],
  currentOrdinal: 30,
  currentLength: 4,
}]);

// Across all canonical two-rune words, exact H2=[22,23] occurs once.
const twoRuneWords = canonicalWords.filter((word) => word.values.length === 2);
assert.equal(twoRuneWords.length, 448);
const roadPacketHits = twoRuneWords
  .filter((word) => H2(word.values).every((value, index) => value === roadPacket[index]))
  .map((word) => ({page: word.page, ordinal: word.ordinal, start: word.start}));
assert.deepEqual(roadPacketHits, [{page: 29, ordinal: 29, start: 106}]);

// Manuscript-wide exact DIRECTION packet control.
const fourRuneWords = canonicalWords.filter((word) => word.values.length === 4);
const exactPacketHits = [];
for (const word of fourRuneWords) {
  const h4 = H4(word.values);
  if (h4.every((value, index) => value === packet[index])) {
    exactPacketHits.push({
      page: word.page,
      ordinal: word.ordinal,
      start: word.start,
    });
  }
}
assert.equal(fourRuneWords.length, 509);
// H4 is bijective over GF(29)^4. Every observed complete within-page
// four-rune input is distinct, so exact self-packet uniqueness is automatic.
const distinctFourRuneInputs = new Set(fourRuneWords.map(w => w.values.join(","))).size;
assert.equal(distinctFourRuneInputs, 509);
assert.deepEqual(exactPacketHits, [{
  page: 29,
  ordinal: 30,
  start: 108,
}]);

// Existing independent p39 red triad fixes repeated root24.
const G = [15, 5, 27];
assert.equal(derivativeValue(G, 24, 0), 0);
assert.equal(derivativeValue(G, 24, 1), 0);

// The local DIRECTION packet derives e=3 before this derivative is opened.
const p29Polynomial = corpus.pages.find((page) => page.page === 29).indices;
assert.ok(p29Polynomial);
assert.equal(derivativeValue(p29Polynomial, 24, 0), 0);
assert.equal(derivativeValue(p29Polynomial, 24, 1), 0);
const derivative = derivativeValue(p29Polynomial, 24, e);
assert.equal(derivative, 7);
assert.equal(corpus.translit[derivative], "W");

console.log("PASS p29 DIRECTION self-index packet + carry and page-stat cross-locks");
console.log(JSON.stringify({
  source: {
    prior: sourceWords[28],
    direction: directionSource,
  },
  pairedReadout: {
    candidateExtraction: "READ OUT THE",
    inferredSignedSourceFollower: "DIRECTION",
    p28TheOrdinal: {whollyContained: 28, carryInclusive: 29},
    carryInclusivePairControl: {pairs: localPairs.length, eligibleTwoRunePredecessors: localTwos.length},
    sourceOrdinals: [theSource.ordinal, directionSource.ordinal],
    theObject: {
      ordinal: theObject.ordinal,
      start: theObject.start,
      values: theObject.values,
      h2: roadPacket,
      sourceWords: roadPacket.map((index) => sourceWords[index].word),
    },
    directionObject: {
      ordinal: directionObject.ordinal,
      start: directionObject.start,
      values: directionObject.values,
      h4: packet,
    },
    familyControl: {
      numberedPairs: numberedPairs.length,
      twoRunePredecessors: twoRunePredecessors.length,
      increasingSourcePairHits: increasingSourcePairHits.length,
      canonicalTwoRuneWords: twoRuneWords.length,
      exactRoadPacketHits: roadPacketHits,
    },
  },
  localObject: {
    projectPage,
    physicalPage,
    ordinal: directionObject.ordinal,
    start: directionObject.start,
    values: directionObject.values,
    h4: packet,
  },
  recovered: {
    groupOrder, p, b, A, e, K,
    a: aState, g: gState, B: BState, q: qState,
  },
  carryCrossLock: {
    totalCrossPageWords: crossPageWords.length,
    p29ToP30: p29Boundary,
    p29OutgoingPrefix: p29CarryPrefix,
    p30IncomingSuffix: p30CarrySuffix,
    uniqueThreeFourSplit: split34Boundaries.map((word) => ({
      startPage: word.startPage,
      endPage: word.endPage,
      segments: word.segments,
    })),
    dhCarryCandidates,
    inverseCarryMatches,
  },
  p29PageFrame: {
    firstWord: p29FirstWord,
    firstRune: p29PageRecord.firstRune,
    lastRune: p29PageRecord.lastRune,
    lineCount: p29PageRecord.lineCount,
    runeCount: p29PageRecord.runeCount,
    lineCountEqualsE_times_Q: p29PageRecord.lineCount === e * qState,
    runeCountEqualsE_times_Q_times_P_plus_one:
      p29PageRecord.runeCount === e * qState * p + 1,
  },
  pageStatCrossLock: {
    numberedH4Candidates: pageStatRows,
    allTranscribedPageJointMatches: jointPageStatMatches,
  },
  sourceWordCodebook: {
    codebookSize: 29,
    selector: sourceWords[29],
    dhStateIndices: [K, e, qState, gState, aState, A, b, BState, p],
    dhStateWords: dhStateSourceWords,
    firstWordWords: p29FirstWord.values.map(sourceWord),
    roadPacketWords: roadPacket.map(sourceWord),
    directionPacketWords: packet.map(sourceWord),
    boundaryWords: p29Boundary.values.map(sourceWord),
  },
  numberedObjectControl: {
    existing: numberedObjects.length,
    fourRune: numberedFourRune.length,
    zeroOuterSum: numberedZeroOuterSum.map((row) => ({
      page: row.page,
      physical: row.physical,
      ordinal: row.ordinal,
      start: row.start,
      h4: row.h4,
    })),
  },
  manuscriptControl: {
    fourRuneWords: fourRuneWords.length,
    distinctFourRuneInputs,
    exactPacketHits,
  },
  derivative: {
    root: 24,
    order: e,
    output: derivative,
    text: corpus.translit[derivative],
  },
}, null, 2));
