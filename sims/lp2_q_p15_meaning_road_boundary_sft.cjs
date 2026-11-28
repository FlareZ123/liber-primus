"use strict";

/**
 * Source cross-lock for the canonical Q/table navigation:
 *
 * p15's two contiguous red spans end at physical rune offset 20. The unique
 * same-page red-to-red navigation variant reaches the second red state in 21
 * steps, and its penultimate state is base29 coordinate [22,23]. Signed-2016
 * words 20..23 are exactly MEANING IS THE ROAD.
 *
 * SFT:
 *   node sims/lp2_q_p15_meaning_road_boundary_sft.cjs
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const ink = JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const signed = read("resources/historical/cicada2016-4gq25-outguess.asc");

const MOD = 29;
const FIELD_ORDER = 840;
const words = signed
  .split("-----BEGIN PGP SIGNATURE-----")[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) =>
    !["BEGIN", "PGP", "SIGNED", "MESSAGE", "Hash", "SHA"].includes(word))
  .map((word) => word.toUpperCase());

assert.equal(words.length, 43);
assert.deepEqual(words.slice(20, 24), ["MEANING", "IS", "THE", "ROAD"]);

const mod = (value) => ((value % MOD) + MOD) % MOD;

/** @param {number[]} left @param {number[]} right */
function multiply(left, right) {
  return [
    mod(left[0] * right[0] + 8 * left[1] * right[1]),
    mod(
      left[0] * right[1] +
      left[1] * right[0] +
      3 * left[1] * right[1],
    ),
  ];
}

/** @param {number[]} coefficients */
function evaluate(coefficients) {
  let total = [0, 0];
  let power = [1, 0];
  for (const coefficient of coefficients) {
    total = [
      mod(total[0] + coefficient * power[0]),
      mod(total[1] + coefficient * power[1]),
    ];
    power = multiply(power, [0, 1]);
  }
  return total;
}

const Q = [17, 24];
const dlog = new Map();
let fieldState = [1, 0];
for (let exponent = 0; exponent < FIELD_ORDER; exponent += 1) {
  dlog.set(fieldState.join(","), exponent);
  fieldState = multiply(fieldState, Q);
}
assert.deepEqual(fieldState, [1, 0]);

const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const red = [];
for (const page of ink.pages) {
  for (const span of page.red_spans || []) {
    const residue = evaluate(
      [...span.runes].map((rune) => runeIndex.get(rune)),
    );
    if (residue[0] === 0 && residue[1] === 0) continue;
    const exponent = dlog.get(residue.join(","));
    assert.notEqual(exponent, undefined);
    red.push({
      page: page.page,
      start: span.start,
      length: span.length,
      exponent,
    });
  }
}

const p15Annotation = ink.pages.find((page) => page.page === 15);
assert.ok(p15Annotation);
assert.deepEqual(
  p15Annotation.red_spans.map((span) => [span.start, span.length]),
  [[0, 9], [9, 11]],
);
assert.deepEqual(
  p15Annotation.large_punctuation,
  [[0, 13, "red"], [9, 13, "red"], [20, 13, "red"]],
);

const p15First = red.find((span) => span.page === 15 && span.start === 0);
const p15Second = red.find((span) => span.page === 15 && span.start === 9);
assert.ok(p15First && p15Second);
assert.equal(p15First.exponent, 236);
assert.equal(p15Second.exponent, 748);

const tokens = grid.pages.flatMap((page) => page.tokens);
const alphabet60 = grid.alphabet;
const alphabet59 = alphabet60.replace("f", "");

/** @param {string} token @param {string} alphabet @param {number} radix */
function tokenValue(token, alphabet, radix) {
  const high = alphabet.indexOf(token[0]);
  const low = alphabet.indexOf(token[1]);
  if (high < 0 || low < 0) return null;
  return high * radix + low;
}

/**
 * @param {number} radix
 * @param {string} alphabet
 * @param {0|1} addressOrigin
 * @param {1|-1} sign
 * @param {number} exponent
 */
function nextState(radix, alphabet, addressOrigin, sign, exponent) {
  const address = exponent % MOD + addressOrigin;
  const direction = tokenValue(tokens[address], alphabet, radix);
  assert.notEqual(direction, null);
  return mod840(exponent + sign * direction);
}

/** @param {number} value */
function mod840(value) {
  return ((value % FIELD_ORDER) + FIELD_ORDER) % FIELD_ORDER;
}

