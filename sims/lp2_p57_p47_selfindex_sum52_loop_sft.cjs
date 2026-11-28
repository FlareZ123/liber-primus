"use strict";

/**
 * SFT: solved-p57 MAP opcode -> literal47 -> p47/group47 receiving-sum52 loop.
 *
 * Run:
 *   node sims/lp2_p57_p47_selfindex_sum52_loop_sft.cjs
 *
 * Original-source navigation/framing test. No unknown plaintext is decoded.
 */

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");

/** @param {string} relative */
function read(relative) {
  return fs.readFileSync(path.join(ROOT, relative), "utf8");
}

const raw = read("resources/lp2-transcription.txt").replace(/\r/g, "");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const physicalParts = raw.split(/^\s*%\s*$/m);
const tokens = grid.pages.flatMap((page) => page.tokens);
assert.equal(tokens.length, 256);

/** @param {number} page */
function physicalPart(page) {
  return physicalParts[page <= 49 ? page : page - 1] || "";
}

/**
 * @typedef {{line:number, offset:number, value:number}} Site
 * @typedef {{start:number, sites:Site[]}} Group
 */

/** @param {number} page @returns {Group[]} */
function pageGroups(page) {
  const block = physicalPart(page);
  /** @type {Group[]} */
  const groups = [];
  /** @type {Group | null} */
  let current = null;
  let line = 1;
  let offset = 0;

  function finish() {
    if (current) groups.push(current);
    current = null;
  }

  for (const character of block) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      if (!current) current = { start: offset, sites: [] };
      current.sites.push({ line, offset, value });
      offset += 1;
    } else if (character === "/") {
      line += 1;
    } else if (/\s/u.test(character)) {
      // Printed whitespace/line wrapping remains inside the current group.
    } else {
      finish();
    }
  }
  finish();
  return groups;
}

/**
 * Return the final printed-line fragment of a line-spanning group.
 * @param {Group} group
 */
function receivingFragment(group) {
  const finalLine = group.sites[group.sites.length - 1].line;
  return group.sites.filter((site) => site.line === finalLine).map((site) => site.value);
}

/** @param {number[]} values */
function rawSum(values) {
  return values.reduce((sum, value) => sum + value, 0);
}

/** @param {number[]} map @param {number} start @param {number} depth */
function advance(map, start, depth) {
  let address = start;
  for (let step = 0; step < depth; step += 1) {
    assert.ok(address >= 0 && address < 256, `pointer left p50 at ${address}`);
    address = map[address];
  }
  return address;
}

// Freeze the solved-p57 side from source text.
const gpTokens = corpus.translit
  .map((symbol, value) => ({ symbol, value }))
  .sort((left, right) => right.symbol.length - left.symbol.length);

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
    const token = gpTokens.find((candidate) => normalized.startsWith(candidate.symbol, offset));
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

const p57Words =
  "PARABLE LIKE THE INSTAR TUNNELING TO THE SURFACE WE MUST SHED OUR OWN CIRCUMFERENCES FIND THE DIVINITY WITHIN AND EMERGE"
    .split(/\s+/);
const p57Centers = p57Words
  .map(gpValues)
  .filter((values) => values.length % 2 === 1)
  .map((values) => values[(values.length - 1) / 2]);
assert.deepEqual(p57Centers, [24, 9, 0, 1, 7, 2, 9]);
const p57CoreSum = rawSum(p57Centers);
assert.equal(p57CoreSum, 52);

const findWithin = ["FIND", "THE", "DIVINITY", "WITHIN"].map((word) => ({
  word,
  values: gpValues(word),
}));
assert.deepEqual(findWithin.map((row) => row.values.length), [4, 2, 8, 5]);
const sourceDepth = findWithin
  .filter((row) => row.values.length % 2 === 1)
  .map((row) => row.values[(row.values.length - 1) / 2]);
assert.deepEqual(sourceDepth, [2]);

const mapStart = grid.bytes[p57CoreSum];
assert.equal(mapStart, 86);
const withinAddress = advance(grid.bytes, mapStart, sourceDepth[0]);
assert.equal(withinAddress, 115);
assert.equal(gpPrime("WITHIN"), withinAddress);
assert.equal(tokens[withinAddress], "47");

// Literal47 selects physical p47 and the existing self-index receiver group47.
const p47Groups = pageGroups(47);
assert.ok(p47Groups.length >= 47);
const group47 = p47Groups[46];
const fullValues = group47.sites.map((site) => site.value);
assert.deepEqual(fullValues, [19, 1, 10, 27, 11, 3]);
assert.deepEqual(group47.sites.map((site) => site.line), [9, 10, 10, 10, 10, 10]);

