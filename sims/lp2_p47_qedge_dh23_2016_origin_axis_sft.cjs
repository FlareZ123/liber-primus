#!/usr/bin/env node
"use strict";

/**
 * SFT: independently selected p47 Q/ROAD packet fixes the 2016 word-register
 * origin for its canonical 1..8 DH-state axis.
 *
 * Upstream selection does not use the floral 3/2/5 interpretation:
 * solved p57 selects physical p47; the frozen Q/ROAD grammar selects the
 * p47:38->42 black edge; ordinary descriptors plus pre-existing g=q+1
 * reconstruct DH23.
 *
 * Run:
 *   node sims/lp2_p47_qedge_dh23_2016_origin_axis_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const signed = fs.readFileSync(
  path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"),
  "utf8",
).replace(/\r/g, "");

const MOD = 29;
const mod = (value) => ((value % MOD) + MOD) % MOD;
const p47 = corpus.pages.find((page) => page.page === 47).indices;

// Frozen p47 Q/ROAD edge, independently selected upstream.
const X = p47.slice(38, 42);
const Y = p47.slice(42, 44);
assert.deepEqual(X, [1, 3, 15, 4]);
assert.deepEqual(Y, [7, 25]);

const sum29 = (values) => mod(values.reduce((sum, value) => sum + value, 0));
const product29 = (values) => values.reduce((product, value) => mod(product * value), 1);

const q = X.length;
const p = sum29(X);
const a = product29(X);
const e = sum29(Y);
const b = X[2];
const K = Y.length;
const g = q + 1; // pre-existing project state relation

assert.equal(X[0], 1);
assert.equal(X[3], q);
assert.equal(X[1], e);
assert.equal(product29(Y), 1);
assert.equal(mod(e * b, p - 1), 1);

function powMod(base, exponent, modulus) {
  let out = 1 % modulus;
  while (exponent > 0) {
    if (exponent & 1) out = (out * base) % modulus;
    base = (base * base) % modulus;
    exponent = Math.floor(exponent / 2);
  }
  return out;
}

const A = powMod(g, a, p);
const B = powMod(g, b, p);
assert.equal(powMod(A, b, p), K);
assert.equal(powMod(B, a, p), K);
assert.deepEqual({ p, g, a, b, A, B, K, e, q }, {
  p: 23, g: 5, a: 6, b: 15, A: 8, B: 19, K: 2, e: 3, q: 4,
});

// Canonical low-valued axis. u and t are the simplest already-used state
// expressions that fill the two missing integers around the direct fields.
const u = mod(q - e);
const t = mod(g + K);
const axis = [u, K, e, q, g, a, t, A];
assert.deepEqual(axis, [1, 2, 3, 4, 5, 6, 7, 8]);

// Established alphabetic tokenization of the clear-signed 2016 body.
// Numeric 3301 and hexadecimal key ID are identifiers, not alphabetic words.
let body = signed.split("-----BEGIN PGP SIGNATURE-----")[0];
body = body.slice(body.indexOf("\n\n") + 2).replace(/\b7A35090F\b/g, "");

const tokenRe = /[A-Za-z]+|[.!?]/g;
const words = [];
const sentences = [];
let sentenceStart = 0;
let match;
while ((match = tokenRe.exec(body))) {
  if (/^[A-Za-z]+$/.test(match[0])) {
    words.push(match[0].toUpperCase());
  } else if (words.length > sentenceStart) {
    sentences.push({
      start: sentenceStart,
      end: words.length,
      length: words.length - sentenceStart,
      words: words.slice(sentenceStart),
    });
    sentenceStart = words.length;
  }
}
assert.equal(words.length, 43);

const eightWordSentences = sentences.filter((sentence) => sentence.length === 8);
assert.deepEqual(
  eightWordSentences.map((sentence) => [sentence.start, sentence.end]),
  [[1, 9]],
);

const zeroBased = axis.map((index) => words[index]);
const oneBased = axis.map((ordinal) => words[ordinal - 1]);
assert.deepEqual(zeroBased, [
  "THE", "PATH", "LIES", "EMPTY",
  "EPIPHANY", "SEEKS", "THE", "DEVOTED",
]);
assert.deepEqual(oneBased, [
  "HELLO", "THE", "PATH", "LIES",
  "EMPTY", "EPIPHANY", "SEEKS", "THE",
]);

const exactSentence = (start, end) =>
  sentences.some((sentence) => sentence.start === start && sentence.end === end);
assert.equal(exactSentence(1, 9), true);
assert.equal(exactSentence(0, 8), false);

console.log(JSON.stringify({
  schema: "lp2-p47-qedge-dh23-2016-origin-axis-v1",
  classification:
    "source-specific 2016 word-index-origin selector from independently selected p47 Q/ROAD state packet; no body plaintext",
  p47Packet: { X, Y },
  state: { p, g, a, b, A, B, K, e, q, u, t },
  axis,
  signedSource: {
    alphabeticWords: words.length,
    sentenceSpans: sentences.map((sentence) => ({
      start: sentence.start,
      end: sentence.end,
      length: sentence.length,
      text: sentence.words.join(" "),
    })),
    eightWordSentenceCount: eightWordSentences.length,
  },
  conventions: {
    zeroBased: {
      indices: axis,
      text: zeroBased.join(" "),
      exactSentence: exactSentence(1, 9),
    },
    oneBased: {
      ordinals: axis,
      zeroIndices: axis.map((value) => value - 1),
      text: oneBased.join(" "),
      exactSentence: exactSentence(0, 8),
    },
  },
  decision:
    "For the independently selected p47 DH23 state axis, authenticated 2016 punctuation selects zero-based word addressing: indices1..8 are exactly the source's unique eight-word sentence. This is source-specific origin evidence, not a universal indexing rule or body cipher.",
}, null, 2));
console.log("SFT PASS: p47 Q-edge DH23 axis 1..8 -> unique eight-word 2016 sentence at zero origin");
