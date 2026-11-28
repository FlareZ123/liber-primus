"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const grid = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-grid-256.json"), "utf8"),
);
const signed = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
);

const clear = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .slice(signed.indexOf("Hello."));
const allWords = clear
  .split(/[^A-Za-z0-9]+/u)
  .filter((token) => /^[A-Za-z]+$/u.test(token))
  .map((word) => word.toUpperCase());
assert.equal(allWords.length, 43);

// Source-selected 29-word body core: THE ... DIRECTION, human ordinals 1..29.
const body = allWords.slice(1, 30);
assert.equal(body.length, 29);
assert.equal(body[14], "WORDS");     // ordinal15
assert.equal(body[17], "MAP");       // ordinal18
assert.equal(body[24], "THEIR");     // ordinal25
assert.equal(body[26], "ARE");       // ordinal27
assert.equal(body[28], "DIRECTION"); // ordinal29

const mod = (x) => ((x % 29) + 29) % 29;
function descriptor(values) {
  return [
    mod(values.reduce((sum, value) => sum + value, 0)),
    values.reduce((product, value) => mod(product * value), 1),
  ];
}

// Reconstruct the p47 terminal K-layer transition.
const page47 = corpus.pages.find((page) => page.page === 47);
assert(page47);
const rectangle = page47.indices.slice(38, 212);
assert.equal(rectangle.length, 174);
const rows = Array.from(
  { length: 29 },
  (_, row) => rectangle.slice(row * 6, row * 6 + 6),
);
const kDescriptor = rows.map((row) => descriptor(row.slice(2, -2)));

assert.deepEqual(kDescriptor[28], [8,9]);
assert.deepEqual(kDescriptor[8], [28,18]);
assert.deepEqual(kDescriptor[9], [1,18]);

const common = kDescriptor[8].filter((value) => kDescriptor[9].includes(value));
assert.deepEqual(common, [18]);
assert.equal(body[18 - 1], "MAP");

// Canonical p50 successor: zero-based table address, decoded byte as next integer.
// Charge all human ordinals1..29 and retain only successors that remain in1..29.
function inCoreEdges(addressOrigin) {
  const out = [];
  for (let ordinal = 1; ordinal <= 29; ordinal += 1) {
    const address = addressOrigin === "zero" ? ordinal : ordinal - 1;
    const value = grid.bytes[address];
    if (value < 1 || value > 29) continue;
    out.push({
      ordinal,
      word: body[ordinal - 1],
      address,
      value,
      toWord: body[value - 1],
      backwardGap: ordinal - value,
      phrase:
        value <= ordinal
          ? body.slice(value - 1, ordinal).join(" ")
          : null,
    });
  }
  return out;
}

const zero = inCoreEdges("zero");
const one = inCoreEdges("one");

assert.deepEqual(
  zero.map((edge) => [edge.ordinal,edge.value,edge.backwardGap]),
  [[13,4,9],[18,15,3],[27,25,2]],
);
assert.deepEqual(
  zero.map((edge) => edge.phrase),
  [
    "EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY",
    "WORDS ARE THE MAP",
    "THEIR NUMBERS ARE",
  ],
);
assert.deepEqual(
  one.map((edge) => [edge.ordinal,edge.value,edge.backwardGap]),
  [[14,4,10],[19,15,4],[28,25,3]],
);

// The p47-selected invariant MAP ordinal is exactly the unique e=3
// zero-address in-core edge and closes the signed clause WORDS ARE THE MAP.
const mapEdge = zero.find((edge) => edge.ordinal === 18);
assert.deepEqual(mapEdge, {
  ordinal:18,
  word:"MAP",
  address:18,
  value:15,
  toWord:"WORDS",
  backwardGap:3,
  phrase:"WORDS ARE THE MAP",
});
assert.equal(mapEdge.backwardGap, 3); // e

// A second exact metalinguistic edge carries K=2.
const numbersEdge = zero.find((edge) => edge.ordinal === 27);
assert.equal(numbersEdge.phrase, "THEIR NUMBERS ARE");
assert.equal(numbersEdge.backwardGap, 2); // K

// The third in-core edge has gap g+q=9.
const wayEdge = zero.find((edge) => edge.ordinal === 13);
assert.equal(wayEdge.backwardGap, 9);

// Printed tokens have leading zero, so these three edge values are invariant
// under the live base59/base60 digit-radix ambiguity.
assert.deepEqual(
  [13,18,27].map((index) => grid.pages[0].tokens[index]),
  ["04","0F","0P"],
);

console.log(JSON.stringify({
  status:"PASS",
  p47Terminal: {
    terminalK:kDescriptor[28],
    destinations:{row8:kDescriptor[8],row9:kDescriptor[9]},
    invariant:[18,"MAP"],
  },
  signedBodyCore: {
    ordinals: body.map((word,index)=>[index+1,word]),
  },
  p50ZeroAddressInCoreEdges: zero,
  stateGaps: {
    way_to_empty:[9,"g+q"],
    map_to_words:[3,"e"],
    are_to_their:[2,"K"],
  },
  oneAddressRival: one,
  radixInvariantTokens:[13,18,27].map((index)=>[index,grid.pages[0].tokens[index],grid.bytes[index]]),
}, null, 2));
