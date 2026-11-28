'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const read = name => JSON.parse(readFileSync(join(__dirname,'../resources/liber-primus',name),'utf8'));
const pages = read('lp2-corpus.json').pages;
const grid = read('lp2-grid-256.json').pages.flatMap(p => p.bytes);
const mod = (x,m) => ((x%m)+m)%m;
const mul = ([a,b],[c,d]) => [mod(a*c+8*b*d,29),mod(a*d+b*c+3*b*d,29)];
const logs = new Map();
let q = [1,0];
for(let k=0;k<840;k++){logs.set(q.join(','),k); q=mul(q,[17,24]);}
assert.equal(logs.size,840); assert.deepEqual(q,[1,0]);
const f = Array.from({length:840},(_,k)=>mod(k+grid[k%29],840));
const g = Array.from({length:840},(_,k)=>mod(k-grid[k%29],840));
const F = new Set(f), G = new Set(g), U = new Set([...F,...G]);
assert.deepEqual([F.size,G.size,U.size],[499,507,699]);
const fibers = {};
for(let k=0;k<840;k++){const n=f.filter(x=>x===k).length;fibers[n]=(fibers[n]||0)+1;}
assert.deepEqual(fibers,{0:341,1:275,2:164,3:27,4:9,5:24});
let S=F; const images=[];
for(let d=1;d<=840;d++){images.push(S.size);const next=new Set([...S].map(k=>f[k]));if(next.size===S.size)break;S=next;}
assert.deepEqual(images,[499,334,242,192,158,141,132,123,115,109,105,101,98,95,92,89,86,83,82]);
function test(x,phase,mode,orient,allowed){
 const misses=[];
 for(let i=phase;i+1<x.length;i+=2){
  const pair=x.slice(i,i+2);
  if(pair.every(v=>v===0))continue; // generous special zero passthrough
  const state=v=>mode==='field'?logs.get(v.join(',')):v[0]*29+v[1];
  const k=state(pair),rev=state([...pair].reverse());
  const good=orient==='normal'?allowed.has(k):orient==='reversed'?allowed.has(rev):allowed.has(k)||allowed.has(rev);
  if(!good)misses.push({offset:i,pair,k,rev});
 }
 return {pairs:Math.floor((x.length-phase)/2),miss:misses.length,first:misses.slice(0,3)};
}
const results={image:[F.size,G.size,U.size],fibers,images,receivers:{}};
for(const [label,x] of [['p47rectangle',pages.find(p=>p.page===47).indices.slice(38,212)],['p55',pages.find(p=>p.page===55).indices],['all',pages.filter(p=>p.page<56).flatMap(p=>p.indices)]]){
 const rows={};
 for(let phase=0;phase<2;phase++)for(const mode of ['field','coordinate'])for(const orient of ['normal','reversed','either'])for(const [name,allowed] of [['forward',F],['eitherSign',U]]){
  rows[[phase,mode,orient,name].join('/')]=test(x,phase,mode,orient,allowed);
 }
 results.receivers[label]=rows;
}
for(const phase of [0,1])for(const mode of ['field','coordinate']){
 assert(results.receivers.p47rectangle[[phase,mode,'either','eitherSign'].join('/')].miss>0);
 assert(results.receivers.all[[phase,mode,'either','eitherSign'].join('/')].miss>0);
}
assert.equal(results.receivers.p47rectangle['0/field/normal/forward'].miss,33);
assert.equal(results.receivers.p55['0/field/either/eitherSign'].miss,1);
// Same endpoint theorem applies to the polynomial remainder of an entire
// printed group, even when its quotient is allowed arbitrary information.
const cp=read('lp2-corpus.json');
const runeIndex=new Map(cp.runes.map((r,i)=>[r,i]));
const parts=readFileSync(join(__dirname,'../resources/liber-primus/lp2-transcription.txt'),'utf8').replace(/\r/g,'').split(/^\s*%\s*$/m).slice(0,55);
function parse(pp){
 const words=[];let cur=[],start;
 function flush(){if(cur.length){words.push({p:start[0],i:start[1],v:cur});cur=[];}}
 for(const p of pp){
  let i=0;const src=pages.find(x=>x.page===p).indices;
  for(const ch of parts[p>=51?p-1:p]){
   if(runeIndex.has(ch)){const v=runeIndex.get(ch);assert.equal(src[i],v);if(!cur.length)start=[p,i];cur.push(v);i++;}
   else if(ch!=='/'&&!/\s/u.test(ch))flush();
  }
  assert.equal(i,src.length);
 }
 flush();return words;
}
const words=[...parse(Array.from({length:50},(_,i)=>i)),...parse([51,52,53,54,55])];
assert.equal(words.length,2896);
function evalw(x){
 let v=[0,0];for(let i=x.length-1;i>=0;i--){v=mul(v,[0,1]);v[0]=mod(v[0]+x[i],29);}
 return logs.get(v.join(','));
}
function wordTest(ws){
 const hist={};
 for(const w of ws){
  const n=w.v.length,k=evalw(w.v),kr=evalw([...w.v].reverse());
  const z=hist[n]??={count:0,nonzero:0,forwardMiss:0,mixedMiss:0,revMixedMiss:0,first:null};
  z.count++;
  if(k!==undefined){z.nonzero++;if(!F.has(k))z.forwardMiss++;if(!U.has(k))z.mixedMiss++;}
  // Either orientation may use the zero-field bypass.
  if(k!==undefined&&kr!==undefined&&!U.has(k)&&!U.has(kr)){
   z.revMixedMiss++;z.first??={...w,k,kr};
  }
 }
 const keys=['count','nonzero','forwardMiss','mixedMiss','revMixedMiss'];
 return {byLength:hist,total:keys.map(key=>Object.values(hist).reduce((n,x)=>n+x[key],0))};
}
results.words={all:wordTest(words),p47rectangle:wordTest(words.filter(w=>w.p===47&&w.i>=38&&w.i+w.v.length<=212))};
assert.deepEqual(results.words.all.total,[2896,2891,1117,488,96]);
assert.deepEqual(results.words.p47rectangle.total,[40,40,12,6,3]);
console.log(JSON.stringify(results,null,2));
