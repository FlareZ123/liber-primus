"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(ROOT,p),"utf8").replace(/\r/g,"");
const ann=JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const signed=read("resources/historical/cicada2016-4gq25-outguess.asc");
const all=signed.split("-----BEGIN PGP SIGNATURE-----")[0].match(/[A-Za-z]+/g).map(x=>x.toUpperCase());
const W=all.slice(all.indexOf("HELLO"));
assert.deepEqual([W[7],W[13],W[14],W[29]],["THE","WAY","ITS","DIRECTION"]);
const spans=ann.pages.flatMap(p=>(p.red_spans||[]).map(x=>({page:p.page,...x}))); assert.equal(spans.length,18);
const raw=[];
for(const p of ann.pages){const marks=p.large_punctuation||[];for(const span of p.red_spans||[]){for(const m of marks.filter(x=>x[0]===span.start)){raw.push({page:p.page,start:span.start,count:m[1],ink:m[2],length:span.length});}}}
const map=new Map();
for(const r of raw){const k=[r.page,r.start,r.count,r.length].join("|");const x=map.get(k)||{page:r.page,start:r.start,count:r.count,length:r.length,inks:[]};x.inks.push(r.ink);map.set(k,x);}
const marked=[...map.values()]; assert.equal(marked.length,7);
assert.deepEqual(marked.map(r=>[r.page,r.count,r.length]),[[3,13,3],[6,13,11],[7,13,14],[15,13,9],[15,13,11],[33,13,8],[39,13,3]]);
assert.deepEqual(marked.filter(r=>r.length===r.count+1).map(r=>[r.page,r.start,r.count,r.length]),[[7,194,13,14]]);
const black=ann.pages.flatMap(p=>(p.large_punctuation||[]).map(m=>({page:p.page,offset:m[0],count:m[1],ink:m[2]}))).filter(x=>x.ink==="black");
assert.deepEqual(black,[{page:7,offset:194,count:13,ink:"black"}]);
const p7=ann.pages.find(p=>p.page===7);
assert.deepEqual(p7.large_punctuation,[[194,13,"black"],[194,13,"red"],[208,13,"red"]]);
assert.deepEqual(p7.red_spans.map(x=>[x.start,x.length]),[[194,14]]);
console.log("PASS p7 WAY13/ITS14 branch");
console.log(JSON.stringify({upstream:"THE7",pair:[W[13],W[14]],directions:[13,14],controls:{redSpans:spans.length,markedStarts:marked.length,consecutive:1,blackLarge:1},targets:["p13 tree29","p14 tree29"],treeWord:W[29]},null,2));
