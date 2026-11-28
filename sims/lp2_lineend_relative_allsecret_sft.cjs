"use strict";

/**
 * Exact all-secret test for a global GP29 bijection keyed by distance to the
 * end of each original LP2 printed line, with the line-start-relative rival.
 *
 * State is d = line.length - 1 - column (0 at the final rune), with no modulo,
 * phase, word reset, page key, chapter key, or other private state. A full
 * bijection exists for a donor iff the per-distance forward and reverse maps
 * are both consistent; every consistent partial injection extends to S_29.
 *
 * Run: node sims/lp2_lineend_relative_allsecret_sft.cjs
 * No unknown plaintext or historical author-selected line clock is claimed.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(ROOT, name), "utf8");

const gp = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const rune = new Map(gp.runes.map((x, i) => [x, i]));
const pageTexts = read("resources/liber-primus/lp2-transcription.txt")
  .split("%").slice(0, 55); // 55 rune-bearing pages; numeric-only p50 is absent.
const lines = [];
for (const page of pageTexts) {
  for (const raw of page.split("/")) {
    const line = [...raw].filter(ch => rune.has(ch)).map(ch => rune.get(ch));
    if (line.length) lines.push(line);
  }
}
const cipher = lines.flat();
const total = cipher.length;
const maxDistance = Math.max(...lines.map(line => line.length));
assert.deepEqual([total, lines.length, maxDistance], [12956, 594, 26]);
assert.deepEqual(cipher, gp.pages.slice(0, 56).flatMap(page => page.indices));

function distance(line, column, orientation) {
  if (orientation === "end") return line.length - 1 - column;
  if (orientation === "start") return column;
  if (orientation === "stationary") return 0;
  throw new Error("unknown state orientation");
}

/** Profile a tape under the original 594 physical line lengths. */
function profile(tape, orientation) {
  assert.equal(tape.length, total);
  const counts = Array.from({ length: maxDistance }, () => Array(29).fill(0));
  let pos = 0;
  for (const line of lines) {
    for (let j = 0; j < line.length; j++) {
      counts[distance(line, j, orientation)][tape[pos++]]++;
    }
  }
  let same = 0, possible = 0, capacity = 0;
  const byDistance = [];
  for (let d = 0; d < maxDistance; d++) {
    const cell = counts[d];
    const n = cell.reduce((a, b) => a + b, 0);
    const pairs = cell.reduce((a, b) => a + b * (b - 1) / 2, 0);
    const largest = Math.max(...cell);
    same += pairs;
    possible += n * (n - 1) / 2;
    capacity += largest;
    byDistance.push({ distance: d, positions: n, largestCipherCount: largest,
      observedSymbols: cell.filter(x => x > 0).length, equalPairs: pairs });
  }
  return {
    same, possible, rate: same / possible, E: tape.filter(x => x === 18).length,
    ECapacity: capacity, byDistance
  };
}

/**
 * Exact existence test for one global 29-symbol bijection per distance.
 * A consistent partial forward/reverse injection extends to a full bijection.
 */
function mapTest(cipherTape, plainTape, orientation, lineSet = lines) {
  const expectedLength = lineSet.reduce((sum, line) => sum + line.length, 0);
  const stateCount = Math.max(...lineSet.map(line => line.length));
  assert.equal(cipherTape.length, expectedLength);
  assert.equal(plainTape.length, expectedLength);
  const forward = Array.from({ length: stateCount }, () => Array(29).fill(-1));
  const reverse = Array.from({ length: stateCount }, () => Array(29).fill(-1));
  let pos = 0, conflicts = 0;
  for (const line of lineSet) {
    for (let j = 0; j < line.length; j++) {
      const d = distance(line, j, orientation);
      const c = cipherTape[pos], p = plainTape[pos++];
      if (forward[d][c] !== -1 && forward[d][c] !== p) conflicts++;
      if (reverse[d][p] !== -1 && reverse[d][p] !== c) conflicts++;
      forward[d][c] = p;
      reverse[d][p] = c;
    }
  }
  return { ok: conflicts === 0, conflicts, forward, reverse };
}

const tokens = gp.translit.map((value, i) => ({ value, i }))
  .sort((a, b) => b.value.length - a.value.length);

/** Existing repository GP29-native English normalization, frozen. */
function native(source, sourceIO) {
  const result = [];
  for (let word of source.toUpperCase().match(/[A-Z]+/g) || []) {
    word = word.replace(/QU/g, "CW").replace(/V/g, "U")
      .replace(/[KQ]/g, "C").replace(/Z/g, "S").replace(/ING/g, "NG");
    if (sourceIO) word = word.replace(/IO/g, "IA");
    for (let i = 0; i < word.length;) {
      const token = tokens.find(x => word.startsWith(x.value, i));
      assert.ok(token, "unmapped GP29 token at " + word.slice(i));
      result.push(token.i);
      i += token.value.length;
    }
  }
  return result;
}

function windows(tape) {
  const result = [];
  for (let k = 0; k + total <= tape.length; k += total) {
    result.push(tape.slice(k, k + total));
  }
  return result;
}

