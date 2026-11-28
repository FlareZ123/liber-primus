#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = 29;
/** @param {number} x */
const mod = x => ((x % M) + M) % M;
/** @param {number} x */
function inverse(x) {
  for (let y=1; y<M; y++) if (mod(x*y)===1) return y;
  throw Error("zero");
}
/** @param {number[][]} A */
function scan(A) {
  const n=A[0].length;
  assert.equal(A.length,M);
  assert.ok(A.every(r=>r.length===n && r.every(x=>Number.isInteger(x)&&x>=0&&x<M)));
  const sums=A[0].map((_,j)=>mod(A.reduce((s,r)=>s+r[j],0)));
  const pivot=sums.findLastIndex(x=>x!==0);
  const free=sums.map((_,i)=>i).filter(i=>i!==pivot);
  const ip=pivot<0?0:inverse(sums[pivot]);
  const coeff=Array(free.length).fill(0);
  const projected=A.map(r=>free.map(j=>mod(r[j]-(pivot<0?0:r[pivot]*sums[j]*ip))));
  let tested=0;
  const hits=[];
  function check() {
    tested++;
    let mask=0;
    for(const r of projected) {
      let v=0;
      for(let j=0;j<free.length;j++) v+=r[j]*coeff[j];
      v%=M;
      const b=1<<v;
      if(mask&b)return;
      mask|=b;
    }
    assert.equal(mask,(1<<M)-1);
    const full=Array(n).fill(0);
    free.forEach((j,i)=>full[j]=coeff[i]);
    if(pivot>=0)full[pivot]=mod(-free.reduce((s,j,i)=>s+sums[j]*coeff[i],0)*ip);
    const permutation=A.map(r=>mod(r.reduce((s,x,j)=>s+x*full[j],0)));
    assert.equal(new Set(permutation).size,M);
    hits.push({coefficients:full,permutation});
  }
  /** @param {number} j */
  function visit(j) {
    if(j===free.length){check();return}
    for(let x=0;x<M;x++){coeff[j]=x;visit(j+1)}
  }
  for(let first=0;first<free.length;first++){coeff.fill(0);coeff[first]=1;visit(first+1)}
  assert.equal(tested,(M**free.length-1)/(M-1));
  return {columnSums:sums,pivot,projectiveCandidates:tested,hits};
}
/** @param {number[]} row */
const layers=row=>[row,row.slice(1,-1),row.slice(2,-2)];
/** @param {number[]} a */
const sumProduct=a=>[mod(a.reduce((x,y)=>x+y,0)),a.reduce((x,y)=>mod(x*y),1)];
/** @param {number[]} x @param {number[]} y */
function multiply(x,y){
  const [a,b]=x,[c,d]=y;
  return [mod(a*c+8*b*d),mod(a*d+b*c+3*b*d)];
}
const logs=new Map();
let q=[1,0];
for(let i=0;i<840;i++){logs.set(q.join(","),i);q=multiply(q,[17,24])}
assert.equal(logs.size,840);
assert.deepEqual(q,[1,0]);
/** @param {number[]} a */
function qCoordinates(a){
  const z=a.reduceRight((p,x)=>{const y=multiply(p,[0,1]);return [mod(y[0]+x),y[1]]},[0,0]);
  const v=logs.get(z.join(","));
  assert.notEqual(v,undefined,"Q log undefined for zero");
  return [Math.floor(v/M),v%M];
}
const corpus=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../resources/liber-primus/lp2-corpus.json"),"utf8"));
const p=corpus.pages.find(p=>p.page===47);
const rows=Array.from({length:M},(_,i)=>p.indices.slice(38+6*i,44+6*i));
assert.deepEqual(rows[0],[1,3,15,4,7,25]);
assert.deepEqual(rows[28],[19,1,10,27,11,3]);
const raw=scan(rows);
const shed=scan(rows.map(r=>layers(r).flatMap(sumProduct)));
const qLog=scan(rows.map(r=>layers(r).flatMap(qCoordinates)));
const planted=rows.map((r,i)=>[...r.slice(0,5),mod(7*i+11-r[0]*3-r[1]*4-r[2]*5-r[3]*6-r[4]*7)]);
const control=scan(planted);
assert.deepEqual(raw.columnSums,[14,11,19,26,24,9]);
assert.deepEqual(shed.columnSums,[16,17,22,0,16,17]);
assert.deepEqual(qLog.columnSums,[9,15,6,2,14,8]);
for(const result of [raw,shed,qLog]){
  assert.equal(result.projectiveCandidates,732541);
  assert.equal(result.hits.length,0);
}
assert.equal(control.projectiveCandidates,732541);
assert.equal(control.hits.length,1);
assert.deepEqual(control.hits[0].coefficients,[1,11,21,2,12,10]);
console.log(JSON.stringify({raw,shed,qLog,control},null,2));
