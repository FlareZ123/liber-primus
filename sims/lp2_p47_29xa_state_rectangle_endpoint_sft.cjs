#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
/** @param {string} p */
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r/g, "");

const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const raw = read("resources/lp2-transcription.txt");
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = raw.split(/^\s*%\s*$/m);

/** @param {number} x */
const mod = (x) => ((x % 29) + 29) % 29;

/** @param {number[]} values */
function product29(values) {
  return values.reduce((product, value) => mod(product * value), 1);
}

/** @param {number} page */
function physicalPart(page) {
  return parts[page <= 49 ? page : page - 1] || "";
}

/**
 * @param {number} page
 * @returns {{ordinal:number,start:number,end:number,length:number,values:number[]}[]}
 */
function pageGroups(page) {
  const block = physicalPart(page);
  const groups = [];
  let current = null;
  let offset = 0;
  let line = 1;

  const finish = () => {
    if (current) groups.push(current);
    current = null;
  };

  for (const character of block) {
    const value = runeIndex.get(character);
    if (value !== undefined) {
      if (!current) current = { start: offset, sites: [] };
      current.sites.push({ offset, line, value });
      offset += 1;
    } else if (character === "/") {
      line += 1;
    } else if (/\s/u.test(character)) {
    } else {
      finish();
    }
  }
  finish();

  return groups.map((group, index) => ({
    ordinal: index + 1,
    start: group.start,
    end: group.sites[group.sites.length - 1].offset + 1,
    length: group.sites.length,
    values: group.sites.map((site) => site.value),
  }));
}

/** @param {number} page */
function pageValues(page) {
  const found = corpus.pages.find((entry) => entry.page === page);
  assert.ok(found);
  return found.indices;
}

const p47 = pageValues(47);
const start = 38;
const X = p47.slice(38, 42);
const Y = p47.slice(42, 44);
assert.deepEqual(X, [1,3,15,4]);
assert.deepEqual(Y, [7,25]);

const a = product29(X);
assert.equal(a, 6);
assert.equal(X.length + Y.length, a);

const endpoint = start + 29 * a;
assert.equal(endpoint, 212);

const p47Groups = pageGroups(47);
const terminal = p47Groups.find((group) => group.end === endpoint);
assert.ok(terminal);
assert.deepEqual(
  {
    ordinal: terminal.ordinal,
    start: terminal.start,
    end: terminal.end,
    length: terminal.length,
  },
  { ordinal: 47, start: 206, end: 212, length: 6 },
);
assert.equal(terminal.length, a);

const stateWidths = [
  ["K",2],
  ["e",3],
  ["q",4],
  ["g",5],
  ["a",6],
  ["A",8],
];
const widthCharge = stateWidths.map(([name, width]) => {
  const end = start + 29 * width;
  const group = p47Groups.find((candidate) => candidate.end === end) || null;
  return {
    name,
    width,
    end,
    within: end <= p47.length,
    group: group ? {
      ordinal: group.ordinal,
      start: group.start,
      end: group.end,
      length: group.length,
    } : null,
    width_match: !!group && group.length === width,
  };
});

assert.deepEqual(
  widthCharge.map((row) => [row.name,row.end,row.group && row.group.length,row.width_match]),
  [
    ["K",96,null,false],
    ["e",125,null,false],
    ["q",154,null,false],
    ["g",183,4,false],
    ["a",212,6,true],
    ["A",270,3,false],
  ],
);
assert.deepEqual(widthCharge.filter((row) => row.width_match).map((row) => row.name), ["a"]);

const edgeData = [
  { page:12, start:250, X:[0,9,27,5] },
  { page:27, start:28,  X:[23,11,1] },
  { page:41, start:122, X:[5,18,9,24,3,4,16,2] },
  { page:47, start:38,  X:[1,3,15,4] },
  { page:52, start:34,  X:[2,26,20,14] },
  { page:55, start:70,  X:[23,11,1] },
];

const edgeCharge = edgeData.map((edge) => {
  const width = product29(edge.X);
  const end = edge.start + 29 * width;
  const values = pageValues(edge.page);
  const group = pageGroups(edge.page).find((candidate) => candidate.end === end) || null;
  return {
    page: edge.page,
    start: edge.start,
    width,
    end,
    within: end <= values.length,
    group: group ? {
      ordinal: group.ordinal,
      length: group.length,
      start: group.start,
      end: group.end,
    } : null,
    width_match: !!group && group.length === width,
  };
});

assert.deepEqual(
  edgeCharge.map((row) => [row.page,row.width,row.end,row.within,row.group && row.group.ordinal,row.group && row.group.length,row.width_match]),
  [
    [12,0,250,true,62,10,false],
    [27,21,637,false,null,null,false],
    [41,12,470,false,null,null,false],
    [47,6,212,true,47,6,true],
    [52,2,92,true,null,null,false],
    [55,21,679,false,null,null,false],
  ],
);
assert.deepEqual(edgeCharge.filter((row) => row.width_match).map((row) => row.page), [47]);

console.log(JSON.stringify({
  schema: "lp2-p47-29xa-state-rectangle-endpoint-v1",
  classification: "post-discovery source/state endpoint cross-lock; no plaintext",
  selected_edge: {
    page:47,
    start,
    X,
    Y,
    a,
    edge_total_length: X.length + Y.length,
  },
  geometry: {
    rows:29,
    columns:a,
    rune_length:29*a,
    endpoint,
    terminal_group: {
      ordinal:terminal.ordinal,
      start:terminal.start,
      end:terminal.end,
      length:terminal.length,
    },
  },
  state_width_charge:widthCharge,
  q_edge_family_charge:edgeCharge,
}, null, 2));
console.log("SFT PASS: p47 Q edge -> GP29 x a -> exact six-rune group47 endpoint");
