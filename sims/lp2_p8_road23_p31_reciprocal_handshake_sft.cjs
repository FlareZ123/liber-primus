'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const corpus=JSON.parse(fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const ink=JSON.parse(fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-ink-annotations.json'),'utf8'));
const transcription=fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-transcription.txt'),'utf8').replace(/\r/g,'');
const signed2016=fs.readFileSync(path.join(ROOT,'resources/historical/cicada2016-4gq25-outguess.asc'),'utf8');
const signedWords=signed2016.split('Hash: SHA1\n\n')[1].split('\n-----BEGIN PGP SIGNATURE-----')[0].match(/[A-Za-z]+/g).slice(0,43).map(w=>w.toUpperCase());
const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i])),parts=transcription.split(/^\s*%\s*$/m).slice(0,55),mod=x=>(x%29+29)%29;
const H4=v=>[mod(v[0]-v[3]),mod(v[1]-v[2]),mod(v[1]+v[2]),mod(v[0]+v[3])];
function pageFragments(page){const seg=parts[page>=51?page-1:page]??'',source=corpus.pages.find(e=>e.page===page).indices,out=[];let offset=0,start=0,current=[];const flush=()=>{if(!current.length)return;out.push({start,end:offset,values:current.slice()});current=[];};for(const ch of seg){const v=runeIndex.get(ch);if(v!==undefined){assert.equal(source[offset],v);if(!current.length)start=offset;current.push(v);offset++;}else if(ch==='/'||/\s/u.test(ch)){}else flush();}flush();assert.equal(offset,source.length);return out;}
function blackFragments(page){const red=new Set(),a=ink.pages.find(e=>e.page===page);for(const span of a?.red_spans??[])for(let i=span.start;i<span.start+span.length;i++)red.add(i);return pageFragments(page).filter(f=>{for(let i=f.start;i<f.end;i++)if(red.has(i))return false;return true;});}
const p8=blackFragments(8),p8Path=[13,19,25,24],p8Packet=p8Path.map(i=>p8[i].values.at(-1));
assert.deepEqual(p8Packet,[13,21,14,23]);
assert.deepEqual(p8Packet.map(i=>signedWords[i]),['WAY','IS','ITS','ROAD']);
const p31Word=corpus.pages.find(e=>e.page===31).indices.slice(126,129);
assert.deepEqual(p31Word,[12,23,1]);
const [center,subject,step]=p31Word,p31Packet=[subject,mod(center-step),center,mod(center+step)];
assert.deepEqual(p31Packet,[23,11,12,13]);
assert.deepEqual(p31Packet.map(i=>signedWords[i]),['ROAD','IS','THE','WAY']);
const road=signedWords.indexOf('ROAD');assert.equal(road,23);assert.equal(8+road,31);
const reversedP31=p31Packet.slice().reverse(),rawDifference=p8Packet.map((x,i)=>mod(x-reversedP31[i]));
assert.deepEqual(reversedP31,[13,12,11,23]);assert.deepEqual(rawDifference,[0,9,3,0]);
const hp8=H4(p8Packet),hp31=H4(reversedP31),hDifference=hp8.map((x,i)=>mod(x-hp31[i]));
assert.deepEqual(hp8,[19,7,6,7]);assert.deepEqual(hp31,[19,1,23,7]);assert.deepEqual(hDifference,[0,6,12,0]);
console.log(JSON.stringify({p8Packet:{values:p8Packet,words:p8Packet.map(i=>signedWords[i]),H4:hp8},roadDirection:{start:8,step:road,destination:31},p31Packet:{rawWord:p31Word,values:p31Packet,words:p31Packet.map(i=>signedWords[i]),reversed:reversedP31,H4:hp31},alignedDifference:{raw:rawDifference,H4:hDifference}},null,2));
