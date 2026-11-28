#!/usr/bin/env node
"use strict";

/**
 * Q/ROAD duplicated-bookend -> p47 state handoff.
 *
 * Reconstructs from canonical repository sources:
 *  - all complete unknown-word Q states;
 *  - the frozen base60/zero-origin/forward own-length ROAD edge family;
 *  - the unique second-word continuation into another ROAD edge start;
 *  - the p47:38 self-bracketed four-rune packet;
 *  - the complete historical DH23 state implied by ordinary descriptors
 *    plus the pre-existing state relation g=q+1.
 *
 * This is source-only navigation/state recovery. It does not decrypt unknown
 * plaintext and does not define a body cipher.
 *
 * Run: node sims/lp2_q_road_bookend_p47_dh_handoff_sft.cjs
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
/** @param {string} p */
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid = JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const transcription = read("resources/liber-primus/lp2-transcription.txt");

const MOD = 29;
const ORDER = 840;
/** @param {number} x @param {number} [m] */
const mod = (x, m = MOD) => ((x % m) + m) % m;

/** @param {[number,number]} x @param {[number,number]} y */
function multiply(x, y) {
  return [
    mod(x[0] * y[0] + 8 * x[1] * y[1]),
    mod(x[0] * y[1] + x[1] * y[0] + 3 * x[1] * y[1]),
  ];
}

