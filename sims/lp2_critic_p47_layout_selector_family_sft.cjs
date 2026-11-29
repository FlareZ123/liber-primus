"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const raw = fs.readFileSync(path.join(__dirname, "../resources/lp2-transcription.txt"), "utf8").replace(/\r/g, "");
const parts = raw.split(/^\s*%\s*$/m);
const pages = [];
for (let page = 0; page <= 55; page++) {
  if (page === 50) continue;
  let groups = [], current = [], line = 1, offset = 0;
  const finish = () => { if (current.length) groups.push(current); current = []; };
  for (const ch of parts[page <= 49 ? page : page - 1] || "") {
    if (/[\u16A0-\u16FF]/u.test(ch)) current.push({line, offset: offset++});
    else if (ch === "/") line++;
    else if (!/\s/u.test(ch)) finish();
  }
  finish();
  pages.push({page, groups: groups.map((g, i) => {
    const m = new Map();
    for (const site of g) m.set(site.line, (m.get(site.line) || 0) + 1);
    return {page, group: i + 1, offset: g[0].offset, split: [...m.values()].join("|"), spanning: m.size > 1, length: g.length};
  })});
}
const spans = pages.flatMap(p => p.groups.filter(g => g.spanning));
const self = spans.filter(g => g.page === g.group);
const ord47 = spans.filter(g => g.group === 47);
const p47 = spans.filter(g => g.page === 47);
const count = rows => Object.fromEntries([...new Set(rows.map(x => x.split))].sort().map(s => [s, rows.filter(x => x.split === s).length]));
const all = count(spans), selfCount = count(self), ordCount = count(ord47);
const uniqueStats = pages.map(p => {
  const s = p.groups.filter(g => g.spanning), c = count(s);
  return {n:s.length, unique:s.filter(g => c[g.split] === 1).length};
});
const result = {
  totalSpans: spans.length,
  distinctSplits: Object.keys(all).length,
  localUnique: uniqueStats.reduce((s, x) => s + x.unique, 0),
  allUniquePages: uniqueStats.filter(x => x.n > 0 && x.n === x.unique).length,
  pagesWithSpans: uniqueStats.filter(x => x.n).length,
  p47: p47.map(g => ({...g, global:all[g.split], ordinal47:ordCount[g.split] || 0, self:selfCount[g.split] || 0})),
  selfIndexed: self,
  selfSingletons: self.filter(g => selfCount[g.split] === 1).length,
  ordinal47Spanning: ord47,
  ordinal47Singletons: ord47.filter(g => ordCount[g.split] === 1).length
};
assert.deepEqual(p47.map(g => [g.group, g.split]), [[10,"4|2"],[14,"1|3"],[25,"4|4"],[30,"1|1"],[47,"1|5"],[52,"2|4"],[55,"4|3"]]);
assert.equal(new Set(p47.map(g => g.split)).size, 7);
assert.equal(result.totalSpans,388);
assert.equal(result.distinctSplits,60);
assert.equal(result.localUnique,315);
assert.equal(result.allUniquePages,30);
assert.equal(result.pagesWithSpans,55);
assert.equal(self.length,9);
assert.equal(result.selfSingletons,6);
assert.equal(ord47.length,9);
assert.equal(result.ordinal47Singletons,7);
console.log(JSON.stringify(result,null,2));
