"use strict";

/**
 * SFT: p55 recursive-core / terminal-footer dual-radix MAP/ROAD cross-lock.
 *
 * Run:
 *   node sims/lp2_p55_core_footer_maproad_crosslock_sft.cjs
 *
 * Original-source structural/navigation test. No unknown LP2 plaintext is
 * decoded here.
 */

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");

/** @param {string} relative */
function read(relative) {
  return fs.readFileSync(path.join(ROOT, relative), "utf8");
}

/** @param {number} x */
function mod29(x) {
  return ((x % 29) + 29) % 29;
}

const raw = read("resources/lp2-transcription.txt");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const runePattern = /[\u16A0-\u16FF]/u;
const segments = raw.split("%");

let words = [];
let current = [];
let runePage = 0;

function finishWord() {
  if (!current.length) return;
  words.push(current);
  current = [];
}

for (const character of segments.join("%")) {
  if (runePattern.test(character)) {
    current.push({ page: runePage, value: runeIndex.get(character) });
  } else if (character === "%") {
    runePage += 1;
  } else if (character === "/" || /\s/u.test(character)) {
    // Printed line wrapping preserves a word.
  } else {
    finishWord();
  }
}
finishWord();

/** @param {number} page */
function physicalPage(page) {
  return page >= 50 ? page + 1 : page;
}

const completeWords = new Map();
for (let page = 0; page < segments.length; page += 1) {
  completeWords.set(
    physicalPage(page),
    words
      .filter((word) => word[0].page === page && word[word.length - 1].page === page)
      .map((word) => word.map((site) => site.value)),
  );
}
completeWords.set(50, []);

/** @param {number[]} values */
function recursiveCore(values) {
  if (values.length % 2 === 0) return null;
  return values[(values.length - 1) / 2];
}

/** @param {number[][]} pageWords */
function signature(pageWords) {
  const cores = pageWords.map(recursiveCore).filter((value) => value !== null);
  return {
    cores,
    coreGp0: cores.reduce((sum, value) => sum + value, 0),
  };
}

const p55 = signature(completeWords.get(55));
assert.deepEqual(p55.cores, [1, 6, 2, 11, 18]);
assert.equal(p55.coreGp0, 38);

// The five-core object has one untouched center; established p55 state work
// fixes it as K=2.
const K = p55.cores[(p55.cores.length - 1) / 2];
assert.equal(K, 2);

// Independently selected p55 terminal footer.
const p55Page = corpus.pages.find((page) => page.page === 55);
assert.ok(p55Page);
const footer = p55Page.indices.slice(-6);
assert.deepEqual(footer, [23, 11, 1, 17, 18, 10]);

// Frozen footer H6: outer-to-inner differences, inner-to-outer sums.
const pairs = [
  [footer[0], footer[5]],
  [footer[1], footer[4]],
  [footer[2], footer[3]],
];
const h6 = [
  ...pairs.map(([left, right]) => mod29(left - right)),
  ...pairs.map(([left, right]) => mod29(left + right)).reverse(),
];
assert.deepEqual(h6, [13, 22, 13, 18, 0, 4]);

const q = h6[h6.length - 1];
assert.equal(q, 4);

const tokens = grid.pages.flatMap((page) => page.tokens);
assert.equal(tokens.length, 256);
assert.equal(tokens[38], "2D");
assert.equal(grid.bytes[38], 133);

const alpha59 = grid.alphabet.replace("f", "");
assert.equal(alpha59.length, 59);

/** @param {string} token */
function base59Value(token) {
  const high = alpha59.indexOf(token[0]);
  const low = alpha59.indexOf(token[1]);
  assert.ok(high >= 0 && low >= 0, `token outside live base59 alphabet: ${token}`);
  return 59 * high + low;
}

const bytes59 = tokens.map(base59Value);
assert.equal(bytes59[38], 131);

/** @param {number[]} map @param {number} start @param {number} depth */
function advance(map, start, depth) {
  let address = start;
  for (let step = 0; step < depth; step += 1) {
    assert.ok(address >= 0 && address < 256, `pointer left p50 at ${address}`);
    address = map[address];
  }
  return address;
}

const start60 = grid.bytes[p55.coreGp0];
const start59 = bytes59[p55.coreGp0];

const map60 = {
  K: advance(grid.bytes, start60, K),
  q: advance(grid.bytes, start60, q),
};
const road59 = {
  K: advance(bytes59, start59, K),
  q: advance(bytes59, start59, q),
};

assert.deepEqual(map60, { K: 46, q: 47 });
assert.deepEqual(road59, { K: 35, q: 5 });
assert.equal(start59, 131);

