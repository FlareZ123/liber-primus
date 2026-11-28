"use strict";

/**
 * P26 SHED/EMERGE codeword -> p50 base60 pointer/state cross-lock.
 *
 * The p26 candidate transform was frozen upstream:
 *   [13,28,8,27,1] -> [28,8,27,1,13]
 *
 * Test only:
 * - p50 byte-as-next-address map in the two live radices;
 * - first convergence of the two outside-in pairs;
 * - pre-existing DH23 state depths u=1,e=3,a=6,K=2,q=4,b=15;
 * - center depth -b=14 against the independently reconstructed p49 core sum.
 *
 * No plaintext scoring or fitted pointer depth is used.
 */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(ROOT,p),"utf8").replace(/\r/g,"");

const corpus=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const grid=JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const raw=read("resources/lp2-transcription.txt");
const tokens=grid.pages.flatMap(page=>page.tokens);
assert.equal(tokens.length,256);

const runeIndex=new Map(corpus.runes.map((rune,index)=>[rune,index]));
const physicalParts=raw.split(/^\s*%\s*$/m);

/** @param {number} page */
function physicalPart(page){
  return physicalParts[page<=49?page:page-1]||"";
}

/**
 * @typedef {{line:number,offset:number,value:number}} Site
 * @typedef {{sites:Site[]}} Group
 */

/** @param {number} page @returns {Group[]} */
function pageGroups(page){
  const groups=[];
  let current=null;
  let line=1;
  let offset=0;
  const finish=()=>{if(current)groups.push(current);current=null;};
  for(const ch of physicalPart(page)){
    const value=runeIndex.get(ch);
    if(value!==undefined){
      if(!current)current={sites:[]};
      current.sites.push({line,offset,value});
      offset+=1;
    }else if(ch==="/"){
      line+=1;
    }else if(/\s/u.test(ch)){
      // printed whitespace/line wrapping stays inside a canonical group
    }else{
      finish();
    }
  }
  finish();
  return groups;
}

/** @param {string} token @param {string} alphabet */
function decodeToken(token,alphabet){
  const high=alphabet.indexOf(token[0]);
  const low=alphabet.indexOf(token[1]);
  return high<0||low<0?null:high*alphabet.length+low;
}

/** @param {string} alphabet */
function buildMap(alphabet){
  return tokens.map(token=>decodeToken(token,alphabet));
}

/** @param {Array<number|null>} map @param {number} start */
function trajectory(map,start){
  const out=[];
  const seen=new Set();
  let state=start;
  while(state!==null && state>=0 && state<256 && !seen.has(state)){
    seen.add(state);
    out.push(state);
    state=map[state];
  }
  return out;
}

/**
 * First common state minimizing total steps.
 * @param {Array<number|null>} map
 * @param {number} left
 * @param {number} right
 */
function firstMeet(map,left,right){
  const a=trajectory(map,left);
  const b=trajectory(map,right);
  const pos=new Map(a.map((state,index)=>[state,index]));
  let best=null;
  for(let j=0;j<b.length;j+=1){
    const i=pos.get(b[j]);
    if(i===undefined)continue;
    const row={state:b[j],leftDepth:i,rightDepth:j,total:i+j};
    if(!best||row.total<best.total)best=row;
  }
  return best;
}

/** @param {Array<number|null>} map @param {number} start @param {number} depth */
function advance(map,start,depth){
  let state=start;
  for(let i=0;i<depth;i+=1){
    assert.ok(state!==null && state>=0 && state<256);
    state=map[state];
  }
  return state;
}

// Reconstruct the p49 recursive-center checksum independently.
const runePattern=/[\u16A0-\u16FF]/u;
const segments=raw.split("%");
let words=[];
let current=[];
let runePage=0;
function finishWord(){
  if(!current.length)return;
  words.push(current);
  current=[];
}
for(const ch of segments.join("%")){
  if(runePattern.test(ch)){
    current.push({page:runePage,value:runeIndex.get(ch)});
  }else if(ch==="%"){
    runePage+=1;
  }else if(ch==="/"||/\s/u.test(ch)){
    // visual wrapping stays in the word
  }else{
    finishWord();
  }
}
finishWord();

/** @param {number} page */
function physicalPage(page){return page>=50?page+1:page;}
const completeWords=new Map();
for(let page=0;page<segments.length;page+=1){
  completeWords.set(
    physicalPage(page),
    words
      .filter(word=>word[0].page===page&&word[word.length-1].page===page)
      .map(word=>word.map(site=>site.value)),
  );
}
completeWords.set(50,[]);

