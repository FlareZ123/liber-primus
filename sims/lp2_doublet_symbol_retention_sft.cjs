"use strict";

/**
 * Test whether the 86 original LP2 adjacent-equality events are concentrated
 * in particular GP29 identities, or are consistent with symbol-independent
 * suppression after conditioning on each physical page's rune multiset.
 *
 * The per-symbol weights are exact expected collision counts under a random
 * permutation of each page's fixed multiset:
 *   E_s = sum_page n(page,s) * (n(page,s)-1) / N_page.
 *
 * Conditional on 86 surviving events, the multinomial surrogate assigns
 * identity probabilities E_s / sum(E). This tests identity heterogeneity only;
 * it is not an exact permutation test of event positions and does not model
 * the observed serial dependence between repeat locations.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const data = JSON.parse(fs.readFileSync(
  path.resolve(__dirname, "../resources/liber-primus/lp2-corpus.json"), "utf8"));
const pages = data.pages.filter(p => p.page <= 55 && p.indices.length > 0);
assert.equal(pages.length, 55);

const expected = Array(29).fill(0);
const observed = Array(29).fill(0);
let runes = 0;
let opportunities = 0;
let events = 0;

for (const page of pages) {
  const a = page.indices;
  const n = a.length;
  const counts = Array(29).fill(0);
  runes += n;
  opportunities += n - 1;

  for (const symbol of a) {
    assert(Number.isInteger(symbol) && symbol >= 0 && symbol < 29);
    counts[symbol]++;
  }

  for (let symbol = 0; symbol < 29; symbol++) {
    expected[symbol] += counts[symbol] * (counts[symbol] - 1) / n;
  }

  for (let i = 1; i < n; i++) {
    if (a[i] === a[i - 1]) {
      observed[a[i]]++;
      events++;
    }
  }
}

assert.equal(runes, 12956);
assert.equal(opportunities, 12901);
assert.equal(events, 86);
assert.equal(observed.filter(x => x > 0).length, 28);
assert.equal(observed[data.translit.indexOf("B")], 0);

const expectedTotal = expected.reduce((a, b) => a + b, 0);
assert(Math.abs(expectedTotal - 439.16592408430563) < 1e-9);
const retention = events / expectedTotal;
const probabilities = expected.map(x => x / expectedTotal);
const fitted = probabilities.map(p => events * p);

function pearson(counts) {
  return counts.reduce((sum, x, i) =>
    sum + (x - fitted[i]) ** 2 / fitted[i], 0);
}

function likelihoodRatio(counts) {
  return counts.reduce((sum, x, i) =>
    x ? sum + 2 * x * Math.log(x / fitted[i]) : sum, 0);
}

const observedPearson = pearson(observed);
const observedG2 = likelihoodRatio(observed);
const cumulative = [];
let cumulativeSum = 0;
for (const p of probabilities) {
  cumulativeSum += p;
  cumulative.push(cumulativeSum);
}

let state = 0x3301ca71;
function random01() {
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return (state >>> 0) / 4294967296;
}

const repetitions = 200000;
let pearsonTail = 0;
let g2Tail = 0;
for (let b = 0; b < repetitions; b++) {
  const sample = Array(29).fill(0);
  for (let j = 0; j < events; j++) {
    const u = random01();
    let symbol = 0;
    while (symbol < 28 && u >= cumulative[symbol]) symbol++;
    sample[symbol]++;
  }
  if (pearson(sample) >= observedPearson - 1e-12) pearsonTail++;
  if (likelihoodRatio(sample) >= observedG2 - 1e-12) g2Tail++;
}

const rows = data.translit.map((rune, symbol) => ({
  symbol,
  rune,
  observed: observed[symbol],
  expected_before_suppression: expected[symbol],
  expected_after_conditioning: fitted[symbol],
  observed_to_expected_ratio: observed[symbol] / expected[symbol]
}));

const result = {
  pages: pages.length,
  runes,
  same_page_adjacency_opportunities: opportunities,
  observed_doublets: events,
  page_multiset_expected_doublets: expectedTotal,
  estimated_retention: retention,
  estimated_suppression: 1 - retention,
  observed_identity_support: observed.filter(x => x > 0).length,
  observed_counts: Object.fromEntries(rows.map(r => [r.rune, r.observed])),
  observed_pearson: observedPearson,
  observed_g2: observedG2,
  conditional_multinomial: {
    repetitions,
    xorshift32_seed: "0x3301ca71",
    pearson_exceedances: pearsonTail,
    pearson_p_add_one: (pearsonTail + 1) / (repetitions + 1),
    g2_exceedances: g2Tail,
    g2_p_add_one: (g2Tail + 1) / (repetitions + 1)
  },
  rows
};

console.log(JSON.stringify(result, null, 2));
