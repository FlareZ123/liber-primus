#!/usr/bin/env node
"use strict";
// Read-only reproduction of p47 q-layer PRODUCT cycle word-map geometry.
// Signed-register labels are conditional: the PGP signature authenticates the
// message text, not a universal word-ordinal origin. This uses the locally
// favored working convention with "Hello" at register index 0.
const fs=require("node:fs"), assert=require("node:assert/strict");
const ALPHABET=Array.from("ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ");
const RUNE_SET=new Set(ALPHABET);
const GP_PRIMES=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109];
const TRANSCRIPTION="resources/transcriptions/lp2-image-corrected.txt";
const SIGNED_2016="resources/historical/cicada2016-4gq25-outguess.asc";
function splitPages(source){const pages=[];let cur=[];for(const line of source.split(/\r?\n/)){if(line.trim()==="%"){pages.push(cur);cur=[];}else if(Array.from(line).some(r=>RUNE_SET.has(r)))cur.push(line);}if(cur.length)pages.push(cur);return pages;}
function words(lines){return lines.flatMap(line=>line.split(/[-./]/).filter(t=>Array.from(t).some(r=>RUNE_SET.has(r))));}
function rings(h,w){const out=[];while(h>1&&w>1){out.push(2*h+2*w-4);h-=2;w-=2;}out.push(Math.max(h,w));return out;}
function inverse(a,m){for(let x=1;x<m;x++)if(a*x%m===1)return x;throw Error("no inverse");}
function readRegister(source){const part=source.split("-----BEGIN PGP SIGNED MESSAGE-----")[1]?.split("-----BEGIN PGP SIGNATURE-----")[0];assert.ok(part);const i=part.indexOf("\n\n");assert.ok(i>=0);return (part.slice(i+2).match(/[A-Za-z0-9]+/g)||[]).filter(t=>t.toUpperCase()!=="7A35090F");}
function primeSum(word){return Array.from(word).reduce((s,r)=>{const i=ALPHABET.indexOf(r);assert.ok(i>=0);return s+GP_PRIMES[i];},0);}
const pages=splitPages(fs.readFileSync(TRANSCRIPTION,"utf8")),register=readRegister(fs.readFileSync(SIGNED_2016,"utf8")),pageWords=p=>words(pages[p]);
assert.equal(register.length,44);assert.equal(register[0].toLowerCase(),"hello");assert.equal(register[10].toLowerCase(),"primus");assert.equal(register[13].toLowerCase(),"way");assert.equal(register[23].toLowerCase(),"road");
const s={q:4,g:5,a:6,b:15,A:8,B:19,K:2,e:3,gpAlphabet:29};
const mainPages=[2,13,7],mainByPage=mainPages.map(pageWords),mainCounts=mainByPage.map(x=>x.length);
assert.deepEqual(mainCounts,[45,69,57]);const main=mainByPage.flat(),mainTotal=main.length;
assert.equal(mainTotal,171);assert.equal(mainTotal,(s.q+s.g)*s.B);assert.equal(mainTotal,s.q*43-1);
const mainCuts=[mainCounts[0],mainCounts[0]+mainCounts[1],mainTotal];
assert.deepEqual(mainCuts,[s.K*s.B+(s.g+s.K),s.a*s.B,(s.q+s.g)*s.B]);
const grid=Array.from({length:9},(_,r)=>main.slice(r*s.B,(r+1)*s.B));assert.deepEqual(grid.map(r=>r.length),Array(9).fill(19));
const mainRings=rings(9,19);assert.deepEqual(mainRings,[52,44,36,28,11]);
const mainIndices=mainRings.slice(0,-1).map(n=>n/s.q);assert.deepEqual(mainIndices,[13,11,9,7]);
const mainReadout=mainIndices.map(i=>register[i]);assert.deepEqual(mainReadout.map(x=>x.toLowerCase()),["way","is","liber","the"]);
assert.deepEqual([...mainReadout].reverse().map(x=>x.toLowerCase()),["the","liber","is","way"]);
assert.equal(mainRings.at(-1),inverse(s.A,29));assert.equal(register[11].toLowerCase(),"is");
const controlPages=[1,24],controlByPage=controlPages.map(pageWords),controlCounts=controlByPage.map(x=>x.length);
assert.deepEqual(controlCounts,[72,73]);const controlTotal=controlByPage.flat().length;
assert.equal(controlTotal,145);assert.equal(controlTotal,s.g*s.gpAlphabet);
assert.equal(controlCounts[0],s.K*29+(29-s.b));assert.equal(controlCounts[1],s.e*29-(29-s.b));
const controlRings=rings(5,29);assert.deepEqual(controlRings,[64,56,25]);
const controlIndices=controlRings.slice(0,-1).map(n=>n/s.q);assert.deepEqual(controlIndices,[16,14]);
const controlReadout=controlIndices.map(i=>register[i]);assert.deepEqual(controlReadout.map(x=>x.toLowerCase()),["are","its"]);
assert.equal(register[25].toLowerCase(),"their");
const p2=pageWords(2),p29=pageWords(29),p2Sums=[primeSum(p2[0]),primeSum(p2.at(-1))],p29Sums=[primeSum(p29[0]),primeSum(p29.at(-1))];
const p2Residues=p2Sums.map(n=>n%43),p29Residues=p29Sums.map(n=>n%43);
assert.equal(p2.length-2,43);assert.deepEqual(p2Residues,[25,25]);assert.deepEqual(p29Residues,[25,25]);
console.log(JSON.stringify({sources:{transcription:TRANSCRIPTION,signedMessage:SIGNED_2016},state:s,
registerConvention:{entries:44,greetingAtIndex0:register[0],warningBodyWords:43,status:"locally favored working convention; signed text does not prescribe a universal ordinal origin"},
mainCycle:{pages:mainPages,wordGroups:mainCounts,total:mainTotal,grid:[9,19],cumulativeCuts:mainCuts,shedPerimetersIncludingCore:mainRings,perimeterDividedByQ:mainIndices,conditionalReadoutOuterToInner:mainReadout,conditionalReadoutInnerToOuter:[...mainReadout].reverse(),coreLengthEqualsInverseA:11},
secondaryCycleControl:{pages:controlPages,wordGroups:controlCounts,total:controlTotal,grid:[5,29],cumulativeCuts:[72,145],shedPerimetersIncludingCore:controlRings,perimeterDividedByQ:controlIndices,conditionalReadoutOuterToInner:controlReadout,conditionalCoreWord:register[25]},
weakBoundaryTapeObservation:{p2InteriorAfterRemovingEnds:43,p2EndpointPrimeSums:p2Sums,p2EndpointResiduesMod43:p2Residues,p29EndpointPrimeSums:p29Sums,p29EndpointResiduesMod43:p29Residues,note:"Residue 25 is shared by p29; not a unique selector."},
conclusion:"State-sized word-map geometry is reproducible; register phrases are conditional; no unknown LP2 plaintext or complete inverse is recovered."},null,2));
