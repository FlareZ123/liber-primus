"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const corpus = JSON.parse(fs.readFileSync(path.join(root, "resources/liber-primus/lp2-corpus.json"), "utf8"));
const signed = fs.readFileSync(path.join(root, "resources/historical/cicada2016-4gq25-outguess.asc"), "utf8");
const words = signed.split("-----BEGIN PGP SIGNATURE-----")[0].slice(signed.indexOf("Hello.")).split(/[^A-Za-z0-9]+/u).filter(t => /^[A-Za-z]+$/u.test(t)).map(t => t.toUpperCase());
assert.equal(words.length, 43);
const bigrams = new Set(words.slice(0,-1).map((w,i) => w+" "+words[i+1]));
const publicRows = [8,19,2], otherRows = [23,5,6,15,3,4];
const target = ["HELLO THE","IS THE","THE WAY","WORDS ARE","THE MAP"].sort().join("|");
/** @param {number[]} v */
function cell(v) {
  const pair = [v.reduce((a,b)=>a+b,0)%29, v.reduce((a,b)=>a*b%29,1)];
  const label = pair.map(i=>words[i]).join(" ");
  return { pair, label, lexical:bigrams.has(label), positional:pair[1]===pair[0]+1 };
}
const histogram = {}, positionalHistogram = {}, concentration = [], exactSet = [], terminal = [];
let n=0, joint=0, exactTerminal=0, positionTerminal=0;
let selected;
for (const p of corpus.pages.filter(p=>p.page<=55)) {
  for (let start=0;start+174<=p.indices.length;start++) {
    const rows=Array.from({length:29},(_,i)=>{
      const v=p.indices.slice(start+6*i,start+6*i+6);
      return [cell(v),cell(v.slice(1,-1)),cell(v.slice(2,-2))];
    });
    n++;
    const pub=publicRows.flatMap(i=>rows[i].filter(x=>x.lexical));
    const other=otherRows.flatMap(i=>rows[i].filter(x=>x.lexical));
    const pos=publicRows.flatMap(i=>rows[i].filter(x=>x.positional));
    histogram[pub.length]=(histogram[pub.length]||0)+1;
    positionalHistogram[pos.length]=(positionalHistogram[pos.length]||0)+1;
    if(pub.length>=5 && !other.length) concentration.push([p.page,start,pub.map(x=>x.label).sort()]);
    if(pub.map(x=>x.label).sort().join("|")===target) exactSet.push([p.page,start]);
    const t=rows[28][2], u=rows[t.pair[0]][2], v=rows[t.pair[1]][2];
    if(t.lexical && u.label===v.label && u.lexical) {
      terminal.push([p.page,start,t.label,u.label]);
      if(pub.length>=5 && !other.length) joint++;
    }
    if(t.label==="DEVOTED LIBER" && u.label==="THE MAP" && v.label==="THE MAP") exactTerminal++;
    if(t.positional && u.positional && u.pair.join()===v.pair.join()) positionTerminal++;
    if(p.page===47 && start===38) selected={public:pub,positional:pos,terminal:[t,u,v]};
  }
}
const p47=corpus.pages.find(p=>p.page===47).indices.slice(38,212);
let freePairs=0;
for(let row=0;row<29;row++) for(let k=0;k<3;k++) {
  const v=p47.slice(row*6,row*6+6);
  if(v[k]!==v[5-k]) {
    freePairs++;
    const flipped=v.slice();
    [flipped[k],flipped[5-k]]=[flipped[5-k],flipped[k]];
    for(let layer=0;layer<3;layer++) {
      assert.deepEqual(cell(v.slice(layer,6-layer)).pair,cell(flipped.slice(layer,6-layer)).pair);
    }
  }
}
assert.equal(n,3870);
assert.deepEqual(histogram,{0:1445,1:1518,2:679,3:193,4:26,5:7,6:2});
assert.deepEqual(positionalHistogram,{0:2976,1:800,2:89,3:5});
assert.deepEqual(concentration.map(x=>x.slice(0,2)),[[25,1],[47,38]]);
assert.deepEqual(exactSet,[[47,38]]);
assert.deepEqual(terminal.map(x=>x.slice(0,2)),[[18,50],[47,38]]);
assert.equal(joint,1);
assert.equal(exactTerminal,1);
assert.equal(positionTerminal,0);
assert.equal(selected.positional.length,1);
assert.equal(freePairs,85);
console.log(JSON.stringify({n,histogram,positionalHistogram,concentration,exactSet,terminal,joint,exactTerminal,positionTerminal,selected,freePairs,descriptorEquivalentTapes:(2n**BigInt(freePairs)).toString()},null,2));
