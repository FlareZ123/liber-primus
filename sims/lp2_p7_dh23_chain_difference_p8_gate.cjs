"use strict";

/**
 * Source-first test of the p7 DH23 key as an additive key on the first
 * differences of the p8 black body. The p7 red words select p=23, g=5,
 * K=2; the p8 body has 243 runes, hence exactly 242 differences = 11*22.
 *
 * This tests the fixed source phase, both arithmetic signs, and both
 * generator directions. It does not search offsets, skips or alternate
 * moduli. A planted integration/decryption control validates the receiver.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const pages = read("resources/liber-primus/lp2-transcription.txt").split(/\n%\s*\n/);
const {encodeSourceNativeGP} = require("./lp2_native_gp_source_orthography_sft.cjs");
const mod = (x, m) => ((x % m) + m) % m;
const page = n => corpus.pages.find(p => p.page === n).indices;
const p7 = page(7), p8 = page(8), p57 = page(57);
assert.equal(p7.length, 208);
assert.equal(p8.length, 255);
assert.equal(p57.length, 95);

const runeIndex = new Map(corpus.runes.map((r, i) => [r, i]));
function redWords(n) {
  const annotation = ink.pages.find(p => p.page === n);
  const out = [];
  let offset = 0, start = 0, run = [];
  function flush() {
    if (!run.length) return;
    const span = (annotation.red_spans || []).find(s =>
      start >= s.start && start + run.length <= s.start + s.length);
    if (span) out.push({start, indices:run});
    run = [];
  }
  for (const ch of pages[n]) {
    const i = runeIndex.get(ch);
    if (i !== undefined) {
      if (!run.length) start = offset;
      run.push(i);
      offset++;
    } else if (ch === "-" || ch === ".") {
      flush();
    }
  }
  flush();
  return out;
}

const words = redWords(7);
assert.deepEqual(words.map(w => w.indices), [
  [23,3], [22,16,2,25], [5,7,11], [14,28], [6,28,19]
]);
assert.deepEqual(ink.pages.find(p => p.page === 7).red_spans,
  [{start:194,length:14}]);
assert.deepEqual(ink.pages.find(p => p.page === 8).red_spans,
  [{start:0,length:12}]);
const products = words.map(w => w.indices.reduce((v, x) => mod(v * x, 29), 1));
assert.deepEqual(products, [11,26,8,15,2]);
const cycles = products[0];
const p = words[0].indices[0];
const g = words[2].indices[0];
const shared = products[4];
assert.deepEqual([p,g,shared], [23,5,2]);

const heading = p8.slice(0,12);
const body = p8.slice(12);
assert.equal(heading.length, 12);
assert.equal(body.length, 243);
const differences = body.slice(1).map((x,i) => mod(x - body[i], 29));
assert.equal(differences.length, 242);
assert.equal(differences.length, cycles * (p - 1));

function powmod(a, n, m) {
  let v = 1;
  while (n) {
    if (n & 1) v = mod(v * a, m);
    a = mod(a * a, m);
    n >>= 1;
  }
  return v;
}
let order = 1;
while (powmod(g, order, p) !== 1) order++;
assert.equal(order, 22);
assert.equal(powmod(g, 11, p), 22);
const inverseG = powmod(g, p - 2, p);
const keyForward = Array.from({length:242}, (_,i) => mod(shared * powmod(g, i, p), p));
const keyReverse = Array.from({length:242}, (_,i) => mod(shared * powmod(inverseG, i, p), p));
assert.equal(keyForward[22], keyForward[0]);
assert.equal(new Set(keyForward.slice(0,22)).size, 22);

const ref = read("resources/liber-primus/lp1-plaintext-reference.txt");
const training = [];
for (const paragraph of ref.split(/\n\s*\n/)) {
  const sequence = [];
  const wordsInParagraph = paragraph.split("\n")
    .filter(x => !x.trim().startsWith("#") && !x.trim().startsWith("["))
    .join(" ").match(/[A-Za-z]+/g) || [];
  for (const word of wordsInParagraph) {
    const encoded = encodeSourceNativeGP(word);
    if (encoded.length) sequence.push(...encoded);
  }
  if (sequence.length >= 3) training.push(sequence);
}
const trigrams = new Map();
let totalTrigrams = 0;
for (const sequence of training) {
  for (let i = 2; i < sequence.length; i++) {
    const key = sequence.slice(i - 2, i + 1).join(",");
    trigrams.set(key, (trigrams.get(key) || 0) + 1);
    totalTrigrams++;
  }
}
const denominator = totalTrigrams + 0.1 * 29 ** 3;
const score = sequence => {
  let value = 0;
  for (let i = 2; i < sequence.length; i++) {
    const key = sequence.slice(i - 2, i + 1).join(",");
    value += Math.log(((trigrams.get(key) || 0) + 0.1) / denominator);
  }
  return value / (sequence.length - 2);
};
const nativeWindows = [];
for (const sequence of training) {
  for (let i = 0; i + 242 <= sequence.length; i++) {
    nativeWindows.push(score(sequence.slice(i, i + 242)));
  }
}
nativeWindows.sort((a,b) => a-b);
assert.equal(nativeWindows.length, 713);

const candidates = [];
for (const direction of [
  {name:"forward", key:keyForward},
  {name:"reverse", key:keyReverse}
]) {
  for (const sign of [-1,1]) {
    const plaintext = differences.map((d,i) => mod(d + sign * direction.key[i], 29));
    candidates.push({
      direction:direction.name,
      sign:sign < 0 ? "D-K" : "D+K",
      score:score(plaintext),
      first100:plaintext.slice(0,100).map(x => corpus.translit[x]).join("")
    });

    // Positive control: integrate D=P-sign*K into a synthetic ciphertext,
    // then recover P from its first differences using the same receiver.
    const planted = Array.from({length:242}, (_,i) => p57[i % p57.length]);
    let previous = 0;
    const synthetic = [previous];
    for (let i = 0; i < planted.length; i++) {
      const d = mod(planted[i] - sign * direction.key[i], 29);
      previous = mod(previous + d, 29);
      synthetic.push(previous);
    }
    const recoveredDiff = synthetic.slice(1).map((x,i) => mod(x - synthetic[i], 29));
    const recovered = recoveredDiff.map((d,i) => mod(d + sign * direction.key[i], 29));
    assert.deepEqual(recovered, planted);
  }
}

const min = nativeWindows[0];
const median = nativeWindows[Math.floor(nativeWindows.length / 2)];
const max = nativeWindows[nativeWindows.length - 1];
const best = candidates.reduce((a,b) => b.score > a.score ? b : a);
assert(Math.abs(candidates[0].score - (-10.757568098653492)) < 1e-9);
assert(Math.abs(candidates[1].score - (-10.819321122034891)) < 1e-9);
assert(Math.abs(candidates[2].score - (-10.826029384412335)) < 1e-9);
assert(Math.abs(candidates[3].score - (-10.780504649193201)) < 1e-9);

console.log(JSON.stringify({
  p,g,shared_secret:shared,products,
  key_period:order,key_first_period:keyForward.slice(0,22),
  heading:heading.map(x => corpus.translit[x]).join(""),
  body_runes:body.length,first_differences:differences.length,
  exact_period_alignment: String(differences.length) + " = " + cycles + " * " + order,
  native_windows:nativeWindows.length,
  native_242_window_score:{min,median,max},
  candidates,
  best,
  gap_below_weakest_native:min-best.score,
  positive_controls:"all four sign/direction integrations recover planted p57 stream"
}, null, 2));
