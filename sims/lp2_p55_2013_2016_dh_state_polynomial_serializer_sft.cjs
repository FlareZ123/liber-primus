#!/usr/bin/env node
'use strict';
/*
 * Source-pinned, explicitly reversible GF29 characteristic-polynomial
 * serializer: original p55 strict word-interior matrices 3x3, 5x5, 3x3
 * reproducibly expose the pre-existing Cicada DH worked-example state.
 * This is NOT unknown LP2 plaintext or authenticated author instructions.
 *
 * The DH state (p,g,a,b,A,B,K,e) was already independently reconstructed
 * from solved p57 original red-mark morphology BEFORE this p55 experiment;
 * see im-results/lp2-punctuation-circumference-morphology.md.
 * The coefficient-to-state field assignment below was recognized AFTER
 * extracting p55 charpolys. Explicitly separate those evidential roles.
 *
 * Usage: node sims/lp2_p55_2013_2016_dh_state_polynomial_serializer_sft.cjs
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const p55=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json')).p55;
const source=read('resources/cicada2014-openpuff-magic-squares.txt');
const sizes=source.trim().split(/\r?\n\s*\r?\n/).map(block=>block.trim().split(/\r?\n/).length-2);
assert.deepEqual(sizes,[3,5,3]); // independently existing square inner cores
const alpha='0123456789abcdefghijklmnopqrs';
const original=p55.groups.flatMap(w=>[...w].map(c=>alpha.indexOf(c)));
assert.deepEqual(original,corpus.pages.find(p=>p.page===55).indices);
const inner=p55.groups.flatMap(w=>[...w.slice(1,-1)].map(c=>alpha.indexOf(c)));
assert.equal(inner.length,43);
const matrices=[inner.slice(0,9),inner.slice(9,34),inner.slice(34)];
const mod=x=>(x%29+29)%29;
const inverse=new Uint8Array(29);
for(let i=1;i<29;i++)for(let j=1;j<29;j++)if(i*j%29===1)inverse[i]=j;
function mul(A,B,n){
 const out=new Array(n*n).fill(0);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)
   out[n*i+j]=mod(out[n*i+j]+A[n*i+k]*B[n*k+j]);
 return out;
}
function polynomial(A,n){
 let B=Array.from({length:n*n},(_,i)=>Number(i%(n+1)===0));
 const coef=[1];
 for(let k=1;k<=n;k++){
   let T=mul(A,B,n),trace=0;
   for(let i=0;i<n;i++)trace+=T[n*i+i];
   const v=mod(-trace*inverse[k]);
   coef.push(v);
   for(let i=0;i<n;i++)T[n*i+i]=mod(T[n*i+i]+v);
   B=T;
 }
 return coef;
}
const coef=matrices.map((M,i)=>polynomial(M,sizes[i]));
assert.deepEqual(coef,[[1,28,23,6],[1,7,17,17,1,19],[1,28,26,2]]);
// Inverse candidate field parser. Pure original charpoly coefficient reads,
// then explicitly named source-state consistency checks; no ciphertext fit.
const [F0,F1,F2]=coef;
const inferred={
 p:F0[2],a:F0[3], B:F1[5], K:F2[3], e:mod(-F2[2])
};
inferred.g=mod(F1[1]-inferred.K);
const pow=(base,e,p)=>{
 let out=1;
 while(e>0){if(e%2)out=out*base%p;base=base*base%p;e=Math.floor(e/2);}
 return out;
};
inferred.A=pow(inferred.g,inferred.a,inferred.p);
inferred.b=Array.from({length:inferred.p-1},(_,i)=>i+1)
 .find(x=>(x*inferred.e)%(inferred.p-1)===1);
assert.deepEqual(inferred,{p:23,a:6,B:19,K:2,e:3,g:5,A:8,b:15});
const checks={
 outerBothTrace1:F0[1]===28&&F2[1]===28,
 middleCubicAndSquareEqual:F1[2]===F1[3],
 middleLinearCoeff1:F1[4]===1,
 KfromTwoIndependentFields:mod(inferred.B-F1[2])===inferred.K,
 gKsumFromMiddle:F1[1]===mod(inferred.g+inferred.K),
 DH_A:pow(inferred.g,inferred.a,inferred.p)===inferred.A,
 DH_B:pow(inferred.g,inferred.b,inferred.p)===inferred.B,
 DH_Kserver:pow(inferred.B,inferred.a,inferred.p)===inferred.K,
 DH_Kclient:pow(inferred.A,inferred.b,inferred.p)===inferred.K,
 gpEqualsNegativeOneInGF29:mod(inferred.g*inferred.p)===28,
 AsquaredEqualsPrivateAInGF29:mod(inferred.A*inferred.A)===inferred.a,
 BEqualsNegativeGKinGF29:mod(inferred.B+inferred.g*inferred.K)===0
};
assert.ok(Object.values(checks).every(Boolean));
// Proof that original matrices all represent the recovered polynomial
// packets in some explicit cyclic/Krylov basis: A K = K Companion.
// This is a deterministic algebraic equivalence, not evidence of a hidden
// author-selected basis or an independently recovered plaintext.
function vec(A,v,n){return Array.from({length:n},(_,i)=>
  mod(v.reduce((sum,x,j)=>sum+A[i*n+j]*x,0)));}
function determinant(A,n){
 const B=Array.from({length:n},(_,i)=>A.slice(n*i,n*i+n));
 let d=1;
 for(let i=0;i<n;i++){
   let p=i;while(p<n&&!B[p][i])p++;
   if(p===n)return 0;
   if(p!==i){[B[p],B[i]]=[B[i],B[p]];d=mod(-d);}
   const pivot=B[i][i];
   d=mod(d*pivot);
   const inv=inverse[pivot];
   for(let j=i+1;j<n;j++){
     const f=mod(B[j][i]*inv);
     for(let k=i;k<n;k++)B[j][k]=mod(B[j][k]-f*B[i][k]);
   }
 }
 return d;
}
function companion(poly,n){
 const out=Array(n*n).fill(0);
 for(let j=0;j<n-1;j++)out[(j+1)*n+j]=1;
 for(let i=0;i<n;i++)out[i*n+n-1]=mod(-poly[n-i]);
 return out;
}
function canonicalEquivalence(A,poly,n){
 for(let basis=0;basis<n;basis++){
   let seed=Array.from({length:n},(_,i)=>Number(i===basis));
   const cols=[];
   for(let j=0;j<n;j++){cols.push(seed);seed=vec(A,seed,n);}
   const K=Array.from({length:n*n},(_,idx)=>cols[idx%n][Math.floor(idx/n)]);
   const d=determinant(K,n);
   if(!d)continue;
   const F=companion(poly,n);
   assert.deepEqual(mul(A,K,n),mul(K,F,n));
   return {firstStandardBasisColumn:basis,KrylovDeterminant:d,
     fullRank:true,conjugateCompanion:F};
 }
 throw Error('no standard basis cyclic vector in p55 '+n+' matrix');
}
const representation=matrices.map((M,i)=>canonicalEquivalence(M,coef[i],sizes[i]));
assert.deepEqual(representation.map(x=>x.firstStandardBasisColumn),[1,0,0]);
assert.deepEqual(representation.map(x=>x.KrylovDeterminant),[23,28,18]);
const originalP57State={p:23,g:5,a:6,b:15,A:8,B:19,K:2,e:3};
assert.ok(Object.entries(originalP57State).every(([k,v])=>inferred[k]===v));
// Original 2013 protocol fields: p=23,g=5,A=8,B=19,K=2.
// Public-state exponents a6,b15 inferred; do not claim prior secret recovery.
console.log(JSON.stringify({
 classification:'Exact source-constrained DH spectral packet; prospective numbers from p57, retrospective coefficient parser, no unknown LP2 plaintext',
 source:{p55FullRunes:original.length,strictInteriors:inner.length,
   original2014MagicSquareInteriorOrders:sizes,
   p57IndependentPriorRegister:'im-results/lp2-punctuation-circumference-morphology.md',
   historical2013:'resources/historical/cicada2013-dh-protocol-worked-example.md'},
 originalCMatrixGF29CharacteristicPolynomials:coef,
 recoveredState:inferred,
 prospectiveOriginalP57Register:originalP57State,
 deterministicFieldEquations:checks,
 GF29CyclicCompanionIsomorphisms:representation,
 limitation:'Characteristic-polynomial operation and field assignment not authored; this recovers already published DH worked values, NOT keys for unknown plaintext. Matrix conjugacy follows linear algebra and is not an independent cipher lock.'
},null,2));
console.log('SFT PASS: exact p55 original matrix companion forms, full DH register and 2013/p57 self-consistency');
