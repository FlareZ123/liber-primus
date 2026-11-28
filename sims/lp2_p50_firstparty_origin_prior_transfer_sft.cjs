#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r/g, "");

const history = read("im-results/cicada-organizer-bookcode-consumption-convention-gate.md");
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const p27 = read("im-results/lp2-p27-red13-dh-radix-transducer.md");

// Freeze the pre-2016 human textual-coordinate precedent before using p50.
// These are independently reproduced successful organizer book-code controls.
assert.match(history, /use one-based verse and character indices/i);
assert.match(history, /One-based paragraph:sentence:word:letter extraction/i);
assert.match(history, /line i \(one-based, with spaces\)/i);

const body = signed
  .split("Hash: SHA1\n\n")[1]
  .split("\n\n-----BEGIN PGP SIGNATURE-----")[0];
const allWords = body.match(/[A-Za-z]+/g).map((w) => w.toUpperCase());
const openPgpIndex = allWords.indexOf("OPENPGP");
assert.ok(openPgpIndex >= 0, "signed clue must contain OPENPGP");
const words = allWords.slice(0, openPgpIndex + 1);
assert.equal(words.length, 43);

// Historical human-coordinate prior: one-based word numbering.
assert.equal(words[23], "ROAD");      // human word 24
assert.equal(words[28], "THE");       // human word 29

// Explicit rival: computing-style zero-origin register.
assert.equal(words[22], "THE");       // index 22
assert.equal(words[23], "ROAD");      // index 23
assert.equal(words[29], "DIRECTION"); // index 29

const tokens = grid.pages.flatMap((p) => p.tokens);
const a60 = grid.alphabet;
const a59 = a60.replace("f", "");
assert.equal(tokens.length, 256);
assert.equal(a60.length, 60);
assert.equal(a59.length, 59);

function decode(token, alphabet) {
  const hi = alphabet.indexOf(token[0]);
  const lo = alphabet.indexOf(token[1]);
  assert.ok(hi >= 0 && lo >= 0);
  return hi * alphabet.length + lo;
}
function walk(alphabet, start, steps) {
  const path = [start];
  let cur = start;
  for (let i = 0; i < steps; i++) {
    cur = decode(tokens[cur], alphabet);
    assert.ok(cur >= 0 && cur < tokens.length);
    path.push(cur);
  }
  return path;
}

const oneBasedRoad = {
  wordOrdinal: 24,
  cell: 195,
  token: tokens[195],
  radix: 60,
};
const zeroOriginRoad = {
  wordIndex: 23,
  cell: 41,
  token: tokens[41],
  radix: 59,
};
assert.equal(oneBasedRoad.token, "1T");
assert.equal(decode(oneBasedRoad.token, a60), 89); // ordinary prime #24
assert.equal(zeroOriginRoad.token, "1O");
assert.equal(decode(zeroOriginRoad.token, a59), 83); // ordinary prime #23

// Independent p27 pointer receiver was established before this origin audit.
assert.match(p27, /exactly one original-table hit:\s*base59 forward at8/i);
assert.match(p27, /endpoint189/i);

const start = 186;
const steps = 8;
const onePath = walk(a60, start, steps);
const zeroPath = walk(a59, start, steps);
assert.deepEqual(onePath, [186, 19, 33, 114, 197, 115, 247, 192, 0]);
assert.deepEqual(zeroPath, [186, 19, 33, 112, 72, 161, 214, 247, 189]);

console.log(JSON.stringify({
  schema: "p50-first-party-origin-prior-transfer-v1",
  historicalPrior: {
    convention: "one-based human textual coordinates",
    controls: [
      "2012 line:character",
      "2013 chapter:verse:character",
      "2014 paragraph:sentence:word:letter",
    ],
  },
  signed2016: {
    oneBased: { roadWord: 24, word29: words[28] },
    zeroOrigin: { roadIndex: 23, index29: words[29] },
  },
  independentP27Holdout: {
    start,
    steps,
    expectedEndpoint: 189,
    historicalPriorOneBased: {
      roadAnchor: oneBasedRoad,
      path: onePath,
      endpoint: onePath.at(-1),
      passes: onePath.at(-1) === 189,
    },
    zeroOriginRival: {
      roadAnchor: zeroOriginRoad,
      path: zeroPath,
      endpoint: zeroPath.at(-1),
      passes: zeroPath.at(-1) === 189,
    },
  },
  decision:
    "NEGATIVE TRANSFER: the strongest pre-2016 human-coordinate precedent is one-based, but applying it unchanged to the p50 ROAD register selects base60 and misses the independently fixed p27 endpoint. The 2016 prose therefore does not inherit a universal organizer index origin; zero-origin remains a local working hypothesis rather than a first-party convention.",
}, null, 2));