function summary(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return {
    n: sorted.length,
    min: sorted[0],
    median: sorted[Math.floor(sorted.length / 2)],
    max: sorted[sorted.length - 1]
  };
}

const original = {
  end: profile(cipher, "end"),
  start: profile(cipher, "start")
};
assert.deepEqual([
  original.end.same, original.end.possible, original.end.ECapacity,
  original.start.same, original.start.possible, original.start.ECapacity
], [125362, 3638562, 674, 126508, 3638562, 684]);

const candidates = [];
const donorCounts = {};
for (const [name, file, expected] of [
  ["Gibran", "resources/control/gibran_prophet_58585.txt", 4],
  ["Shakespeare", "resources/control/shakespeare_first300k.txt", 16],
  ["Emerson", "resources/control/emerson_essays_2944.txt", 24]
]) {
  donorCounts[name] = {};
  for (const sourceIO of [false, true]) {
    const ws = windows(native(read(file), sourceIO));
    assert.equal(ws.length, expected);
    const modeName = sourceIO ? "sourceIO" : "legacyIO";
    donorCounts[name][modeName] = ws.length;
    ws.forEach((tape, index) => candidates.push({
      name: name + "_" + modeName, index, tape
    }));
  }
}

const latinWords = read("resources/control/latin-vulgate-gp-wholewords.txt")
  .split(/\r?\n/).map(line => line.trim())
  .filter(line => /^[0-9A-S]+$/.test(line));
assert.equal(latinWords.length, 39835);
const latinAlphabet = "0123456789ABCDEFGHIJKLMNOPQRS";
const latin = [...latinWords.join("")].map(ch => latinAlphabet.indexOf(ch));
assert.equal(latin.length, 204802);
assert.ok(latin.every(x => x >= 0));
const latinWindows = windows(latin);
assert.equal(latinWindows.length, 15);
latinWindows.forEach((tape, index) =>
  candidates.push({ name: "LatinVulgate", index, tape }));

const beowulf = JSON.parse(read("resources/control/beowulf_oe_gp_profile_corrected.json"));
const oldEnglish = [...beowulf.sourceGpBase29].map(
  ch => beowulf.positiveControlAlphabet.indexOf(ch));
assert.equal(oldEnglish.length, 48012);
assert.ok(oldEnglish.every(x => x >= 0));
const oldEnglishWindows = windows(oldEnglish);
assert.equal(oldEnglishWindows.length, 3);
oldEnglishWindows.forEach((tape, index) =>
  candidates.push({ name: "OldEnglishBeowulf", index, tape }));

assert.equal(candidates.length, 106);
const controlSummary = {};
for (const orientation of ["end", "start"]) {
  const profiles = candidates.map(candidate => profile(candidate.tape, orientation));
  const exact = candidates.filter(candidate =>
    mapTest(cipher, candidate.tape, orientation).ok);
  controlSummary[orientation] = {
    windows: candidates.length,
    exactBijectionMatches: exact.length,
    E: summary(profiles.map(x => x.E)),
    equalPairs: summary(profiles.map(x => x.same)),
    equalPairRate: summary(profiles.map(x => x.rate))
  };
}
assert.deepEqual([
  controlSummary.end.exactBijectionMatches,
  controlSummary.end.E.min,
  controlSummary.end.equalPairs.min,
  controlSummary.start.exactBijectionMatches,
  controlSummary.start.E.min,
  controlSummary.start.equalPairs.min
], [0, 1381, 205527, 0, 1381, 205164]);
assert.ok(controlSummary.end.E.min > original.end.ECapacity);
assert.ok(controlSummary.start.E.min > original.start.ECapacity);
assert.ok(controlSummary.end.equalPairs.min > original.end.same);
assert.ok(controlSummary.start.equalPairs.min > original.start.same);

/**
 * Source-authentic LP1 solved/plain controls. The external KOAN1 transcription
 * has the two documented WHAT/WHO errors; apply the published 780->778
 * correction before exact alignment. Page groups are fixed by source rune
 * counts, not by cipher fit.
 */
const lp1Pages = read("resources/transcriptions/lp1_wulfic_canonical.txt")
  .split("%").slice(0, 15).map(page => page.split("/")
    .map(raw => [...raw].filter(ch => rune.has(ch)).map(ch => rune.get(ch)))
    .filter(line => line.length));