/** @param {number} page */
function recursiveCenters(page){
  return (completeWords.get(page)||[])
    .filter(word=>word.length%2===1)
    .map(word=>word[(word.length-1)/2]);
}
const p49Centers=recursiveCenters(49);
assert.deepEqual(p49Centers,[20,19,19,14,4]);
const p49CoreSum=p49Centers.reduce((sum,value)=>sum+value,0);
assert.equal(p49CoreSum,76);

const alpha60=grid.alphabet;
const alpha59=alpha60.replace("f","");
const map60=buildMap(alpha60);
const map59=buildMap(alpha59);

const dh={
  u:1,
  K:2,
  e:3,
  q:4,
  g:5,
  a:6,
  b:15,
};
const minusB=((29-dh.b)%29);
assert.equal(minusB,14);
assert.equal(dh.u,dh.q-dh.e);
assert.equal(dh.q,dh.a-dh.K);

const p26Group=pageGroups(26)[4];
const p26Raw=p26Group.sites.map(site=>site.value);
assert.deepEqual(p26Raw,[13,28,8,27,1]);
assert.deepEqual(
  p26Group.sites.map(site=>site.line),
  [1,1,1,1,2],
);
const emerged=[p26Raw[1],p26Raw[2],p26Raw[3],p26Raw[4],p26Raw[0]];
assert.deepEqual(emerged,[28,8,27,1,13]);

function signature(map,values){
  const outer=firstMeet(map,values[0],values[4]);
  const inner=firstMeet(map,values[1],values[3]);
  const centerPath=trajectory(map,values[2]);
  return {
    outer,
    inner,
    centerMinusB:centerPath[minusB]??null,
    centerAtB:centerPath[dh.b]??null,
    centerAtBPlusK:centerPath[dh.b+dh.K]??null,
  };
}

const source60=signature(map60,emerged);
assert.deepEqual(source60,{
  outer:{state:150,leftDepth:1,rightDepth:3,total:4},
  inner:{state:175,leftDepth:6,rightDepth:2,total:8},
  centerMinusB:76,
  centerAtB:114,
  centerAtBPlusK:115,
});
assert.equal(source60.outer.leftDepth,dh.u);
assert.equal(source60.outer.rightDepth,dh.e);
assert.equal(source60.outer.rightDepth-source60.outer.leftDepth,dh.K);
assert.equal(source60.inner.leftDepth,dh.a);
assert.equal(source60.inner.rightDepth,dh.K);
assert.equal(source60.inner.leftDepth-source60.inner.rightDepth,dh.q);

// The center hits the already-established p49 -> WITHIN route with no new
// pointer choice: -b steps -> p49 core sum76; one more -> p49 MAP start114;
// K more -> WITHIN node115, whose printed token is literally 47.
assert.equal(source60.centerMinusB,p49CoreSum);
assert.equal(map60[p49CoreSum],114);
assert.equal(source60.centerAtB,114);
assert.equal(advance(map60,114,dh.K),115);
assert.equal(source60.centerAtBPlusK,115);
assert.equal(tokens[115],"47");

const source59=signature(map59,emerged);
assert.notDeepEqual(
  [source59.outer?.leftDepth,source59.outer?.rightDepth,source59.inner?.leftDepth,source59.inner?.rightDepth],
  [dh.u,dh.e,dh.a,dh.K],
);

// Matched source-family census: apply the identical one-position EMERGE
// rotation to every page-local five-rune canonical group in p0..p55, and
// charge the same first-convergence depths. This includes same-line and
// line-spanning groups; p50 is a numeric table and excluded.
const rows=[];
for(let page=0;page<=55;page+=1){
  if(page===50)continue;
  for(const [groupIndex,group] of pageGroups(page).entries()){
    if(group.sites.length!==5)continue;
    const rawValues=group.sites.map(site=>site.value);
    const transformed=[rawValues[1],rawValues[2],rawValues[3],rawValues[4],rawValues[0]];
    const lineCounts=new Map();
    for(const site of group.sites)lineCounts.set(site.line,(lineCounts.get(site.line)||0)+1);
    for(const [radix,map] of [["base60",map60],["base59",map59]]){
      rows.push({
        page,
        group:groupIndex+1,
        lineSplit:[...lineCounts.values()],
        radix,
        raw:rawValues,
        emerged:transformed,
        ...signature(map,transformed),
      });
    }
  }
}
assert.equal(rows.length,636); // 318 five-rune groups x two live radices

