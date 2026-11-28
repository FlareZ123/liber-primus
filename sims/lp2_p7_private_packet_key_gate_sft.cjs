#!/usr/bin/env node
'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {buildSourceNativeTrigramModel}=require('./lp1_source_native_trigram_model.cjs');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const reference=read('resources/liber-primus/lp1-plaintext-reference.txt');
const pages=read('resources/liber-primus/lp2-transcription.txt').split(/\n%\n/);
const model=buildSourceNativeTrigramModel({corpus,referenceText:reference});
const key=[6,3,15],mod=x=>((x%29)+29)%29;

const original=[];
for(let p=8;p<=14;p++)for(const ch of pages[p])
 if(corpus.runes.includes(ch)||ch==='7')original.push(ch);
assert.equal(original.length,1730);
assert.equal(original.indexOf('7'),692);

const dotOrder=[2,4,0,3,1];
function fiveColumnDeinterleave(stream,perm){
 const h=stream.length/5,out=[];
 for(let r=0;r<h;r++)for(const c of perm)out.push(stream[c*h+r]);
 return out;
}
function sevenTuple(a,perm){
 const out=[];for(let i=0;i<a.length;i+=7)for(const j of perm)out.push(a[i+j]);return out;
}
function sevenDown(a){const h=a.length/7,out=[];for(let j=0;j<7;j++)for(let i=0;i<h;i++)out.push(a[i*7+j]);return out;}
function sevenAcross(a){const h=a.length/7,out=[];for(let i=0;i<h;i++)for(let j=0;j<7;j++)out.push(a[j*h+i]);return out;}
const recovered=fiveColumnDeinterleave(original,dotOrder);
assert.equal(recovered[0],'7');
const unwrapped=recovered.slice(1).map(x=>corpus.runes.indexOf(x));
assert.equal(unwrapped.length,1729);
const streams=[
 ['dot5',unwrapped],
 ['dot5-stage05-seven',sevenTuple(unwrapped,[0,6,2,5,1,4,3])],
 ['dot5-stage05-opposite',sevenTuple(unwrapped,[0,4,2,6,5,3,1])],
 ['dot5-seven-down',sevenDown(unwrapped)],
 ['dot5-seven-across',sevenAcross(unwrapped)]
];
function transform(a,sign){return a.map((c,i)=>mod(c+sign*key[i%3]));}
function ioc(a){const n=a.length,c=Array(29).fill(0);for(const x of a)c[x]++;return c.reduce((s,v)=>s+v*(v-1),0)/(n*(n-1));}
const results=[];
for(const [name,stream] of streams){
 for(const sign of [-1,1]){
  const out=transform(stream,sign);
  assert.deepEqual(transform(out,-sign),stream);
  results.push({name,sign,score:model.scoreStream(out).mean,ioc:ioc(out),prefix:out.slice(0,40).map(i=>corpus.translit[i]).join(' ')});
 }
}
results.sort((a,b)=>b.score-a.score);
assert.equal(results[0].name,'dot5-stage05-opposite');
assert.equal(results[0].sign,1);
assert.ok(Math.abs(results[0].score-(-3.4068904514108813))<1e-10);
assert.ok(results.every(x=>x.ioc<0.035));
assert.ok(results.every(x=>x.score<-3.4));
assert.ok(Math.abs(model.p57Score-(-2.468144714244746))<1e-10);
const nativeControl=model.training.slice(0,1729);
console.log(JSON.stringify({
 status:'PASS',
 sourceKey:key,
 receiver:'p7 five-dot recovered p8-p14 stream; zero phase',
 nativeControl:{score:model.scoreStream(nativeControl).mean,ioc:ioc(nativeControl)},
 originalBest:results[0],
 all:results,
 decision:'Report the fixed source-order outcomes. Promotion requires native-like held-out score without phase/key retuning.'
},null,2));
