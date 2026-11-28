'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8'));
const cp=read('resources/liber-primus/lp2-corpus.json');
const grid=read('resources/liber-primus/lp2-grid-256.json');
const solved=read('resources/external/relikd-solved-gp29-native-v1.json');
const t=grid.pages.flatMap(p=>p.bytes);
const mod=(x,m)=>((x%m)+m)%m;
const mul=([a,b],[c,d])=>[mod(a*c+8*b*d,29),mod(a*d+b*c+3*b*d,29)];
const powers=[];let v=[1,0];
for(let i=0;i<840;i++){powers.push(v);v=mul(v,[17,24]);}
assert.deepEqual(v,[1,0]);assert.equal(new Set(powers.map(x=>x.join(','))).size,840);
const p=cp.pages.find(p=>p.page===15).indices;
const C=p.slice(20,20+2*Math.floor((p.length-20)/2));
const dirs=[],states=[236];
for(let i=0;i<C.length/2;i++){const k=states.at(-1),d=t[k%29];dirs.push(d);states.push(mod(k+d,840));}
assert.equal(states[21],748);assert.equal(C.length,138);
function apply(seq,sign){
 let a=[];for(let i=0;i<seq.length;i+=2)a.push(...mul(seq.slice(i,i+2),powers[mod(sign*dirs[i/2],840)]));return a;
}
const native=solved.sections.map(s=>({name:s.name,seq:[...s.source_text].filter(ch=>cp.runes.includes(ch)).map(ch=>cp.runes.indexOf(ch))}));
function hist(seq){const a=Array(29).fill(0);for(const v of seq)a[v]++;return a.reduce((s,n)=>s+n*(n-1),0);}
function stats(seq){
 const n=seq.length,h=hist(seq);let count=0,min=Infinity,atLeastAsLow=0;
 for(const s of native)for(let i=0;i+n<=s.seq.length;i++){const z=hist(s.seq.slice(i,i+n));count++;min=Math.min(min,z);if(z<=h)atLeastAsLow++;}
 return {length:n,numerator:h,ioc:h/(n*(n-1)),controls:count,min,atLeastAsLow};
}
const donor=native.find(s=>s.seq.length>=C.length).seq.slice(0,C.length);
const results=[-1,1].map(sign=>{
 const P=apply(C,sign);assert.deepEqual(apply(P,-sign),C);assert.deepEqual(apply(apply(donor,-sign),sign),donor);
 return {sign,first:stats(P.slice(0,42)),holdout:stats(P.slice(42)),whole:stats(P),translit:P.map(i=>cp.translit[i]).join(''),firstIndices:P.slice(0,42)};
});
assert.deepEqual(results.map(x=>[x.first.numerator,x.holdout.numerator,x.whole.numerator]),[[52,286,626],[70,280,630]]);
console.log(JSON.stringify({pageLength:p.length,bodyLength:C.length,unpaired:p.length-20-C.length,firstDirs:dirs.slice(0,21),firstStates:states.slice(0,22),raw:[stats(C.slice(0,42)),stats(C.slice(42)),stats(C)],results},null,2));
