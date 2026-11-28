#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const annotations = read('resources/liber-primus/lp2-ink-annotations.json');
const corpus = read('resources/liber-primus/lp2-corpus.json');
const model = read('resources/control/latin-vulgate-gp-trigrams.json');
const page = corpus.pages.find(p => p.page === 8);
const ink = annotations.pages.find(p => p.page === 8);
assert(page && ink);
assert.equal(page.indices.length, 255);
assert.equal(ink.red_spans.length, 1);
assert.equal(ink.red_spans[0].start, 0);
assert.equal(ink.red_spans[0].length, 12);
const source = page.indices.slice(12);
assert.equal(source.length, 243);
assert.deepEqual([...new Set(source)].sort((a,b)=>a-b), Array.from({length:29},(_,i)=>i));
const B = [
 [272,138,341,131,151],
 [366,199,130,320,18],
 [226,245,91,245,226],
 [18,320,130,199,366],
 [151,131,341,138,272]
];
assert.deepEqual(B.map(r=>r.reduce((s,x)=>s+x,0)),[1033,1033,1033,1033,1033]);
const core=B.slice(1,4).map(r=>r.slice(1,4));
const mod=x=>((x%29)+29)%29;
function phi(n){let x=n,out=n;for(let p=2;p*p<=x;p++)if(x%p===0){out-=out/p;while(x%p===0)x/=p;}if(x>1)out-=out/x;return out;}
function mu(n){let x=n,parity=0;for(let p=2;p*p<=x;p++)if(x%p===0){x/=p;if(x%p===0)return 0;parity++;while(x%p===0)x/=p;}if(x>1)parity++;return parity%2?-1:1;}
const matrices={
 raw:core.map(r=>r.map(mod)),
 phi:core.map(r=>r.map(x=>mod(phi(x)))),
 mobius:core.map(r=>r.map(x=>mod(mu(x))))
};
assert.deepEqual(matrices.raw,[[25,14,1],[13,4,13],[1,14,25]]);
assert.deepEqual(matrices.phi,[[24,19,12],[23,14,23],[12,19,24]]);
assert.deepEqual(matrices.mobius,[[28,28,0],[0,1,0],[0,28,28]]);
function det(M){return mod(M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]));}
function inverse(M){
 const A=M.map((r,i)=>r.concat([0,1,2].map(j=>i===j?1:0)));
 for(let c=0;c<3;c++){let p=c;while(p<3&&A[p][c]===0)p++;assert(p<3);[A[c],A[p]]=[A[p],A[c]];let q=1;while(mod(A[c][c]*q)!==1)q++;A[c]=A[c].map(x=>mod(x*q));for(let r=0;r<3;r++)if(r!==c){const f=A[r][c];A[r]=A[r].map((x,j)=>mod(x-f*A[c][j]));}}
 return A.map(r=>r.slice(3));
}
function mul(M,v){return M.map(r=>mod(r.reduce((s,x,j)=>s+x*v[j],0)));}
function hill(a,M){const out=[];for(let i=0;i<a.length;i+=3)out.push(...mul(M,a.slice(i,i+3)));return out;}
const keys=[];
for(const [name,M] of Object.entries(matrices)){assert(det(M)!==0);assert.deepEqual(M,M[0].map((_,c)=>M.map(r=>r[c])));const inv=inverse(M);assert.deepEqual(hill(hill(source,M),inv),source);assert.deepEqual(hill(hill(source,inv),M),source);keys.push({name,direction:'K',matrix:M},{name,direction:'K^-1',matrix:inv});}
const tri=new Map(model.t.map(([k,v])=>[k,v])),denom=model.n+29**3;
function score(a){let s=0;for(let i=0;i<a.length-2;i++){const k=a[i]*841+a[i+1]*29+a[i+2];s+=Math.log(((tri.get(k)||0)+1)/denom);}return s/(a.length-2);}
function ioc(a){const c=Array(29).fill(0);for(const x of a)c[x]++;return c.reduce((s,n)=>s+n*(n-1),0)/(a.length*(a.length-1));}
function rng32(seed){let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function quantile(a,q){const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(q*(s.length-1))];}
const candidates=keys.map(k=>({...k,output:hill(source,k.matrix)}));
const observed=candidates.map(c=>score(c.output)), observedMax=Math.max(...observed), rng=rng32(0x230508), nullMax=[];
for(let n=0;n<10000;n++){const sh=source.slice();for(let i=sh.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[sh[i],sh[j]]=[sh[j],sh[i]];}let best=-Infinity;for(const k of keys)best=Math.max(best,score(hill(sh,k.matrix)));nullMax.push(best);}
nullMax.sort((a,b)=>a-b);
const result={
 receiver:'p8 black body, original rune offsets 12..254',blocks:81,alphabetCoverage:29,sourceCore:core,
 keyMatrices:Object.fromEntries(Object.entries(matrices).map(([n,M])=>[n,{matrix:M,determinantMod29:det(M)}])),
 source:{ioc:ioc(source),gpTrigramLogScore:score(source)},
 candidates:candidates.map((c,i)=>({name:c.name,direction:c.direction,ioc:ioc(c.output),gpTrigramLogScore:observed[i],first45:c.output.slice(0,45).map(x=>corpus.translit[x]).join(' ')})),
 sixCandidateMaxNull:{N:nullMax.length,observedMaximum:observedMax,median:quantile(nullMax,.5),q95:quantile(nullMax,.95),q99:quantile(nullMax,.99),maximum:nullMax.at(-1),empiricalUpperTail:(1+nullMax.filter(x=>x>=observedMax).length)/(nullMax.length+1)},
 exactInverseControls:true
};
process.stdout.write(JSON.stringify(result,null,2)+'\n');