const relikd = JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const sourceByName = new Map(relikd.sections.map(section => [section.name, section.source_text]));
const pageGroups = {
  "0_warning": [0],
  "0_welcome": [1, 2],
  "0_wisdom": [3],
  "0_koan_1": [4, 5, 6, 7],
  "0_loss_of_divinity": [8, 9, 10, 11],
  "jpg107-167": [12, 13],
  "jpg229": [14]
};
const lp1Controls = {};
for (const [name, pages] of Object.entries(pageGroups)) {
  let plain = [...(sourceByName.get(name) || "")]
    .filter(ch => rune.has(ch)).map(ch => rune.get(ch));
  assert.ok(plain.length, "missing pinned LP1 donor " + name);
  if (name === "0_koan_1") {
    const A = rune.get("ᚪ"), T = rune.get("ᛏ"), O = rune.get("ᚩ");
    for (const offset of [279, 142]) {
      assert.deepEqual(plain.slice(offset, offset + 2), [A, T]);
      plain.splice(offset, 2, O);
    }
    assert.equal(plain.length, 778);
  }
  const sourceLines = pages.flatMap(page => lp1Pages[page]);
  const sourceCipher = sourceLines.flat();
  assert.equal(sourceCipher.length, plain.length, name + " source/donor length");
  const end = mapTest(sourceCipher, plain, "end", sourceLines);
  const start = mapTest(sourceCipher, plain, "start", sourceLines);
  const stationary = mapTest(sourceCipher, plain, "stationary", sourceLines);
  lp1Controls[name] = {
    runes: plain.length,
    lineEnd: { ok: end.ok, conflicts: end.conflicts },
    lineStart: { ok: start.ok, conflicts: start.conflicts },
    oneStationaryBijection: stationary.ok
  };
}
const expectedLP1Pass = new Set([
  "0_warning", "0_wisdom", "0_koan_1", "0_loss_of_divinity", "jpg229"
]);
for (const name of Object.keys(pageGroups)) {
  const expected = expectedLP1Pass.has(name);
  assert.equal(lp1Controls[name].lineEnd.ok, expected, name + " line-end control");
  assert.equal(lp1Controls[name].lineStart.ok, expected, name + " line-start control");
  if (expected) assert.equal(lp1Controls[name].oneStationaryBijection, true);
}

/** Deterministic Fisher-Yates permutations for matched positive plants. */
function permutation(seed) {
  let state = seed >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  const result = Array.from({ length: 29 }, (_, i) => i);
  for (let i = 28; i > 0; i--) {
    const j = random() % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function plant(plain, orientation) {
  const tables = Array.from({ length: maxDistance }, (_, d) =>
    permutation(0x42c12577 + d * 997));
  const result = [];
  let pos = 0;
  for (const line of lines) {
    for (let j = 0; j < line.length; j++) {
      result.push(tables[distance(line, j, orientation)][plain[pos++]]);
    }
  }
  return result;
}

function recover(cipherTape, plainTape, orientation) {
  const maps = mapTest(cipherTape, plainTape, orientation);
  assert.ok(maps.ok, "positive plant key map must be consistent");
  const result = [];
  let pos = 0;
  for (const line of lines) {
    for (let j = 0; j < line.length; j++) {
      const d = distance(line, j, orientation);
      result.push(maps.forward[d][cipherTape[pos++]]);
    }
  }
  return result;
}

const plantPlain = candidates.find(x =>
  x.name === "Gibran_sourceIO" && x.index === 0).tape;
const endPlant = plant(plantPlain, "end");
const startPlant = plant(plantPlain, "start");
const positivePlants = {
  end: {
    correct: mapTest(endPlant, plantPlain, "end").conflicts,
    wrongOrientation: mapTest(endPlant, plantPlain, "start").conflicts,
    recoveredRunes: recover(endPlant, plantPlain, "end")
      .filter((x, i) => x === plantPlain[i]).length
  },
  start: {
    correct: mapTest(startPlant, plantPlain, "start").conflicts,
    wrongOrientation: mapTest(startPlant, plantPlain, "end").conflicts,
    recoveredRunes: recover(startPlant, plantPlain, "start")
      .filter((x, i) => x === plantPlain[i]).length
  }
};
assert.deepEqual([
  positivePlants.end.correct, positivePlants.end.recoveredRunes,
  positivePlants.start.correct, positivePlants.start.recoveredRunes
], [0, 12956, 0, 12956]);
assert.ok(positivePlants.end.wrongOrientation > 0);
assert.ok(positivePlants.start.wrongOrientation > 0);

console.log(JSON.stringify({
  classification: "exact finite native-register exclusion; no LP2 plaintext or key",
  model: {
    lineEnd: "d = line.length - 1 - column; one global GP29 bijection per d",
    rival: "d = column; one global GP29 bijection per d",
    maxDistance: maxDistance - 1,
    noModulo: true,
    noWordReset: true,
    noPageOrChapterKeys: true
  },
  original: {
    runes: total, printedLines: lines.length,
    lineEnd: {
      equalPairs: original.end.same, eligiblePairs: original.end.possible,
      rate: original.end.rate, ECapacity: original.end.ECapacity
    },
    lineStart: {
      equalPairs: original.start.same, eligiblePairs: original.start.possible,
      rate: original.start.rate, ECapacity: original.start.ECapacity
    }
  },
  nativeControls: {
    candidateWindows: candidates.length,
    sourceWindows: 62,
    EnglishWindowsPerFrozenSpelling: 44,
    EnglishSpellingModes: 2,
    LatinWindows: 15,
    OldEnglishWindows: 3,
    lineEnd: controlSummary.end,
    lineStart: controlSummary.start
  },
  lp1AuthenticDonorControls: lp1Controls,
  positivePlants
}, null, 2));
