"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"));
const source = fs.readFileSync(path.join(ROOT, "resources/historical/cicada2016-4gq25-outguess.asc"), "utf8");
const MOD = 29;
const mod = (value) => ((value % MOD) + MOD) % MOD;

/** @param {[number,number]} a @param {[number,number]} b @returns {[number,number]} */
function multiply(a, b) {
  return [
    mod(a[0] * b[0] + 8 * a[1] * b[1]),
    mod(a[0] * b[1] + a[1] * b[0] + 3 * a[1] * b[1]),
  ];
}

/** @param {number} exponent @returns {[number,number]} */
function qPower(exponent) {
  let out = [1, 0];
  let q = [17, 24];
  let n = exponent;
  while (n > 0) {
    if (n & 1) out = multiply(out, q);
    q = multiply(q, q);
    n >>= 1;
  }
  return out;
}

const body = source.slice(source.indexOf("Hello."), source.indexOf("-----BEGIN PGP SIGNATURE-----"));
const words = (body.match(/[A-Za-z0-9]+/g) || [])
  .map((word) => word.toUpperCase())
  .filter((word) => word !== "3301" && word !== "7A35090F");
assert.equal(words.length, 43);

assert.deepEqual(qPower(28), [11, 1]);
assert.deepEqual(qPower(18), [1, 13]);
assert.deepEqual([words[11], words[1], words[13]], ["IS", "THE", "WAY"]);

const p11 = corpus.pages.find((page) => page.page === 11);
const p1 = corpus.pages.find((page) => page.page === 1);
assert(p11 && p1);

// Sealed primary transfer: p11 must have an even-length center pair to reuse p1's exact receiver.
assert.equal(p11.runic_count, 273);
const primaryGate = {
  receiver: "p11 exact center pair",
  requiredEvenRuneCount: true,
  observedRuneCount: p11.runic_count,
  pass: p11.runic_count % 2 === 0,
};
assert.equal(primaryGate.pass, false);

// Reproduce the already-established p1 center-H state.
assert.equal(p1.runic_count, 266);
const left = p1.indices[p1.runic_count / 2 - 1];
const right = p1.indices[p1.runic_count / 2];
const p1CenterH = [mod(right - left), mod(right + left)];
assert.deepEqual([left, right], [6, 7]);
assert.deepEqual(p1CenterH, [1, 13]);
assert.deepEqual(p1CenterH, qPower(18));

console.log(JSON.stringify({
  status: "PASS",
  qDirectionPath: {
    q28: qPower(28),
    q18: qPower(18),
    wordPath: [words[11], words[1], words[13]],
    physicalPages: [11, 1, 13],
  },
  primaryGate,
  p1EstablishedReceiver: {
    runicCount: p1.runic_count,
    centerLeftRight: [left, right],
    HRightLeft: p1CenterH,
    sourceWords: [words[p1CenterH[0]], words[p1CenterH[1]]],
  },
  decision: "The sealed p1-style center-H transfer to p11 fails before target values because p11 has odd rune count. Preserve p11->p1->p13 only as a heterogeneous, pre-existing page-role/navigation convergence.",
}, null, 2));