/**
 * @param {number} radix
 * @param {string} alphabet
 * @param {0|1} addressOrigin
 * @param {1|-1} sign
 * @param {number} start
 * @param {number} target
 */
function reach(radix, alphabet, addressOrigin, sign, start, target) {
  const seen = new Set();
  const path = [];
  let exponent = start;
  while (!seen.has(exponent)) {
    path.push(exponent);
    if (exponent === target) return path;
    seen.add(exponent);
    exponent = nextState(radix, alphabet, addressOrigin, sign, exponent);
  }
  return null;
}

const byPage = new Map();
for (const span of red) {
  if (!byPage.has(span.page)) byPage.set(span.page, []);
  byPage.get(span.page).push(span);
}
const multiRedPages = [...byPage.entries()].filter(([, spans]) => spans.length > 1);
assert.deepEqual(
  multiRedPages.map(([page, spans]) => [
    page,
    spans.map((span) => [span.start, span.exponent]),
  ]),
  [
    [15, [[0, 236], [9, 748]]],
    [33, [[0, 810], [91, 635]]],
  ],
);

const variants = [];
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const addressOrigin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      const hits = [];
      for (const [page, spans] of multiRedPages) {
        for (let from = 0; from < spans.length; from += 1) {
          for (let to = 0; to < spans.length; to += 1) {
            if (from === to) continue;
            const path0 = reach(
              radix,
              alphabet,
              addressOrigin,
              sign,
              spans[from].exponent,
              spans[to].exponent,
            );
            if (path0) {
              hits.push({
                page,
                from: [spans[from].start, spans[from].exponent],
                to: [spans[to].start, spans[to].exponent],
                steps: path0.length - 1,
              });
            }
          }
        }
      }
      variants.push({
        radix,
        addressOrigin,
        direction: sign === 1 ? "forward" : "backward",
        hits,
      });
    }
  }
}

const allHits = variants.flatMap((variant) =>
  variant.hits.map((hit) => ({ ...variant, hits: undefined, hit })));
assert.equal(allHits.length, 1);
assert.deepEqual(allHits[0], {
  radix: 60,
  addressOrigin: 0,
  direction: "forward",
  hits: undefined,
  hit: {
    page: 15,
    from: [0, 236],
    to: [9, 748],
    steps: 21,
  },
});

const canonicalPath = reach(
  60,
  alphabet60,
  0,
  1,
  p15First.exponent,
  p15Second.exponent,
);
assert.ok(canonicalPath);
assert.equal(canonicalPath.length - 1, 21);

const penultimate = canonicalPath[canonicalPath.length - 2];
const penultimateCoordinate = [
  Math.floor(penultimate / MOD),
  penultimate % MOD,
];
assert.equal(penultimate, 661);
assert.deepEqual(penultimateCoordinate, [22, 23]);
assert.deepEqual(
  penultimateCoordinate.map((index) => words[index]),
  ["THE", "ROAD"],
);

const terminalBoundary =
  p15Annotation.red_spans[1].start + p15Annotation.red_spans[1].length;
const routeSteps = canonicalPath.length - 1;
const phraseIndices = [
  terminalBoundary,
  routeSteps,
  ...penultimateCoordinate,
];
assert.deepEqual(phraseIndices, [20, 21, 22, 23]);
assert.deepEqual(
  phraseIndices.map((index) => words[index]),
  ["MEANING", "IS", "THE", "ROAD"],
);

// The same walk also crosses all three physical p15 red-boundary offsets.
// These states are reported as exact structure; only the final 20..23 phrase
// is interpreted here.
// Broader finite charge: every ordered pair of the 17 nonzero printed red
// spans, under all eight radix/origin/sign variants. A "consecutive lock"
// requires the target's physical terminal offset E, path length, and
// penultimate Q coordinate to be [E,E+1,E+2,E+3], all inside the 43-word
// authenticated signed register.
const allRedReachable = [];
const consecutiveLocks = [];
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const addressOrigin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      for (let from = 0; from < red.length; from += 1) {
        for (let to = 0; to < red.length; to += 1) {
          if (from === to) continue;
          const path0 = reach(
            radix,
            alphabet,
            addressOrigin,
            sign,
            red[from].exponent,
            red[to].exponent,
          );
          if (!path0) continue;
          const steps = path0.length - 1;
          const penultimate0 = path0[path0.length - 2];
          const coordinate = [
            Math.floor(penultimate0 / MOD),
            penultimate0 % MOD,
          ];
          const terminal = red[to].start + red[to].length;
          const record = {
            radix,
            addressOrigin,
            direction: sign === 1 ? "forward" : "backward",
            from: [red[from].page, red[from].start, red[from].exponent],
            to: [red[to].page, red[to].start, red[to].exponent],
            target_terminal: terminal,
            steps,
            penultimate_exponent: penultimate0,
            penultimate_coordinate: coordinate,
          };
          allRedReachable.push(record);
          if (
            terminal + 3 < words.length &&
            steps === terminal + 1 &&
            coordinate[0] === terminal + 2 &&
            coordinate[1] === terminal + 3
          ) {
            consecutiveLocks.push(record);
          }
        }
      }
    }
  }
}
assert.equal(allRedReachable.length, 165);
assert.deepEqual(consecutiveLocks, [{
  radix: 60,
  addressOrigin: 0,
  direction: "forward",
  from: [15, 0, 236],
  to: [15, 9, 748],
  target_terminal: 20,
  steps: 21,
  penultimate_exponent: 661,
  penultimate_coordinate: [22, 23],
}]);

