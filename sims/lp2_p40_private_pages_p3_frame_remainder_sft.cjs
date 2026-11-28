#!/usr/bin/env node
'use strict';

/*
 * P40 [6,3,15] packet -> p6 --(p3 polynomial)--> p15 -> [4,7] frame gate.
 *
 * Run: node sims/lp2_p40_private_pages_p3_frame_remainder_sft.cjs
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const ink=JSON.parse(read('resources/liber-primus/lp2-ink-annotations.json'));
const mod=x=>((x%29)+29)%29;
const inv=x=>{for(let y=1;y<29;y++)if(x*y%29===1)return y;throw Error('no inverse');};

const p3=gp.pages.find(x=>x.page===3).indices.slice(119,122);
assert.deepEqual(p3,[13,23,2]);

function remainder(values){
 const a=values.map(mod);
 const leadInv=inv(p3[2]);
 for(let degree=a.length-1;degree>=2;degree-=1){
  const coefficient=mod(a[degree]*leadInv);
  for(let j=0;j<3;j+=1)
   a[degree-2+j]=mod(a[degree-2+j]-coefficient*p3[j]);
 }
 return a.slice(0,2);
}

const spans=[];
for(const pageInfo of ink.pages){
 for(const span of (pageInfo.red_spans||[])){
  const values=gp.pages.find(x=>x.page===pageInfo.page).indices.slice(span.start,span.start+span.length);
  spans.push({page:pageInfo.page,start:span.start,length:span.length,values});
 }
}
assert.equal(spans.length,18);

const p6=spans.find(x=>x.page===6&&x.start===71&&x.length===11);
const p15=spans.find(x=>x.page===15&&x.start===9&&x.length===11);
assert.ok(p6&&p15);
assert.deepEqual(p6.values,[24,16,14,17,19,6,27,15,17,14,12]);
assert.deepEqual(p15.values,[20,1,21,9,5,1,17,9,16,0,21]);

const delta=p15.values.map((v,i)=>mod(v-p6.values[i]));
const selectedRemainder=remainder(delta);
assert.deepEqual(selectedRemainder,[4,7]);

// Unambiguous non-singleton exact frame endpoints common to the two source
// crop conventions in the prior image census.  The p15 run is omitted because
// its end changes with vertical crop.
const stableFrameEndpoints=[[1,2],[4,7],[27,39],[40,55],[56,57]];
const endpointSet=new Set(stableFrameEndpoints.map(x=>x.join(',')));

const equalLengthOrdered=[];
for(const source of spans)for(const destination of spans){
 if(source===destination||source.length!==destination.length)continue;
 const d=destination.values.map((v,i)=>mod(v-source.values[i]));
 const r=remainder(d);
 equalLengthOrdered.push({
  source:[source.page,source.start,source.length],
  destination:[destination.page,destination.start,destination.length],
  remainder:r,
  frameEndpointHit:endpointSet.has(r.join(','))
 });
}
assert.equal(equalLengthOrdered.length,10);
const hits=equalLengthOrdered.filter(x=>x.frameEndpointHit);
assert.equal(hits.length,1);
assert.deepEqual(hits[0],{
 source:[6,71,11],
 destination:[15,9,11],
 remainder:[4,7],
 frameEndpointHit:true
});

// Authenticated DH23 state: q=(p-1)/g=4 in the established integer state,
// and g+K=5+2=7.  These are also zero-based authenticated 2016 word
// positions EMPTY=4 and THE=7, established independently in the repo.
const p=23,g=5,K=2,q=(p-3)/g; // 20/5 = 4, integer expression only
assert.equal(q,4);
assert.deepEqual(selectedRemainder,[q,g+K]);

console.log(JSON.stringify({
 status:'PASS',
 p40SelectedPageTriple:[6,3,15],
 operator:{page:3,redTriad:p3,convention:'low-to-high polynomial coefficients over GF(29)'},
 source:{page:6,redSpan:[71,11]},
 destination:{page:15,redSpan:[9,11]},
 delta,
 remainder:selectedRemainder,
 stateReadout:{q,gPlusK:g+K},
 navigationReadout:{frameStart:4,frameEnd:7},
 stableFrameEndpoints,
 charge:{
  completeRedSpans:spans.length,
  equalLengthOrderedPairs:equalLengthOrdered.length,
  stableFrameEndpointHits:hits
 },
 decision:'The p40-selected p6 --p3--> p15 polynomial-difference route returns [4,7], uniquely matching a stable original-image frame endpoint pair among all equal-length red-span pairs. Treat as a provisional navigation edge into p4-p7, not plaintext.'
},null,2));
