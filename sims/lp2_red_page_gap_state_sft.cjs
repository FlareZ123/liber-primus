'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ink = JSON.parse(fs.readFileSync(
  path.join(root, 'resources', 'liber-primus', 'lp2-ink-annotations.json'), 'utf8'
));
const corpus = JSON.parse(fs.readFileSync(
  path.join(root, 'resources', 'liber-primus', 'lp2-corpus.json'), 'utf8'
));

const MOD = 29;
const mod = (x) => (x % MOD + MOD) % MOD;
const state = { p:23, g:5, a:6, b:15, K:2, q:4, A:8, B:19, e:3 };

const annotatedRedPages = ink.pages
  .filter((page) =>
    (page.red_spans || []).length ||
    (page.large_punctuation || []).some((item) => item[2] === 'red'))
  .map((page) => page.page)
  .sort((a,b) => a-b);
assert.equal(annotatedRedPages.length, 24);

// p37's original page visibly carries red numeric labels; these are outside
// the rune-span / large-punctuation annotation schema.
const visibleRedPages = [...new Set([...annotatedRedPages, 37])].sort((a,b) => a-b);
assert.deepEqual(visibleRedPages, [
  0,2,3,6,7,8,14,15,22,23,26,27,32,33,36,37,38,39,40,49,53,54,55,56,57,
]);
assert.equal(visibleRedPages.length, 25);

const gapRecords=[];
for(let i=0;i+1<visibleRedPages.length;i++){
  const n=visibleRedPages[i+1]-visibleRedPages[i]-1;
  if(n>0)gapRecords.push({from:visibleRedPages[i],to:visibleRedPages[i+1],n});
}
const gaps=gapRecords.map(x=>x.n);
assert.deepEqual(gaps,[1,2,5,6,2,4,2,8,3]);
assert.deepEqual(gaps,[
  1,state.K,state.g,state.a,state.K,state.q,state.K,state.A,state.e
]);

const firstOccurrences=[...new Set(gaps)];
assert.deepEqual(firstOccurrences,[1,state.K,state.g,state.a,state.q,state.A,state.e]);

const nonRedPages=58-visibleRedPages.length;
assert.equal(nonRedPages,33);
assert.equal(gaps.reduce((a,b)=>a+b,0),nonRedPages);
assert.equal(mod(visibleRedPages.length),mod(-state.q));
assert.equal(mod(nonRedPages),state.q);
assert.equal(nonRedPages-visibleRedPages.length,state.A);

const nonemptyGapCount=gaps.length;
assert.equal(nonemptyGapCount,state.q+state.g);
assert.equal(new Set(gaps).size,state.g+state.K);
assert.equal(gaps.filter(x=>x===state.K).length,state.e);

const redSpans=ink.pages.flatMap((page)=>(page.red_spans||[]));
const redRuneCount=redSpans.reduce((sum,span)=>sum+span.length,0);
assert.equal(redSpans.length,18);
assert.equal(redSpans.length,state.p-state.g);
assert.equal(redRuneCount,225);
assert.deepEqual([Math.floor(redRuneCount/MOD),redRuneCount%MOD],
  [state.g+state.K,state.p-1]);


// Natural 2x2 red-feature table: complete red rune span vs red large punctuation.
const spanPageSet=new Set(ink.pages.filter((page)=>(page.red_spans||[]).length).map((page)=>page.page));
const punctuationPageSet=new Set(ink.pages.filter((page)=>
  (page.large_punctuation||[]).some((item)=>item[2]==='red')).map((page)=>page.page));
const bothPages=[],spanOnlyPages=[],punctuationOnlyPages=[],neitherPages=[];
for(let page=0;page<58;page+=1){
  const hasSpan=spanPageSet.has(page),hasPunctuation=punctuationPageSet.has(page);
  (hasSpan&&hasPunctuation?bothPages:hasSpan?spanOnlyPages:hasPunctuation?punctuationOnlyPages:neitherPages).push(page);
}
assert.equal(spanPageSet.size,state.b);                    // 15
assert.equal(punctuationPageSet.size,state.p-1);          // 22
assert.equal(bothPages.length,state.b-state.K);           // 13
assert.equal(spanOnlyPages.length,state.K);               // 2
assert.equal(punctuationOnlyPages.length,state.q+state.g);// 9
assert.equal(neitherPages.length,MOD+state.g);            // 34
assert.deepEqual(spanOnlyPages,[8,40]);
const spanOnlyResidues=spanOnlyPages.map((page)=>page%MOD);
assert.deepEqual(spanOnlyResidues,[state.A,11]);          // [A,A^-1]
assert.equal(mod(state.A*spanOnlyResidues[1]),1);
assert.equal(mod(spanOnlyResidues[0]+spanOnlyResidues[1]),state.B);
assert.equal(mod(spanOnlyResidues[1]-spanOnlyResidues[0]),state.e);
assert.deepEqual([
  mod(spanOnlyResidues[1]-spanOnlyResidues[0]),
  mod(spanOnlyResidues[1]+spanOnlyResidues[0]),
],[state.e,state.B]);