const full47Sum29 = rawSum(fullValues) % 29;
const full47Product29 = fullValues.reduce(
  (product, value) => (product * value) % 29,
  1,
);
assert.deepEqual(
  {
    length: fullValues.length,
    sum29: full47Sum29,
    product29: full47Product29,
    first: fullValues[0],
    last: fullValues[fullValues.length - 1],
  },
  {
    length: 6,
    sum29: 13,
    product29: 17,
    first: 19,
    last: 3,
  },
);

const receive47 = receivingFragment(group47);
assert.deepEqual(receive47, [1, 10, 27, 11, 3]);
assert.equal(receive47.length, 5);
assert.equal(rawSum(receive47), p57CoreSum);
const receive47Sum29 = rawSum(receive47) % 29;
const receive47Product29 = receive47.reduce(
  (product, value) => (product * value) % 29,
  1,
);
const receive47Center = receive47[(receive47.length - 1) / 2];
assert.equal(receive47Sum29, 23);
assert.equal(receive47Product29, 7);
assert.equal(receive47Center, 27);

// Independently established DH state values supply a compact descriptor
// interpretation without changing the source object.
const dh = { p: 23, g: 5, K: 2, B: 19, a: 6, e: 3 };
assert.equal(fullValues.length, dh.a);
assert.equal(full47Sum29, (15 - dh.K) % 29);
assert.equal(full47Product29, (29 - (dh.a * dh.K) % 29) % 29);
assert.equal(fullValues[0], dh.B);
assert.equal(fullValues[fullValues.length - 1], dh.e);
assert.equal(receive47.length, dh.g);
assert.equal(receive47Sum29, dh.p);
assert.equal(receive47Product29, (dh.g + dh.K) % 29);
assert.equal(receive47Center, (29 - dh.K) % 29);

// Standard arithmetic from the independently authenticated 2013 state
// reconstructs the two remaining core coordinates without another source read.
const reconstructedBPrivate = 15; // e^-1 mod (p-1): 3^-1 mod22
assert.equal((dh.e * reconstructedBPrivate) % (dh.p - 1), 1);
const reconstructedA = 8; // g^a mod p = 5^6 mod23
assert.equal((dh.g ** dh.a) % dh.p, reconstructedA);
assert.equal((dh.B ** dh.a) % dh.p, dh.K);
assert.equal((reconstructedBPrivate - dh.K) % 29, full47Sum29);
assert.equal((29 - (dh.a * dh.K) % 29) % 29, full47Product29);

// Under the authenticated numbers-as-direction reading, recursive SHED of the
// source-fixed receiving fragment therefore points to physical p27. The exact
// p27 state marker selected by the existing p8 route has one held-out copy at
// the terminal p55 footer.
const p27 = corpus.pages.find((page) => page.page === 27);
const p55 = corpus.pages.find((page) => page.page === 55);
assert.ok(p27 && p55);
const p27Marker = p27.indices.slice(28, 34);
const p55Marker = p55.indices.slice(-6);
assert.deepEqual(p27Marker, [23, 11, 1, 17, 18, 10]);
assert.deepEqual(p55Marker, p27Marker);

// The isolated one-rune prefix is M=19. Its GP-prime weight closes the full
// group exactly: prime(19)=71=19+52. Within the 29-symbol alphabet, 19 is the
// unique raw value whose prime-weight excess equals the solved-p57 target52.
const prefix47 = group47.sites
  .filter((site) => site.line < group47.sites[group47.sites.length - 1].line)
  .map((site) => site.value);
assert.deepEqual(prefix47, [19]);
assert.equal(prefix47[0], dh.B);
assert.equal(corpus.translit[19], "M");
assert.equal(corpus.prime[19], 71);
assert.equal(rawSum(fullValues), 71);
assert.equal(corpus.prime[19] - 19, p57CoreSum);
assert.deepEqual(
  corpus.prime
    .map((prime, value) => ({ value, prime, difference: prime - value }))
    .filter((row) => row.difference === p57CoreSum)
    .map((row) => row.value),
  [19],
);

