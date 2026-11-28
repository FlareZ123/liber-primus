'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

/** @type {number[]} */
const PACKET = [17, 26, 5, 7];

/**
 * Parse the clear-signed body before the OpenPGP signature and return alphanumeric words.
 * @param {string} asc
 * @returns {{body: string, words: string[]}}
 */
function parseSignedBody(asc) {
  const normalized = asc.replace(/\r\n/g, '\n');
  const signatureAt = normalized.indexOf('-----BEGIN PGP SIGNATURE-----');
  assert.notEqual(signatureAt, -1, 'PGP signature marker missing');
  const signed = normalized.slice(0, signatureAt);
  const header = '-----BEGIN PGP SIGNED MESSAGE-----\nHash: SHA1\n\n';
  assert.ok(signed.startsWith(header), 'unexpected clear-sign header');
  const body = signed.slice(header.length);
  const words = body.match(/[A-Za-z0-9]+/g) || [];
  return { body, words };
}

/**
 * Map numeric packet values to source words under a global word-number origin.
 * @param {string[]} words zero-based parsed words
 * @param {number} origin 0 for zero-based numbering, 1 for one-based numbering
 * @returns {string[]}
 */
function mapPacket(words, origin) {
  return PACKET.map((n) => {
    const index = n - origin;
    assert.ok(index >= 0 && index < words.length, `index ${index} out of range`);
    return words[index].toUpperCase();
  });
}

/**
 * Return every zero-based source position where a token sequence occurs contiguously.
 * @param {string[]} words
 * @param {string[]} needle
 * @returns {number[]}
 */
function contiguousHits(words, needle) {
  const upper = words.map((word) => word.toUpperCase());
  /** @type {number[]} */
  const hits = [];
  for (let i = 0; i + needle.length <= upper.length; i += 1) {
    if (needle.every((word, j) => upper[i + j] === word)) hits.push(i);
  }
  return hits;
}

const sourcePath = path.join(__dirname, '..', 'resources', 'historical', 'cicada2016-4gq25-outguess.asc');
const asc = fs.readFileSync(sourcePath, 'utf8');
const { body, words } = parseSignedBody(asc);

assert.ok(body.includes('The path lies empty; epiphany seeks the devoted.'));
assert.ok(body.includes('Liber Primus is the way.  Its words are the map, their \nmeaning is the road, and their numbers are the direction.'));

const expectedPrefix = [
  'Hello', 'The', 'path', 'lies', 'empty', 'epiphany', 'seeks', 'the', 'devoted',
  'Liber', 'Primus', 'is', 'the', 'way', 'Its', 'words', 'are', 'the', 'map',
  'their', 'meaning', 'is', 'the', 'road', 'and', 'their', 'numbers', 'are', 'the',
  'direction',
];
assert.deepEqual(words.slice(0, expectedPrefix.length), expectedPrefix);

const clueRegister = words.slice(1, 30).map((word) => word.toUpperCase());
assert.equal(clueRegister.length, 29);
assert.equal(clueRegister[0], 'THE');
assert.equal(clueRegister[12], 'WAY');
assert.equal(clueRegister[22], 'ROAD');
assert.equal(clueRegister[28], 'DIRECTION');

const zeroOrigin = mapPacket(words, 0);
const oneOrigin = mapPacket(words, 1);
assert.deepEqual(zeroOrigin, ['THE', 'NUMBERS', 'EPIPHANY', 'THE']);
assert.deepEqual(oneOrigin, ['ARE', 'THEIR', 'EMPTY', 'SEEKS']);

const zeroHits = contiguousHits(words, zeroOrigin);
const oneHits = contiguousHits(words, oneOrigin);
assert.deepEqual(zeroHits, []);
assert.deepEqual(oneHits, []);
assert.equal(new Set(PACKET).size, 4, 'packet directions are four distinct numeric receivers');

console.log('source:', sourcePath);
console.log('clue register: zero-based global positions 1..29 = THE ... DIRECTION');
console.log('packet:', PACKET.join(','));
console.log('zero-origin:', zeroOrigin.join(' '));
console.log('one-origin:', oneOrigin.join(' '));
console.log('contiguous source hits:', JSON.stringify({ zeroOrigin: zeroHits, oneOrigin: oneHits }));
console.log('distinct numeric directions:', [...new Set(PACKET)].join(','));
console.log('PASS: direct word-map lookup supplies no exact four-word source phrase and no unique numeric receiver.');
