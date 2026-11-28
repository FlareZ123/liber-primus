"use strict";

/**
 * SFT: p39 THE EPIPHANY WAY -> p50 self-page EPIPHANY5 -> p5 centered
 * WAY-number twin -> physical p57 SHED/WITHIN/EMERGE operator.
 *
 * This is a navigation/operator handoff over already selected source objects.
 * It does not decode unknown black-body plaintext.
 *
 * Run:
 *   node sims/lp2_p39_epiphany_p5_way57_handoff_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseSharedCorpus, physicalLP2Page } = require("./lp2_word_pages.cjs");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");
const raw = read("resources/lp2-transcription.txt").replace(/\r/g, "");

const MOD = 29;
const mod = (value) => ((value % MOD) + MOD) % MOD;
const page = (number) => corpus.pages.find((entry) => entry.page === number);
const gridTokens = grid.pages.flatMap((entry) => entry.tokens);
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

assert.equal(gridTokens.length, 256);
assert.equal(grid.bytes.length, 256);

/** @param {number[]} values */
function H(values) {
  const out = [];
  const half = Math.floor(values.length / 2);
  for (let i = 0; i < half; i += 1) {
    out.push(mod(values[i] - values[values.length - 1 - i]));
  }
  if (values.length % 2) out.push(values[half]);
  for (let i = half - 1; i >= 0; i -= 1) {
    out.push(mod(values[i] + values[values.length - 1 - i]));
  }
  return out;
}

/** @param {number[]} values */
function rotateLeft(values) {
  return values.slice(1).concat(values[0]);
}

const signedPrefix = signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const signedAllWords = signedPrefix.match(/[A-Za-z]+/g)
  .map((word) => word.toUpperCase());
const helloIndex = signedAllWords.indexOf("HELLO");
assert.ok(helloIndex >= 0);
const signedWords = signedAllWords.slice(helloIndex, helloIndex + 43);
assert.equal(signedWords.length, 43);
assert.deepEqual(
  [signedWords[5], signedWords[13], signedWords[23]],
  ["EPIPHANY", "WAY", "ROAD"],
);

// Transcript page 50 is the numerical grid and has no rune block.
const parts = raw.split("%");
/** @param {number} number */
function physicalPart(number) {
  return parts[number <= 49 ? number : number - 1] || "";
}

/**
 * Parse complete page-local words. Printed line wraps do not split a word.
 * @param {number} number
 * @returns {Array<{start:number,end:number,values:number[]}>}
 */
function pageWords(number) {
  const source = page(number).indices;
  const block = physicalPart(number);
  const words = [];
  let offset = 0;
  let start = 0;
  let current = [];

  function finish() {
    if (!current.length) return;
    words.push({ start, end: offset, values: current.slice() });
    current = [];
  }

  for (const character of block) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      assert.equal(source[offset], value);
      if (!current.length) start = offset;
      current.push(value);
      offset += 1;
    } else if (character === "/" || /\s/u.test(character)) {
      // Printed wrapping remains inside the word.
    } else {
      finish();
    }
  }
  finish();
  assert.equal(offset, source.length);
  return words;
}

/** @param {string} token */
function base59Value(token) {
  const alphabet = grid.alphabet;
  const high = alphabet.indexOf(token[0]);
  const low = alphabet.indexOf(token[1]);
  assert.ok(high >= 0 && low >= 0);
  return 59 * high + low;
}


/** @param {string} word */
function gpValues(word) {
  const candidates = corpus.translit
    .map((symbol, value) => ({ symbol, value }))
    .sort((left, right) => right.symbol.length - left.symbol.length);
  const normalized = word.toUpperCase()
    .replace(/QU/g, "CW")
    .replace(/[KQ]/g, "C")
    .replace(/V/g, "U")
    .replace(/Z/g, "S")
    .replace(/[^A-Z]/g, "");
  const values = [];
  for (let offset = 0; offset < normalized.length;) {
    if (normalized.startsWith("ING", offset)) {
      values.push(21);
      offset += 3;
      continue;
    }
    if (normalized.startsWith("IO", offset)) {
      values.push(27);
      offset += 2;
      continue;
    }
    const hit = candidates.find((candidate) =>
      normalized.startsWith(candidate.symbol, offset));
    assert.ok(hit, `unmapped GP token in ${word} at ${offset}`);
    values.push(hit.value);
    offset += hit.symbol.length;
  }
  return values;
}