// Exhaust all line-spanning groups and the narrower self-indexed family.
const spanning = [];
const selfIndexed = [];
for (let page = 0; page <= 55; page += 1) {
  if (page === 50) continue;
  const groups = pageGroups(page);

  for (let index = 0; index < groups.length; index += 1) {
    const group = groups[index];
    const firstLine = group.sites[0].line;
    const lastLine = group.sites[group.sites.length - 1].line;
    if (lastLine <= firstLine) continue;

    const receiving = receivingFragment(group);
    const finalLine = group.sites[group.sites.length - 1].line;
    const prefix = group.sites
      .filter((site) => site.line < finalLine)
      .map((site) => site.value);
    const full = group.sites.map((site) => site.value);
    const row = {
      page,
      group: index + 1,
      split: [prefix.length, receiving.length],
      prefix,
      receiving,
      sum: rawSum(receiving),
      fullSum: rawSum(full),
    };
    spanning.push(row);
    if (index + 1 === page) selfIndexed.push(row);
  }
}

assert.equal(spanning.length, 388);
assert.deepEqual(
  spanning.filter((row) => row.sum === p57CoreSum).map((row) => [row.page, row.group, row.split]),
  [
    [17, 13, [4, 2]],
    [20, 24, [1, 3]],
    [37, 8, [4, 2]],
    [41, 12, [2, 4]],
    [42, 38, [1, 4]],
    [47, 47, [1, 5]],
  ],
);
assert.deepEqual(
  spanning
    .filter((row) => row.receiving.length === 5 && row.sum === p57CoreSum)
    .map((row) => [row.page, row.group]),
  [[47, 47]],
);

// Full-group descriptor charge across every page-local group. The already
// selected p47/group47 object is the unique exact packet across all 2,928.
const allGroupPackets = [];
for (let page = 0; page <= 55; page += 1) {
  if (page === 50) continue;
  for (const [index, group] of pageGroups(page).entries()) {
    const values = group.sites.map((site) => site.value);
    allGroupPackets.push({
      page,
      group: index + 1,
      length: values.length,
      sum29: rawSum(values) % 29,
      product29: values.reduce((product, value) => (product * value) % 29, 1),
      first: values[0],
      last: values[values.length - 1],
    });
  }
}
assert.equal(allGroupPackets.length, 2928);
assert.deepEqual(
  allGroupPackets
    .filter((row) =>
      row.length === dh.a
      && row.sum29 === (reconstructedBPrivate - dh.K) % 29
      && row.product29 === (29 - (dh.a * dh.K) % 29) % 29
      && row.first === dh.B
      && row.last === dh.e)
    .map((row) => [row.page, row.group]),
  [[47, 47]],
);
assert.equal(
  allGroupPackets.filter((row) => row.length === dh.a).length,
  252,
);
assert.equal(
  allGroupPackets.filter((row) =>
    row.length === dh.a
    && row.sum29 === (reconstructedBPrivate - dh.K) % 29).length,
  9,
);
assert.equal(
  allGroupPackets.filter((row) =>
    row.length === dh.a
    && row.sum29 === (reconstructedBPrivate - dh.K) % 29
    && row.product29 === (29 - (dh.a * dh.K) % 29) % 29).length,
  1,
);
assert.equal(
  allGroupPackets.filter((row) =>
    row.length === dh.a
    && row.first === dh.B
    && row.last === dh.e).length,
  1,
);

const fiveRuneReceiving = spanning
  .filter((row) => row.receiving.length === 5)
  .map((row) => ({
    page: row.page,
    group: row.group,
    sum29: row.sum % 29,
    product29: row.receiving.reduce(
      (product, value) => (product * value) % 29,
      1,
    ),
    center: row.receiving[2],
  }));
assert.equal(fiveRuneReceiving.length, 41);
assert.deepEqual(
  fiveRuneReceiving.filter((row) => row.sum29 === dh.p)
    .map((row) => [row.page, row.group]),
  [[47, 47]],
);
assert.deepEqual(
  fiveRuneReceiving
    .filter((row) =>
      row.sum29 === dh.p
      && row.product29 === (dh.g + dh.K) % 29
      && row.center === (29 - dh.K) % 29)
    .map((row) => [row.page, row.group]),
  [[47, 47]],
);