// Complete page-family census.
const eligible = [];
for (let page = 0; page <= 55; page += 1) {
  const sig = signature(completeWords.get(page) || []);
  if (!sig.cores.length || sig.coreGp0 >= 256) continue;

  const startBase60 = grid.bytes[sig.coreGp0];
  const startBase59 = bytes59[sig.coreGp0];

  eligible.push({
    page,
    coreCount: sig.cores.length,
    coreGp0: sig.coreGp0,
    base60: {
      K: advance(grid.bytes, startBase60, K),
      q: advance(grid.bytes, startBase60, q),
    },
    base59: {
      K: advance(bytes59, startBase59, K),
      q: advance(bytes59, startBase59, q),
    },
  });
}

assert.equal(eligible.length, 11);
assert.deepEqual(
  eligible.filter((row) => row.base60.K === 46 && row.base60.q === 47).map((row) => row.page),
  [55],
);
assert.deepEqual(
  eligible.filter((row) => row.base59.K === 46 && row.base59.q === 47).map((row) => row.page),
  [],
);

// Secondary address-only observation: q=4=2K is fixed before endpoints are
// opened. Ask only whether the K- and q-depth addresses lie in the physical
// page-number range and form a forward consecutive pair. This does NOT by
// itself license interpreting those addresses as page receivers.
const consecutiveAddressHits = eligible.filter((row) =>
  row.base60.K <= 57
  && row.base60.q <= 57
  && row.base60.q === row.base60.K + 1
);
assert.deepEqual(
  consecutiveAddressHits.map((row) => ({ page: row.page, endpoints: [row.base60.K, row.base60.q] })),
  [{ page: 55, endpoints: [46, 47] }],
);

const consecutiveBase59AddressHits = eligible.filter((row) =>
  row.base59.K <= 57
  && row.base59.q <= 57
  && row.base59.q === row.base59.K + 1
);
assert.deepEqual(consecutiveBase59AddressHits, []);

// Background census over every possible p50 start address. Three base60
// starts produce a forward-consecutive physical-page pair at K/q depths, all
// on the same 46->47 orbit segment. The page-core selector picks only start133.
const globalConsecutiveStarts60 = [];
const globalConsecutiveStarts59 = [];
for (let start = 0; start < 256; start += 1) {
  const k60 = advance(grid.bytes, start, K);
  const q60 = advance(grid.bytes, start, q);
  if (k60 <= 57 && q60 === k60 + 1) {
    globalConsecutiveStarts60.push({ start, endpoints: [k60, q60] });
  }

  const k59 = advance(bytes59, start, K);
  const q59 = advance(bytes59, start, q);
  if (k59 <= 57 && q59 === k59 + 1) {
    globalConsecutiveStarts59.push({ start, endpoints: [k59, q59] });
  }
}
assert.deepEqual(globalConsecutiveStarts60, [
  { start: 30, endpoints: [46, 47] },
  { start: 133, endpoints: [46, 47] },
  { start: 241, endpoints: [46, 47] },
]);
assert.deepEqual(globalConsecutiveStarts59, []);

// Stronger source-typed MAP consequence. The solved p57 23-dot morphology
// independently exposes g=5 (five columns), and p55 itself also has five
// recursive SHED centers. At depth5 from each page's sum-selected base60 MAP
// start, ask target-blindly whether the landing address equals any eligible
// page's independently computed recursive-core sum.
const coreSumPages = new Map();
for (const row of eligible) {
  if (!coreSumPages.has(row.coreGp0)) coreSumPages.set(row.coreGp0, []);
  coreSumPages.get(row.coreGp0).push(row.page);
}

const depth5CoreLinks60 = [];
const depth5CoreLinks59 = [];
for (const row of eligible) {
  const landing60 = advance(grid.bytes, grid.bytes[row.coreGp0], 5);
  const landing59 = advance(bytes59, bytes59[row.coreGp0], 5);
  for (const target of coreSumPages.get(landing60) || []) {
    depth5CoreLinks60.push({ source: row.page, target, landing: landing60 });
  }
  for (const target of coreSumPages.get(landing59) || []) {
    depth5CoreLinks59.push({ source: row.page, target, landing: landing59 });
  }
}
assert.deepEqual(depth5CoreLinks60, [
  { source: 55, target: 49, landing: 76 },
]);
assert.deepEqual(depth5CoreLinks59, []);

