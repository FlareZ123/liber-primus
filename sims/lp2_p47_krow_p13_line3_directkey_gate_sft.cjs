"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildCleanNativeTrigram } = require("./lp2_agent15_clean_lp1_trigram.cjs");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const transcription = fs
  .readFileSync(path.join(ROOT, "resources/liber-primus/lp2-transcription.txt"), "utf8")
  .replace(/\r/g, "");
const referenceText = fs.readFileSync(
  path.join(ROOT, "resources/liber-primus/lp1-plaintext-reference.txt"),
  "utf8",
);
const model = buildCleanNativeTrigram({ corpus, referenceText });

const M = 29;
/** @param {number} value */
const mod29 = (value) => ((value % M) + M) % M;

/** Extract physical p13 line3 directly from the runic transcription. */
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const pageBlocks = transcription.split(/^\s*%\s*$/m);
const p13Block = pageBlocks[13];
const p13Lines = p13Block
  .split("/")
  .map((line) => [...line].map((rune) => runeIndex.get(rune)).filter((v) => v !== undefined))
  .filter((line) => line.length);
assert.deepEqual(p13Lines.map((line) => line.length), [
  24, 21, 23, 23, 22, 23, 22, 25, 21, 22, 22, 24,
]);
const receiver = p13Lines[2];
assert.deepEqual(receiver, [
  16,3,14,26,19,0,14,18,3,25,6,26,20,3,12,0,15,25,12,19,27,22,7,
]);

// Source-selected p47 K=2 row, fixed before this p13 consumer.
const keyRow = [27,26,18,3,18,27];
assert.equal(keyRow.length, 6);

/** @param {number[]} key @param {number} sign */
function directDecode(key, sign) {
  return receiver.map((cipher, index) => mod29(cipher + sign * key[index % key.length]));
}

/**
 * Exact p56-style transparent plaintext-Fehu decoder.
 * Plaintext F=0 may emit ciphertext F=0 without advancing the key.
 * A keyed branch must decode to a non-F plaintext and advances one key step.
 * @param {number[]} key
 * @param {number} sign
 */
function transparentFDecode(key, sign) {
  let states = [{ keyPos: 0, plaintext: [] }];
  for (const cipher of receiver) {
    const next = [];
    for (const state of states) {
      if (cipher === 0) {
        next.push({ keyPos: state.keyPos, plaintext: state.plaintext.concat(0) });
      }
      const plain = mod29(cipher + sign * key[state.keyPos % key.length]);
      if (plain !== 0) {
        next.push({
          keyPos: state.keyPos + 1,
          plaintext: state.plaintext.concat(plain),
        });
      }
    }
    states = next;
  }
  return states;
}

const direct = [];
const held = [];
for (const reversed of [false, true]) {
  const key = reversed ? keyRow.slice().reverse() : keyRow.slice();
  for (const sign of [-1, 1]) {
    const plaintext = directDecode(key, sign);
    direct.push({
      reversed,
      sign,
      mean: model.scoreStream(plaintext).mean,
      spell: model.spell(plaintext),
    });
    for (const state of transparentFDecode(key, sign)) {
      held.push({
        reversed,
        sign,
        keyAdvances: state.keyPos,
        mean: model.scoreStream(state.plaintext).mean,
        spell: model.spell(state.plaintext),
      });
    }
  }
}

direct.sort((left, right) => right.mean - left.mean);
held.sort((left, right) => right.mean - left.mean);

assert.equal(direct.length, 4);
assert.equal(held.length, 7);
assert(Math.abs(direct[0].mean - (-3.297044091908352)) < 1e-12);
assert.equal(direct[0].reversed, true);
assert.equal(direct[0].sign, -1);
assert(Math.abs(held[0].mean - (-3.3572916409506957)) < 1e-12);
assert.equal(held[0].reversed, false);
assert.equal(held[0].sign, -1);

const p57Mean = model.scoreStream(corpus.pages.find((page) => page.page === 57).indices).mean;
assert(Math.abs(p57Mean - (-2.798468145530366)) < 1e-12);
assert(direct[0].mean < p57Mean);
assert(held[0].mean < p57Mean);

console.log(JSON.stringify({
  receiver,
  keyRow,
  p57Mean,
  direct,
  transparentF: held,
}, null, 2));
