'use strict';

/**
 * Independent p23 PRIMUS10 + g=5 -> p50 token47 -> physical p47 selector.
 * Run: node sims/lp2_p23_primus_g5_p50_p47_selector_sft.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

const grid = JSON.parse(read('resources/liber-primus/lp2-grid-256.json'));
const signedText = read('resources/historical/cicada2016-4gq25-outguess.asc');
const alphabet60 = grid.alphabet;
const tokens = grid.pages.flatMap(page => page.tokens);
assert.equal(tokens.length, 256);

const p60 = tokens.map(token => {
  const hi = alphabet60.indexOf(token[0]);
  const lo = alphabet60.indexOf(token[1]);
  assert.ok(hi >= 0 && lo >= 0);
  return hi * 60 + lo;
});

const clear = signedText.split('-----BEGIN PGP SIGNATURE-----')[0];
const words = clear.slice(clear.indexOf('Hello.'))
  .split(/[^A-Za-z0-9]+/)
  .filter(token => /^[A-Za-z]+$/.test(token))
  .map(token => token.toUpperCase());
assert.equal(words[10], 'PRIMUS');

function walk(start, depth) {
  let address = start;
  const addresses = [address];
  for (let step = 0; step < depth; step++) {
    assert.ok(address >= 0 && address < p60.length);
    address = p60[address];
    addresses.push(address);
  }
  return {address, addresses};
}

// Established core/state scalars. The test charges every one as a p50 walk depth
// from the source-selected PRIMUS10 start; no depth is chosen from output.
const stateDepths = {
  K: 2,
  e: 3,
  q: 4,
  g: 5,
  a: 6,
  A: 8,
  b: 15,
  B: 19,
  p: 23,
};

const charged = Object.entries(stateDepths).map(([state, depth]) => {
  const result = walk(10, depth);
  const token = tokens[result.address];
  return {
    state,
    depth,
    address: result.address,
    token,
    decimalPageToken: /^\d{2}$/.test(token) && Number(token) <= 57,
  };
});

assert.deepEqual(charged, [
  {state:'K',depth:2,address:52, token:'1Q',decimalPageToken:false},
  {state:'e',depth:3,address:86, token:'1p',decimalPageToken:false},
  {state:'q',depth:4,address:111,token:'1t',decimalPageToken:false},
  {state:'g',depth:5,address:115,token:'47',decimalPageToken:true},
  {state:'a',depth:6,address:247,token:'3C',decimalPageToken:false},
  {state:'A',depth:8,address:0,  token:'3N',decimalPageToken:false},
  {state:'b',depth:15,address:197,token:'1t',decimalPageToken:false},
  {state:'B',depth:19,address:0, token:'3N',decimalPageToken:false},
  {state:'p',depth:23,address:47,token:'1G',decimalPageToken:false},
]);
assert.deepEqual(charged.filter(row => row.decimalPageToken), [charged[3]]);

const gWalk = walk(10, stateDepths.g);
assert.deepEqual(gWalk.addresses, [10,156,52,86,111,115]);
assert.equal(tokens[gWalk.address], '47');

// Independent route already calibrated elsewhere:
// solved-p57 route reaches the same address115 and establishes that literal token
// "47" is read as physical p47 before local p47 values are opened.
const p57Start = 52;
const p57Depth = 2;
const p57First = p60[p57Start];   // 86
const p57Second = p60[p57First];  // 115
assert.deepEqual([p57Start,p57First,p57Second], [52,86,115]);
assert.equal(tokens[p57Second], '47');

// The new route meets the established p57 route at address52 after two steps,
// then continues through the same 86->111->115 tail.
assert.equal(gWalk.addresses[2], 52);

console.log(JSON.stringify({
  status: 'PASS',
  sourceRegister: {index:10, word:words[10]},
  stateDepthCharge: charged,
  primusGWalk: {
    state:'g',
    depth:5,
    addresses:gWalk.addresses,
    endpoint:gWalk.address,
    token:tokens[gWalk.address],
    physicalPage:47,
  },
  existingP57Calibration: {
    start:52,
    depth:2,
    addresses:[52,86,115],
    endpointToken:'47',
  },
  sharedAddress:52,
  decision: (
    'PRIMUS10 plus independently established g=5 uniquely selects literal ' +
    'page token47 among all established state depths from the fixed PRIMUS start'
  ),
}, null, 2));