// Once depth5 lands on p49's core sum76, the next MAP states are forced:
// one edge -> p49's own start114; two more -> p49's depth2 endpoint115.
assert.equal(advance(grid.bytes, start60, 4), 47);
assert.equal(advance(grid.bytes, start60, 5), 76);
assert.equal(advance(grid.bytes, start60, 6), 114);
assert.equal(advance(grid.bytes, start60, 8), 115);
const p49Signature = signature(completeWords.get(49));
assert.equal(p49Signature.coreGp0, 76);
const p49Start60 = grid.bytes[p49Signature.coreGp0];
assert.equal(p49Start60, 114);
assert.equal(advance(grid.bytes, p49Start60, 2), 115);

const fiveCoreRows = Array.from({ length: 56 }, (_, page) => ({
  page,
  ...signature(completeWords.get(page) || []),
}))
  .filter((row) => row.cores.length === 5)
  .map((row) => ({
    page: row.page,
    cores: row.cores,
    middle: row.cores[(row.cores.length - 1) / 2],
    coreGp0: row.coreGp0,
  }));
assert.deepEqual(fiveCoreRows, [
  {
    page: 49,
    cores: [20, 19, 19, 14, 4],
    middle: 19,
    coreGp0: 76,
  },
  {
    page: 55,
    cores: [1, 6, 2, 11, 18],
    middle: 2,
    coreGp0: 38,
  },
]);

// Across all unknown rune pages, p49 is the only recursive-core object with
// odd core-count and middle value19. Value2 also occurs at p15, so the K=2
// statement is restricted to the independently selected five-core family.
const oddCoreMiddleRows = Array.from({ length: 56 }, (_, page) => {
  const sig = signature(completeWords.get(page) || []);
  return {
    page,
    coreCount: sig.cores.length,
    middle: sig.cores.length % 2
      ? sig.cores[(sig.cores.length - 1) / 2]
      : null,
  };
}).filter((row) => row.coreCount > 0 && row.middle !== null);
assert.deepEqual(
  oddCoreMiddleRows.filter((row) => row.middle === 19).map((row) => row.page),
  [49],
);
assert.deepEqual(
  oddCoreMiddleRows.filter((row) => row.middle === 2).map((row) => row.page),
  [15, 55],
);

// Solved-page positive control. Canonical p57 has the same recursive centers
// as its solved plaintext word segmentation.
const p57 = signature(completeWords.get(57) || []);
assert.deepEqual(p57.cores, [24, 9, 0, 1, 7, 2, 9]);
assert.equal(p57.coreGp0, 52);
const p57Start60 = grid.bytes[p57.coreGp0];
const p57Start59 = bytes59[p57.coreGp0];
assert.equal(p57Start60, 86);
assert.deepEqual(
  { K: advance(grid.bytes, p57Start60, K), q: advance(grid.bytes, p57Start60, q) },
  { K: 115, q: 192 },
);
assert.deepEqual(
  { K: advance(bytes59, p57Start59, K), q: advance(bytes59, p57Start59, q) },
  { K: 148, q: 41 },
);

const gpTokens = corpus.translit
  .map((symbol, value) => ({ symbol, value }))
  .sort((a, b) => b.symbol.length - a.symbol.length);

/** @param {string} word */
function gpValues(word) {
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
    const token = gpTokens.find((candidate) =>
      normalized.startsWith(candidate.symbol, offset));
    assert.ok(token, `unmapped GP token in ${word} at ${offset}`);
    values.push(token.value);
    offset += token.symbol.length;
  }
  return values;
}

/** @param {string} word */
function gpPrime(word) {
  return gpValues(word).reduce((sum, value) => sum + corpus.prime[value], 0);
}

const p57SolvedWords =
  "PARABLE LIKE THE INSTAR TUNNELING TO THE SURFACE WE MUST SHED OUR OWN CIRCUMFERENCES FIND THE DIVINITY WITHIN AND EMERGE"
    .split(/\s+/);
assert.equal(gpPrime("WITHIN"), 115);
assert.deepEqual(p57SolvedWords.filter((word) => gpPrime(word) === 115), ["WITHIN"]);
assert.deepEqual(p57SolvedWords.filter((word) => gpPrime(word) === 148), []);

