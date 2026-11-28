'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const grid=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-grid-256.json'),'utf8'));
const tokens=grid.pages.flatMap(page=>page.tokens);
assert.equal(tokens.length,256);
const alpha60=grid.alphabet;
const alpha59=alpha60.replace('f','');
const value=(token,alphabet)=>alphabet.length*alphabet.indexOf(token[0])+alphabet.indexOf(token[1]);
const map59=tokens.map(token=>value(token,alpha59));
const A=8,K=2,e=3,a=6,g=5,q=4;
const reds=[{row:20,col:15,length:11},{row:31,col:15,length:14}];
const project=(feature,red)=>{
  if(feature==='start')return red.col%A;
  if(feature==='end')return (red.col+red.length-1)%A;
  if(feature==='length')return red.length%A;
  throw new Error(feature);
};
const orbit=start=>{
  const depth=new Map(); let current=start;
  for(let d=0;d<300&&!depth.has(current);d++){
    assert.ok(current>=0&&current<256);
    depth.set(current,d); current=map59[current];
  }
  return depth;
};
const firstMerge=(left,right)=>{
  const L=orbit(left),R=orbit(right);
  for(const [node,depthLeft] of L){
    if(R.has(node))return {node,depthLeft,depthRight:R.get(node)};
  }
  return null;
};
const projectionCharge=['start','end','length'].map(feature=>{
  const cells=reds.map(red=>A*red.row+project(feature,red));
  return {feature,cells,merge:firstMerge(...cells)};
});
assert.deepEqual(projectionCharge,[
  {feature:'start',cells:[167,255],merge:{node:53,depthLeft:6,depthRight:5}},
  {feature:'end',cells:[161,252],merge:{node:161,depthLeft:0,depthRight:24}},
  {feature:'length',cells:[163,254],merge:{node:33,depthLeft:10,depthRight:3}},
]);
const selected=projectionCharge[2];
assert.deepEqual(selected.cells,[163,254]);
assert.deepEqual(selected.merge,{node:33,depthLeft:A+K,depthRight:e});

// Cell254's first base59 hop is the independently established mirror root186.
// The root->sink path has A=8 edges and its K/q/A subdivisions are exact.
assert.equal(map59[254],186);
const mirrorStateNodes={
  K: (()=>{let x=186;for(let i=0;i<K;i++)x=map59[x];return x;})(),
  q: (()=>{let x=186;for(let i=0;i<q;i++)x=map59[x];return x;})(),
  A: (()=>{let x=186;for(let i=0;i<A;i++)x=map59[x];return x;})(),
};
assert.deepEqual(mirrorStateNodes,{K:33,q:72,A:189});
assert.equal(selected.merge.depthRight,1+K);
assert.equal(e,1+K);

const fixedRowCharge=[];
for(let c0=0;c0<A;c0++)for(let c1=0;c1<A;c1++){
  const cells=[A*reds[0].row+c0,A*reds[1].row+c1];
  fixedRowCharge.push({cols:[c0,c1],cells,merge:firstMerge(...cells)});
}
const exact=fixedRowCharge.filter(row=>row.merge && row.merge.node===33 && row.merge.depthLeft===A+K && row.merge.depthRight===e);
assert.deepEqual(exact,[{cols:[e,a],cells:[163,254],merge:{node:33,depthLeft:10,depthRight:3}}]);

assert.equal(tokens[33],'1s');
assert.equal(tokens[76],'1s');
assert.deepEqual(tokens.map((token,index)=>token==='1s'?index:null).filter(x=>x!==null),[33,76]);
assert.deepEqual([value(tokens[33],alpha59),value(tokens[33],alpha60)],[112,114]);
assert.equal(grid.bytes[76],114); // upstream p49 core-sum cell -> MAP start
assert.equal(tokens[33],tokens[76]);

const advance=(map,start,depth)=>{
  let current=start;
  for(let i=0;i<depth;i++)current=map[current];
  return current;
};
assert.equal(advance(grid.bytes,114,K),115);
assert.equal(tokens[115],'47');

console.log(JSON.stringify({
  status:'PASS',
  upstream:'p40 -> p4-p7 -> fixed p50 rows20/31, length columns [e,a]',
  state:{A,K,e,a,g},
  projectionCharge,
  fixedRowCharge:{tested:fixedRowCharge.length,exact},
  selectedMerge:selected.merge,
  mergeToken:{cell33:tokens[33],duplicateCells:[33,76],base59:value(tokens[33],alpha59),base60:value(tokens[33],alpha60)},
  p49Crosslock:{coreSum:76,start60:grid.bytes[76],depthK:advance(grid.bytes,114,K),storedToken:tokens[115]},
  decision:'The already selected p50 cells163/254 first merge under the live base59 pointer graph at cell33 after [A+K,e]=[10,3] edges. Cell33 carries the two-copy token 1s, whose other occurrence is p49 core-sum cell76; both read as base60 start114, and K=2 base60 edges reach cell115 token47.'
},null,2));