// Deterministic red-length walk: each red span supplies its own number of
// applications of the already frozen Q/table direction map. Charge all 17
// nonzero red spans under all eight navigation variants before interpreting
// any landing.
const redByExponent = new Map();
for (const span of red) {
  if (!redByExponent.has(span.exponent)) redByExponent.set(span.exponent, []);
  redByExponent.get(span.exponent).push(span);
}
const redLengthEdges = [];
const redLengthChains = [];
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const addressOrigin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      for (const source of red) {
        let destination = source.exponent;
        for (let step = 0; step < source.length; step += 1) {
          destination = nextState(
            radix,
            alphabet,
            addressOrigin,
            sign,
            destination,
          );
        }
        const landed = redByExponent.get(destination) || [];
        for (const via of landed) {
          const edge = {
            radix,
            addressOrigin,
            direction: sign === 1 ? "forward" : "backward",
            from: [source.page, source.start, source.length, source.exponent],
            to: [via.page, via.start, via.length, via.exponent],
          };
          redLengthEdges.push(edge);

          let afterViaLength = destination;
          for (let step = 0; step < via.length; step += 1) {
            afterViaLength = nextState(
              radix,
              alphabet,
              addressOrigin,
              sign,
              afterViaLength,
            );
          }
          const afterOneMore = nextState(
            radix,
            alphabet,
            addressOrigin,
            sign,
            afterViaLength,
          );
          redLengthChains.push({
            ...edge,
            after_via_length: afterViaLength,
            after_via_coordinate: [
              Math.floor(afterViaLength / MOD),
              afterViaLength % MOD,
            ],
            after_one_more: afterOneMore,
            after_one_more_red: (redByExponent.get(afterOneMore) || [])
              .map((span) => [span.page, span.start, span.length, span.exponent]),
          });
        }
      }
    }
  }
}
assert.deepEqual(redLengthEdges, [
  {
    radix: 60,
    addressOrigin: 0,
    direction: "forward",
    from: [15, 0, 9, 236],
    to: [6, 71, 11, 456],
  },
  {
    radix: 60,
    addressOrigin: 0,
    direction: "backward",
    from: [7, 194, 14, 603],
    to: [39, 119, 3, 516],
  },
  {
    radix: 59,
    addressOrigin: 1,
    direction: "backward",
    from: [33, 0, 10, 810],
    to: [39, 119, 3, 516],
  },
]);
const coherentRedLengthChains = redLengthChains.filter((chain) =>
  chain.after_via_coordinate[0] === 22 &&
  chain.after_via_coordinate[1] === 23 &&
  chain.after_one_more_red.length > 0);
assert.deepEqual(coherentRedLengthChains, [{
  radix: 60,
  addressOrigin: 0,
  direction: "forward",
  from: [15, 0, 9, 236],
  to: [6, 71, 11, 456],
  after_via_length: 661,
  after_via_coordinate: [22, 23],
  after_one_more: 748,
  after_one_more_red: [
    [15, 9, 11, 748],
    [57, 0, 7, 748],
  ],
}]);