// Source-selected p39 red triad and frozen H3 readout.
const p39Red = page(39).indices.slice(119, 122);
assert.deepEqual(p39Red, [27, 5, 15]);
const p39H3 = H(p39Red);
assert.deepEqual(p39H3, [12, 5, 13]);
assert.deepEqual(
  p39H3.map((value) => signedWords[value]),
  ["THE", "EPIPHANY", "WAY"],
);

// The original p50 numerical table, addressed by physical p39 itself, points
// to the middle codeword coordinate EPIPHANY=5 under both surviving radices.
assert.equal(gridTokens[39], "05");
assert.equal(grid.bytes[39], 5);
assert.equal(base59Value(gridTokens[39]), 5);
assert.equal(signedWords[grid.bytes[39]], "EPIPHANY");


// Origin control is resolved upstream, before the final solved-page landing.
// P50[39]=5 is zero-based EPIPHANY5; one-based EPIPHANY would be6.
assert.equal(signedWords.indexOf("EPIPHANY"), 5);
assert.notEqual(grid.bytes[39], signedWords.indexOf("EPIPHANY") + 1);

// Charge the p39 self-page pointer against the already existing short
// WAY-codeword family, reconstructed from original rune coordinates.
const codewords = [
  {
    id: "p3 ROAD PATH WAY",
    page: 3,
    values: rotateLeft(page(3).indices.slice(119, 122)),
  },
  {
    id: "p7 ROAD EPIPHANY WAY",
    page: 7,
    values: H(page(7).indices.slice(191, 194)),
  },
  {
    id: "p8 WAY IS THE WAY",
    page: 8,
    values: page(8).indices.slice(63, 67),
  },
  {
    id: "p26 THE DEVOTED ARE THE WAY",
    page: 26,
    values: rotateLeft(page(26).indices.slice(16, 21)),
  },
  {
    id: "p39 THE EPIPHANY WAY",
    page: 39,
    values: p39H3,
  },
  {
    id: "p39 ROAD WORDS ARE WAY",
    page: 39,
    values: rotateLeft(page(39).indices.slice(122, 126)),
  },
  {
    id: "p53 LIBER WAY",
    page: 53,
    values: rotateLeft(page(53).indices.slice(177, 179)),
  },
];

assert.deepEqual(
  codewords.map((entry) => entry.values.map((value) => signedWords[value]).join(" ")),
  [
    "ROAD PATH WAY",
    "ROAD EPIPHANY WAY",
    "WAY IS THE WAY",
    "THE DEVOTED ARE THE WAY",
    "THE EPIPHANY WAY",
    "ROAD WORDS ARE WAY",
    "LIBER WAY",
  ],
);

const selfPageMapCharge = codewords.map((entry) => {
  const token = gridTokens[entry.page];
  const value60 = grid.bytes[entry.page];
  const value59 = base59Value(token);
  return {
    id: entry.id,
    page: entry.page,
    token,
    value60,
    value59,
    contains60: entry.values.includes(value60),
    contains59: entry.values.includes(value59),
  };
});
assert.deepEqual(
  selfPageMapCharge
    .filter((entry) => entry.contains60 || entry.contains59)
    .map((entry) => [entry.id, entry.page, entry.token, entry.value60, entry.value59]),
  [["p39 THE EPIPHANY WAY", 39, "05", 5, 5]],
);

// Reproduce the independent p5 WAY-number twin.
const shared = parseSharedCorpus();
assert.equal(shared.words.length, 2896);
function wordValues(runes) {
  return [...runes].map((rune) => {
    const value = runeIndex.get(rune);
    assert.notEqual(value, undefined);
    return value;
  });
}
const wayRunes = "ᚹᚪᚣ";
const wayValues = wordValues(wayRunes);
assert.deepEqual(wayValues, [7, 24, 26]);
const ordinal = (values) => values.reduce((sum, value) => sum + value, 0);
const prime = (values) => values.reduce(
  (sum, value) => sum + corpus.prime[value],
  0,
);
const wayNumbers = [ordinal(wayValues), prime(wayValues)];
assert.deepEqual(wayNumbers, [57, 219]);