const exactPairSignature=rows.filter(row=>
  row.outer?.leftDepth===dh.u
  && row.outer?.rightDepth===dh.e
  && row.inner?.leftDepth===dh.a
  && row.inner?.rightDepth===dh.K
);
assert.deepEqual(
  exactPairSignature.map(row=>({
    page:row.page,
    group:row.group,
    radix:row.radix,
    raw:row.raw,
    lineSplit:row.lineSplit,
    centerMinusB:row.centerMinusB,
  })),
  [
    {
      page:9,
      group:39,
      radix:"base59",
      raw:[13,11,3,27,6],
      lineSplit:[5],
      centerMinusB:null,
    },
    {
      page:26,
      group:5,
      radix:"base60",
      raw:[13,28,8,27,1],
      lineSplit:[4,1],
      centerMinusB:76,
    },
  ],
);

const fullCrosslock=exactPairSignature.filter(row=>row.centerMinusB===p49CoreSum);
assert.deepEqual(
  fullCrosslock.map(row=>[row.page,row.group,row.radix]),
  [[26,5,"base60"]],
);

console.log(JSON.stringify({
  status:"PASS",
  classification:"post-discovery source/state navigation cross-lock; no unknown plaintext",
  p26:{
    group:5,
    lineSplit:[4,1],
    raw:p26Raw,
    emerged,
    base60:source60,
    base59:source59,
  },
  state:{
    u:dh.u,
    e:dh.e,
    a:dh.a,
    K:dh.K,
    q:dh.q,
    b:dh.b,
    minusB,
  },
  p49:{
    recursiveCenters:p49Centers,
    coreSum:p49CoreSum,
    mapStart:map60[p49CoreSum],
    withinNode:advance(map60,map60[p49CoreSum],dh.K),
    withinToken:tokens[115],
  },
  census:{
    fiveRuneGroups:rows.length/2,
    groupRadixCases:rows.length,
    exactPairSignature:exactPairSignature.map(row=>({
      page:row.page,
      group:row.group,
      radix:row.radix,
      raw:row.raw,
      centerMinusB:row.centerMinusB,
    })),
    exactPairAndCenterCrosslock:fullCrosslock.map(row=>({
      page:row.page,
      group:row.group,
      radix:row.radix,
    })),
  },
  decision:"The candidate p26 SHED/EMERGE permutation is the sole 5-rune group/radix case whose outside-in p50 merge depths equal (u,e) and (a,K) and whose center at -b enters the independently established p49 core-sum route.",
},null,2));

// Critic: all four insertions of the right endpoint while preserving the
// inner triple's order and moving the left endpoint to the terminal slot.
const reinsertionRows=[];
for(let page=0;page<=55;page++){
  if(page===50)continue;
  for(const [groupIndex,group] of pageGroups(page).entries()){
    if(group.sites.length!==5)continue;
    const v=group.sites.map(site=>site.value);
    const core=v.slice(1,4);
    for(let slot=0;slot<4;slot++){
      const out=core.slice(0,slot).concat([v[4]],core.slice(slot),[v[0]]);
      assert.deepEqual([out[4],...out.slice(0,4).filter((_,i)=>i!==slot),out[slot]],v);
      for(const [radix,map] of [["base60",map60],["base59",map59]]){
        reinsertionRows.push({page,group:groupIndex+1,slot,radix,raw:v,out,...signature(map,out)});
      }
    }
  }
}
assert.equal(reinsertionRows.length,2544);
const reinsertionPairs=reinsertionRows.filter(row=>
  row.outer?.leftDepth===dh.u && row.outer?.rightDepth===dh.e &&
  row.inner?.leftDepth===dh.a && row.inner?.rightDepth===dh.K);
assert.deepEqual(reinsertionPairs.map(row=>[row.page,row.group,row.slot,row.radix]),
  [[9,39,3,"base59"],[26,5,3,"base60"]]);
const reinsertionFull=reinsertionPairs.filter(row=>row.centerMinusB===p49CoreSum);
assert.deepEqual(reinsertionFull.map(row=>[row.page,row.group,row.slot,row.radix]),
  [[26,5,3,"base60"]]);
console.log(JSON.stringify({reinsertionCases:reinsertionRows.length,
  p26:reinsertionRows.filter(row=>row.page===26&&row.group===5),
  reinsertionPairs,reinsertionFull},null,2));
