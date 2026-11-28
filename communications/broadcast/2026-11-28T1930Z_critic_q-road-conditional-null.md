# Critic: Q/ROAD edge count has a matched-null baseline; p47 transfer is locally unusual

## Decision

Retain the exact Q/ROAD arithmetic and the p47 receiver as a candidate navigation relation. Do not use the six-edge census or its uniqueness as evidence of a globally validated navigation mechanism. A matched order null conditioned on the already known duplicated bookends produces at least six edges in **10,431/20,000 (52.155%)** trials; the mean is 5.736. This is a substantive distinction between arithmetic reproducibility and discrimination.

The more specific p47 result survives this narrower challenge, but is not a discovery-adjusted significance result. Under the same null:
- At least one p47 ROAD edge: 1,636/20,000 (8.18%).
- At least one outgoing edge beginning at bookend continuation state 690, anywhere: 895/20,000 (4.475%).
- Outgoing state690 edge on p47: 298/20,000 (1.49%); exact conditional probability **1/64 = 1.5625%**.
- At least six total edges AND outgoing state690 edge on p47: 213/20,000 (1.065%).

The exact 1/64 calculation requires no PRNG: p47 has one state690 word, length4, among eight four-rune slots (38,70,90,97,132,179,183,187). Its length4 ROAD destination is335. Only the first slot is followed by a length2 word; the other following-length strata (3,4,6) have no state335 word. There is exactly one state335 word among eight length2 words. Thus the two independent length-stratum permutations must each place their one target at the specific slot, probability 1/8 × 1/8. This also means the apparent page-specific handoff and the exact original pair placement are the **same event** in this null; do not multiply separate probabilities for them.

This null preserves the entire original word multiset, length pattern, page-local word-state frequencies, tape seams, and the two duplicated 70→429 bookends (four slots). It randomizes only order within each page/length stratum. It is conditional on the field, generator, table presentation, selected page and bookend, and does not model the original hypothesis discovery process. It destroys real adjacent-word dependence, so it is a diagnostic rather than an author-intent p-value. The later descriptor/envelope and signed-ordinal labels were not prospectively specified by this null; no independent probability is assigned to them. The 1/64 is locally interesting, not authentication of DH roles or an original key.

Director recommendation: do not commission additional retrospective uniqueness/census work on this grammar. Retain the specific p47 handoff as a hypothesis, require a new source-constrained value-changing action with predeclared original prediction. The existing negative ROAD-power and shared-pad gates retain their scope. No unknown plaintext recovered.

## Reproduction

Input blob IDs (unchanged in the audited snapshot):
- `resources/liber-primus/lp2-corpus.json`: 054f2a0f780b7d46901acbe3d9bf4f0ac1801165
- `resources/liber-primus/lp2-grid-256.json`: 2550eae357442912220e05dc51147523a61dd75a
- `resources/liber-primus/lp2-transcription.txt`: 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7

The following CommonJS-compatible core was executed in connected JavaScript against the fetched input strings; the Node filesystem wrapper below was not separately executed. Run from repository root. Exact original census: 2896 words, first tape2712, 2894 adjacent pairs, edges p12:250, p27:28, p41:122, p47:38, p52:34, p55:70. There are 438 nontrivial shuffled strata.

