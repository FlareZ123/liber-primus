'use strict';

/**
 * Director #3475 source gate.
 *
 * Question: does the p26 terminal red13 marker actually source-select moving
 * the selected word's leading GP0=13 to the terminal position?
 *
 * This test freezes two evidence classes:
 *  1. literal cyclic-operation vocabulary in the preserved historical PGP-signed
 *     Cicada message corpus under resources/historical/;
 *  2. the already source-addressed p26 word at zero-based offset16, evaluated
 *     unrotated before the candidate one-step terminal-anchor rotation.
 *
 * It does not score arbitrary rotations or search for a better phrase.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const historicalRoot = path.join(ROOT, 'resources', 'historical');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function signedBody(content) {
  if (!content.includes('-----BEGIN PGP SIGNED MESSAGE-----')) return null;
  const sig = content.indexOf('-----BEGIN PGP SIGNATURE-----');
  const prefix = sig >= 0 ? content.slice(0, sig) : content;
  const hashBreak = prefix.match(/Hash:[^\n]*\n\r?\n/);
  return hashBreak ? prefix.slice(hashBreak.index + hashBreak[0].length) : prefix;
}

const operatorRx = /\b(?:rotate|rotation|shift|cyclic|cycle|clockwise|counterclockwise|reverse|reversed|backward|move|moved|turn|turned)\b/gi;
const signedFiles = [];
const operatorHits = [];

for (const file of walk(historicalRoot).filter((p) => p.endsWith('.asc')).sort()) {
  const content = fs.readFileSync(file, 'utf8');
  const body = signedBody(content);
  if (body === null) continue;
  const rel = path.relative(ROOT, file).replaceAll('\\', '/');
  signedFiles.push(rel);
  const matches = [...body.matchAll(operatorRx)].map((m) => m[0].toLowerCase());
  if (matches.length) operatorHits.push({ file: rel, matches });
}

assert.ok(signedFiles.length >= 30, 'expected broad preserved signed-message corpus');
assert.deepEqual(
  operatorHits,
  [],
  'no literal cyclic-transfer operator verb in preserved signed-message corpus'
);

const corpus = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-corpus.json'), 'utf8')
);
const annotations = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'resources/liber-primus/lp2-ink-annotations.json'), 'utf8')
);
const signed2016 = fs.readFileSync(
  path.join(ROOT, 'resources/historical/cicada2016-4gq25-outguess.asc'),
  'utf8'
);
const messageBody = signedBody(signed2016);
assert.notEqual(messageBody, null, '2016 carrier is a signed message');
const sourceWords = messageBody.match(/[A-Za-z]+/g).slice(0, 43)
  .map((word) => word.toUpperCase());
assert.equal(sourceWords.length, 43);

const page = (n) => corpus.pages.find((item) => item.page === n);
const annotation = (n) => annotations.pages.find((item) => item.page === n);

const p26Word = page(26).indices.slice(16, 21);
assert.deepEqual(p26Word, [13, 28, 8, 27, 1]);
const p26DirectWords = p26Word.map((value) => sourceWords[value]);
assert.deepEqual(p26DirectWords, ['WAY', 'THE', 'DEVOTED', 'ARE', 'THE']);

const p26TerminalAnchor = p26Word.slice(1).concat(p26Word[0]);
const p26TerminalAnchorWords = p26TerminalAnchor.map((value) => sourceWords[value]);
assert.deepEqual(p26TerminalAnchor, [28, 8, 27, 1, 13]);
assert.deepEqual(
  p26TerminalAnchorWords,
  ['THE', 'DEVOTED', 'ARE', 'THE', 'WAY']
);

// Existing transfer observation: p53 ends in a red13 marker and its final
// two-rune word is [13,9]. This is recorded as post-recognition evidence, not
// a prospective validation, because its token output was already inspected.
const p53 = page(53);
const p53TerminalMarks = (annotation(53).large_punctuation ?? [])
  .filter(([offset, count, ink]) =>
    offset === p53.runic_count && count === 13 && ink === 'red'
  );
assert.equal(p53TerminalMarks.length, 1);
const p53Final2 = p53.indices.slice(-2);
assert.deepEqual(p53Final2, [13, 9]);
assert.deepEqual(p53Final2.map((value) => sourceWords[value]), ['WAY', 'LIBER']);
const p53TerminalAnchor = [p53Final2[1], p53Final2[0]];
assert.deepEqual(p53TerminalAnchor.map((value) => sourceWords[value]), ['LIBER', 'WAY']);

console.log(JSON.stringify({
  signedHistoricalMessageFilesAudited: signedFiles.length,
  literalCyclicOperatorVocabulary: [
    'rotate','rotation','shift','cyclic','cycle','clockwise',
    'counterclockwise','reverse','reversed','backward',
    'move','moved','turn','turned'
  ],
  literalOperatorHits: operatorHits,
  p26: {
    sourceAddress: 'p26 offset16',
    direct: { values: p26Word, words: p26DirectWords },
    terminalAnchor: { values: p26TerminalAnchor, words: p26TerminalAnchorWords },
  },
  p53PostrecognizedTransfer: {
    terminalRed13: true,
    direct: { values: p53Final2, words: p53Final2.map((value) => sourceWords[value]) },
    terminalAnchor: { values: p53TerminalAnchor, words: p53TerminalAnchor.map((value) => sourceWords[value]) },
    prospectiveValidation: false,
  },
  decision:
    'The p26 marker correspondence fixes an orientation if cyclic relocation is assumed, but the preserved signed-source corpus supplies no literal cyclic-transfer opcode. The direct source-addressed p26 word is WAY THE DEVOTED ARE THE. Keep THE DEVOTED ARE THE WAY conditional until an independent first-party operation or prospectively locked receiver authenticates the relocation.'
}, null, 2));
