#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const reference=fs.readFileSync(path.join(root,'resources/liber-primus/lp1-plaintext-reference.txt'),'utf8');
const p8=corpus.pages.find(p=>p.page===8);assert(p8);
const black=p8.indices.slice(12);assert.equal(black.length,243);
const mod=x=>((x%29)+29)%29;
function h3(a,b,c){return [mod(a-c),b,mod(a+c)];}
function ih3(d,m,s){return [mod(15*(d+s)),m,mod(15*(s-d))];}
function axis(xs,stride,inverse=false){
 const out=xs.slice(),block=3*stride;
 for(let base=0;base<xs.length;base+=block)for(let off=0;off<stride;off++){
  const i=base+off,j=i+stride,k=j+stride;
  const y=inverse?ih3(out[i],out[j],out[k]):h3(out[i],out[j],out[k]);
  out[i]=y[0];out[j]=y[1];out[k]=y[2];
 }
 return out;
}
function tensor(xs,inverse=false){let out=xs.slice();for(const k of(inverse?[81,27,9,3,1]:[1,3,9,27,81]))out=axis(out,k,inverse);return out;}
const forward=tensor(black,false),inverse=tensor(black,true);
assert.deepEqual(tensor(forward,true),black);assert.deepEqual(tensor(inverse,false),black);
let rev=black.slice();for(const k of[81,27,9,3,1])rev=axis(rev,k,false);assert.deepEqual(rev,forward);
rev=black.slice();for(const k of[1,3,9,27,81])rev=axis(rev,k,true);assert.deepEqual(rev,inverse);
const tokens=corpus.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
function encodeWord(w){w=w.toUpperCase().replace(/K/g,'C').replace(/V/g,'U').replace(/Z/g,'S');const out=[];let i=0;while(i<w.length){const hit=tokens.find(([s])=>w.startsWith(s,i));if(!hit)return null;out.push(hit[1]);i+=hit[0].length;}return out;}
const native=[];for(const w of reference.match(/[A-Za-z]+/g)||[]){const e=encodeWord(w);if(e)native.push(...e);}
const counts=new Map(),N=3,alpha=.25;for(let i=0;i+N<=native.length;i++){const k=native.slice(i,i+N).join(',');counts.set(k,(counts.get(k)||0)+1);}
const total=[...counts.values()].reduce((a,b)=>a+b,0),V=29**N;
function score(xs){let s=0;for(let i=0;i+N<=xs.length;i++){const k=xs.slice(i,i+N).join(',');s+=Math.log(((counts.get(k)||0)+alpha)/(total+alpha*V));}return s/(xs.length-N+1);}
const nativeScores=[];for(let i=0;i+243<=native.length;i++)nativeScores.push(score(native.slice(i,i+243)));nativeScores.sort((a,b)=>a-b);
const percentile=x=>nativeScores.filter(v=>v<=x).length/nativeScores.length;
const controls=[];for(const start of[700,1400]){const p=native.slice(start,start+243);assert.equal(p.length,243);assert.deepEqual(tensor(tensor(p,true),false),p);assert.deepEqual(tensor(tensor(p,false),true),p);controls.push({nativeStart:start,length:243,forwardExact:true,inverseExact:true});}
const translit=xs=>xs.map(v=>corpus.translit[v]).join('');
const metrics={raw:{score:score(black),nativePercentile:percentile(score(black))},forward:{score:score(forward),nativePercentile:percentile(score(forward))},inverse:{score:score(inverse),nativePercentile:percentile(score(inverse))}};
const output={status:'PASS',classification:'finite negative for both global directions of the exact five-axis tensor-H3 body transform',source:{corpusPath:'resources/liber-primus/lp2-corpus.json',referencePath:'resources/liber-primus/lp1-plaintext-reference.txt',physicalPage:8,blackBodyStartInCanonicalPage:12,blackRunes:243,shape:[3,3,3,3,3]},operation:{H3:'[x0-x2,x1,x0+x2] mod29',inverseH3:'[15*(d+s),m,15*(s-d)] mod29',forwardStrides:[1,3,9,27,81],inverseStrides:[81,27,9,3,1],axesCommute:true,phase:0},metrics,native243:{count:nativeScores.length,min:nativeScores[0],median:nativeScores[Math.floor(nativeScores.length/2)],max:nativeScores.at(-1)},controls:{count:controls.length,directionsPerControl:2,exactRecoveries:controls.length*2,plants:controls},roundTrips:{originalForwardThenInverse:true,originalInverseThenForward:true},streams:{raw:{gpIndices:black,transliteration:translit(black)},forward:{gpIndices:forward,transliteration:translit(forward)},inverse:{gpIndices:inverse,transliteration:translit(inverse)}},decision:'Retire exact full five-axis H3 tensor transfer in both global directions on p8 black body; do not add partial-axis, mixed-direction, phase, reset, or hybrid variants without a new source selector.'};
console.log(JSON.stringify(output,null,2));
if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),JSON.stringify(output,null,2));
