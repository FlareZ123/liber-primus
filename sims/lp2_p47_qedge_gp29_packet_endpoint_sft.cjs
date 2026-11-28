"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, "resources/liber-primus/lp2-corpus.json"), "utf8"),
);
const raw = fs
  .readFileSync(path.join(ROOT, "resources/liber-primus/lp2-transcription.txt"), "utf8")
  .replace(/\r/g, "");
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));

function pageLocalGroups(page) {
  const block = raw.split("%")[page <= 49 ? page : page - 1] || "";
  let offset = 0;
  let current = [];
  let start = null;
  const groups = [];
  function finish() {
    if (!current.length) return;
    groups.push({ start, values: current.slice(), length: current.length });
    current = [];
    start = null;
  }
  for (const ch of block) {
    if (runeIndex.has(ch)) {
      if (!current.length) start = offset;
      current.push(runeIndex.get(ch));
      offset += 1;
    } else if (ch === "/" || /\s/u.test(ch)) {
      // Printed line-wrap/whitespace preserves a group.
    } else {
      finish();
    }
  }
  finish();
  return groups;
}

const canonicalEdges = [
  [12,250,254],
  [27,28,31],
  [41,122,130],
  [47,38,42],
  [52,34,38],
  [55,70,73],
];

const GP_ROWS = corpus.runes.length;
assert.equal(GP_ROWS, 29);

const charge = [];
for (const [page, firstStart, secondStart] of canonicalEdges) {
  const groups = pageLocalGroups(page);
  const i1 = groups.findIndex((group) => group.start === firstStart);
  const i2 = groups.findIndex((group) => group.start === secondStart);
  assert(i1 >= 0 && i2 >= 0);
  assert.equal(i2, i1 + 1);
  const widths = [
    ["first", groups[i1].length],
    ["second", groups[i2].length],
    ["packet", groups[i1].length + groups[i2].length],
  ];
  for (const [kind, width] of widths) {
    const endpoint = firstStart + GP_ROWS * width;
    const pageRunes = corpus.pages.find((entry) => entry.page === page).runic_count;
    const startIndex = groups.findIndex((group) => group.start === endpoint);
    const endIndex = groups.findIndex(
      (group) => group.start + group.length === endpoint
    );
    charge.push({
      page,
      kind,
      width,
      endpoint,
      inBounds: endpoint <= pageRunes,
      boundary: startIndex >= 0 || endIndex >= 0,
      startOrdinal: startIndex + 1,
      endOrdinal: endIndex + 1,
    });
  }
}

const packetHits = charge.filter(
  (row) => row.kind === "packet" && row.inBounds && row.boundary
);
assert.deepEqual(packetHits, [{
  page:47,
  kind:"packet",
  width:6,
  endpoint:212,
  inBounds:true,
  boundary:true,
  startOrdinal:48,
  endOrdinal:47,
}]);

const p47Charge = charge.filter((row) => row.page === 47);
assert.deepEqual(
  p47Charge.map((row) => [row.kind,row.width,row.endpoint,row.boundary]),
  [
    ["first",4,154,false],
    ["second",2,96,false],
    ["packet",6,212,true],
  ],
);

// The selected packet endpoint encloses local group47 without using its ordinal
// to choose the endpoint.
const p47Groups = pageLocalGroups(47);
assert.equal(p47Groups[46].start, 206);
assert.equal(p47Groups[46].length, 6);
assert.equal(p47Groups[46].start + p47Groups[46].length, 212);
assert.equal(p47Groups[47].start, 212);

// Boundary density control for the p47 packet width. This prevents treating
// n=29 as intrinsically rare after discovery.
const boundaryRows = [];
const p47Runes = corpus.pages.find((entry) => entry.page === 47).runic_count;
for (let n = 1; 38 + 6 * n <= p47Runes; n += 1) {
  const endpoint = 38 + 6 * n;
  const startIndex = p47Groups.findIndex((group) => group.start === endpoint);
  const endIndex = p47Groups.findIndex(
    (group) => group.start + group.length === endpoint
  );
  if (startIndex >= 0 || endIndex >= 0) {
    boundaryRows.push({
      n,
      endpoint,
      startOrdinal: startIndex + 1,
      endOrdinal: endIndex + 1,
    });
  }
}
assert.equal(boundaryRows.length, 14);
assert.ok(boundaryRows.some((row) => row.n === 29));

console.log(JSON.stringify({
  gpRows: GP_ROWS,
  canonicalEdgeCharge: charge,
  fullPacketGp29BoundaryHits: packetHits,
  p47RivalWidths: p47Charge,
  p47PacketBoundaryDensity: {
    testedRows: Math.floor((p47Runes - 38) / 6),
    boundaryHitCount: boundaryRows.length,
    boundaryRows,
  },
  selectedSpan: {
    start: 38,
    width: 6,
    rows: 29,
    end: 212,
    finalContainedGroup: 47,
    nextGroup: 48,
  },
}, null, 2));