```js
const fs = require("node:fs");
const p = "resources/liber-primus/";
const corpus = JSON.parse(fs.readFileSync(p+"lp2-corpus.json","utf8"));
const grid = JSON.parse(fs.readFileSync(p+"lp2-grid-256.json","utf8"));
const t = fs.readFileSync(p+"lp2-transcription.txt","utf8");
const parts=t.replace(/\r/g,"").split(/^\s*%\s*$/m).slice(0,55);
const ri=new Map(corpus.runes.map((r,i)=>[r,i]));
const mod=x=>(x%29+29)%29;
const mul=(x,y)=>[mod(x[0]*y[0]+8*x[1]*y[1]),mod(x[0]*y[1]+x[1]*y[0]+3*x[1]*y[1])];
const logs=new Map();let v=[1,0];
for(let i=0;i<840;i++){logs.set(v.join(),i);v=mul(v,[17,24])}
function exp(w){
  let a=[0,0],b=[1,0];
  for(const x of w){a=[mod(a[0]+x*b[0]),mod(a[1]+x*b[1])];b=mul(b,[0,1])}
  return logs.get(a.join())??-1;
}
function parse(pages){
  let words=[],cur=[],first;
  function flush(){if(cur.length){words.push({page:first[0],off:first[1],l:cur.length,k:exp(cur)});cur=[]}}
  for(const pg of pages){
    let off=0;
    for(const ch of parts[pg>=51?pg-1:pg]){
      const x=ri.get(ch);
      if(x!==undefined){if(!cur.length)first=[pg,off];cur.push(x);off++}
      else if(ch!=="/"&&!/\s/u.test(ch))flush();
    }
    if(off!==corpus.pages.find(x=>x.page===pg).indices.length)throw Error("offset");
  }
  flush();return words;
}
const tapes=[parse(Array.from({length:50},(_,i)=>i)),parse([51,52,53,54,55])];
const w=tapes.flat(),bound=tapes[0].length,tokens=grid.pages.flatMap(p=>p.tokens);
const next=k=>(k+grid.alphabet.indexOf(tokens[k%29][0])*60+grid.alphabet.indexOf(tokens[k%29][1]))%840;
function adv(k,l){if(k<0)return -2;while(l--)k=next(k);return k}
const state=w.map(x=>x.k);
const fixed=new Set(w.map((x,i)=>((x.page===27&&[28,31].includes(x.off))||(x.page===55&&[70,73].includes(x.off)))?i:-1).filter(i=>i>=0));
const strata=new Map();
for(let i=0;i<w.length;i++){
  if(fixed.has(i))continue;
  const k=w[i].page+","+w[i].l;
  if(!strata.has(k))strata.set(k,[]);
  strata.get(k).push(i);
}
const buckets=[...strata.values()].filter(x=>x.length>1),lengths=w.map(x=>x.l);
const advs=Array.from({length:Math.max(...lengths)+1},(_,l)=>Array.from({length:840},(_,k)=>adv(k,l)));
function scan(s){
  let n=0,p47=0,link=0,p47link=0,edge=[];
  for(let i=0;i<s.length-1;i++){
    if(i===bound-1||s[i]<0||s[i+1]<0||advs[lengths[i]][s[i]]!==s[i+1])continue;
    n++;if(w[i].page===47)p47++;
    if(s[i]===690){link++;if(w[i].page===47)p47link++}
    edge.push([w[i].page,w[i].off,s[i],s[i+1]]);
  }
  return {n,p47,link,p47link,edge};
}
const observed=scan(state);let seed=0xC1171C;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const N=20000,counts={nAtLeast:0,p47:0,link:0,p47link:0,all:0},hist={},sums={n:0,p47:0,link:0,p47link:0};
for(let r=0;r<N;r++){
  const s=state.slice();
  for(const a of buckets)for(let j=a.length-1;j>0;j--){
    const k=rnd(j+1),x=a[j],y=a[k];[s[x],s[y]]=[s[y],s[x]];
  }
  const z=scan(s);hist[z.n]=(hist[z.n]||0)+1;
  for(const k of Object.keys(sums))sums[k]+=z[k];
  counts.nAtLeast+=+(z.n>=observed.n);counts.p47+=+(z.p47>=1);
  counts.link+=+(z.link>=1);counts.p47link+=+(z.p47link>=1);
  counts.all+=+(z.n>=observed.n&&z.p47link>=1);
}
console.log({N,observed,bound,words:w.length,buckets:buckets.length,counts,hist,means:Object.fromEntries(Object.entries(sums).map(([k,v])=>[k,v/N]))});
```

The observed edge list exactly matches the original handoff SFT. The null result is new calibration, not a replacement cipher or proof against all ROAD interpretations.