/** @param {number[]} values */
function evaluate(values) {
  let total = [0, 0];
  let power = [1, 0];
  for (const coefficient of values) {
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
let qState = [1, 0];
for (let exponent = 0; exponent < ORDER; exponent += 1) {
  dlog.set(qState.join(","), exponent);
  qState = multiply(qState, Q);
}
assert.deepEqual(qState, [1, 0]);

const runeIndex = new Map(corpus.runes.map((r, i) => [r, i]));
const parts = transcription.split(/^\s*%\s*$/m).slice(0, 55);

/**
 * Parse complete words across page seams, with p50 separating the two tapes.
 * @param {number[]} pages
 * @param {string} tape
 */
function seamWords(pages, tape) {
  const words = [];
  let current = [];
  let first = null;

  const flush = () => {
    if (!current.length) return;
    words.push({ values: current.slice(), first, tape });
    current = [];
    first = null;
  };

  for (const page of pages) {
    const source = corpus.pages.find((x) => x.page === page).indices;
    const segment = parts[page >= 51 ? page - 1 : page];
    let offset = 0;

    for (const ch of segment) {
      const value = runeIndex.get(ch);
      if (value !== undefined) {
        if (!current.length) first = { page, local: offset };
        assert.equal(source[offset], value, "transcription/corpus mismatch");
        current.push(value);
        offset += 1;
      } else if (ch === "/" || /\s/u.test(ch)) {
        continue;
      } else {
        flush();
      }
    }
    assert.equal(offset, source.length, "page rune-count mismatch");
  }
  flush();
  return words;
}

const tapes = [
  seamWords(Array.from({ length: 50 }, (_, i) => i), "p0-49"),
  seamWords([51, 52, 53, 54, 55], "p51-55"),
];
assert.deepEqual(tapes.map((x) => x.length), [2712, 184]);

const tokens = grid.pages.flatMap((p) => p.tokens);
const alphabet60 = grid.alphabet;

/** @param {string} token */
function tokenValue60(token) {
  const high = alphabet60.indexOf(token[0]);
  const low = alphabet60.indexOf(token[1]);
  assert.ok(high >= 0 && low >= 0);
  return high * 60 + low;
}

/** @param {number} exponent */
function nextRoad(exponent) {
  const address = exponent % MOD;
  return (exponent + tokenValue60(tokens[address])) % ORDER;
}

/** @param {number} exponent @param {number} steps */
function advance(exponent, steps) {
  for (let i = 0; i < steps; i += 1) exponent = nextRoad(exponent);
  return exponent;
}

/** @param {number[]} values */
function exponentOf(values) {
  return dlog.get(evaluate(values).join(","));
}

/** @param {number[]} values */
function sum29(values) {
  return mod(values.reduce((a, b) => a + b, 0));
}

/** @param {number[]} values */
function product29(values) {
  return values.reduce((a, b) => mod(a * b), 1);
}

const allWords = tapes.flat();
const edges = [];
let adjacentPairs = 0;

for (const tape of tapes) {
  for (let i = 0; i + 1 < tape.length; i += 1) {
    adjacentPairs += 1;
    const first = tape[i];
    const second = tape[i + 1];
    const a = exponentOf(first.values);
    const b = exponentOf(second.values);
    if (a === undefined || b === undefined) continue;
    if (advance(a, first.values.length) !== b) continue;

    edges.push({
      first,
      second,
      first_state: a,
      second_state: b,
      continuation: advance(b, second.values.length),
    });
  }
}

assert.equal(adjacentPairs, 2894);
assert.equal(edges.length, 6);
assert.deepEqual(
  edges.map((x) => [x.first.first.page, x.first.first.local, x.second.first.local]),
  [
    [12, 250, 254],
    [27, 28, 31],
    [41, 122, 130],
    [47, 38, 42],
    [52, 34, 38],
    [55, 70, 73],
  ],
);

const edgeStartStates = new Set(edges.map((x) => x.first_state));
const continuationStates = new Set(edges.map((x) => x.continuation));
const continuationToEdgeStart = [...continuationStates]
  .filter((x) => edgeStartStates.has(x))
  .sort((a, b) => a - b);
assert.deepEqual(continuationToEdgeStart, [690]);

// Exactly two distinct edge types (three physical copies because the
// p27/p55 bookend is duplicated) have a second-word continuation that stays
// in one column and advances the row by that word's own length.
const constantLengthStepEdges = edges.filter((edge) => {
  const states = [edge.second_state];
  let state = edge.second_state;
  for (let step = 0; step < edge.second.values.length; step += 1) {
    state = nextRoad(state);
    states.push(state);
  }
  const coords = states.map((x) => [Math.floor(x / 29), x % 29]);
  const sameColumn = coords.every((x) => x[1] === coords[0][1]);
  const rowStep = coords.slice(1).every(
    (x, i) => mod(x[0] - coords[i][0]) === edge.second.values.length,
  );
  return sameColumn && rowStep;
});
assert.deepEqual(
  constantLengthStepEdges.map((x) => x.first.first.page),
  [12,27,55],
);
const p12Ladder = constantLengthStepEdges.find((x) => x.first.first.page === 12);
assert.ok(p12Ladder);
let p12State = p12Ladder.second_state;
const p12Rows = [Math.floor(p12State / 29)];
for (let step = 0; step < p12Ladder.second.values.length; step += 1) {
  p12State = nextRoad(p12State);
  p12Rows.push(Math.floor(p12State / 29));
}
assert.deepEqual(p12Rows, [12,15,18,21]);
assert.deepEqual(p12Rows, [4 + 8, 15, 23 - 5, 23 - 2]);

const bookendEdges = edges.filter(
  (x) => x.first.values.join(",") === "23,11,1" &&
    x.second.values.join(",") === "17,18,10",
);
assert.equal(bookendEdges.length, 2);
assert.deepEqual(bookendEdges.map((x) => x.first.first.page), [27, 55]);
assert.ok(bookendEdges.every((x) => x.first_state === 70));
assert.ok(bookendEdges.every((x) => x.second_state === 429));
assert.ok(bookendEdges.every((x) => x.continuation === 690));

// The second bookend word is length e=3 and remains in ROAD column23.
// Cell23 is 1R=87=3*29, so every step increments the row by e.
const eRoadPath = (() => {
  const out = [429];
  let state = 429;
  for (let step = 0; step < 3; step += 1) {
    state = nextRoad(state);
    out.push(state);
  }
  return out;
})();
assert.equal(tokens[23], "1R");
assert.equal(tokenValue60(tokens[23]), 87);
assert.deepEqual(eRoadPath, [429, 516, 603, 690]);
assert.deepEqual(
  eRoadPath.map((x) => [Math.floor(x / 29), x % 29]),
  [[14,23],[17,23],[20,23],[23,23]],
);
assert.deepEqual(
  eRoadPath.map((x) => Math.floor(x / 29)),
  [mod(-15), mod(-6 * 2), mod(4 * 5), 23],
);

const state690Words = allWords.filter((w) => exponentOf(w.values) === 690);
assert.deepEqual(
  state690Words.map((w) => [w.first.page, w.first.local, w.values.length]),
  [
    [12, 69, 1],
    [36, 233, 5],
    [40, 167, 4],
    [47, 38, 4],
  ],
);

const state690EdgeStarts = edges.filter((x) => x.first_state === 690);
assert.equal(state690EdgeStarts.length, 1);
const p47Edge = state690EdgeStarts[0];
assert.deepEqual(p47Edge.first.first, { page: 47, local: 38 });
assert.deepEqual(p47Edge.second.first, { page: 47, local: 42 });
assert.deepEqual(p47Edge.first.values, [1, 3, 15, 4]);
assert.deepEqual(p47Edge.second.values, [7, 25]);
assert.equal(p47Edge.second_state, 335);

// Upstream selector: the pre-existing p47/group47 receiving suffix sheds
// to center27, selecting p27. P27's selected six-rune marker is exactly the
// two-word bookend whose Q/ROAD continuation enters this p47 edge.
const page27 = corpus.pages.find((p) => p.page === 27).indices;
const page47Values = corpus.pages.find((p) => p.page === 47).indices;
const p27Marker = page27.slice(28, 34);
const group47 = page47Values.slice(206, 212);
const receivingSuffix = group47.slice(1);

assert.deepEqual(group47, [19, 1, 10, 27, 11, 3]);
assert.deepEqual(receivingSuffix, [1, 10, 27, 11, 3]);
assert.deepEqual(receivingSuffix.slice(1, -1), [10, 27, 11]);
assert.deepEqual(receivingSuffix.slice(2, -2), [27]);
assert.equal(receivingSuffix[2], 27);
assert.deepEqual(p27Marker, [23, 11, 1, 17, 18, 10]);
assert.deepEqual(p27Marker.slice(0, 3), bookendEdges[0].first.values);
assert.deepEqual(p27Marker.slice(3), bookendEdges[0].second.values);

// Self-bracketed four-rune envelope: multiplicative identity at the front,
// own visible length at the back. This source predicate selects p47:38 alone.
const fourRuneWords = allWords.filter((w) => w.values.length === 4);
assert.equal(fourRuneWords.length, 513);

const selfBracketed = fourRuneWords.filter(
  (w) => w.values[0] === 1 && w.values[3] === w.values.length,
);
assert.equal(selfBracketed.length, 1);
assert.deepEqual(selfBracketed[0].first, { page: 47, local: 38 });

const inverseInterior22 = fourRuneWords.filter(
  (w) => mod(w.values[1] * w.values[2], 22) === 1,
);
assert.equal(inverseInterior22.length, 9);
assert.ok(inverseInterior22.some((w) => w.first.page === 47 && w.first.local === 38));

// Reconstruct the fixed DH23 state from ordinary source descriptors.
// The q->g relation is pre-existing project state structure, not inferred
// from a language fit in this test.
const X = p47Edge.first.values;
const Y = p47Edge.second.values;
const q = X.length;
const p = sum29(X);
const a = product29(X);
const e = sum29(Y);
const b = X[2];
const KfromLength = Y.length;

assert.equal(X[0], 1);
assert.equal(X[3], q);
assert.equal(X[1], e);
assert.equal(mod(e * b, p - 1), 1);
assert.equal(product29(Y), 1);

const g = q + 1;
/** @param {number} base @param {number} exponent @param {number} modulus */
function powMod(base, exponent, modulus) {
  let out = 1 % modulus;
  base %= modulus;
  while (exponent > 0) {
    if (exponent & 1) out = out * base % modulus;
    base = base * base % modulus;
    exponent = Math.floor(exponent / 2);
  }
  return out;
}

const A = powMod(g, a, p);
const B = powMod(g, b, p);
const Kserver = powMod(B, a, p);
const Kclient = powMod(A, b, p);
assert.equal(Kserver, Kclient);
assert.equal(Kserver, KfromLength);

const recovered = { p, g, a, b, A, B, K: Kserver, e };
assert.deepEqual(recovered, { p: 23, g: 5, a: 6, b: 15, A: 8, B: 19, K: 2, e: 3 });

// Cross-mechanism closure. The recovered e selects the p55 MAP start inside
// the p47 Q/ROAD edge; recovered g and K then drive the pre-existing p55/p49
// MAP nesting back to literal token47.
assert.equal(advance(p47Edge.first_state, e), 133);
assert.deepEqual(
  edges.filter((edge) => {
    let state = edge.first_state;
    for (let step = 0; step <= edge.first.values.length; step += 1) {
      if (state === 133) return true;
      state = nextRoad(state);
    }
    return false;
  }).map((edge) => edge.first.first),
  [{ page: 47, local: 38 }],
);

/** @param {number} start @param {number} depth */
function advanceMap60(start, depth) {
  const states = [start];
  for (let step = 0; step < depth; step += 1) {
    assert.ok(start >= 0 && start < 256);
    start = grid.bytes[start];
    states.push(start);
  }
  return states;
}

assert.equal(grid.pages.flatMap((page) => page.tokens)[38], "2D");
assert.equal(grid.bytes[38], 133);
const p55ByG = advanceMap60(133, g);
assert.deepEqual(p55ByG, [133, 141, 46, 199, 47, 76]);

const p49CoreSum = p55ByG.at(-1);
assert.equal(p49CoreSum, 76);
const p49Start = grid.bytes[p49CoreSum];
assert.equal(p49Start, 114);
const p49ByK = advanceMap60(p49Start, Kserver);
assert.deepEqual(p49ByK, [114, 197, 115]);
assert.equal(tokens[p49ByK.at(-1)], "47");

console.log(JSON.stringify({
  schema: "lp2-q-road-bookend-p47-dh-handoff-v1",
  classification: "source-only navigation/state recovery; no plaintext or body cipher",
  corpus: {
    complete_word_counts: tapes.map((x) => x.length),
    adjacent_pairs: adjacentPairs,
    four_rune_words: fourRuneWords.length,
  },
  road: {
    physical_edges: edges.map((x) => ({
      first: x.first.first,
      second: x.second.first,
      first_state: x.first_state,
      second_state: x.second_state,
      second_word_continuation: x.continuation,
    })),
    continuation_to_edge_start_intersection: continuationToEdgeStart,
    bookend_continuations: bookendEdges.map((x) => ({
      page: x.first.first.page,
      states: [x.first_state, x.second_state, x.continuation],
    })),
    state690_words: state690Words.map((w) => ({
      first: w.first,
      length: w.values.length,
      values: w.values,
    })),
    unique_state690_outgoing_edge: {
      first: p47Edge.first.first,
      second: p47Edge.second.first,
    },
    upstream_group47_to_bookend: {
      group47,
      receiving_suffix: receivingSuffix,
      shed_center: receivingSuffix[2],
      selected_page: 27,
      p27_marker: p27Marker,
    },
    e_spaced_road_ladders: {
      bookend: {
        states: eRoadPath,
        coords: eRoadPath.map((x) => [Math.floor(x / 29), x % 29]),
        rows_as_state: ["-b", "-aK", "qg", "p"],
      },
      p12_rows: p12Rows,
      constant_length_step_physical_pages: constantLengthStepEdges.map(
        (x) => x.first.first.page,
      ),
    },
  },
  p47_packet: {
    X,
    Y,
    X_descriptors: { length: X.length, sum29: sum29(X), product29: product29(X) },
    Y_descriptors: { length: Y.length, sum29: sum29(Y), product29: product29(Y) },
    X_inner: X.slice(1, -1),
    self_bracketed_four_rune_words: selfBracketed.length,
    four_rune_inverse_interior_mod22: inverseInterior22.length,
    recovered_DH23_state: recovered,
    state_depth_closure: {
      e_road_landing: advance(p47Edge.first_state, e),
      p55_map_by_g: p55ByG,
      p49_core_sum: p49CoreSum,
      p49_start: p49Start,
      p49_map_by_K: p49ByK,
      final_token: tokens[p49ByK.at(-1)],
    },
  },
  decision:
    "The duplicated p27/p55 Q/ROAD edge uniquely continues into the p47:38 Q/ROAD edge at state690. The selected p47 pair reconstructs the fixed DH23 register; e=3 lands on the independently fixed p55 MAP start133, g=5 reaches p49 core sum76, and K=2 from p49 start114 reaches WITHIN115 whose token is literal47. This closes a source-typed p47 state loop without plaintext.",
}, null, 2));
console.log("SFT PASS: group47 SHED -> p27 bookend -> p47 ROAD -> DH23 packet -> p55/p49 MAP -> literal47");
