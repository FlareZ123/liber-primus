'use strict';

/**
 * Exact source-only reproduction of the p8 <-> p26 center-pointer cycle.
 *
 * Frozen upstream objects:
 * - p8 post-red body: initial red prefix length12, body length243, center GP0=26;
 * - p26 typed receiver: page26 offset16, five runes [13,28,8,27,1].
 *
 * The Stage11 manifest fixes physical source filenames 0.jpg..57.jpg.
 * The signed-2016 word labels are reported only as a semantic overlay; the
 * numeric page cycle itself does not depend on that word register.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'), 'utf8')
);
const annotations = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8')
);
const manifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'resources/historical/stage11-2014-index-manifest.json'), 'utf8')
);
const signed2016 = fs.readFileSync(
  path.join(ROOT, 'resources/historical/cicada2016-4gq25-outguess.asc'),
  'utf8'
);

const page = (n) => corpus.pages.find((entry) => entry.page === n);
const annotation = (n) => annotations.pages.find((entry) => entry.page === n);

const sourceFiles = manifest.images.map((entry) => entry.sourceFile);
assert.equal(sourceFiles.length, 58);
assert.deepEqual(
  sourceFiles,
  Array.from({ length: 58 }, (_, index) => `${index}.jpg`),
  'historical Stage11 source filenames fix zero-based page numbering'
);

const p8Red = annotation(8).red_spans;
assert.deepEqual(
  p8Red.map((span) => [span.start, span.length]),
  [[0, 12]],
  'p8 has one initial 12-rune red span'
);
const p8Body = page(8).indices.slice(12);
assert.equal(p8Body.length, 243);
const p8CenterIndex = (p8Body.length - 1) / 2;
const p8Center = p8Body[p8CenterIndex];
assert.equal(p8CenterIndex, 121);
assert.equal(p8Center, 26);
assert.equal(sourceFiles[p8Center], '26.jpg');

const p26Word = page(26).indices.slice(16, 21);
assert.deepEqual(p26Word, [13, 28, 8, 27, 1]);
assert.equal(p26Word.length, 5);
const p26Center = p26Word[(p26Word.length - 1) / 2];
assert.equal(p26Center, 8);
assert.equal(sourceFiles[p26Center], '8.jpg');

assert.equal(p8Center, 26);
assert.equal(p26Center, 8);
assert.equal(p8Center === 26 && p26Center === 8, true);

// Parse signed message words for a semantic overlay only.
const signedBody = signed2016
  .split('-----BEGIN PGP SIGNATURE-----')[0]
  .replace(/-----BEGIN PGP SIGNED MESSAGE-----/g, '')
  .replace(/Hash:[^\n]*\r?\n/g, '');
const words = signedBody.match(/[A-Za-z]+/g)
  .map((word) => word.toUpperCase());
const helloIndex = words.indexOf('HELLO');
assert.ok(helloIndex >= 0);
const sourceWords = words.slice(helloIndex);
assert.equal(sourceWords[8], 'DEVOTED');
assert.equal(sourceWords[26], 'NUMBERS');
assert.deepEqual(
  sourceWords.slice(25, 30),
  ['THEIR', 'NUMBERS', 'ARE', 'THE', 'DIRECTION']
);

console.log(JSON.stringify({
  historicalPageNumbering: {
    count: sourceFiles.length,
    first: sourceFiles[0],
    p8: sourceFiles[8],
    p26: sourceFiles[26],
    last: sourceFiles[57],
  },
  p8: {
    bodyLength: p8Body.length,
    bodyCenterIndex: p8CenterIndex,
    pageOffset: 12 + p8CenterIndex,
    centerValue: p8Center,
    directsTo: `p${p8Center}`,
    signedWordLabel: sourceWords[p8Center],
  },
  p26: {
    sourceReceiverOffset: 16,
    receiver: p26Word,
    centerValue: p26Center,
    directsTo: `p${p26Center}`,
    signedWordLabel: sourceWords[p26Center],
  },
  cycle: ['p8', 'p26', 'p8'],
  signedClause: sourceWords.slice(25, 30),
  rotationRequired: false,
  decision:
    'The independently selected p8 body center26 and p26 offset16 word center8 form an exact zero-based physical page cycle p8->p26->p8. Signed labels NUMBERS/DEVOTED are semantic overlays, not requirements of the numeric cycle.'
}, null, 2));
