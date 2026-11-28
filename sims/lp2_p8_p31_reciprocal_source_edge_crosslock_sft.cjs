'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const gp=JSON.parse(fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const raw=fs.readFileSync(path.join(ROOT,'resources/lp2-transcription.txt'),'utf8');
const signed=fs.readFileSync(path.join(ROOT,'resources/historical/cicada2016-4gq25-outguess.asc'),'utf8');
const words=signed.split('Hash: SHA1\n\n')[1].split('\n-----BEGIN PGP SIGNATURE-----')[0].match(/[A-Za-z]+/g).slice(0,43).map(w=>w.toUpperCase());
const runeIndex=new Map(gp.runes.map((r,i)=>[r,i])),RUNIC=/[\u16A0-\u16FF]/u,mod=x=>(x%29+29)%29;
function parseByPage(){const seg=raw.split('%').slice(0,55),stream=seg.join('%'),by=Array.from({length:55},()=>[]);let current='',start=0,last=0,page=0;const finish=()=>{if(!current)return;if(start===last)by[start].push([...current].map(r=>runeIndex.get(r)));current='';};for(const ch of stream){if(RUNIC.test(ch)){if(!current)start=page;current+=ch;last=page;}else if(ch==='%')page++;else if(ch==='/'||/\s/u.test(ch)){}else finish();}finish();return by;}
const by=parseByPage();
assert.deepEqual([words[13],words[21],words[14],words[23]],['WAY','IS','ITS','ROAD']);
assert.deepEqual([words[23],words[11],words[12],words[13]],['ROAD','IS','THE','WAY']);
assert.deepEqual([words[11],words[21]],['IS','IS']);
assert.deepEqual([words[14],words[23]],['ITS','ROAD']);
assert.deepEqual([words[12],words[13]],['THE','WAY']);

// Pre-existing repeated-IS receiver pair, selected before the p8 packet.
const is11=by[11][11],is21=by[21][33];
assert.deepEqual(is11,[11,14]);assert.deepEqual(is21,[24,1]);
const H2=v=>[mod(v[0]-v[1]),mod(v[0]+v[1])];
const row11=H2(is11),row21=H2(is21);
assert.deepEqual(row11,[26,25]);assert.deepEqual(row21,[23,25]);
const paired=[[mod(row11[0]-row21[0]),mod(row11[1]-row21[1])],[mod(row11[0]+row21[0]),mod(row11[1]+row21[1])]];
assert.deepEqual(paired,[[3,0],[20,21]]);

// Pre-existing THE12 -> WAY13 numbered-diagonal rise consumer.
const the12=by[12][12],way13=by[13][13];
assert.deepEqual(the12,[28,1,0,15,20]);
assert.deepEqual(way13,[18,3,25,6,26,20]);
const gp0=a=>a.reduce((s,v)=>s+v,0);
assert.deepEqual([gp0(the12),gp0(way13)],[64,98]);
const their=[...words[25]].flatMap(()=>[]); // source spelling itself is checked below via GP encoding
const tokens=gp.translit.map((t,i)=>({t:t.toUpperCase(),i})).sort((a,b)=>b.t.length-a.t.length);
function encodeWord(w){w=w.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S');const out=[];for(let j=0;j<w.length;){let q;if(w.startsWith('ING',j))q={t:'ING',i:21};else if(w.startsWith('IO',j))q={t:'IO',i:27};else q=tokens.find(o=>w.startsWith(o.t,j));assert.ok(q);out.push(q.i);j+=q.t.length;}return out;}
assert.equal(gp0(encodeWord(words[25])),34);
assert.equal(gp0(way13)-gp0(the12),34);

console.log(JSON.stringify({
 reciprocalPackets:{p8:[13,21,14,23],p31:[23,11,12,13]},
 repeatedIS:{indices:[11,21],receivers:[is11,is21],H2D:paired},
 suffixEdges:{p8ItsRoad:[14,23],p31TheWay:[12,13],theWayGP0:[64,98],rise:34},
},null,2));
