"use strict";
/**
 * Negative direct receiver for the source-visible p50 horizontal low gradient.
 * Tests full low difference and its sign as continuous GP29 additive/subtractive
 * 256-period pads across all 8 physical neighbor directions and all 256 phases.
 * Language score is the pinned source-native LP1 trigram model, page-separated.
 */
const fs=require("fs");
const assert=require("assert");
const corpus=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));
const grid=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-grid-256.json","utf8"));
const reference=fs.readFileSync("resources/liber-primus/lp1-plaintext-reference.txt","utf8");
const ordered=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
function encode(text){
 const src=text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 const out=[];
 for(const word of src.match(/[A-Z]+/g)||[])for(let i=0;i<word.length;){
  if(word.startsWith("ING",i)){out.push(21);i+=3;continue}
  if(word.startsWith("IO",i)){out.push(27);i+=2;continue}
  const t=ordered.find(x=>word.startsWith(x.s,i));assert(t,"unmapped LP1 source");out.push(t.i);i+=t.s.length;
 }
 return out;
}
const chunks=[...reference.matchAll(/^###\s+(\d+)\s*$/gm)];
const trainingSegments=chunks.map((m,i)=>({page:+m[1],text:reference.slice(m.index+m[0].length,i+1<chunks.length?chunks[i+1].index:reference.length)
 .replace(/^#.*$/gm,"").replace(/^\s*\[.*\]\s*$/gm,"")})).filter(x=>x.page>=1&&x.page<=16&&![4,7,8].includes(x.page)).map(x=>encode(x.text));
assert.equal(trainingSegments.flat().length,2797);
const two=new Int32Array(29*29),three=new Int32Array(29*29*29);
for(const seq of trainingSegments)for(let i=2;i<seq.length;i++){const b=29*seq[i-2]+seq[i-1];two[b]++;three[29*b+seq[i]]++}
const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length),cipher=pages.flatMap(p=>p.indices);
const A=grid.alphabet,tokens=grid.pages.flatMap(p=>p.tokens),low=tokens.map(t=>A.indexOf(t[1]));
const mod=x=>(x%29+29)%29;
function pageScore(seq){let sum=0,n=0,off=0;for(const p of pages){const x=seq.slice(off,off+p.indices.length);for(let i=2;i<x.length;i++){const b=29*x[i-2]+x[i-1];sum+=Math.log((three[29*b+x[i]]+1)/(two[b]+29));n++}off+=x.length}return sum/n}
const dirs=[["up",-1,0],["down",1,0],["left",0,-1],["right",0,1],["ul",-1,-1],["ur",-1,1],["dl",1,-1],["dr",1,1]];
function pad(q,dr,dc,kind){const out=[];for(let i=0;i<256;i++){const r=(i+q)&255,row=r>>3,col=r&7,nr=Math.max(0,Math.min(31,row+dr)),nc=Math.max(0,Math.min(7,col+dc)),d=low[(nr<<3)+nc]-low[r];out.push(mod(kind==="diff"?d:Math.sign(d)))}return out}
const raw=pageScore(cipher),families=[];
for(const kind of ["diff","sign"])for(const sign of [-1,1]){
 const rows=[];
 for(const [name,dr,dc] of dirs)for(let q=0;q<256;q++){
  const k=pad(q,dr,dc,kind),plain=cipher.map((c,i)=>mod(c+sign*k[i&255]));
  rows.push({kind,sign,name,q,score:pageScore(plain)});
 }
 rows.sort((a,b)=>b.score-a.score);
 const source=rows.find(x=>x.name==="right"&&x.q===0);
 families.push({kind,sign,source,sourceRank:rows.indexOf(source)+1,top:rows.slice(0,5)});
}
assert(Math.abs(raw-(-3.405682767291075))<1e-12);
assert.deepEqual(families.map(x=>[x.kind,x.sign,x.sourceRank]),[
 ["diff",-1,1612],["diff",1,762],["sign",-1,1875],["sign",1,1608]
]);
assert(Math.abs(families[0].source.score-(-3.4068381268594985))<1e-12);
assert(Math.abs(families[1].source.score-(-3.4047480490770816))<1e-12);
assert(Math.abs(families[2].source.score-(-3.4073507773998353))<1e-12);
assert(Math.abs(families[3].source.score-(-3.4062694272777243))<1e-12);

// Reversibility implementation control on the pinned LP1 training stream.
const plant=trainingSegments.flat(),k=pad(0,0,1,"diff");
const encPlant=plant.map((p,i)=>mod(p-k[i&255]));
const decPlant=encPlant.map((c,i)=>mod(c+k[i&255]));
assert.deepEqual(decPlant,plant);

console.log(JSON.stringify({
 rawCipherScore:raw,families,
 positiveControl:{runes:plant.length,roundTrip:"exact"},
 decision:"SOURCE_RIGHT_GRADIENT_IS_NOT_A_DIRECT_256_PERIOD_GP29_ADDITIVE_PAD"
},null,2));