// The signed source itself supplies PATH=2. Use the original p50 map on each
// distinct signed word's GP-prime coordinate and charge the exact relation
// P50[GP-prime(word)] = GP0(word) + PATH. WAY is the sole hit, and because
// token 0x has high digit zero this bridge is invariant under base59/base60.
const uniqueSignedWords = [...new Set(signedWords)];
const primeMapPathCharge = [];
for (const word of uniqueSignedWords) {
  const values = gpValues(word);
  const gp0 = ordinal(values);
  const gpPrime = prime(values);
  if (gpPrime >= grid.bytes.length) continue;
  const token = gridTokens[gpPrime];
  const value60 = grid.bytes[gpPrime];
  const value59 = base59Value(token);
  primeMapPathCharge.push({
    word,
    gp0,
    gpPrime,
    token,
    value60,
    value59,
    delta60: value60 - gp0,
    delta59: value59 - gp0,
  });
}
assert.equal(signedWords[2], "PATH");

// The one-based PATH rival would be3 and would land on solved p56 (59-3).
// It is retained explicitly, but upstream EPIPHANY and THEIR controls have
// already selected zero origin before this arithmetic is evaluated.
assert.equal(grid.bytes[wayNumbers[1]], 59);
assert.equal(59 - 2, 57);
assert.equal(59 - 3, 56);
assert.deepEqual(
  primeMapPathCharge
    .filter((entry) =>
      entry.delta60 === 2 && entry.delta59 === 2)
    .map((entry) => [
      entry.word,
      entry.gp0,
      entry.gpPrime,
      entry.token,
      entry.value60,
      entry.value59,
    ]),
  [["WAY", 57, 219, "0x", 59, 59]],
);


// Stronger symmetric charge: permit either official Gematria coordinate as
// the p50 address, require the other coordinate as the landing, allow either
// live radix, both signs, and only the three already decoded p3 route-word
// magnitudes ROAD23/PATH2/WAY13. The sole semantic bridge is WAY, prime->GP0,
// using PATH2 backward. Base59/base60 duplicate only because token0x is
// radix-invariant; the ROAD/base59 branch alone is therefore one exact hit.
const p3RouteDirections = [
  { label: "ROAD", value: signedWords.indexOf("ROAD") },
  { label: "PATH", value: signedWords.indexOf("PATH") },
  { label: "WAY", value: signedWords.indexOf("WAY") },
];
assert.deepEqual(
  p3RouteDirections.map((entry) => [entry.label, entry.value]),
  [["ROAD", 23], ["PATH", 2], ["WAY", 13]],
);
const coordinateBridgeCharge = [];
for (const word of uniqueSignedWords) {
  const values = gpValues(word);
  const gp0 = ordinal(values);
  const gpPrime = prime(values);
  for (const [addressKind, address, targetKind, target] of [
    ["gp0", gp0, "gpPrime", gpPrime],
    ["gpPrime", gpPrime, "gp0", gp0],
  ]) {
    if (address >= grid.bytes.length) continue;
    const token = gridTokens[address];
    for (const [radix, mapped] of [
      ["ROAD/base59", base59Value(token)],
      ["MAP/base60", grid.bytes[address]],
    ]) {
      for (const direction of p3RouteDirections) {
        for (const sign of [-1, 1]) {
          if (mapped + sign * direction.value !== target) continue;
          coordinateBridgeCharge.push({
            word,
            addressKind,
            address,
            targetKind,
            target,
            token,
            radix,
            mapped,
            direction: direction.label,
            directionValue: direction.value,
            sign,
          });
        }
      }
    }
  }
}
assert.deepEqual(
  coordinateBridgeCharge.map((entry) => [
    entry.word,
    entry.addressKind,
    entry.address,
    entry.targetKind,
    entry.target,
    entry.token,
    entry.radix,
    entry.mapped,
    entry.direction,
    entry.directionValue,
    entry.sign,
  ]),
  [
    ["WAY", "gpPrime", 219, "gp0", 57, "0x",
      "ROAD/base59", 59, "PATH", 2, -1],
    ["WAY", "gpPrime", 219, "gp0", 57, "0x",
      "MAP/base60", 59, "PATH", 2, -1],
  ],
);

const dualWayTwins = shared.words
  .map((word) => ({ word, values: wordValues(word.runes) }))
  .filter(({ values }) =>
    ordinal(values) === wayNumbers[0] && prime(values) === wayNumbers[1]);
