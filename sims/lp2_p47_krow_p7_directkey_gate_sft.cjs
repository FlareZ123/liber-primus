"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildCleanNativeTrigram } = require("./lp2_agent15_clean_lp1_trigram.cjs");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const referenceText = fs.readFileSync(
  path.join(ROOT, "resources/liber-primus/lp1-plaintext-reference.txt"),
  "utf8",
);
const model = buildCleanNativeTrigram({ corpus, referenceText });

const M = 29;
const mod29 = (value) => ((value % M) + M) % M;

const page7 = corpus.pages.find((page) => page.page === 7);
assert.equal(page7.runic_count, 208);
const blackBody = page7.indices.slice(0, 194);
assert.equal(blackBody.length, 194);

const keyRow = [27,26,18,3,18,27];

function directDecode(receiver, key, sign) {
  return receiver.map((cipher, index) =>
    mod29(cipher + sign * key[index % key.length])
  );
}

function transparentFFeasible(receiver, key, sign) {
  let keyPositions = new Set([0]);
  for (const cipher of receiver) {
    const next = new Set();
    for (const keyPos of keyPositions) {
      if (cipher === 0) next.add(keyPos);
      const plain = mod29(cipher + sign * key[keyPos]);
      if (plain !== 0) next.add((keyPos + 1) % key.length);
    }
    keyPositions = next;
    if (!keyPositions.size) return false;
  }
  return true;
}

const scopes = [
  ["black194", blackBody],
  ["full208", page7.indices],
];
const rows = [];

for (const [scope, receiver] of scopes) {
  for (const reversed of [false, true]) {
    const key = reversed ? keyRow.slice().reverse() : keyRow.slice();
    for (const sign of [-1, 1]) {
      const plaintext = directDecode(receiver, key, sign);
      rows.push({
        scope,
        reversed,
        sign,
        directMean: model.scoreStream(plaintext).mean,
        transparentFFeasible: transparentFFeasible(receiver, key, sign),
      });
    }
  }
}

assert.equal(rows.length, 8);
assert.ok(rows.every((row) => row.transparentFFeasible === false));

const blackRows = rows.filter((row) => row.scope === "black194");
const fullRows = rows.filter((row) => row.scope === "full208");
const bestBlack = Math.max(...blackRows.map((row) => row.directMean));
const bestFull = Math.max(...fullRows.map((row) => row.directMean));
assert(Math.abs(bestBlack - (-3.3950342197186725)) < 1e-12);
assert(Math.abs(bestFull - (-3.394085815786898)) < 1e-12);

const p57Mean = model.scoreStream(
  corpus.pages.find((page) => page.page === 57).indices
).mean;
assert(Math.abs(p57Mean - (-2.798468145530366)) < 1e-12);
assert(bestBlack < p57Mean);
assert(bestFull < p57Mean);

console.log(JSON.stringify({
  keyRow,
  p57Mean,
  ciphertextMeans: {
    black194: model.scoreStream(blackBody).mean,
    full208: model.scoreStream(page7.indices).mean,
  },
  bestDirectMeans: {
    black194: bestBlack,
    full208: bestFull,
  },
  rows,
}, null, 2));
