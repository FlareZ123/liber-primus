#!/usr/bin/env node
'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const solved=JSON.parse(read('resources/external/relikd-solved-gp29-native-v1.json'));
const runeIndex=new Map(gp.runes.map((r,i)=>[r,i]));
const key=[6,3,15]; // p40 frame shed+add = [a,e,b]
const mod=x=>((x%29)+29)%29;

function ioc(values){
 const counts=Array(29).fill(0); for(const x of values)counts[x]++;
 const n=values.length;
 return counts.reduce((s,c)=>s+c*(c-1),0)/(n*(n-1));
}
function counts(values){const c=Array(29).fill(0);for(const x of values)c[x]++;return c;}
function chiVs(values,reference){
 const a=counts(values),r=counts(reference),n=values.length,rn=reference.length;
 let sum=0;
 for(let i=0;i<29;i++){const expected=n*(r[i]+1)/(rn+29);sum+=(a[i]-expected)**2/expected;}
 return sum;
}
function transform(sign,pageReset){
 const output=[];let phase=0;
 for(const page of gp.pages.filter(p=>p.page>=40&&p.page<=55)){
  if(pageReset)phase=0;
  for(const c of page.indices){output.push(mod(c+sign*key[phase%3]));phase++;}
 }
 return output;
}
function reencrypt(plain,sign,pageReset){
 const output=[];let phase=0,pos=0;
 for(const page of gp.pages.filter(p=>p.page>=40&&p.page<=55)){
  if(pageReset)phase=0;
  for(let i=0;i<page.indices.length;i++){output.push(mod(plain[pos++]-sign*key[phase%3]));phase++;}
 }
 return output;
}

const pages=gp.pages.filter(p=>p.page>=40&&p.page<=55);
const cipher=pages.flatMap(p=>p.indices);
assert.equal(cipher.length,3316);
const native=solved.sections.flatMap(s=>[...s.source_text].filter(ch=>runeIndex.has(ch)).map(ch=>runeIndex.get(ch)));
assert.equal(native.length,2979);
const variants=[];
for(const sign of [-1,1])for(const pageReset of [false,true]){
 const plain=transform(sign,pageReset);
 assert.deepEqual(reencrypt(plain,sign,pageReset),cipher);
 variants.push({sign,pageReset,ioc:ioc(plain),chiVsSolved:chiVs(plain,native)});
}
for(const v of variants) assert.ok(v.ioc<0.035);
assert.ok(ioc(native)>0.06);

console.log(JSON.stringify({
 status:'PASS',
 sourceKey:key,
 receiver:'exact p40-p55 frame, zero phase',
 cipherRunes:cipher.length,
 solvedNativeRunes:native.length,
 solvedNativeIoC:ioc(native),
 cipherIoC:ioc(cipher),
 variants,
 decision:'Reject direct zero-phase period3 additive use of [a,e,b] on the framed p40-p55 rune tape, under both signs and continuous/page-reset clocks. Preserve [a,e,b] as state/navigation evidence unless a new source clue specifies another receiver.'
},null,2));