assert.deepEqual(
  dualWayTwins.map(({ word, values }) => [
    word.startPage,
    word.endPage,
    word.runes,
    values,
  ]),
  [[5, 5, "ᚳᛠᚪ", [5, 28, 24]]],
);


// Manuscript-wide null for the ROAD/MAP + PATH2 coordinate equation.
// Six of 1,868 prime-addressable ciphertext words satisfy it; p5 is one.
// This relation is therefore sparse but not globally unique in ciphertext.
const manuscriptPath2Hits = shared.words
  .map((word, index) => ({ index, word, values: wordValues(word.runes) }))
  .map((entry) => ({
    ...entry,
    gp0: ordinal(entry.values),
    gpPrime: prime(entry.values),
  }))
  .filter((entry) => entry.gpPrime < grid.bytes.length)
  .filter((entry) => {
    const token = gridTokens[entry.gpPrime];
    return grid.bytes[entry.gpPrime] - 2 === entry.gp0
      && base59Value(token) - 2 === entry.gp0;
  });
const manuscriptPrimeAddressableCount = shared.words
  .map((word) => wordValues(word.runes))
  .filter((values) => prime(values) < grid.bytes.length)
  .length;
assert.equal(manuscriptPrimeAddressableCount, 1868);
assert.equal(manuscriptPath2Hits.length, 6);
assert.deepEqual(
  manuscriptPath2Hits
    .filter((entry) =>
      physicalLP2Page(entry.word.startPage) === 5
      && entry.values.length === 3)
    .map((entry) => [entry.values, entry.gp0, entry.gpPrime]),
  [[[5, 28, 24], 57, 219]],
);

// P5 is odd-length and its exact center-containing word is the same dual-WAY
// twin. It uniquely begins with its own physical page number among all
// odd-length unsolved rune pages.
assert.equal(page(5).runic_count, 263);
assert.equal((page(5).runic_count - 1) / 2, 131);
const p5CenterWord = pageWords(5)
  .find((word) => word.start <= 131 && 131 < word.end);
assert.ok(p5CenterWord);
assert.deepEqual(
  [p5CenterWord.start, p5CenterWord.end, p5CenterWord.values],
  [130, 133, [5, 28, 24]],
);
assert.equal(p5CenterWord.values[0], 5);
assert.equal(ordinal(p5CenterWord.values), 57);
assert.equal(prime(p5CenterWord.values), 219);

const oddPageCenterWords = corpus.pages
  .filter((entry) =>
    entry.page <= 55
    && entry.page !== 50
    && entry.runic_count > 0
    && entry.runic_count % 2 === 1)
  .map((entry) => {
    const center = (entry.runic_count - 1) / 2;
    const word = pageWords(entry.page)
      .find((candidate) => candidate.start <= center && center < candidate.end);
    assert.ok(word);
    return {
      page: entry.page,
      runes: entry.runic_count,
      center,
      start: word.start,
      values: word.values,
      beginsWithOwnPage: word.values[0] === entry.page % MOD,
    };
  });
assert.equal(oddPageCenterWords.length, 32);
assert.deepEqual(
  oddPageCenterWords
    .filter((entry) => entry.beginsWithOwnPage)
    .map((entry) => [entry.page, entry.runes, entry.center, entry.start, entry.values]),
  [[5, 263, 131, 130, [5, 28, 24]]],
);


// GP0=57 alone is not unique among center words: p3 also has a centered
// word summing57. The p5 receiver is distinguished before the p57 handoff by
// both independent locks above: exact dual-WAY totals (57,219) and the unique
// center-word own-page prefix5.
const center57 = oddPageCenterWords
  .map((entry) => ({
    ...entry,
    gp0: ordinal(entry.values),
    gpPrime: prime(entry.values),
  }))
  .filter((entry) => entry.gp0 === 57);
assert.deepEqual(
  center57.map((entry) => [
    entry.page,
    entry.start,
    entry.values,
    entry.gpPrime,
    entry.beginsWithOwnPage,
  ]),
  [
    [3, 105, [17, 23, 5, 12], 204, false],
    [5, 130, [5, 28, 24], 219, true],
  ],
);


const centerPath2Hits = oddPageCenterWords
  .map((entry) => ({
    ...entry,
    gp0: ordinal(entry.values),
    gpPrime: prime(entry.values),
  }))
  .filter((entry) => entry.gpPrime < grid.bytes.length)
  .filter((entry) => {
    const token = gridTokens[entry.gpPrime];
    return grid.bytes[entry.gpPrime] - 2 === entry.gp0
      && base59Value(token) - 2 === entry.gp0;
  });
