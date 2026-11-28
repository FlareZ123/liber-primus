#!/usr/bin/env node
'use strict';

/*
 * P40 -> [6,3,15] -> p6/p3/p15 -> [4,7] selects p4-p7.
 * This SFT tests the resulting 32x29 raster against the independently
 * established 32x8 p50 table and DH state.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const ink=JSON.parse(read('resources/liber-primus/lp2-ink-annotations.json'));
const grid=JSON.parse(read('resources/liber-primus/lp2-grid-256.json'));
const mod=x=>((x%29)+29)%29;

// State from the already-established p6 title geometry.
const p6=gp.pages.find(x=>x.page===6).indices;
const lengths=[4,1,4,2];
const H=[mod(lengths[0]-lengths[3]),mod(lengths[1]-lengths[2]),mod(lengths[1]+lengths[2]),mod(lengths[0]+lengths[3])];
assert.deepEqual(H,[2,26,5,6]);
const K=H[0],e=mod(-H[1]),g=H[2],a=H[3],q=Math.max(...lengths),A=q+q,p=mod(-a);
const b=p6.slice(71,82).slice(5,9)[2];
assert.deepEqual({p,g,a,b,A,K,e,q},{p:23,g:5,a:6,b:15,A:8,K:2,e:3,q:4});

// Prior original-image census: robust repeated-frame endpoint pairs under both
// vertical crops. p15 run omitted because its end is crop-sensitive.
const stableRuns=[[1,2],[4,7],[27,39],[40,55],[56,57]];
const runStats=stableRuns.map(([lo,hi])=>({
 run:[lo,hi],
 runes:gp.pages.filter(x=>x.page>=lo&&x.page<=hi).reduce((n,x)=>n+x.indices.length,0)
}));
assert.deepEqual(runStats.map(x=>x.runes%29),[3,0,10,10,6]);
assert.deepEqual(runStats.filter(x=>x.runes%29===0),[{run:[4,7],runes:928}]);
assert.equal(928,32*29);
assert.equal(32,2**g);

// Build the exact p4-p7 32x29 raster and locate its only two red spans.
let offset=0;
const reds=[];
for(let page=4;page<=7;page++){
 const pageData=gp.pages.find(x=>x.page===page);
 const ann=ink.pages.find(x=>x.page===page);
 for(const span of (ann?.red_spans||[])){
  const global=offset+span.start;
  reds.push({page,row:Math.floor(global/29),col:global%29,length:span.length,start:global,end:global+span.length-1});
 }
 offset+=pageData.indices.length;
}
assert.equal(offset,928);
assert.deepEqual(reds,[
 {page:6,row:20,col:15,length:11,start:595,end:605},
 {page:7,row:31,col:15,length:14,start:914,end:927}
]);

// Exact state equations carried by the raster geometry.
assert.equal(reds[0].row,p-e);
assert.equal(reds[1].row,p+A);
assert.ok(reds.every(x=>x.col===b));
assert.equal(reds[0].length,A+e);
assert.equal(reds[1].length,A+a);
assert.equal(reds[1].end,927);

// P50 is exactly 32x8, with width A. Preserve row; fold each red length into
// the A-wide column by subtracting A (equivalently mod A here).
const tokens=grid.pages.flatMap(x=>x.tokens);
assert.equal(tokens.length,256);
const coords=reds.map(x=>({row:x.row,col:x.length-A,index:A*x.row+(x.length-A)}));
assert.deepEqual(coords,[{row:20,col:3,index:163},{row:31,col:6,index:254}]);
assert.deepEqual(coords.map(x=>x.col),[e,a]);

const a60=grid.alphabet,a59=a60.replace('f','');
function value(token,alphabet){
 const hi=alphabet.indexOf(token[0]),lo=alphabet.indexOf(token[1]);
 assert.ok(hi>=0&&lo>=0); return alphabet.length*hi+lo;
}
const selected=coords.map(x=>{
 const token=tokens[x.index];
 return {...x,token,v59:value(token,a59),v60:value(token,a60)};
});
assert.deepEqual(selected,[
 {row:20,col:3,index:163,token:'1M',v59:81,v60:82},
 {row:31,col:6,index:254,token:'39',v59:186,v60:189}
]);

function projectBy(feature){
 return reds.map(red=>{
  const col=feature==='length' ? red.length%A
    : feature==='start' ? red.col%A
    : (red.col+red.length-1)%A;
  const index=A*red.row+col,token=tokens[index];
  return {row:red.row,col,index,token,v59:value(token,a59),v60:value(token,a60)};
 });
}
const projectionCharge=['start','end','length'].map(feature=>({
 feature,
 cells:projectBy(feature),
 exactStatePair:JSON.stringify(projectBy(feature).map(x=>[x.v59,x.v60]))
   ===JSON.stringify([[e**q,e**q+1],[186,189]])
}));
assert.deepEqual(projectionCharge.map(x=>[x.feature,x.exactStatePair]),[
 ['start',false],['end',false],['length',true]
]);

const fixedRowColumnPairCharge=[];
for(let c0=0;c0<A;c0++)for(let c1=0;c1<A;c1++){
 const t0=tokens[A*reds[0].row+c0],t1=tokens[A*reds[1].row+c1];
 const packet=[[value(t0,a59),value(t0,a60)],[value(t1,a59),value(t1,a60)]];
 fixedRowColumnPairCharge.push({cols:[c0,c1],packet,
  match:JSON.stringify(packet)===JSON.stringify([[e**q,e**q+1],[186,189]])});
}
assert.equal(fixedRowColumnPairCharge.length,64);
assert.deepEqual(fixedRowColumnPairCharge.filter(x=>x.match),[
 {cols:[e,a],packet:[[81,82],[186,189]],match:true}
]);
assert.equal(selected[0].v59,e**q);
assert.equal(selected[0].v60,e**q+1);

const dualRadixEdges=selected.map(cell=>({
 source:cell.index,
 row59:Math.floor(cell.v59/A),col59:cell.v59%A,
 row60:Math.floor(cell.v60/A),col60:cell.v60%A,
 delta:cell.v60-cell.v59,
}));
assert.deepEqual(dualRadixEdges,[
 {source:163,row59:A+K,col59:1,row60:A+K,col60:K,delta:1},
 {source:254,row59:p,col59:K,row60:p,col60:g,delta:e},
]);
assert.deepEqual(
 [dualRadixEdges[0].col59,dualRadixEdges[0].col60,dualRadixEdges[1].col60],
 [1,K,g]
);

// Token 39 is the established local-codec bifurcation to p50 mirror roots.
assert.deepEqual([selected[1].v59,selected[1].v60],[186,189]);
assert.equal(tokens.filter(x=>x==='39').length,2);
assert.equal(tokens.filter(x=>x==='1M').length,2);

function next(index,alphabet){return value(tokens[index],alphabet);}
function sinkDistance(start,alphabet,target=189,max=300){
 let cur=start; const seen=new Set();
 for(let d=0;d<=max;d++){
  if(cur===target && next(cur,alphabet)===target)return d;
  if(seen.has(cur)||cur<0||cur>=256)return null;
  seen.add(cur); cur=next(cur,alphabet);
 }
 return null;
}
const distances={
 base59:selected.map(x=>sinkDistance(x.index,a59)),
 base60:selected.map(x=>sinkDistance(x.index,a60))
};
assert.deepEqual(distances.base59,[16,9]);
assert.deepEqual(distances.base60,[null,null]);
assert.deepEqual(distances.base59,[2**q,e**2]);

const fullTableSinkReach={
 base59:Array.from({length:256},(_,index)=>sinkDistance(index,a59)).filter(x=>x!==null).length,
 base60:Array.from({length:256},(_,index)=>sinkDistance(index,a60)).filter(x=>x!==null).length,
};
assert.deepEqual(fullTableSinkReach,{base59:256,base60:0});

// First hops make the codec semantics explicit.
assert.deepEqual(selected.map(x=>[x.v59,x.v60]),[[81,82],[186,189]]);

console.log(JSON.stringify({
 status:'PASS',
 route:'p40 -> [6,3,15] -> p6 --p3--> p15 -> [4,7] -> p4-p7',
 state:{p,g,a,b,A,K,e,q},
 stableRunCharge:{stableRuns,runStats,onlyGp29Multiple:[4,7]},
 raster:{shape:[32,29],reds,stateEquations:['rows=2^g','common col=b','p6 row=p-e','p7 row=p+A','p6 len=A+e','p7 len=A+a']},
 p50:{shape:[32,8],selected,dualRadixEdges,projectionCharge,fixedRowColumnPairCharge:{tested:64,matches:fixedRowColumnPairCharge.filter(x=>x.match)},globalCodecSinkDistances:distances,fullTableSinkReach},
 decision:'P4-p7 is a state-address raster selecting p50 cells163/254. Their dual-radix values themselves encode same-row state edges (A+K,1->K) and (p,K->g), linking columns 1->K->g with deltas 1,e. Base59 distances are 2^q/e^2. Full-table control shows sink189 convergence is universal, so do not count convergence itself as selector-specific evidence.'
},null,2));
