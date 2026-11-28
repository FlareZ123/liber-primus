"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

/** @param {string} relative @returns {string} */
function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8").replace(/\r/g, "");
}

/** @param {number} n @returns {number} */
function mod29(n) {
  return ((n % 29) + 29) % 29;
}

/** @param {string} token @param {string} alphabet @returns {number} */
function tokenValue(token, alphabet) {
  assert.equal(token.length, 2);
  const hi = alphabet.indexOf(token[0]);
  const lo = alphabet.indexOf(token[1]);
  assert.ok(hi >= 0 && lo >= 0);
  return alphabet.length * hi + lo;
}

/** @param {{index:number,token:string}[][]} matrix @returns {{index:number,token:string}[][]} */
function shedCircumference(matrix) {
  assert.ok(matrix.length >= 3);
  assert.ok(matrix.every((row) => row.length === matrix.length));
  return matrix.slice(1, -1).map((row) => row.slice(1, -1));
}

const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const signed2016 = read("resources/historical/cicada2016-4gq25-outguess.asc");

const tokens = grid.pages.flatMap((page) => page.tokens);
assert.equal(tokens.length, 256);
const zeros = tokens.map((token, index) => token === "00" ? index : -1).filter((x) => x >= 0);
assert.deepEqual(zeros, [192, 229]);

const between = [];
for (let index = zeros[0] + 1; index < zeros[1]; index += 1) {
  between.push({index, token: tokens[index]});
}
assert.equal(between.length, 36);

const square6 = Array.from({length: 6}, (_, row) => between.slice(row * 6, row * 6 + 6));
const square4 = shedCircumference(square6);
const square2 = shedCircumference(square4);
const core = square2.flat();

assert.deepEqual(core.map((x) => x.index), [207, 208, 213, 214]);
assert.deepEqual(core.map((x) => x.token), ["0L", "0v", "2U", "4B"]);

const alphabet60 = grid.alphabet;
assert.equal(alphabet60.length, 60);
assert.equal(alphabet60, "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx");
assert.ok(!tokens.some((token) => token.includes("f")));
const alphabet59 = alphabet60.replace("f", "");
assert.equal(alphabet59.length, 59);

const values60 = core.map((x) => tokenValue(x.token, alphabet60));
const values59 = core.map((x) => tokenValue(x.token, alphabet59));
assert.deepEqual(values60, [21, 57, 150, 251]);
assert.deepEqual(values59, [21, 56, 148, 247]);

const gp60 = values60.map(mod29);
const gp59 = values59.map(mod29);
assert.deepEqual(gp60, [21, 28, 5, 19]);
assert.deepEqual(gp59, [21, 27, 3, 15]);

const translit60 = gp60.map((x) => corpus.translit[x]);
const translit59 = gp59.map((x) => corpus.translit[x]);
assert.deepEqual(translit60, ["NG", "EA", "C", "M"]);
assert.deepEqual(translit59, ["NG", "IA", "O", "S"]);

const clear = signed2016
  .slice(signed2016.indexOf("Hello."), signed2016.indexOf("-----BEGIN PGP SIGNATURE-----"))
  .replace(/\b[0-9A-F]{8}\b/g, "")
  .replace(/\b\d+\b/g, "");
const signedWords = (clear.match(/[A-Za-z]+/g) || []).map((word) => word.toUpperCase());
assert.equal(signedWords.length, 43);
assert.equal(signedWords[13], "WAY");
assert.equal(signedWords[18], "MAP");
assert.equal(signedWords[23], "ROAD");
assert.equal(signedWords[29], "DIRECTION");
assert.equal(signedWords[36], "GOOD");

const directWord60 = values60.map((x) => x < signedWords.length ? signedWords[x] : null);
const directWord59 = values59.map((x) => x < signedWords.length ? signedWords[x] : null);
assert.deepEqual(directWord60, ["IS", null, null, null]);
assert.deepEqual(directWord59, ["IS", null, null, null]);

console.log(JSON.stringify({
  status: "PASS",
  zeroCells: zeros,
  strictInterior: {
    globalStart: between[0].index,
    globalEnd: between.at(-1).index,
    count: between.length,
    reshape: "row-major 6x6",
  },
  shed: {
    firstShape: [4, 4],
    secondShape: [2, 2],
    coreGlobalIndices: core.map((x) => x.index),
    coreTokens: core.map((x) => x.token),
  },
  base60: {
    values: values60,
    mod29: gp60,
    translit: translit60,
    directSignedWordIndexes: directWord60,
  },
  base59: {
    alphabetRule: "same printed alphabet with unused lowercase f omitted",
    values: values59,
    mod29: gp59,
    translit: translit59,
    directSignedWordIndexes: directWord59,
  },
  decision: "The literal double-SHED core is exact and reproducible, but under the frozen direct GP29 and signed-word conventions it supplies no typed four-value receiver/key without an additional unselected operation.",
}, null, 2));
