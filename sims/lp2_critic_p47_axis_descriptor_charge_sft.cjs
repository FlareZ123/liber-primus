#!/usr/bin/env node
"use strict";

/**
 * Critic audit for the p47 signed-source origin axis and DH-row descriptor
 * lookup. Uses the repository's original corpus and signed 2016 source.
 *
 * Run: node sims/lp2_critic_p47_axis_descriptor_charge_sft.cjs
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

// Reconstruct the frozen Q/ROAD pair's ordinary descriptor state.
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
const g = q + 1;

function powMod(base, exponent, modulus) {
  let result = 1 % modulus;
  while (exponent > 0) {
    if (exponent & 1) result = (result * base) % modulus;
    base = (base * base) % modulus;
    exponent = Math.floor(exponent / 2);
  }
  return result;
}

const A = powMod(g, a, p);
const B = powMod(g, b, p);
assert.deepEqual({p,g,a,b,A,B,K,e,q}, {
  p:23, g:5, a:6, b:15, A:8, B:19, K:2, e:3, q:4,
});
assert.equal(powMod(A, b, p), K);
assert.equal(powMod(B, a, p), K);
assert.equal(mod(e * b), 16); // 3*15 mod29; DH inverse is checked below.
assert.equal((e * b) % (p - 1), 1);

// The direct fields leave only 1 and 7 absent from the consecutive interval.
const direct = [K,e,q,g,a,A].slice().sort((x,y) => x-y);
assert.deepEqual(direct, [2,3,4,5,6,8]);

const chosenOne = q - e;
const chosenSeven = g + K;
const alternativeOne = a - g;
const alternativeSeven = q + e;
assert.equal(chosenOne, 1);
assert.equal(chosenSeven, 7);
assert.equal(alternativeOne, 1);
assert.equal(alternativeSeven, 7);

const chosenAxis = [chosenOne,K,e,q,g,a,chosenSeven,A];
const alternativeAxis = [alternativeOne,K,e,q,g,a,alternativeSeven,A];
assert.deepEqual(chosenAxis, [1,2,3,4,5,6,7,8]);
assert.deepEqual(alternativeAxis, chosenAxis);

// Parse the same alphabetic word register and sentence punctuation.
let body = signed.split("-----BEGIN PGP SIGNATURE-----")[0];
body = body.slice(body.indexOf("Hello."));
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
  eightWordSentences.map((sentence) => [sentence.start,sentence.end]),
  [[1,9]],
);

const zeroBased = chosenAxis.map((index) => words[index]);
const oneBased = chosenAxis.map((ordinal) => words[ordinal - 1]);
assert.deepEqual(zeroBased, [
  "THE","PATH","LIES","EMPTY","EPIPHANY","SEEKS","THE","DEVOTED",
]);
assert.deepEqual(oneBased, [
  "HELLO","THE","PATH","LIES","EMPTY","EPIPHANY","SEEKS","THE",
]);

// Reproduce the p47 29x6 rectangle and the 42 ordered elementary descriptor
// pairs over the three fixed SHED layers and DH public/shared rows.
const rectangle = p47.slice(38, 212);
assert.equal(rectangle.length, 29 * 6);
const rows = Array.from({length:29}, (_, row) =>
  rectangle.slice(row * 6, row * 6 + 6)
);
const selectedRows = [K,A,B];
const layers = [
  {name:"full", trim:0},
  {name:"q", trim:1},
  {name:"K", trim:2},
];
const features = [
  "length","sum","product","first","last","leftmid","rightmid",
];

function feature(values, name) {
  if (name === "length") return mod(values.length);
  if (name === "sum") return sum29(values);
  if (name === "product") return product29(values);
  if (name === "first") return values[0];
  if (name === "last") return values[values.length - 1];
  if (name === "leftmid") return values[Math.floor((values.length - 1) / 2)];
  if (name === "rightmid") return values[Math.floor(values.length / 2)];
  throw new Error("Unknown feature: " + name);
}

const sourceBigrams = new Set(
  words.slice(0, -1).map((word, index) => word + " " + words[index + 1]),
);
const charges = [];
for (const first of features) {
  for (const second of features) {
    if (first === second) continue;
    const cells = [];
    for (const row of selectedRows) {
      for (const layer of layers) {
        const values = rows[row].slice(layer.trim, 6 - layer.trim);
        const pair = [feature(values, first), feature(values, second)];
        const phrase = pair.map((index) => words[index]).join(" ");
        if (sourceBigrams.has(phrase)) {
          cells.push({row,layer:layer.name,phrase});
        }
      }
    }
    const distinct = [...new Set(cells.map((cell) => cell.phrase))].sort();
    charges.push({
      first,
      second,
      hitCells:cells.length,
      distinctPhrases:distinct,
    });
  }
}
assert.equal(charges.length, 42);

const published = charges.find(
  (entry) => entry.first === "sum" && entry.second === "product",
);
assert.deepEqual(published.distinctPhrases, [
  "HELLO THE","IS THE","THE MAP","THE WAY","WORDS ARE",
]);
assert.equal(published.hitCells, 5);
assert.equal(charges.filter((entry) => entry.distinctPhrases.length === 5).length, 1);
assert.equal(Math.max(...charges.map((entry) => entry.distinctPhrases.length)), 5);

const middlePair = charges.find(
  (entry) => entry.first === "rightmid" && entry.second === "leftmid",
);
assert.equal(middlePair.hitCells, 6);
assert.equal(middlePair.distinctPhrases.length, 2);
assert.deepEqual(middlePair.distinctPhrases, ["ARE THE","THE DEVOTED"]);

console.log(JSON.stringify({
  classification:
    "conditional zero-origin compatibility plus bounded descriptor-family audit; no unknown plaintext",
  p47Pair:{X,Y},
  state:{p,g,a,b,A,B,K,e,q},
  directLowValues:direct,
  axisConstruction:{
    chosen:{expressions:["q-e","K","e","q","g","a","g+K","A"],values:chosenAxis},
    equallySimpleAlternative:{
      expressions:["a-g","K","e","q","g","a","q+e","A"],
      values:alternativeAxis,
    },
    zeroBasedWords:zeroBased,
    oneBasedWords:oneBased,
    uniqueEightWordSentence:eightWordSentences.map((sentence) => ({
      start:sentence.start,end:sentence.end,text:sentence.words.join(" "),
    })),
  },
  descriptorCharge:{
    orderedPairs:charges.length,
    selectedRows,
    layers:layers.map((layer) => layer.name),
    features,
    published,
    nextBest:charges
      .slice()
      .sort((x,y) => y.distinctPhrases.length - x.distinctPhrases.length ||
        y.hitCells - x.hitCells)
      .slice(0,4),
    middlePair,
  },
}, null, 2));
console.log("SFT PASS: bounded p47 axis/descriptor audit");
