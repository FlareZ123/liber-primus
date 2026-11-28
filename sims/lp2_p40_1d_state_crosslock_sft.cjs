'use strict';

/**
 * Source-selected p40 token 1D against the independently fixed base59
 * mirror-root path. No unknown plaintext is consulted.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const grid=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-grid-256.json'),'utf8'));
const tokens=grid.pages.flatMap(p=>p.tokens);
const alphabet59=grid.alphabet.replace('f','');
const value59=token=>alphabet59.length*alphabet59.indexOf(token[0])+alphabet59.indexOf(token[1]);
const map59=tokens.map(value59);

const state={p:23,g:5,a:6,b:15,A:8,B:19,K:2,e:3,q:4};
function sinkDepth(start){
  let current=start,depth=0;
  const seen=new Set();
  while(current!==189&&!seen.has(current)&&depth<300){
    seen.add(current);current=map59[current];depth++;
  }
  assert.equal(current,189);
  return depth;
}
function advance(start,steps){
  let current=start;
  for(let i=0;i<steps;i++)current=map59[current];
  return current;
}

// Frozen upstream p40 route selects physical cell43 before reading its token.
assert.equal(tokens[43],'1D');
assert.equal(value59(tokens[43]),72);
assert.equal(sinkDepth(72),state.q);
assert.equal(sinkDepth(43),state.g);

// Exact token equivalence class.
const occurrences=tokens.map((token,index)=>token==='1D'?index:null).filter(x=>x!==null);
assert.deepEqual(occurrences,[43,69,112,226]);
assert.equal(occurrences.length,state.q);
assert.ok(occurrences.every(cell=>sinkDepth(cell)===state.g));

// Independently fixed reflected root path.
const rootPath=[186];
while(rootPath.at(-1)!==189)rootPath.push(map59[rootPath.at(-1)]);
assert.deepEqual(rootPath,[186,19,33,112,72,161,214,247,189]);
assert.equal(rootPath.length-1,state.A);
assert.equal(advance(186,state.e),112);
assert.equal(advance(186,state.q),72);
assert.equal(tokens[advance(186,state.e)],'1D');
assert.equal(map59[advance(186,state.e)],advance(186,state.q));
assert.deepEqual(occurrences.filter(cell=>rootPath.includes(cell)),[112]);

// Independent p49 recursive-core sum selects cell76 before token comparison.
// Its token class has exactly one other member: the K-depth path node33.
assert.equal(tokens[76],'1s');
const p49Occurrences=tokens.map((token,index)=>token==='1s'?index:null).filter(x=>x!==null);
assert.deepEqual(p49Occurrences,[33,76]);
assert.equal(p49Occurrences.length,state.K);
assert.deepEqual(p49Occurrences.filter(cell=>rootPath.includes(cell)),[33]);
assert.equal(rootPath.indexOf(33),state.K);
assert.equal(rootPath.indexOf(112),state.e);
assert.equal(rootPath.indexOf(112)-rootPath.indexOf(33),1);
assert.equal(map59[33],112);

// The two independently selected off-path cells therefore map by exact token
// identity onto consecutive K->e nodes of the same fixed path.
const externalCrosslock=[
  {source:'p49 recursive-core sum',cell:76,token:tokens[76],pathNode:33,pathDepth:rootPath.indexOf(33)},
  {source:'p40 support intersection',cell:43,token:tokens[43],pathNode:112,pathDepth:rootPath.indexOf(112)},
];
assert.deepEqual(externalCrosslock,[
  {source:'p49 recursive-core sum',cell:76,token:'1s',pathNode:33,pathDepth:2},
  {source:'p40 support intersection',cell:43,token:'1D',pathNode:112,pathDepth:3},
]);

// Full-table charge: token multiplicity q and target-to-root depth q.
const classes=new Map();
tokens.forEach((token,index)=>{
  if(!classes.has(token))classes.set(token,[]);
  classes.get(token).push(index);
});
assert.equal(classes.size,161);
const rows=[...classes].map(([token,occ])=>({
  token,
  occurrences:occ,
  multiplicity:occ.length,
  value:value59(token),
  valueDepth:sinkDepth(value59(token)),
  occurrenceDepths:[...new Set(occ.map(sinkDepth))],
}));
const multiplicityQ=rows.filter(row=>row.multiplicity===state.q);
const targetDepthQ=rows.filter(row=>row.valueDepth===state.q);
const both=rows.filter(row=>row.multiplicity===state.q&&row.valueDepth===state.q);
assert.equal(multiplicityQ.length,6);
assert.equal(targetDepthQ.length,5);
assert.deepEqual(both,[{
  token:'1D',
  occurrences:[43,69,112,226],
  multiplicity:4,
  value:72,
  valueDepth:4,
  occurrenceDepths:[5],
}]);

console.log(JSON.stringify({
  status:'PASS',
  frozenP40:{cell:43,token:'1D',base59Value:72,sinkDepth:sinkDepth(43)},
  state,
  tokenClass:{
    occurrences,
    multiplicity:occurrences.length,
    target:72,
    targetSinkDepth:sinkDepth(72),
    occurrenceSinkDepths:[...new Set(occurrences.map(sinkDepth))],
  },
  mirrorPath:{root:186,path:rootPath,eNode:advance(186,state.e),qNode:advance(186,state.q)},
  externalCrosslock,
  fullTableCharge:{
    distinctTokenClasses:rows.length,
    multiplicityQ:multiplicityQ.length,
    targetDepthQ:targetDepthQ.length,
    both,
  },
  decision:'The independently p40-selected 1D token uniquely has multiplicity q and target-depth q. Its root-path copy sits at depth e and points to the depth-q node; every copy is therefore depth g=1+q. This is a state/navigation cross-lock, not plaintext.',
},null,2));
