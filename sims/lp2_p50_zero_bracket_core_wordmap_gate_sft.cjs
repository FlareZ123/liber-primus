#!/usr/bin/env node
'use strict';

/**
 * Director #3521: p50 zero-bracket core under the already selected
 * base60 -> GP29 -> authenticated signed-word map.
 *
 * Freeze: core tokens 0L,0v,2U,4B; base60 values [21,57,150,251].
 * Charge only mod29 and the two index origins requested by the issue.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const grid = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-grid-256.json'), 'utf8'));
const signed = fs.readFileSync(path.join(root, 'resources/historical/cicada2016-4gq25-outguess.asc'), 'utf8');

const tokens = grid.pages.flatMap((page) => page.tokens);
assert.equal(tokens.length, 256);
assert.equal(grid.alphabet.length, 60);
assert.equal(grid.alphabet, '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx');

const zeros = tokens
  .map((token, index) => token === '00' ? index : -1)
  .filter((index) => index >= 0);
assert.deepEqual(zeros, [192, 229]);

const interior = tokens.slice(193, 229);
assert.equal(interior.length, 36);
const square6 = Array.from({length: 6}, (_, row) => interior.slice(row * 6, row * 6 + 6));
const square4 = square6.slice(1, -1).map((row) => row.slice(1, -1));
const square2 = square4.slice(1, -1).map((row) => row.slice(1, -1));
const coreTokens = square2.flat();
assert.deepEqual(coreTokens, ['0L', '0v', '2U', '4B']);

/** @param {string} token */
function value60(token) {
  return 60 * grid.alphabet.indexOf(token[0]) + grid.alphabet.indexOf(token[1]);
}
const values60 = coreTokens.map(value60);
assert.deepEqual(values60, [21, 57, 150, 251]);
const addresses = values60.map((value) => value % 29);
assert.deepEqual(addresses, [21, 28, 5, 19]);
assert.equal(new Set(addresses).size, 4);

const clear = signed
  .split('-----BEGIN PGP SIGNATURE-----')[0]
  .match(/\b[A-Za-z]+\b/g)
  .filter((word) => !['BEGIN', 'PGP', 'SIGNED', 'MESSAGE', 'Hash', 'SHA'].includes(word))
  .map((word) => word.toUpperCase());
assert.equal(clear.length, 43);

const zeroOrigin = addresses.map((index) => clear[index]);
const oneOrigin = addresses.map((index) => clear[index - 1]);
assert.deepEqual(zeroOrigin, ['IS', 'THE', 'EPIPHANY', 'THEIR']);
assert.deepEqual(oneOrigin, ['MEANING', 'ARE', 'EMPTY', 'MAP']);

const contiguous4 = new Set(
  Array.from({length: clear.length - 3}, (_, index) => clear.slice(index, index + 4).join(' ')),
);
assert.equal(contiguous4.has(zeroOrigin.join(' ')), false);
assert.equal(contiguous4.has(oneOrigin.join(' ')), false);

const navigationWords = new Set(['PRIMUS', 'WAY', 'MAP', 'ROAD', 'DIRECTION', 'VERIFY', 'OPENPGP']);
const zeroNavigation = zeroOrigin
  .map((word, index) => navigationWords.has(word) ? {position:index, address:addresses[index], word} : null)
  .filter(Boolean);
const oneNavigation = oneOrigin
  .map((word, index) => navigationWords.has(word) ? {position:index, address:addresses[index], word} : null)
  .filter(Boolean);

assert.deepEqual(zeroNavigation, []);
assert.deepEqual(oneNavigation, [{position:3, address:19, word:'MAP'}]);

const output = {
  status: 'PASS',
  classification: 'finite negative for base60 core -> mod29 -> signed-word addressing',
  frozen: {
    zeroCells: zeros,
    coreTokens,
    values60,
    mod29: addresses,
  },
  zeroOrigin: {
    words: zeroOrigin,
    contiguousSignedSourcePhrase: false,
    typedNavigationWords: zeroNavigation,
  },
  oneOrigin: {
    words: oneOrigin,
    contiguousSignedSourcePhrase: false,
    typedNavigationWords: oneNavigation,
  },
  decision: 'Neither charged origin selects one new typed receiver or reversible operation. Zero-origin gives IS THE EPIPHANY THEIR and no navigation codeword. One-origin gives MEANING ARE EMPTY MAP; its lone terminal MAP label is not a selector for one receiver, while the four distinct numbers still point to four addresses. Close this exact base60->GP29 signed-word address hypothesis; retain the raw core as structural state evidence.',
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