// The morphology-selected span-only pair has a fixed length transition.
const p8=corpus.pages.find((page)=>page.page===8);
const p40=corpus.pages.find((page)=>page.page===40);
assert(p8&&p40);
const p8Red=ink.pages.find((page)=>page.page===8).red_spans[0].length;
const p40Red=ink.pages.find((page)=>page.page===40).red_spans[0].length;
const p8Body=p8.indices.length-p8Red;
const p40Body=p40.indices.length-p40Red;
const p8p40Transition={
  full:[p8.indices.length,p40.indices.length],
  fullResidues:[p8.indices.length%MOD,p40.indices.length%MOD],
  red:[p8Red,p40Red],
  body:[p8Body,p40Body],
  bodyResidues:[p8Body%MOD,p40Body%MOD],
  fullDrop:p8.indices.length-p40.indices.length,
  redDrop:p8Red-p40Red,
  bodyDrop:p8Body-p40Body,
};
assert.deepEqual(p8p40Transition.full,[255,231]);
assert.deepEqual(p8p40Transition.fullResidues,[state.p,MOD-1]);
assert.deepEqual(p8p40Transition.red,[state.q+state.A,state.A]);
assert.deepEqual(p8p40Transition.body,[243,223]);
assert.deepEqual(p8p40Transition.bodyResidues,[11,state.q*state.g]);
assert.equal(mod(state.A*11),1);                           // 11=A^-1
assert.equal(p8p40Transition.fullDrop,MOD-state.g);        // 24=-g mod29
assert.equal(p8p40Transition.redDrop,state.q);             // 4
assert.equal(p8p40Transition.bodyDrop,state.q*state.g);    // 20
assert.equal(p8Body,state.e**state.g);                     // 243=3^5


// Prospectively fixed literal-shedding gate: body drop is qg=20, so compare
// all 21 ways to remove exactly 20 runes from the two ends of p8. Also test
// only the immediate q->g (+1) and inverse (-1) GP29 shifts.
const shedTrimRows=[];
for(const delta of [-1,0,1]){
  for(let left=0;left<=state.q*state.g;left++){
    const slice=p8.indices.slice(p8Red+left,p8.indices.length-(state.q*state.g-left));
    assert.equal(slice.length,p40Body);
    let matches=0;
    for(let i=0;i<p40Body;i++) if(mod(slice[i]+delta)===p40.indices[p40Red+i]) matches++;
    shedTrimRows.push({delta,left,right:state.q*state.g-left,matches});
  }
}
shedTrimRows.sort((x,y)=>y.matches-x.matches);
assert.equal(shedTrimRows[0].matches,15);
assert.equal(shedTrimRows.some((row)=>row.matches===p40Body),false);
assert.equal(shedTrimRows.filter((row)=>row.delta!==0).reduce((m,row)=>Math.max(m,row.matches),0),13);

console.log(JSON.stringify({
  visibleRedPages,
  redPageCount:visibleRedPages.length,
  nonRedPageCount:nonRedPages,
  redNonRedResidues:[mod(visibleRedPages.length),mod(nonRedPages)],
  redNonRedDifference:nonRedPages-visibleRedPages.length,
  gapRecords,
  nonemptyGapVector:gaps,
  firstOccurrenceGapAlphabet:firstOccurrences,
  nonemptyGapCount,
  distinctGapLengthCount:new Set(gaps).size,
  KFrequency:gaps.filter(x=>x===state.K).length,
  completeRedSpanCount:redSpans.length,
  completeRedRuneCount:redRuneCount,
  completeRedRuneCountBase29:[Math.floor(redRuneCount/MOD),redRuneCount%MOD],
  redFeatureContingency:{bothPages,spanOnlyPages,punctuationOnlyPages,neitherPages,spanOnlyResidues},
  p8p40Transition,
  literalShedGate:{best:shedTrimRows.slice(0,6),exactMatch:false},
  state,
},null,2));
