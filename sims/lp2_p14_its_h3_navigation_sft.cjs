"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(ROOT,p),"utf8").replace(/\r/g,"");
const corpus=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const tx=read("resources/liber-primus/lp2-transcription.txt");
const signed=read("resources/historical/cicada2016-4gq25-outguess.asc");
const ri=new Map(corpus.runes.map((r,i)=>[r,i]));
const parts=tx.split(/^\s*%\s*$/m).slice(0,55);
const pages=parts.map((_,seg)=>({page:seg>=50?seg+1:seg,words:[],offset:0}));
let cur=[],ss=0,es=0,so=0;
function flush(){if(!cur.length)return;if(ss===es){const p=pages[ss];p.words.push({ordinal:p.words.length+1,start:so,values:cur.slice()});}cur=[];}
for(let seg=0;seg<parts.length;seg++){for(const ch of parts[seg]){const v=ri.get(ch);if(v!==undefined){if(!cur.length){ss=seg;so=pages[seg].offset;}es=seg;cur.push(v);pages[seg].offset++;}else if(ch==="/"||/\s/u.test(ch)){}else flush();}}flush();
const clear=signed.split("-----BEGIN PGP SIGNATURE-----")[0].slice(signed.indexOf("Hello."));
const W=clear.split(/[^A-Za-z0-9]+/u).filter(x=>/^[A-Za-z]+$/u.test(x)).map(x=>x.toUpperCase());
const mod=x=>((x%29)+29)%29;
const H3=v=>{assert.equal(v.length,3);return[mod(v[0]-v[2]),mod(v[0]+v[2]),v[1]];};
const object=pages.find(p=>p.page===14).words[14];
assert.deepEqual(object,{ordinal:15,start:59,values:[27,5,14]});
const packet=H3(object.values);assert.deepEqual(packet,[13,12,5]);assert.deepEqual(packet.map(i=>W[i]),["WAY","THE","EPIPHANY"]);
const rows=[];
for(let p=0;p<=42;p++){const page=pages.find(x=>x.page===p);if(!page)continue;const w=page.words[p];if(!w||w.values.length!==3)continue;const h=H3(w.values);rows.push({page:p,source:W[p],ordinal:w.ordinal,start:w.start,raw:w.values,h,words:h.map(i=>W[i])});}
assert.equal(rows.length,8);
assert.deepEqual(rows.filter(r=>r.h[0]===r.page-1).map(r=>r.page),[14]);
assert.deepEqual(rows.filter(r=>r.h[0]===r.page).map(r=>r.page),[]);
assert.deepEqual(rows.map(r=>[r.page,...r.words]),[[7,"ARE","AND","PATH"],[14,"WAY","THE","EPIPHANY"],[20,"DEVOTED","THE","SEEKS"],[26,"MEANING","WAY","SEEKS"],[30,"ARE","IS","EMPTY"],[31,"IS","WAY","ROAD"],[39,"AND","WORDS","WAY"],[42,"PATH","THE","HELLO"]]);
console.log("PASS p14 ITS source-numbered H3 navigation");
