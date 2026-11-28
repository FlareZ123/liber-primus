"use strict";
/** Every stationary secret bijection on GP29 ordered pairs, printed word geometry fixed.
 * Odd unpaired rune and every singleton word are deliberately unconstrained.
 */
const assert=require("node:assert/strict");
const N=841,ALL=(1n<<841n)-1n;
function pairCode(w,geometry){
 const n=w.length,h=n>>1,offset=geometry==="adj-right"?n%2:0;
 return Array.from({length:h},(_,j)=>geometry==="outer"?29*w[j]+w[n-1-j]:29*w[2*j+offset]+w[2*j+offset+1]);
}
function pattern(a){const m=new Map();return a.map(x=>{if(!m.has(x))m.set(x,m.size);return m.get(x)}).join(",")}
function lexMarginals(lex,geometry,reverse){
 const by=new Map(),inventory=new Set();
 for(let L=2;L<lex.length;L++)for(const w of lex[L]){
  const p=pairCode(w,geometry);if(reverse)p.reverse();
  const k=L+":"+pattern(p);let a=by.get(k);if(!a){a={masks:Array(p.length).fill(0n),count:0};by.set(k,a)}
  for(let j=0;j<p.length;j++){a.masks[j]|=1n<<BigInt(p[j]);inventory.add(p[j])}a.count++;
 }
 return {by,inventory:inventory.size};
}
function constraints(words,source,lexData){
 return words.map((w,i)=>{
  const p=pairCode(w,source),a=lexData.by.get(w.length+":"+pattern(p));
  if(!p.length)return {i,entries:[],impossible:false,pairCount:0};
  if(!a)return {i,entries:[],impossible:true,pairCount:new Set(p).size};
  const m=new Map();
  for(let j=0;j<p.length;j++)m.set(p[j],m.has(p[j])?m.get(p[j])&a.masks[j]:a.masks[j]);
  return {i,entries:[...m],impossible:false,pairCount:m.size};
 });
}
const bitCache=new Map();function bits(m){if(bitCache.has(m))return bitCache.get(m);const a=[];for(let i=0;i<N;i++)if(m&(1n<<BigInt(i)))a.push(i);bitCache.set(m,a);return a}
function maximumMatching(domains){
 const match=new Int16Array(N).fill(-1),seen=new Int32Array(N);let time=0;
 function dfs(c){
  for(const p of domains.get(c)){if(seen[p]===time)continue;seen[p]=time;if(match[p]<0||dfs(match[p])){match[p]=c;return true}}
  return false;
 }
 let k=0;for(const c of [...domains.keys()].sort((a,b)=>domains.get(a).length-domains.get(b).length)){time++;if(dfs(c))k++}
 return k;
}
function score(cs,detail=false){
 const active=cs.filter(c=>!c.impossible),failed=cs.length-active.length;
 const occurrence=Array.from({length:N},()=>[]),intersection=new Map(),weights=Array.from({length:N},()=>new Uint16Array(N));
 for(const c of active)for(const [x,m] of c.entries){
  occurrence[x].push({i:c.i,m});intersection.set(x,intersection.has(x)?intersection.get(x)&m:m);
  for(const p of bits(m))weights[x][p]++;
 }
 let deficit=0,empty=0,forced=0;const domains=new Map();
 for(const [x,m] of intersection){
  const b=bits(m);domains.set(x,b);if(!b.length)empty++;if(b.length===1)forced++;
  deficit+=occurrence[x].length-Math.max(...weights[x]);
 }
 // Relax global injection and permit each cipher pair its best possible label independently.
 // A bad word can cover at most its distinct-pair count of violated constraints.
 let covered=0,lower=0;for(const c of active.slice().sort((a,b)=>b.pairCount-a.pairCount)){if(covered>=deficit)break;covered+=c.pairCount;lower++}
 // Disjoint conflicting word pairs form another rigorous lower bound on bad words.
 const used=new Set(),conflicts=[];
 for(const a of occurrence)for(let j=0;j<a.length;j++){
  if(used.has(a[j].i))continue;
  for(let k=j+1;k<a.length;k++){if(!used.has(a[k].i)&&(a[j].m&a[k].m)===0n){used.add(a[j].i);used.add(a[k].i);conflicts.push([a[j].i,a[k].i]);break}}
 }
 const matching=maximumMatching(domains);
 return {words:cs.length,impossiblePatterns:failed,pairTypes:intersection.size,emptyPairDomains:empty,forcedPairDomains:forced,matching,occurrenceDeficit:deficit,disjointConflicts:conflicts.length,minBadWords:failed+Math.max(lower,conflicts.length),...(detail?{firstConflicts:conflicts.slice(0,8),emptyPairs:[...intersection].filter(([,m])=>!m).map(([x])=>x)}:{})};
}
function experiment(data){
 const geoms=["adj-left","adj-right","outer"],chapterCounts=[158,255,383,437,224,326,378,669,66];
 assert.equal(chapterCounts.reduce((a,b)=>a+b,0),data.words.length);
 const modes=[];
 // Cache BigInt-to-list marginal bitsets to keep the all-book exact count fast.
 for(const pg of geoms)for(const reverse of [false,true]){
  const lexData=lexMarginals(data.lex,pg,reverse);
  for(const cg of geoms){
   const cs=constraints(data.words,cg,lexData),whole=score(cs,true);let start=0;
   const chapters=chapterCounts.map(n=>{const z=score(cs.slice(start,start+n));start+=n;return z});
   modes.push({pg,cg,reverse,inventory:lexData.inventory,whole,chapters});
  }
 }
 // Planted random bijection, same dictionary and geometry, projected centers relaxed.
 let state=3301;function random(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
 const key=Array.from({length:N},(_,i)=>i);for(let i=N-1;i;i--){const j=random(i+1);[key[i],key[j]]=[key[j],key[i]]}
 const plantP=data.words.map(w=>data.lex[w.length][random(data.lex[w.length].length)]);
 const plantC=plantP.map(w=>{const z=w.slice();for(let i=0;i<w.length>>1;i++){const p=key[29*w[i]+w[w.length-1-i]];z[i]=p/29|0;z[w.length-1-i]=p%29}return z});
 const ld=lexMarginals(data.lex,"outer",false),cs=constraints(plantC,"outer",ld),plant=score(cs);
 assert.equal(plant.minBadWords,0);assert.equal(plant.emptyPairDomains,0);assert.equal(plant.matching,plant.pairTypes);
 return {modes,plant};
}
module.exports={experiment,pairCode,lexMarginals,constraints,score};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs"),read=p=>fs.readFileSync(p,"utf8");console.log(JSON.stringify(experiment(inputs(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt"))),null,2))}
