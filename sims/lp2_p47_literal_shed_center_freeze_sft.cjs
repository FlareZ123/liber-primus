#!/usr/bin/env node
'use strict';

/**
 * Issue #3511 stage A: freeze the literal SHED centers of the source-selected
 * p47 printed corridor before any lexical or Q/GF(29^2) interpretation.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-transcription.txt'), 'utf8').replace(/\r/g, '');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'resources/liber-primus/lp2-corpus.json'), 'utf8'));
const runeIndex = new Map(corpus.runes.map((rune, index) => [rune, index]));
const parts = raw.split(/^\s*%\s*$/m);

/** @param {number} page */
function physicalPart(page) {
  assert.notEqual(page, 50);
  return parts[page <= 49 ? page : page - 1] || '';
}

/** @param {number} page */
function pageGroups(page) {
  const groups = [];
  let current = null;
  let offset = 0;
  let line = 1;
  const finish = () => {
    if (current) groups.push(current);
    current = null;
  };

  for (const ch of physicalPart(page)) {
    const value = runeIndex.get(ch);
    if (value !== undefined) {
      if (!current) current = { start: offset, sites: [] };
      current.sites.push({ offset, line, value, rune: ch, translit: corpus.translit[value] });
      offset += 1;
    } else if (ch === '/') {
      line += 1;
    } else if (/\s/u.test(ch)) {
      // ignore
    } else {
      finish();
    }
  }
  finish();
  return groups;
}

/** @param {number} page @param {number} line */
function lineFragments(page, line) {
  return pageGroups(page)
    .filter((group) => group.sites.some((site) => site.line === line))
    .map((group, index) => {
      const sites = group.sites.filter((site) => site.line === line);
      return {
        fragment: index + 1,
        groupStart: group.start,
        length: sites.length,
        continuation: group.sites[0].line < line,
        continues: group.sites.at(-1).line > line,
        complete: group.sites[0].line === line && group.sites.at(-1).line === line,
        sites,
      };
    });
}

/** @param {ReturnType<typeof lineFragments>[number]} fragment */
function centerSites(fragment) {
  const n = fragment.sites.length;
  if (n % 2 === 1) return [fragment.sites[(n - 1) / 2]];
  return [fragment.sites[n / 2 - 1], fragment.sites[n / 2]];
}

const expectedLengths = new Map([
  [10, [5, 6, 3, 3, 3, 2]],
  [11, [4, 3, 10, 4]],
  [12, [3, 3, 11, 3, 4]],
]);

const lines = [];
const stream = [];
for (const line of [10, 11, 12]) {
  const fragments = lineFragments(47, line);
  assert.deepEqual(fragments.map((fragment) => fragment.length), expectedLengths.get(line));

  const frozen = fragments.map((fragment) => {
    const centers = centerSites(fragment).map((site) => ({
      page: 47,
      line,
      fragment: fragment.fragment,
      pageOffset: site.offset,
      value: site.value,
      translit: site.translit,
      rune: site.rune,
    }));
    stream.push(...centers);
    return {
      fragment: fragment.fragment,
      groupStart: fragment.groupStart,
      length: fragment.length,
      continuation: fragment.continuation,
      continues: fragment.continues,
      centers,
    };
  });

  lines.push({ line, fragments: frozen });
}

assert.equal(lines.flatMap((entry) => entry.fragments).length, 15);
assert.equal(stream.length, 21);

const output = {
  status: 'PASS',
  classification: 'pre-interpretation raw freeze for issue #3511',
  source: {
    page: 47,
    archiveImage: 'resources/liber-primus/64.jpg',
    transcription: 'resources/liber-primus/lp2-transcription.txt',
    corpus: 'resources/liber-primus/lp2-corpus.json',
  },
  rule: 'For every visible fragment on printed p47 lines 10->11->12, repeatedly shed first+last rune; preserve both central runes for even fragment lengths.',
  lines,
  centerStream: {
    count: stream.length,
    sites: stream,
    values: stream.map((site) => site.value),
    translit: stream.map((site) => site.translit),
    runes: stream.map((site) => site.rune).join(''),
  },
};

console.log(JSON.stringify(output, null, 2));
if (process.env.RUNNER_TEMP) {
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP, 'source-test-output.json'), JSON.stringify(output, null, 2));
}
