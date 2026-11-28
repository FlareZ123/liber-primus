#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const grid = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-grid-256.json"), "utf8"),
);

const tokens = grid.pages.flatMap((page) => page.tokens);
const signedWords =
  "HELLO THE PATH LIES EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY ITS WORDS ARE THE MAP THEIR MEANING IS THE ROAD AND THEIR NUMBERS ARE THE DIRECTION SEEK AND YOU WILL BE FOUND GOOD LUCK BEWARE FALSE PATHS VERIFY OPENPGP"
    .split(/\s+/);

assert.equal(signedWords.length, 43);
assert.deepEqual(signedWords.slice(15, 19), ["WORDS","ARE","THE","MAP"]);
assert.deepEqual(signedWords.slice(25, 28), ["THEIR","NUMBERS","ARE"]);

assert.equal(tokens[18], "0F");
assert.equal(grid.bytes[18], 15);
assert.equal(tokens[27], "0P");
assert.equal(grid.bytes[27], 25);
assert.equal(tokens[42], "0S");
assert.equal(grid.bytes[42], 28);

assert.equal(signedWords[18], "MAP");
assert.equal(signedWords[15], "WORDS");
assert.equal(signedWords[27], "ARE");
assert.equal(signedWords[25], "THEIR");

/**
 * @param {number} length
 * @returns {{start:number,end:number,words:string[]}[]}
 */
function closures(length) {
  const out = [];
  for (let start = 0; start + length <= signedWords.length; start += 1) {
    const end = start + length - 1;
    if (grid.bytes[end] !== start) continue;
    out.push({
      start,
      end,
      words: signedWords.slice(start, end + 1),
    });
  }
  return out;
}

const stateLengths = {
  K:2,
  e:3,
  q:4,
  g:5,
  a:6,
  A:8,
  b:15,
  B:19,
  p:23,
};

const stateCharge = Object.entries(stateLengths).map(([field, length]) => ({
  field,
  length,
  hits: closures(length),
}));

assert.deepEqual(
  stateCharge.map((entry) => [entry.field, entry.hits.length]),
  [
    ["K",0],
    ["e",1],
    ["q",1],
    ["g",0],
    ["a",0],
    ["A",0],
    ["b",1],
    ["B",0],
    ["p",0],
  ],
);

assert.deepEqual(closures(3), [{
  start:25,
  end:27,
  words:["THEIR","NUMBERS","ARE"],
}]);

assert.deepEqual(closures(4), [{
  start:15,
  end:18,
  words:["WORDS","ARE","THE","MAP"],
}]);

assert.deepEqual(closures(15), [{
  start:28,
  end:42,
  words:[
    "THE","DIRECTION","SEEK","AND","YOU","WILL","BE","FOUND",
    "GOOD","LUCK","BEWARE","FALSE","PATHS","VERIFY","OPENPGP",
  ],
}]);

const broadCharge = [];
for (let length = 2; length <= signedWords.length; length += 1) {
  broadCharge.push({ length, hits: closures(length) });
}

assert.deepEqual(
  broadCharge.filter((entry) => entry.hits.length > 0).map((entry) => [
    entry.length,
    entry.hits.map((hit) => hit.words.join(" ")),
  ]),
  [
    [3,["THEIR NUMBERS ARE"]],
    [4,["WORDS ARE THE MAP"]],
    [10,["EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY"]],
    [15,["THE DIRECTION SEEK AND YOU WILL BE FOUND GOOD LUCK BEWARE FALSE PATHS VERIFY OPENPGP"]],
    [35,["EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY ITS WORDS ARE THE MAP THEIR MEANING IS THE ROAD AND THEIR NUMBERS ARE THE DIRECTION SEEK AND YOU WILL BE FOUND GOOD LUCK BEWARE FALSE"]],
  ],
);

console.log(JSON.stringify({
  schema: "lp2-p50-signed-instruction-closure-v1",
  classification: "exact source-to-original-table instruction/map cross-lock; no body plaintext",
  q_closure: {
    state_length:4,
    phrase:["WORDS","ARE","THE","MAP"],
    indices:[15,16,17,18],
    terminal_address:18,
    token:tokens[18],
    P60:grid.bytes[18],
    destination_word:signedWords[grid.bytes[18]],
  },
  e_closure: {
    state_length:3,
    phrase:["THEIR","NUMBERS","ARE"],
    indices:[25,26,27],
    terminal_address:27,
    token:tokens[27],
    P60:grid.bytes[27],
    destination_word:signedWords[grid.bytes[27]],
  },
  b_closure: {
    state_length:15,
    phrase:signedWords.slice(28,43),
    indices:[28,42],
    terminal_address:42,
    token:tokens[42],
    P60:grid.bytes[42],
    destination_word:signedWords[grid.bytes[42]],
  },
  state_length_charge:stateCharge,
  all_length_charge:broadCharge,
}, null, 2));

console.log("SFT PASS: p50 closes signed blocks at e=3, q=4, and b=15");