// Independent length-segmentation charge over every ordered pair of the 17
// nonzero red spans and the same eight navigation variants. Use the source
// lengths only: advance by the first span length, then by the candidate target
// span length, then one final step. The p15 chain is the only case that lands
// first on any printed red state, then on THE ROAD=[22,23], then on the chosen
// target red state.
const redExponentSet = new Set(red.map((span) => span.exponent));
const lengthSegmentLocks = [];
let lengthSegmentTrials = 0;
for (const [radix, alphabet] of [[60, alphabet60], [59, alphabet59]]) {
  for (const addressOrigin of /** @type {const} */ ([0, 1])) {
    for (const sign of /** @type {const} */ ([1, -1])) {
      for (let from = 0; from < red.length; from += 1) {
        for (let to = 0; to < red.length; to += 1) {
          if (from === to) continue;
          lengthSegmentTrials += 1;
          let state0 = red[from].exponent;
          for (let step = 0; step < red[from].length; step += 1) {
            state0 = nextState(
              radix,
              alphabet,
              addressOrigin,
              sign,
              state0,
            );
          }
          const afterFirst = state0;
          for (let step = 0; step < red[to].length; step += 1) {
            state0 = nextState(
              radix,
              alphabet,
              addressOrigin,
              sign,
              state0,
            );
          }
          const afterSecond = state0;
          const afterPlusOne = nextState(
            radix,
            alphabet,
            addressOrigin,
            sign,
            state0,
          );
          if (
            redExponentSet.has(afterFirst) &&
            afterSecond === 661 &&
            afterPlusOne === red[to].exponent
          ) {
            lengthSegmentLocks.push({
              radix,
              addressOrigin,
              direction: sign === 1 ? "forward" : "backward",
              from: [
                red[from].page,
                red[from].start,
                red[from].length,
                red[from].exponent,
              ],
              to: [
                red[to].page,
                red[to].start,
                red[to].length,
                red[to].exponent,
              ],
              after_first: afterFirst,
              after_second: afterSecond,
              after_plus_one: afterPlusOne,
            });
          }
        }
      }
    }
  }
}
assert.equal(lengthSegmentTrials, 2176);
assert.deepEqual(lengthSegmentLocks, [{
  radix: 60,
  addressOrigin: 0,
  direction: "forward",
  from: [15, 0, 9, 236],
  to: [15, 9, 11, 748],
  after_first: 456,
  after_second: 661,
  after_plus_one: 748,
}]);

const boundaryStates = p15Annotation.large_punctuation.map(([offset]) => {
  assert.ok(offset < canonicalPath.length);
  const exponent = canonicalPath[offset];
  return {
    offset,
    signed_word: words[offset],
    exponent,
    coordinate: [Math.floor(exponent / MOD), exponent % MOD],
  };
});
assert.deepEqual(boundaryStates, [
  { offset: 0, signed_word: "HELLO", exponent: 236, coordinate: [8, 4] },
  { offset: 9, signed_word: "LIBER", exponent: 456, coordinate: [15, 21] },
  { offset: 20, signed_word: "MEANING", exponent: 661, coordinate: [22, 23] },
]);

const output = {
  classification:
    "exact post-discovery source cross-lock; no unknown plaintext or body cipher",
  p15: {
    red_spans: [[0, 9], [9, 11]],
    large_red13_boundaries: [0, 9, 20],
    first_red_exponent: p15First.exponent,
    second_red_exponent: p15Second.exponent,
  },
  navigation_family: variants,
  unique_same_page_hit: allHits[0],
  canonical: {
    route_steps: routeSteps,
    penultimate_exponent: penultimate,
    penultimate_coordinate: penultimateCoordinate,
    terminal_boundary: terminalBoundary,
    phrase_indices: phraseIndices,
    phrase: phraseIndices.map((index) => words[index]).join(" "),
    boundary_states: boundaryStates,
  },
  red_length_walk: {
    charged_source_variants: red.length * 8,
    red_to_red_edges: redLengthEdges,
    chains: redLengthChains,
    coherent_chains: coherentRedLengthChains,
  },
  complete_red_pair_charge: {
    reachable_ordered_variant_hits: allRedReachable.length,
    consecutive_locks: consecutiveLocks,
    length_segment_trials: lengthSegmentTrials,
    length_segment_locks: lengthSegmentLocks,
  },
  evidence_boundary:
    "The source/table/Q operations predate this observation, and the eight natural radix/origin/sign variants are fully charged. The semantic reading of the consecutive 20,21,22,23 tuple was recognized post-discovery, so it strengthens the navigation hypothesis but is not a discovery-wide probability or plaintext recovery.",
};

const json = JSON.stringify(output, null, 2);
console.log(json);
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(
    path.join(process.env.RUNNER_TEMP, "source-test-output.json"),
    json,
  );
}
