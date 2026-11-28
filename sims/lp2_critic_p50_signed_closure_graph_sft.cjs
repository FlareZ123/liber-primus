"use strict";
// Critic: graph-preserving conditional audit of the p50 signed-word closure.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const g=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-grid-256.json","utf8"));
const P=g.bytes, S=[2,3,4,5,6,8,15,19,23], n=43;
function stats(p){
  let hits=0,mask=0,all=0,nested=0;
  for(let i=0;i<n;i++){
    const j=p[i], l=i-j+1;
    if(j<i){all++;const k=S.indexOf(l);if(k>=0){hits++;mask|=1<<k;}}
    if(i>=4&&p[i-2]===i-4&&p[p[i]]===i-4)nested++;
  }
  return [hits,mask.toString(2).replace(/0/g,"").length,all,nested];
}
const motifs=[];
for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++)
  if(x!==y&&x!==z&&y!==z&&P[y]===x&&P[P[z]]===x)motifs.push([x,y,z]);
assert.deepEqual(motifs,[[5,39,35],[25,27,29]]);
assert.deepEqual(stats(P),[3,3,5,1]);
const alpha=g.alphabet.replace("f","");
const Q=g.pages.flatMap(x=>x.tokens).map(s=>59*alpha.indexOf(s[0])+alpha.indexOf(s[1]));
assert.deepEqual([29,P[29],P[P[29]]],[29,66,25]);
assert.deepEqual([29,Q[29],Q[Q[29]]],[29,65,251]);
let seed=0x505743;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296);}
const c={N:100000,three:0,threeDistinct:0,threeDistinctAndNested:0,nested:0,exact:0,exactTriplet:0,exactTwo:0,allFive:0,matchedAllFive:0};
const hist={};
for(let t=0;t<c.N;t++){
  const p=Array.from({length:256},(_,i)=>i);
  for(let i=n-1;i>0;i--){const j=rand(i+1);[p[i],p[j]]=[p[j],p[i]];}
  const inv=Array(256);p.forEach((x,i)=>inv[x]=i);
  const M=p.map(x=>inv[P[x]]);
  const [h,d,all,nest]=stats(M);
  hist[h]=(hist[h]||0)+1;
  c.three+=h>=3;c.threeDistinct+=d>=3;c.nested+=nest>0;
  c.threeDistinctAndNested+=d>=3&&nest>0;
  c.exactTwo+=M[18]===15&&M[27]===25;
  c.exactTriplet+=M[18]===15&&M[27]===25&&M[42]===28;
  c.exact+=M[18]===15&&M[27]===25&&M[42]===28&&M[M[29]]===25;
  c.allFive+=all===5;c.matchedAllFive+=all===5&&d>=3;
}
assert.equal(c.threeDistinct,7519);assert.equal(c.nested,101);
assert.equal(c.threeDistinctAndNested,13);
assert.equal(c.allFive,16268);assert.equal(c.matchedAllFive,2818);
console.log(JSON.stringify({original:stats(P),motifs,exactExpectedNested:(n-4)*motifs.length/(n*(n-1)*(n-2)),c,hist},null,2));