// The solved instruction phrase itself sources the pointer depth without a DH
// role label: FIND/THE/DIVINITY are even GP-length and shed completely, while
// WITHIN is odd and recursively leaves its center rune value2.
const solvedWordRows = p57SolvedWords.map((word) => {
  const values = gpValues(word);
  return {
    word,
    values,
    center: values.length % 2 ? values[(values.length - 1) / 2] : null,
    prime: gpPrime(word),
  };
});
assert.deepEqual(
  solvedWordRows.filter((row) => row.center !== null).map((row) => row.center),
  p57.cores,
);
const findWithin = solvedWordRows.slice(14, 18);
assert.deepEqual(findWithin.map((row) => [row.word, row.values.length, row.center]), [
  ["FIND", 4, null],
  ["THE", 2, null],
  ["DIVINITY", 8, null],
  ["WITHIN", 5, 2],
]);
assert.equal(findWithin.reduce((sum, row) => sum + (row.center ?? 0), 0), 2);

// Charge every surviving odd p57 word as its own source-local pointer depth.
// WITHIN is the sole base60 self-check where the endpoint address equals that
// word's canonical GP-prime sum; base59 has no self-check.
const oddWordDepths = solvedWordRows
  .filter((row) => row.center !== null)
  .map((row) => ({
    word: row.word,
    center: row.center,
    prime: row.prime,
    endpoint60: advance(grid.bytes, p57Start60, row.center),
    endpoint59: advance(bytes59, p57Start59, row.center),
  }));
assert.deepEqual(
  oddWordDepths.filter((row) => row.endpoint60 === row.prime).map((row) => row.word),
  ["WITHIN"],
);
assert.deepEqual(
  oddWordDepths.filter((row) => row.endpoint59 === row.prime).map((row) => row.word),
  [],
);
assert.equal(tokens[115], "47");

// Freeze a small natural descriptor family for the whole-page recursive-core
// object before using the WITHIN self-check. Only raw center-sum + base60
// reaches GP-prime(WITHIN)=115 under the source-local depth2.
const p57CoreProduct29 = p57.cores.reduce((product, value) => (product * value) % 29, 1);
const p57CorePrimeSum = p57.cores.reduce(
  (sum, value) => sum + corpus.prime[value],
  0,
);
const p57CoreDescriptors = [
  ["count", p57.cores.length],
  ["raw_sum", p57.coreGp0],
  ["sum_mod29", p57.coreGp0 % 29],
  ["product_mod29", p57CoreProduct29],
  ["prime_sum", p57CorePrimeSum],
];
assert.deepEqual(p57CoreDescriptors, [
  ["count", 7],
  ["raw_sum", 52],
  ["sum_mod29", 23],
  ["product_mod29", 0],
  ["prime_sum", 184],
]);

const descriptorRadixRows = [];
for (const [name, address] of p57CoreDescriptors) {
  for (const [radix, map] of [["base60", grid.bytes], ["base59", bytes59]]) {
    const start = map[address];
    descriptorRadixRows.push({
      name,
      radix,
      address,
      start,
      endpoint: advance(map, start, 2),
    });
  }
}
assert.deepEqual(
  descriptorRadixRows
    .filter((row) => row.endpoint === gpPrime("WITHIN"))
    .map((row) => [row.name, row.radix, row.address]),
  [["raw_sum", "base60", 52]],
);

// Held-out unknown-page test: under the now-frozen p57 rule, ask whether a
// page's depth2 endpoint equals the GP-prime value of any solved p57 word.
// P49 is the sole base60 hit; base59 has none.
const p57PrimeWords = new Map();
for (const word of p57SolvedWords) {
  const prime = gpPrime(word);
  if (!p57PrimeWords.has(prime)) p57PrimeWords.set(prime, []);
  p57PrimeWords.get(prime).push(word);
}
const heldOut60 = eligible
  .filter((row) => p57PrimeWords.has(row.base60.K))
  .map((row) => ({
    page: row.page,
    endpoint: row.base60.K,
    words: p57PrimeWords.get(row.base60.K),
  }));
const heldOut59 = eligible
  .filter((row) => p57PrimeWords.has(row.base59.K))
  .map((row) => ({
    page: row.page,
    endpoint: row.base59.K,
    words: p57PrimeWords.get(row.base59.K),
  }));
assert.deepEqual(heldOut60, [
  { page: 49, endpoint: 115, words: ["WITHIN"] },
]);
assert.deepEqual(heldOut59, []);

// Among all addressable physical p0-p57 rune-bearing page-core objects, p49/p57 are the
// only duplicated base60 (K,q) endpoint pair. Base59 has no duplicate pair.
const extendedRows = [];
for (let page = 0; page <= 57; page += 1) {
  const sig = signature(completeWords.get(page) || []);
  if (!sig.cores.length || sig.coreGp0 >= 256) continue;
  const s60 = grid.bytes[sig.coreGp0];
  const s59 = bytes59[sig.coreGp0];
  extendedRows.push({
    page,
    pair60: [advance(grid.bytes, s60, K), advance(grid.bytes, s60, q)],
    pair59: [advance(bytes59, s59, K), advance(bytes59, s59, q)],
  });
}
assert.equal(extendedRows.length, 13);

