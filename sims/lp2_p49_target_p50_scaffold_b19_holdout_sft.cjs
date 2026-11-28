"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) =>
  fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r/g, "");

const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");
const p49Report = read("im-results/lp2-p49-red10-source-window-continuation.md");

assert.match(
  p49Report,
  /source21\.\.25\s*=\s*IS\s*\/\s*THE\s*\/\s*ROAD\s*\/\s*AND\s*\/\s*THEIR/u,
);

const clear = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .slice(signed.indexOf("Hello."));
const sourceWords = clear
  .split(/[^A-Za-z0-9]+/u)
  .filter((token) => /^[A-Za-z]+$/u.test(token))
  .map((word) => word.toUpperCase());
assert.equal(sourceWords.length, 43);
assert.deepEqual(sourceWords.slice(21, 26), ["IS","THE","ROAD","AND","THEIR"]);

const tokens = grid.pages.flatMap((page) => page.tokens);
const a60 = grid.alphabet;
const used = new Set(tokens.flatMap((token) => [...token]));
const missing = [...a60].filter((ch) => !used.has(ch));
assert.deepEqual(missing, ["f"]);
const a59 = a60.replace("f", "");

/** @param {string} token @param {string} alphabet */
function decode(token, alphabet) {
  const hi = alphabet.indexOf(token[0]);
  const lo = alphabet.indexOf(token[1]);
  assert(hi >= 0 && lo >= 0);
  return hi * alphabet.length + lo;
}

/** @param {number} n */
function isPrime(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
}

const primes = [];
for (let n = 2; primes.length < 256; n += 1) if (isPrime(n)) primes.push(n);

const anchors = [
  {rank:17,cell:219,radix:60,heading:"N"},
  {rank:18,cell:211,radix:60,heading:"N"},
  {rank:19,cell:203,radix:59,heading:"N"},
  {rank:21,cell:43,radix:60,heading:"N"},
  {rank:22,cell:40,radix:59,heading:"E"},
  {rank:23,cell:41,radix:59,heading:"E"},
  {rank:24,cell:195,radix:60,heading:"N"},
].map((anchor) => ({...anchor, prime:primes[anchor.rank - 1]}));

for (const anchor of anchors) {
  const alphabet = anchor.radix === 60 ? a60 : a59;
  assert.equal(decode(tokens[anchor.cell], alphabet), anchor.prime);
}

const dirs = ["N","E","S","W"];
/** @param {number} cell @param {string} token @param {string} heading @param {string} mode */
function move(cell, token, heading, mode) {
  const match = /^([1-9])([NSEWLRUD])$/iu.exec(token);
  if (!match) return null;
  const amount = Number(match[1]);
  const op = match[2].toUpperCase();
  let direction = heading;
  if (op === "L") direction = mode === "relative" ? dirs[(dirs.indexOf(heading) + 3) % 4] : "W";
  else if (op === "R") direction = mode === "relative" ? dirs[(dirs.indexOf(heading) + 1) % 4] : "E";
  else if (op === "U") direction = "N";
  else if (op === "D") direction = "S";
  else direction = op;
  let row = Math.floor(cell / 8);
  let col = cell % 8;
  if (direction === "N") row -= amount;
  if (direction === "S") row += amount;
  if (direction === "E") col += amount;
  if (direction === "W") col -= amount;
  if (row < 0 || row >= 32 || col < 0 || col >= 8) return null;
  return {cell: row * 8 + col, heading: direction};
}

/** @param {object} anchor @param {string} basis @param {string} origin @param {string} mode */
function trace(anchor, basis, origin, mode) {
  const selected = basis === "rank" ? anchor.rank : anchor.prime;
  const address = origin === "zero" ? selected : selected - 1;
  const cells = [anchor.cell];
  const tokensRead = [tokens[address]];
  let state = move(anchor.cell, tokens[address], anchor.heading, mode);
  while (state && cells.length < 8) {
    cells.push(state.cell);
    tokensRead.push(tokens[state.cell]);
    const next = move(state.cell, tokens[state.cell], state.heading, mode);
    if (!next) break;
    state = next;
  }
  const terminal = cells.at(-1);
  return {
    rank: anchor.rank,
    prime: anchor.prime,
    addressBasis: basis,
    addressOrigin: origin,
    turnMode: mode,
    cells,
    tokensRead,
    terminal,
    terminal59: decode(tokens[terminal], a59),
    terminal60: decode(tokens[terminal], a60),
  };
}

const branches = [];
for (const anchor of anchors) {
  for (const basis of ["rank","prime"]) {
    for (const origin of ["zero","one"]) {
      for (const mode of ["relative","absolute"]) {
        branches.push(trace(anchor, basis, origin, mode));
      }
    }
  }
}
assert.equal(branches.length, 56);

const dh = new Set([23,5,6,15,8,19,2,3,4]);
const typedHits = branches.filter(
  (branch) => dh.has(branch.terminal59) || dh.has(branch.terminal60),
);
assert.equal(typedHits.length, 2);
for (const hit of typedHits) {
  assert.equal(hit.rank, 24);
  assert.equal(hit.addressBasis, "rank");
  assert.equal(hit.addressOrigin, "zero");
  assert.deepEqual(hit.cells, [195,187,186]);
  assert.deepEqual(hit.tokensRead, ["1n","1L","0J"]);
  assert.equal(hit.terminal59, 19);
  assert.equal(hit.terminal60, 19);
}

// The scaffold already fixes the consecutive source-rank tail 21..24.
// Append the independently typed DH endpoint B=19 using the now-selected
// zero-origin authenticated-word state register.
const target = sourceWords.slice(21, 26);
const lexicalHits = typedHits.map((hit) => {
  const terminalState = hit.terminal60;
  const output = sourceWords.slice(hit.rank - 3, hit.rank + 1).concat(sourceWords[terminalState]);
  return {...hit, terminalState, output, matchesFrozenTarget: output.join("|") === target.join("|")};
});
assert.ok(lexicalHits.every((hit) => hit.matchesFrozenTarget));
assert.deepEqual(lexicalHits[0].output, ["IS","THE","ROAD","AND","THEIR"]);

// Both L/R interpretations collapse to one distinct physical/output result.
const distinct = new Map(
  lexicalHits.map((hit) => [
    [hit.rank,hit.addressBasis,hit.addressOrigin,hit.cells.join(","),hit.output.join("|")].join(";"),
    hit,
  ]),
);
assert.equal(distinct.size, 1);

console.log(JSON.stringify({
  status:"PASS",
  frozenP49Target:target,
  chargedMovementBranches:branches.length,
  typedDhBranches:typedHits.length,
  distinctTypedPhysicalOutputs:distinct.size,
  selectedScaffoldTail:{
    sourceIndices:[21,22,23,24],
    words:sourceWords.slice(21,25),
  },
  movement:{
    rank:24,
    cells:[195,187,186],
    tokens:["1n","1L","0J"],
    terminalState:[19,"B"],
    terminalWord:sourceWords[19],
  },
  recoveredFiveWordWindow:lexicalHits[0].output,
  numericAliasNote:{
    frozenTargetFinalIndex:25,
    movementFinalIndex:19,
    lexicalWord:sourceWords[19],
  },
}, null, 2));
