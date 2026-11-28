#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const gp=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const stream=gp.pages.filter(p=>p.page>=4&&p.page<=7).flatMap(p=>p.indices);
assert.equal(stream.length,928);
const rows=Array.from({length:32},(_,i)=>stream.slice(i*29,(i+1)*29));
const stats=rows.map((row,index)=>{
 const counts=Array(29).fill(0); for(const v of row){assert.ok(Number.isInteger(v)&&v>=0&&v<29);counts[v]++;}
 const unique=counts.filter(n=>n>0).length;
 return {row:index,unique,duplicates:counts.flatMap((n,value)=>n>1?[{value,count:n}]:[]),missing:counts.flatMap((n,value)=>n===0?[value]:[]),isPermutation:unique===29&&counts.every(n=>n===1)};
});
const histogram={}; for(const row of stats) histogram[row.unique]=(histogram[row.unique]||0)+1;
const distinctRows=new Set(rows.map(row=>row.join(','))).size,permutationRows=stats.filter(row=>row.isPermutation).length;
assert.deepEqual(histogram,{16:1,17:8,18:3,19:7,20:7,21:5,22:1});
assert.equal(distinctRows,32); assert.equal(permutationRows,0);
console.log(JSON.stringify({status:'PASS',preregistration:'workplace/agent14-p4-p7-32x29-row-permutation-prereg.md',shape:[32,29],permutationRows,distinctRows,uniqueCountHistogram:histogram,rowUniqueCounts:stats.map(row=>row.unique),rows,decision:'Reject row-major Latin rectangle / 32 substitution alphabets; preserve raster only as state/address object.'},null,2));
console.log('PASS: preregistered p4-p7 Latin-rectangle hypothesis rejected');