assert.deepEqual(
  centerPath2Hits.map((entry) => [
    entry.page,
    entry.start,
    entry.values,
    entry.gp0,
    entry.gpPrime,
  ]),
  [[5, 130, [5, 28, 24], 57, 219]],
);

// The literal "numbers are the direction" instruction now has a source-exact
// consumer: the p5 centered WAY-twin's canonical GP0 total is 57, selecting
// physical solved p57 under the same zero-based manuscript page numbering.
assert.equal(signedWords[26], "NUMBERS");
assert.equal(signedWords[27], "ARE");
assert.equal(signedWords[29], "DIRECTION");
assert.equal(ordinal(p5CenterWord.values), 57);
assert.equal(page(57).status, "solved");

// Reconstruct the clear p57 words directly from the canonical rune transcript.
const p57Words = pageWords(57)
  .map((word) => word.values.map((value) => corpus.translit[value]).join(""));
assert.deepEqual(p57Words, [
  "PARABLE", "LICE", "THE", "INSTAR", "TUNNELNG", "TO", "THE", "SURFACE",
  "WE", "MUST", "SHED", "OUR", "OWN", "CIRCUMFERENCES",
  "FIND", "THE", "DIUINITY", "WITHIN", "AND", "EMERGE",
]);
assert.ok(p57Words.includes("SHED"));
assert.ok(p57Words.includes("CIRCUMFERENCES"));
assert.ok(p57Words.includes("WITHIN"));
assert.ok(p57Words.includes("EMERGE"));


// Close the already-established upstream source route back onto p39 using the
// same literal p57 operator. P57's 19 body words / 88 runes shed to50, the
// distinctive p50 table. Signed B=19 addresses p50[19]=33, selecting p33.
// P33's first black body (offsets10..90) is 21 words / 81 runes and sheds to39.
const p57BodyWords = pageWords(57).slice(1);
assert.equal(p57BodyWords.length, 19);
assert.equal(
  p57BodyWords.reduce((sum, word) => sum + word.values.length, 0),
  88,
);
const p57ShedCount = p57BodyWords.reduce(
  (sum, word) => sum + Math.max(0, word.values.length - 2),
  0,
);
assert.equal(p57ShedCount, 50);

const B = signedWords.indexOf("THEIR");
assert.equal(B, 19);
assert.equal(gridTokens[B], "0X");
assert.equal(grid.bytes[B], 33);
assert.equal(base59Value(gridTokens[B]), 33);


// THEIR occurs twice. Charge both occurrences under zero- and one-based source
// indexing against both live p50 radices. Only zero-based first-THEIR19 lands
// inside the physical LP2 page range 0..57, at p33.
const theirPositions = signedWords
  .map((word, index) => word === "THEIR" ? index : -1)
  .filter((index) => index >= 0);
assert.deepEqual(theirPositions, [19, 25]);
const bOriginCharge = [];
for (const sourceIndex of theirPositions) {
  for (const origin of [0, 1]) {
    const address = sourceIndex + origin;
    const token = gridTokens[address];
    bOriginCharge.push({
      sourceIndex,
      origin: origin === 0 ? "zero" : "one",
      address,
      token,
      base60: grid.bytes[address],
      base59: base59Value(token),
      bothPhysical:
        grid.bytes[address] <= 57 && base59Value(token) <= 57,
    });
  }
}
assert.deepEqual(
  bOriginCharge.filter((entry) => entry.bothPhysical),
  [{
    sourceIndex: 19,
    origin: "zero",
    address: 19,
    token: "0X",
    base60: 33,
    base59: 33,
    bothPhysical: true,
  }],
);

const p33FirstBody = pageWords(33)
  .filter((word) => word.start >= 10 && word.start < 91);
assert.equal(p33FirstBody.length, 21);
assert.equal(
  p33FirstBody.reduce((sum, word) => sum + word.values.length, 0),
  81,
);
const p33ShedCount = p33FirstBody.reduce(
  (sum, word) => sum + Math.max(0, word.values.length - 2),
  0,
);
assert.equal(p33ShedCount, 39);

