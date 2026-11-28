#!/usr/bin/env node
"use strict";

/**
 * Critic SFT: charge the descriptor-role freedom behind the floral 3/2/5
 * p47 selector.
 *
 * Input rows are the exact canonical Q/ROAD edge descriptors reproduced by:
 *   sims/lp2_floral_325_qedge_selector_sft.cjs
 *
 * Run:
 *   node sims/lp2_critic_floral_325_rolemap_charge_sft.cjs
 */

const assert = require("node:assert/strict");

const edges = [
  { page: 12, Lx: 4, Sx: 12, Px: 0,  Ly: 3, Sy: 15, Py: 19 },
  { page: 27, Lx: 3, Sx: 6,  Px: 21, Ly: 3, Sy: 16, Py: 15 },
  { page: 41, Lx: 8, Sx: 23, Px: 12, Ly: 4, Sy: 23, Py: 24 },
  { page: 47, Lx: 4, Sx: 23, Px: 6,  Ly: 2, Sy: 3,  Py: 1  },
  { page: 52, Lx: 4, Sx: 4,  Px: 2,  Ly: 5, Sy: 3,  Py: 0  },
  { page: 55, Lx: 3, Sx: 6,  Px: 21, Ly: 3, Sy: 16, Py: 15 },
];

const bases = ["Lx", "Sx", "Px", "Ly", "Sy", "Py"];
const target = [3, 2, 5];
const hits = [];

/**
 * @param {{[key: string]: number}} edge
 * @param {string} first
 * @param {string} second
 * @param {string} third
 * @returns {boolean}
 */
function matches(edge, first, second, third) {
  return edge[first] === target[0]
    && edge[second] === target[1]
    && edge[third] + 1 === target[2];
}

for (const first of bases) {
  for (const second of bases) {
    for (const third of bases) {
      if (new Set([first, second, third]).size !== 3) continue;
      const pages = edges
        .filter((edge) => matches(edge, first, second, third))
        .map((edge) => edge.page);
      if (pages.length) hits.push({ schema: [first, second, `${third}+1`], pages });
    }
  }
}

assert.equal(6 * 5 * 4, 120);
assert.deepEqual(hits, [
  { schema: ["Sy", "Px", "Lx+1"], pages: [52] },
  { schema: ["Sy", "Px", "Sx+1"], pages: [52] },
  { schema: ["Sy", "Ly", "Lx+1"], pages: [47] },
]);

console.log(JSON.stringify({
  schema: "lp2-critic-floral-325-rolemap-charge-v1",
  charged_schema_count: 120,
  target,
  nonempty_schemas: hits,
  published_schema: ["Sy", "Ly", "Lx+1"],
  decision:
    "The floral 3/2/5 tuple does not prospectively select p47 until the previously learned p47 descriptor-role map is supplied.",
}, null, 2));

console.log("SFT PASS: floral selector role-map dependency charged");
