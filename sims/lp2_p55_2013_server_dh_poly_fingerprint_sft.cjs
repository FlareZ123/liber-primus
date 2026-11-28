#!/usr/bin/env node
'use strict';
/**
 * Cross-artifact LP2 p55 eigenroot/characteristic-polynomial fingerprint of
 * the worked example in the Cicada 2013 programmer's server specification:
 *
 *   C: DH 23 ; S: 01 OK 5 8 ; C: 19 ; S: 03 DATA 2
 *
 * Historical example reproduced from 2013 3301-authored specification,
 * https://gist.github.com/navinpai/7837596 (pastebin/CrRvGrkT).
 * Example != actual recorded live server session or secret key material.
 * Private exponents a=6 and b=15 follow by the worked example's modular
 * equations, not by public-authenticated historical secret transmissions.
 *
 * p55 strict-interior 43 = 9+25+9 GP29 symbols; 2014 historical three
 * magic-square INNER cores have respective orders 3,5,3, giving a
 * source-motivated but *not authenticated* 9/25/9 partition.
 *
 * Core polynomial constants p55 = [6,19,2] match (a,B,K);
 * p55 outer root sets {1,8,21}, {2,5,23} include (A), (K,g,p).
 * All these role readings are retrospective. They do not produce plaintext.
 *
 * Repro: node sims/lp2_p55_2013_server_dh_poly_fingerprint_sft.cjs
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const transcription=read('resources/liber-primus/lp2-transcription.txt');
const p55=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json')).p55;
const alpha='0123456789abcdefghijklmnopqrs';
const strictWords=p55.groups.map(w=>[...w.slice(1,-1)].map(x=>alpha.indexOf(x)));
const original=strictWords.flat();
assert.equal(original.length,43);
const periods=[3,5,3],core=[original.slice(0,9),original.slice(9,34),original.slice(34,43)];
const mod=x=>(x%29+29)%29;
const inv=new Uint8Array(29);
for(let x=1;x<29;x++)for(let y=1;y<29;y++)if(x*y%29===1)inv[x]=y;
function mul(A,B,n) {
  const C=new Array(n*n).fill(0);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)
    for(let k=0;k<n;k++)C[n*i+j]=mod(C[n*i+j]+A[n*i+k]*B[n*k+j]);
  return C;
}
function charpoly(A,n) {
  let B=Array.from({length:n*n},(_,i)=>Number(i%(n+1)===0));
  const coeff=[1];
  for(let k=1;k<=n;k++) {
    let M=mul(A,B,n),trace=0;
    for(let i=0;i<n;i++)trace+=M[i*n+i];
    const ck=mod(-trace*inv[k]);
    coeff.push(ck);
    for(let i=0;i<n;i++)M[i*n+i]=mod(M[i*n+i]+ck);
    B=M;
  }
  return coeff;
}
const polynomials=core.map((c,i)=>charpoly(c,periods[i]));
assert.deepEqual(polynomials,[
  [1,28,23,6],
  [1,7,17,17,1,19],
  [1,28,26,2]
]);
function roots(poly) {
  return Array.from({length:29},(_,i)=>i).filter(x=>
    poly.reduce((v,c)=>mod(v*x+c),0)===0);
}
const rootsFound=polynomials.map(roots);
assert.deepEqual(rootsFound,[[1,8,21],[20,27],[2,5,23]]);
const ex={p:23,g:5,A:8,B:19,K:2};
const pow=(b,e,p)=>{let v=1;for(;e;e=Math.floor(e/2)){if(e%2)v=v*b%p;b=b*b%p;}return v;};
const a=Array.from({length:22},(_,i)=>i+1).find(x=>pow(ex.g,x,ex.p)===ex.A);
const b=Array.from({length:22},(_,i)=>i+1).find(x=>pow(ex.g,x,ex.p)===ex.B);
assert.deepEqual([a,b],[6,15]);
assert.equal(pow(ex.B,a,ex.p),ex.K);
assert.equal(pow(ex.A,b,ex.p),ex.K);
assert.deepEqual(polynomials.map(p=>p.at(-1)),[a,ex.B,ex.K]);
assert.deepEqual(rootsFound[2],[ex.K,ex.g,ex.p]);
assert.ok(rootsFound[0].includes(ex.A));
function det3(v,i){
  const a=v[i],b=v[i+1],c=v[i+2],d=v[i+3],e=v[i+4],
    f=v[i+5],g=v[i+6],h=v[i+7],j=v[i+8];
  return mod(a*(e*j-f*h)-b*(d*j-f*g)+c*(d*h-e*g));
}
function det5(v,start) {
  const A=Array.from({length:5},(_,r)=>v.slice(start+5*r,start+5*r+5).map(mod));
  let d=1;
  for(let c=0;c<5;c++){
    let r=c;while(r<5&&!A[r][c])r++;
    if(r===5)return 0;
    if(r!==c){[A[r],A[c]]=[A[c],A[r]];d=mod(-d);}
    const p=A[c][c],iv=inv[p];
    d=mod(d*p);
    for(let j=c+1;j<5;j++){
      const f=mod(A[j][c]*iv);
      for(let k=c;k<5;k++)A[j][k]=mod(A[j][k]-f*A[c][k]);
    }
  }
  return d;
}
function isRoot3(v,start,root) {
  const A=v.slice(start,start+9);
  A[0]=mod(A[0]-root);A[4]=mod(A[4]-root);A[8]=mod(A[8]-root);
  return det3(A,0)===0;
}
// The original p55 has all three determinants and ALL six defined
// outer eigenroots. Fixed predicates, not a generic DH search algorithm.
// Levels: 0 missing exact det triple, 1 exact det triple but missing
// cross-source roots, 2 exact det + roots8/2/5/23, 3 plus roots1/21.
function matchLevel(v){
  if(det3(v,0)!==23||det3(v,34)!==27||det5(v,9)!==10)return 0;
  if(!isRoot3(v,0,8)||![2,5,23].every(r=>isRoot3(v,34,r)))return 1;
  return [1,21].every(r=>isRoot3(v,0,r))?3:2;
}
assert.equal(matchLevel(original),3);

// Critic correction, 28 Nov 2026: p55 is not a raw contiguous ciphertext
// window. It is the concatenation of strict word interiors, so uniqueness
// controls must preserve that representation. The earlier raw 43-rune
// sliding control was representation-mismatched and is not used as evidence.
const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
const rawPages=[];
let pageLines=[];
for(const line of transcription.split(/\r?\n/)){
  if(line.trim()==='%'){rawPages.push(pageLines.join('\n'));pageLines=[];}
  else pageLines.push(line);
}
if(pageLines.some(x=>x.trim()))rawPages.push(pageLines.join('\n'));

// p50 is the table-only page (zero runes) and therefore has no transcription
// text segment. Insert its empty slot to align transcription segments to the
// canonical p0..p57 corpus numbering.
const pageText=rawPages.slice(0,50).concat([''],rawPages.slice(50));
assert.equal(pageText.length,corpus.pages.length);

function parsedGroups(text){
  // '/' at end of a transcription line is only a line-wrap marker.
  const joined=text.replace(/\/\s*\n/g,'').replace(/\n/g,' ');
  const out=[];
  let group=[];
  for(const ch of joined){
    if(runeIndex.has(ch))group.push(runeIndex.get(ch));
    else if(group.length){out.push(group);group=[];}
  }
  if(group.length)out.push(group);
  return out;
}
const allGroups=pageText.map(parsedGroups);
assert.deepEqual(
  allGroups[55].map(g=>g.map(i=>alpha[i]).join('')),
  p55.groups
);

// Matched family 1: every page-local 43-rune window on the same strict-word-
// interior tape used to define p55. This preserves the deletion operation and
// page boundary while allowing arbitrary starting offset on the derived tape.
const matched=[0,0,0,0],matchedHits=[];
let matchedWindows=0;
for(let page=0;page<=55;page++){
  const tape=allGroups[page].flatMap(w=>w.slice(1,-1));
  for(let start=0;start+43<=tape.length;start++){
    const level=matchLevel(tape.slice(start,start+43));
    matched[level]++;matchedWindows++;
    if(level>0)matchedHits.push({page,start,level});
  }
}
assert.equal(matchedWindows,4900);
assert.deepEqual(matched,[4898,1,0,1]);
assert.deepEqual(matchedHits,[
  {page:7,start:0,level:1},
  {page:55,start:0,level:3}
]);

// Matched family 2: preserve p55's 17-word object cardinality as well. Keep
// only 17-consecutive-group windows whose strict interiors total exactly43.
const exact17=[0,0,0,0],exact17Hits=[];
let exact17Windows=0;
for(let page=0;page<=55;page++){
  const groups=allGroups[page];
  for(let startGroup=0;startGroup+17<=groups.length;startGroup++){
    const v=groups.slice(startGroup,startGroup+17).flatMap(w=>w.slice(1,-1));
    if(v.length!==43)continue;
    const level=matchLevel(v);
    exact17[level]++;exact17Windows++;
    if(level>0)exact17Hits.push({page,startGroup,level});
  }
}
assert.equal(exact17Windows,91);
assert.deepEqual(exact17,[90,0,0,1]);
assert.deepEqual(exact17Hits,[{page:55,startGroup:0,level:3}]);
let seed=0x3d1190f5;
function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*n);}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]];}}
const trials=200000,uniform=[0,0,0,0],rune=[0,0,0,0],word=[0,0,0,0];
for(let i=0;i<trials;i++){
  const rnd=Array.from({length:43},()=>rng(29));
  uniform[matchLevel(rnd)]++;
}
const perm=original.slice();
for(let i=0;i<trials;i++){shuffle(perm);rune[matchLevel(perm)]++;}
const order=strictWords.map((_,i)=>i);
for(let i=0;i<trials;i++){
  shuffle(order);
  const w=order.flatMap(i=>strictWords[i]);
  word[matchLevel(w)]++;
}
assert.deepEqual([uniform,rune,word],[
  [199995,5,0,0],[199986,14,0,0],[199997,3,0,0]
]);
console.log(JSON.stringify({
  classification:'Novel exact p55 GF29 spectral identity with independent worked 2013 Cicada DH example; no authenticated cipher instruction or plaintext',
  source2013:{example:ex,derivedExponents:{a,b},
    type:'Published worked server-programming protocol example, NOT live-session transcript',
    url:'https://gist.github.com/navinpai/7837596'},
  originalLP2Page55:{strictInnerRunes:43,partition:[9,25,9],
    characteristicPolynomialsDescending:polynomials,
    characteristicConstants:polynomials.map(p=>p.at(-1)),
    fullGF29LinearRootSets:rootsFound},
  conditionalCrossSource:{constantsMatch2013_a_B_K:true,
    outerRootSetsContain2013_A_and_K_g_p:true,
    reconstructedWorkedDH:[ex.p,ex.g,a,b,ex.A,ex.B,ex.K]},
  originalDataControls:{
    pageLocalStrictInterior43Windows:matchedWindows,
    signatureLevels:matched,
    nonzeroHits:matchedHits,
    exact17GroupStrictInterior43Windows:exact17Windows,
    exact17GroupSignatureLevels:exact17,
    exact17GroupNonzeroHits:exact17Hits
  },
  finiteNulls:{seed:'0x3d1190f5',trialsEach:trials,
    uniform43GP29:uniform,p55RuneShuffle:rune,p55PrintedWordChunkShuffle:word},
  limitations:'The original 2013 server example, p57 circumference stripping, 2014 inner-square sizes and p55 matrix spectra are real, but the joined source selection, matrix extraction and DH role labeling were recognized retrospectively. Matched corpus controls use the same strict-word-interior representation as p55; raw contiguous ciphertext windows are not uniqueness evidence. Zero finite null occurrences do not imply a discovery-corrected p-value.'
},null,2));
console.log('SFT PASS: true 2013 worked DH example, p55 matrix spectra, 4900 matched strict-interior windows, 91 matched 17-group windows, 600000 deterministic conditional permutations');