// Complete five-rune groups provide an orthogonal framing control: none match
// the p47 receiving packet's (sum,product,center) descriptor.
const completeFive = [];
for (let page = 0; page <= 55; page += 1) {
  if (page === 50) continue;
  for (const [index, group] of pageGroups(page).entries()) {
    const lines = new Set(group.sites.map((site) => site.line));
    if (lines.size !== 1 || group.sites.length !== 5) continue;
    const values = group.sites.map((site) => site.value);
    completeFive.push({
      page,
      group: index + 1,
      sum29: rawSum(values) % 29,
      product29: values.reduce((product, value) => (product * value) % 29, 1),
      center: values[2],
    });
  }
}
assert.equal(completeFive.length, 277);
assert.deepEqual(
  completeFive.filter((row) =>
    row.sum29 === dh.p
    && row.product29 === (dh.g + dh.K) % 29
    && row.center === (29 - dh.K) % 29),
  [],
);
assert.deepEqual(
  selfIndexed.map((row) => [row.page, row.group, row.split, row.sum]),
  [
    [15, 15, [1, 2], 26],
    [18, 18, [5, 4], 71],
    [33, 33, [1, 2], 22],
    [36, 36, [1, 2], 8],
    [39, 39, [5, 2], 37],
    [40, 40, [2, 2], 25],
    [43, 43, [3, 5], 45],
    [46, 46, [2, 3], 39],
    [47, 47, [1, 5], 52],
  ],
);
assert.deepEqual(
  selfIndexed.filter((row) => row.sum === p57CoreSum).map((row) => [row.page, row.group]),
  [[47, 47]],
);

// Prime-closure control over every line-spanning group whose prefix is a
// single rune. Only two of 104 close full raw sum to GP-prime(prefix), and
// p47/group47 is the sole self-indexed member.
const oneRunePrefix = spanning.filter((row) => row.prefix.length === 1);
assert.equal(oneRunePrefix.length, 104);
const primeClosures = oneRunePrefix
  .filter((row) => row.fullSum === corpus.prime[row.prefix[0]])
  .map((row) => ({
    page: row.page,
    group: row.group,
    selfIndexed: row.page === row.group,
    prefix: row.prefix[0],
    prime: corpus.prime[row.prefix[0]],
    receivingLength: row.receiving.length,
    receivingSum: row.sum,
  }));
assert.deepEqual(primeClosures, [
  {
    page: 42,
    group: 54,
    selfIndexed: false,
    prefix: 12,
    prime: 41,
    receivingLength: 2,
    receivingSum: 29,
  },
  {
    page: 47,
    group: 47,
    selfIndexed: true,
    prefix: 19,
    prime: 71,
    receivingLength: 5,
    receivingSum: 52,
  },
]);

console.log(JSON.stringify({
  classification: "source-fixed p57->p47 self-indexed navigation checksum loop; no plaintext",
  solvedP57: {
    recursiveCenters: p57Centers,
    coreSum: p57CoreSum,
    sourceLocalDepth: sourceDepth[0],
    mapStart,
    withinAddress,
    withinPrime: gpPrime("WITHIN"),
    literalReceiver: tokens[withinAddress],
  },
  p47Receiver: {
    group: 47,
    fullValues,
    split: [1, 5],
    receiving: receive47,
    receivingSum: rawSum(receive47),
    fullStateDescriptor: {
      length: fullValues.length,
      sum29: full47Sum29,
      product29: full47Product29,
      first: fullValues[0],
      last: fullValues[fullValues.length - 1],
      roles: ["a", "b-K", "-aK", "B", "e"],
      reconstructed: {
        b: reconstructedBPrivate,
        A: reconstructedA,
        KFromBa: (dh.B ** dh.a) % dh.p,
      },
    },
    stateDescriptor: {
      length: receive47.length,
      sum29: receive47Sum29,
      product29: receive47Product29,
      center: receive47Center,
      roles: ["g", "p", "g+K", "-K"],
    },
    isolatedPrefixRole: "B",
    shedCenterDirection: receive47Center,
    p27Marker,
    p55Marker,
    isolatedPrefix: prefix47,
    fullRawSum: rawSum(fullValues),
    prefixPrime: corpus.prime[prefix47[0]],
    uniquePrimeDifferencePreimage: 19,
  },
  census: {
    spanningGroups: spanning.length,
    receivingSum52Count: spanning.filter((row) => row.sum === p57CoreSum).length,
    receivingLen5Sum52: [[47, 47]],
    fiveRuneReceivingFragments: fiveRuneReceiving.length,
    uniqueFiveRuneSumP: [[47, 47]],
    completeFiveRuneGroups: completeFive.length,
    completeFivePacketMatches: [],
    allPageLocalGroups: allGroupPackets.length,
    uniqueFullStatePacket: [[47, 47]],
    sixRuneGroups: allGroupPackets.filter((row) => row.length === dh.a).length,
    selfIndexedSpanningGroups: selfIndexed.length,
    selfIndexedReceivingSum52: [[47, 47]],
    oneRunePrefixGroups: oneRunePrefix.length,
    primeClosures,
  },
}, null, 2));
