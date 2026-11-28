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
console.log(JSON.stringify(results,null,2));
