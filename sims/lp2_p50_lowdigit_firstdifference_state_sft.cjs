"use strict";
/**
 * Threshold-free p50 low-digit first-difference state test.
 * Source-only: original unknown ciphertext, original p50 table, equality events.
 */
const fs = require("fs");
const assert = require("assert");

const corpus = JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json", "utf8"));
const grid = JSON.parse(fs.readFileSync("resources/liber-primus/lp2-grid-256.json", "utf8"));
const tape = corpus.pages.filter(p => p.page <= 55).flatMap(p => p.indices);
const tokens = grid.pages.flatMap(p => p.tokens);
const alphabet = grid.alphabet;
const high = tokens.map(t => alphabet.indexOf(t[0]));
const low0 = tokens.map(t => alphabet.indexOf(t[1]));
assert.strictEqual(tape.length, 12956);
assert.strictEqual(tokens.length, 256);

const events = [];
for (let i = 0; i + 1 < tape.length; i++) if (tape[i] === tape[i + 1]) events.push(i);
assert.strictEqual(events.length, 86);

/**
 * @param {number[]} lo
 * @param {number} q
 * @param {number} start
 * @param {number} end
 */
function lowScore(lo, q = 0, start = 0, end = events.length) {
  let correct = 0, n = 0, ties = 0;
  for (let k = start; k < end - 2; k++) {
    const d = events[k + 2] - 2 * events[k + 1] + events[k];
    if (!d) continue;
    const dl = lo[(events[k] + q) & 255] - lo[(events[k + 1] + q) & 255];
    if (!dl) { ties++; continue; }
    n++;
    correct += Number(Math.sign(dl) === Math.sign(d));
  }
  return {correct, n, ties, rate: correct / n};
}

/**
 * @param {number[]} hi
 * @param {number[]} lo
 * @param {number} q
 * @param {number} start
 * @param {number} end
 */
function jointScore(hi, lo, q = 0, start = 0, end = events.length) {
  let highZero = 0;
  for (let j = start; j < end; j++) highZero += Number(hi[(events[j] + q) & 255] === 0);
  const low = lowScore(lo, q, start, end);
  return {...low, highZero, joint: highZero + low.correct};
}

const source = jointScore(high, low0);
const h1 = jointScore(high, low0, 0, 0, 43);
const h2 = jointScore(high, low0, 0, 43, 86);
assert.deepStrictEqual(source, {correct:55,n:80,ties:3,rate:55/80,highZero:33,joint:88});
assert.deepStrictEqual(h1, {correct:23,n:39,ties:2,rate:23/39,highZero:18,joint:41});
assert.deepStrictEqual(h2, {correct:32,n:39,ties:1,rate:32/39,highZero:15,joint:47});

const phases = Array.from({length:256}, (_,q) => ({q, ...jointScore(high, low0, q)}))
  .sort((a,b) => b.joint-a.joint || b.rate-a.rate || a.q-b.q);
assert.strictEqual(phases[0].q, 0);
assert.strictEqual(phases[0].joint, 88);
assert.strictEqual(phases[1].joint, 82);
const lowPhases = Array.from({length:256}, (_,q) => ({q, ...lowScore(low0, q)}))
  .sort((a,b) => b.rate-a.rate || b.correct-a.correct || a.q-b.q);
assert.strictEqual(lowPhases.findIndex(x => x.q === 0) + 1, 2);

/** @param {number} seed */
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return s >>> 0;
  };
}

/** @param {number[]} a @param {()=>number} rnd */
function shuffle(a, rnd) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd() % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
}

const classes = new Map();
high.forEach((h,i) => {
  if (!classes.has(h)) classes.set(h, []);
  classes.get(h).push(i);
});

/** @param {number} seed @param {number} draws */
function conditionalLowNull(seed, draws) {
  const rnd = makeRng(seed);
  let ge = 0, bothHalves = 0;
  for (let d = 0; d < draws; d++) {
    const lo = low0.slice();
    for (const idx of classes.values()) {
      const vals = idx.map(i => low0[i]);
      shuffle(vals, rnd);
      idx.forEach((p,j) => { lo[p] = vals[j]; });
    }
    const s = lowScore(lo);
    if (s.rate >= 55/80) ge++;
    const a = lowScore(lo,0,0,43), b = lowScore(lo,0,43,86);
    if (a.rate >= 23/39 && b.rate >= 32/39) bothHalves++;
  }
  return {seed,draws,ge,bothHalves,upper:(ge+1)/(draws+1),bothUpper:(bothHalves+1)/(draws+1)};
}

/** @param {number} seed @param {number} draws */
function tokenNull(seed, draws) {
  const rnd = makeRng(seed);
  let ge = 0, bothHalves = 0;
  for (let d = 0; d < draws; d++) {
    const p = Array.from({length:256}, (_,i) => i);
    shuffle(p, rnd);
    const hi = p.map(i => high[i]), lo = p.map(i => low0[i]);
    if (jointScore(hi, lo).joint >= 88) ge++;
    if (jointScore(hi,lo,0,0,43).joint >= 41 && jointScore(hi,lo,0,43,86).joint >= 47) bothHalves++;
  }
  return {seed,draws,ge,bothHalves,upper:(ge+1)/(draws+1),bothUpper:(bothHalves+1)/(draws+1)};
}

const condA = conditionalLowNull(0x5eed3301, 50000);
const condB = conditionalLowNull(0xc1cada26, 50000);
assert.strictEqual(condA.ge, 25);
assert.strictEqual(condB.ge, 26);
const tokA = tokenNull(0x33012647, 20000);
const tokB = tokenNull(0x47c1cada, 20000);
assert.strictEqual(tokA.ge, 0);
assert.strictEqual(tokB.ge, 0);

const xs=[], ys=[];
for (let k=0;k<events.length-2;k++) {
  const d=events[k+2]-2*events[k+1]+events[k];
  if (!d) continue;
  xs.push(low0[events[k]&255]-low0[events[k+1]&255]);
  ys.push(d);
}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const mx=mean(xs), my=mean(ys);
let xy=0,xx=0,yy=0;
for(let i=0;i<xs.length;i++){const x=xs[i]-mx,y=ys[i]-my;xy+=x*y;xx+=x*x;yy+=y*y;}
const r=xy/Math.sqrt(xx*yy), slope=xy/xx;
assert(Math.abs(r-0.3253039514276657)<1e-12);
assert(Math.abs(slope-1.86631967783552)<1e-12);

console.log(JSON.stringify({
  source, firstHalf:h1, secondHalf:h2,
  sourcePhaseJointRank:1, sourcePhaseLowOnlyRank:2,
  topPhases: phases.slice(0,5),
  conditionalLowNull:[condA,condB],
  wholeTokenNull:[tokA,tokB],
  magnitudeDiagnostic:{r,slope},
  decision:"LOW_DIGIT_FIRST_DIFFERENCE_IS_THRESHOLD_FREE_DIRECTION_CLUE_NOT_EXACT_SENDER"
},null,2));
