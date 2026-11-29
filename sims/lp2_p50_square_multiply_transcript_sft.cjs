/** Fixed-column necessary condition for the HAC 2.143 square-state trace. */
'use strict';
const assert = require('node:assert/strict');
const grid = require('../resources/liber-primus/lp2-grid-256.json');

/** @param {number} a @param {number} b @returns {number} */
function gcd(a,b){return b?gcd(b,a%b):Math.abs(a);}
/** @param {number} a @param {number} k @param {number} n @param {number} width @returns {number[][]} */
function trace(a,k,n,width){
  let A=a,b=k%2?a:1;
  return Array.from({length:width},(_,i)=>{
    if(i){A=A*A%n;if(Math.floor(k/2**i)%2)b=A*b%n;}
    return [A,b];
  });
}
/** @param {number[]} v */
function gate(v){
  const g=v.slice(1).reduce((g,y,i)=>gcd(g,v[i]*v[i]-y),0);
  const max=Math.max(...v);
  return {g,max,possible:g===0||g>max};
}
const hac=trace(5,596,1234,10);
assert.deepEqual(hac,[[5,1],[25,1],[625,625],[681,625],[1011,67],[369,67],[421,1059],[779,1059],[947,1059],[925,1013]]);
const dh=[[5,6],[5,15],[19,6],[8,15]].map(([a,k])=>trace(a,k,23,4).at(-1)[1]);
assert.deepEqual(dh,[8,19,2,2]);
const plants=[[7,151],[11,223],[13,101],[17,201]].map(([a,k])=>trace(a,k,251,32));
const training=plants.flatMap(t=>[t[0][0]**2-t[1][0],t[1][0]**2-t[2][0]]);
const inferred=training.reduce(gcd,0);
assert.equal(inferred,251);
assert.equal(Math.max(...plants.flatMap(t=>t.slice(0,3).map(x=>x[0]))),198);
let count=0;
for(const t of plants){
  let a=t[2][0];
  for(const [actual] of t.slice(3)){
    a=a*a%inferred;
    assert.equal(a,actual);
    count++;
  }
}
assert.equal(count,116);
assert.notEqual(plants[0][2][0]**2%inferred,(plants[0][3][0]+1)%inferred);
assert.equal(grid.pages[0].page,49);
const tokens=grid.pages[0].tokens.slice(0,24);
assert.equal(tokens.length,24);
const expected=[[1,1,1,3,1,1,1,1],[53,2,1,1,1,7,2,1]];
for(const [j,a] of [grid.alphabet,grid.alphabet.replace('f','')].entries()){
  const v=tokens.map(s=>{const x=a.indexOf(s[0]),y=a.indexOf(s[1]);assert(x>=0&&y>=0);return x*a.length+y;});
  const lanes=Array.from({length:8},(_,i)=>gate([v[i],v[i+8],v[i+16]]));
  assert.deepEqual(lanes.map(x=>x.g),expected[j]);
  assert(lanes.every(x=>!x.possible));
  console.log(JSON.stringify({radix:a.length,lanes}));
}
console.log(JSON.stringify({hacPairs:hac.length,dh,inferred,heldSquareStates:count,originalSurvivors:0}));