// Every p50 lookup used by the closed loop is a zero-high-digit cell. Thus
// base59 and native base60 agree at every lookup; the route is radix-invariant.
const loopMapCells = [
  { address: B, token: gridTokens[B], value60: grid.bytes[B], value59: base59Value(gridTokens[B]) },
  { address: 39, token: gridTokens[39], value60: grid.bytes[39], value59: base59Value(gridTokens[39]) },
  { address: wayNumbers[1], token: gridTokens[wayNumbers[1]], value60: grid.bytes[wayNumbers[1]], value59: base59Value(gridTokens[wayNumbers[1]]) },
];
assert.deepEqual(
  loopMapCells.map((entry) => [entry.address, entry.token, entry.value60, entry.value59]),
  [
    [19, "0X", 33, 33],
    [39, "05", 5, 5],
    [219, "0x", 59, 59],
  ],
);
assert.ok(loopMapCells.every((entry) => entry.token[0] === "0"));

console.log(JSON.stringify({
  schema: "lp2-p39-epiphany-p5-way57-handoff-v1",
  classification:
    "source-selected navigation/operator handoff; no unknown body plaintext or general inverse",
  p39: {
    redTriad: p39Red,
    h3: p39H3,
    words: p39H3.map((value) => signedWords[value]),
    p50SelfPage: {
      address: 39,
      token: gridTokens[39],
      base60: grid.bytes[39],
      base59: base59Value(gridTokens[39]),
      destination: signedWords[5],
    },
  },
  codewordFamilySelfPageCharge: selfPageMapCharge,
  p5: {
    runes: page(5).runic_count,
    center: 131,
    centeredWord: p5CenterWord,
    uniqueOddPageCenterSelfLabel:
      oddPageCenterWords.filter((entry) => entry.beginsWithOwnPage),
    signedWAY: {
      values: wayValues,
      gp0: wayNumbers[0],
      gpPrime: wayNumbers[1],
      uniqueDualTwinCount: dualWayTwins.length,
    },
  },
  closedLoop: {
    p57ShedBodyToPage: p57ShedCount,
    signedB: B,
    bOriginCharge,
    p50BToPage: grid.bytes[B],
    p33FirstBody: {
      words: p33FirstBody.length,
      runes: p33FirstBody.reduce((sum, word) => sum + word.values.length, 0),
      shedToPage: p33ShedCount,
    },
    radixInvariantMapCells: loopMapCells,
    p39SelfPageToEpiphany: grid.bytes[39],
    p5WayGp0BackToPage: 57,
    route: [57, 50, 33, 39, 5, 57],
  },
  direction: {
    signedPATH: 2,
    gp0: 57,
    gpPrime: 219,
    p50PrimeCoordinate: {
      address: 219,
      token: gridTokens[219],
      base60: grid.bytes[219],
      base59: base59Value(gridTokens[219]),
    },
    equation: "P50[GP-prime(WAY)=219]=59=GP0(WAY)57+PATH2",
    sourceWordChargeHits: primeMapPathCharge
      .filter((entry) => entry.delta60 === 2 && entry.delta59 === 2),
    p3RouteCoordinateBridgeCharge: coordinateBridgeCharge,
    manuscriptPath2Null: {
      primeAddressableWords: manuscriptPrimeAddressableCount,
      hits: manuscriptPath2Hits.length,
    },
    center57Control: center57,
    centerPath2Hits,
    physicalTarget: 57,
    targetStatus: page(57).status,
    targetOperatorWords: ["SHED", "CIRCUMFERENCES", "WITHIN", "EMERGE"],
  },
  decision:
    "THE EPIPHANY WAY on p39 has a radix-invariant p50 self-page pointer 39->5; p5 uniquely self-labels at its center with the sole dual-Gematria WAY twin; the p3 ROAD/PATH/WAY vocabulary then uniquely closes the full symmetric coordinate bridge ROAD59[GP-prime(WAY)=219]-PATH2=GP0(WAY)57 (the MAP60 duplicate is identical only because token0x has zero high digit). That typed value57 selects solved p57, which supplies the SHED/WITHIN/EMERGE operator already used to present the WAY-header family. Together with the already source-selected p57 shedding route 57->50->33->39, this closes the human-executable navigation/operator loop 57->50->33->39->5->57 without recovering unknown body plaintext.",
}, null, 2));

console.log("SFT PASS: p39 EPIPHANY -> p5 WAY57 -> solved-p57 operator handoff");
