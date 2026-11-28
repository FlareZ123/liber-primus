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

// The independently fixed p40 Q red-span state is exponent153.
// Its token class has exactly one root-path member, cell19 at depth1,
// and the token's base59 value points to the K-depth node33.
assert.equal(tokens[153],'0X');
const p40QOccurrences=tokens.map((token,index)=>token==='0X'?index:null).filter(x=>x!==null);
assert.deepEqual(p40QOccurrences,[19,153,191]);
assert.equal(p40QOccurrences.length,state.e);
assert.deepEqual(p40QOccurrences.filter(cell=>rootPath.includes(cell)),[19]);
assert.equal(rootPath.indexOf(19),1);
assert.equal(value59(tokens[153]),33);
assert.equal(map59[19],33);
assert.equal(sinkDepth(33),state.a);

// Same Q mechanism's solved-p56 exponent121 is a disjoint source-selected control:
// its token class has no occurrence on the mirror-root path.
assert.equal(tokens[121],'3v');
const p56QOccurrences=tokens.map((token,index)=>token===tokens[121]?index:null).filter(x=>x!==null);
assert.deepEqual(p56QOccurrences,[5,121]);
assert.deepEqual(p56QOccurrences.filter(cell=>rootPath.includes(cell)),[]);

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
  {source:'p40 Q red-span exponent',cell:153,token:tokens[153],pathNode:19,pathDepth:rootPath.indexOf(19)},
  {source:'p49 recursive-core sum',cell:76,token:tokens[76],pathNode:33,pathDepth:rootPath.indexOf(33)},
  {source:'p40 support intersection',cell:43,token:tokens[43],pathNode:112,pathDepth:rootPath.indexOf(112)},
];
assert.deepEqual(externalCrosslock,[
  {source:'p40 Q red-span exponent',cell:153,token:'0X',pathNode:19,pathDepth:1},
  {source:'p49 recursive-core sum',cell:76,token:'1s',pathNode:33,pathDepth:2},
  {source:'p40 support intersection',cell:43,token:'1D',pathNode:112,pathDepth:3},
]);
assert.deepEqual(externalCrosslock.map(row=>row.pathDepth),[1,state.K,state.e]);
assert.deepEqual(externalCrosslock.map(row=>row.pathNode),rootPath.slice(1,4));

// Operational form: each independently selected external cell is a literal
// parallel predecessor of the next state node, because it copies the token
// carried by the preceding root-path node.
const parallelPredecessors=[
  {external:153,pathPredecessor:19,token:'0X',target:33,targetDepth:state.K},
  {external:76,pathPredecessor:33,token:'1s',target:112,targetDepth:state.e},
  {external:43,pathPredecessor:112,token:'1D',target:72,targetDepth:state.q},
];
for(const row of parallelPredecessors){
  assert.equal(tokens[row.external],row.token);
  assert.equal(tokens[row.pathPredecessor],row.token);
  assert.equal(map59[row.external],row.target);
  assert.equal(map59[row.pathPredecessor],row.target);
  assert.equal(rootPath.indexOf(row.target),row.targetDepth);
}
assert.deepEqual(parallelPredecessors.map(row=>row.targetDepth),[state.K,state.e,state.q]);
assert.deepEqual(parallelPredecessors.map(row=>row.target),[33,112,72]);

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

// The preceding 0X class has its own unique state signature:
// multiplicity e=3 and token-target sink depth a=6.
const multiplicityE=rows.filter(row=>row.multiplicity===state.e);
const targetDepthA=rows.filter(row=>row.valueDepth===state.a);
const eA=rows.filter(row=>row.multiplicity===state.e&&row.valueDepth===state.a);
assert.equal(multiplicityE.length,14);
assert.equal(targetDepthA.length,4);
assert.deepEqual(eA,[{
  token:'0X',
  occurrences:[19,153,191],
  multiplicity:3,
  value:33,
  valueDepth:6,
  occurrenceDepths:[7],
}]);

// 1s's multiplicity K / target-depth g signature is not unique by itself;
// 3o shares it, so the p49 evidence is the independently fixed cell76 and
// its exact sole root-path duplicate at cell33, not this generic signature.
const kG=rows.filter(row=>row.multiplicity===state.K&&row.valueDepth===state.g);
assert.deepEqual(kG.map(row=>row.token).sort(),['1s','3o']);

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
  parallelPredecessors,
  fullTableCharge:{
    distinctTokenClasses:rows.length,
    multiplicityQ:multiplicityQ.length,
    targetDepthQ:targetDepthQ.length,
    both,
    predecessor0X:{
      multiplicityE:multiplicityE.length,
      targetDepthA:targetDepthA.length,
      joint:eA,
    },
    p49_1s_signature_control:kG,
  },
  decision:'Three independently fixed off-path cells (p40 Q-state153, p49 core-sum76, p40 support43) are literal parallel base59 predecessors of the consecutive K/e/q path nodes33/112/72: each external cell copies the exact token on the preceding root-path node19/33/112 and therefore has the same outgoing pointer. This requires no duplicate-jump opcode. The p40-Q 0X and p40-support 1D classes also have unique finite multiplicity/depth signatures; p49 1s does not, so its evidence remains the independently fixed cell76 plus the exact graph convergence. This is state/navigation structure, not plaintext.',
},null,2));