/** @param {"pair60"|"pair59"} key */
function duplicateEndpointPairs(key) {
  const buckets = new Map();
  for (const row of extendedRows) {
    const signatureKey = row[key].join(",");
    if (!buckets.has(signatureKey)) buckets.set(signatureKey, []);
    buckets.get(signatureKey).push(row.page);
  }
  return [...buckets.entries()]
    .filter(([, pages]) => pages.length > 1)
    .map(([pair, pages]) => ({ pair, pages }));
}
assert.deepEqual(duplicateEndpointPairs("pair60"), [
  { pair: "115,192", pages: [49, 57] },
]);
assert.deepEqual(duplicateEndpointPairs("pair59"), []);

// Broader role-family audit. This explicitly records the extra hits that
// appear if the p55-local K/q selectors are discarded and arbitrary known
// DH-state depths are scanned.
const stateDepths = {
  K: 2,
  e: 3,
  q: 4,
  g: 5,
  a: 6,
  A: 8,
  b: 15,
  B: 19,
  p: 23,
};
const broadHits = [];

for (let page = 0; page <= 55; page += 1) {
  const sig = signature(completeWords.get(page) || []);
  if (sig.coreGp0 >= 256) continue;
  const start = grid.bytes[sig.coreGp0];

  for (const [leftRole, leftDepth] of Object.entries(stateDepths)) {
    for (const [rightRole, rightDepth] of Object.entries(stateDepths)) {
      if (leftRole === rightRole) continue;
      if (
        advance(grid.bytes, start, leftDepth) === 46 &&
        advance(grid.bytes, start, rightDepth) === 47
      ) {
        broadHits.push({ page, leftRole, leftDepth, rightRole, rightDepth });
      }
    }
  }
}

assert.deepEqual(broadHits, [
  { page: 7, leftRole: "q", leftDepth: 4, rightRole: "a", rightDepth: 6 },
  { page: 55, leftRole: "K", leftDepth: 2, rightRole: "q", rightDepth: 4 },
  { page: 55, leftRole: "K", leftDepth: 2, rightRole: "b", rightDepth: 15 },
]);

console.log(JSON.stringify({
  classification: "source-constrained dual-radix navigation cross-lock; no plaintext",
  p55: {
    cores: p55.cores,
    coreGp0: p55.coreGp0,
    localDepths: { K, q },
    footer,
    h6,
    p50Cell38: tokens[38],
    base59RoadStart: start59,
    base60MapStart: start60,
    base59RoadEndpoints: road59,
    base60MapEndpoints: map60,
  },
  census: {
    eligibleRunePageCoreSums: eligible.length,
    exactBase60KqPages: [55],
    exactBase59KqPages: [],
    fiveCorePages: [49, 55],
    secondaryConsecutiveAddressHits: consecutiveAddressHits,
    globalConsecutiveStarts60,
    globalConsecutiveStarts59,
    fiveCoreStateRelay: {
      rows: fiveCoreRows,
      historicalRoles: ["B", "K"],
      historicalValues: [19, 2],
      uniqueUnknownMiddle19Page: 49,
      middle2Pages: [15, 55],
    },
    sourceTypedDepth5CoreLinks: {
      base60: depth5CoreLinks60,
      base59: depth5CoreLinks59,
      p55Orbit: {
        depth4Address: advance(grid.bytes, start60, 4),
        depth5P49CoreSum: advance(grid.bytes, start60, 5),
        depth6P49MapStart: advance(grid.bytes, start60, 6),
        depth8WithinNode: advance(grid.bytes, start60, 8),
      },
    },
    solvedP57Control: {
      coreGp0: p57.coreGp0,
      base60Endpoints: [115, 192],
      base59Endpoints: [148, 41],
      gpPrimeWithin: gpPrime("WITHIN"),
      duplicateBase60PairPages: [49, 57],
      sourceLocalDepthPhrase: "FIND THE DIVINITY WITHIN -> 2",
      uniqueSelfCheckingOddWord: "WITHIN",
      receiverToken: tokens[115],
      descriptorRadixSelfCheck: ["raw_sum", "base60", 52],
      heldOutUnknownBase60WordHit: heldOut60,
      heldOutUnknownBase59WordHits: heldOut59,
      runeBearingExtendedPageCount: extendedRows.length,
    },
    broadStateDepthHits: broadHits,
  },
}, null, 2));
