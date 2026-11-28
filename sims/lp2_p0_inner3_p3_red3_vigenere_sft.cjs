#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const ROOT=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(ROOT,p),"utf8");
const cp=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const ink=JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const solved=JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const controls=[read("resources/control/shakespeare_first300k.txt"),read("resources/control/gibran_prophet_58585.txt"),read("resources/control/emerson_essays_2944.txt")];
const page=n=>cp.pages.find(p=>p.page===n).indices,m=x=>((x%29)+29)%29,tr=a=>a.map(x=>cp.translit[x]).join("");
const p0ink=ink.pages.find(p=>p.page===0),p3ink=ink.pages.find(p=>p.page===3);
assert.deepEqual(p0ink.red_spans.map(x=>[x.start,x.length]),[[0,13]]);
assert(p0ink.large_punctuation.some(x=>x[0]===13&&x[1]===13&&x[2]==="red"));
const p3red3=p3ink.red_spans.filter(x=>x.length===3);assert.equal(p3red3.length,1);assert.equal(p3red3[0].start,119);
assert(p3ink.large_punctuation.some(x=>x[0]===119&&x[1]===13&&x[2]==="red"));
assert(p3ink.large_punctuation.some(x=>x[0]===122&&x[1]===13&&x[2]==="red"));
const key=page(3).slice(119,122);assert.deepEqual(key,[13,23,2]);
const selector=page(0).slice(13,154),holdout=page(0).slice(154),body=page(0).slice(13);
assert.equal(selector.length,141);assert.equal(holdout.length,108);assert.equal(body.length,249);assert.equal(selector.length%3,0);
const decode=(v,sign,clock=0)=>v.map((c,i)=>m(c+sign*key[(clock+i)%3]));
const iocN=a=>{const h=Array(29).fill(0);for(const x of a)h[x]++;return h.reduce((s,v)=>s+v*(v-1),0)};
const idx=new Map(cp.runes.map((r,i)=>[r,i]));
const native=solved.sections.map(s=>({name:s.name,v:[...s.source_text].filter(c=>idx.has(c)).map(c=>idx.get(c))}));
function floor(len){let count=0,n=Infinity,where=null;for(const s of native)for(let i=0;i+len<=s.v.length;i++){count++;const z=iocN(s.v.slice(i,i+len));if(z<n){n=z;where=[s.name,i]}}return{count,minNumerator:n,minIoc:n/(len*(len-1)),where}}
const tokens=cp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
function words(text){const W=[];for(let w of text.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const v=[];let ok=true;for(let j=0;j<w.length;){const t=w.startsWith("ING",j)?{s:"ING",i:21}:w.startsWith("IO",j)?{s:"IO",i:27}:tokens.find(x=>w.startsWith(x.s,j));if(!t){ok=false;break}v.push(t.i);j+=t.s.length}if(ok&&v.length)W.push(v)}return W}
const C=new Map(),N=new Map(),alpha=.15;for(const W of controls.map(words)){const cut=Math.floor(W.length*.57);for(const w of W.slice(0,cut))for(let i=0;i+3<w.length;i++){const[a,b,c,d]=w.slice(i,i+4),k=((a*29+b)*29+c)*29+d,ctx=(a*29+b)*29+c;C.set(k,(C.get(k)||0)+1);N.set(ctx,(N.get(ctx)||0)+1)}}
function tetra(v){let s=0,n=0;for(let i=0;i+3<v.length;i++){const[a,b,c,d]=v.slice(i,i+4),k=((a*29+b)*29+c)*29+d,ctx=(a*29+b)*29+c;s+=Math.log(((C.get(k)||0)+alpha)/((N.get(ctx)||0)+alpha*29));n++}return s/n}
const floors={selector:floor(selector.length),holdout:floor(holdout.length)};assert.deepEqual([floors.selector.count,floors.selector.minNumerator,floors.holdout.count,floors.holdout.minNumerator],[1870,1014,2068,558]);
const rows=[];for(const sign of [-1,1]){const a=decode(selector,sign),b=decode(holdout,sign,selector.length%3),full=decode(body,sign),replay=full.map((p,i)=>m(p-sign*key[i%3]));assert.deepEqual(replay,body);assert(iocN(a)/(a.length*(a.length-1))<floors.selector.minIoc);assert(iocN(b)/(b.length*(b.length-1))<floors.holdout.minIoc);
 const plant=native.find(s=>s.v.length>=body.length).v.slice(0,body.length),cipher=plant.map((p,i)=>m(p-sign*key[i%3]));assert.deepEqual(decode(cipher,sign),plant);
 rows.push({sign,selector:{tetragram:tetra(a),ioc:iocN(a)/(a.length*(a.length-1)),first100:tr(a.slice(0,100))},holdout:{tetragram:tetra(b),ioc:iocN(b)/(b.length*(b.length-1)),first100:tr(b.slice(0,100))},fullIoc:iocN(full)/(full.length*(full.length-1)),exactReplay:true,solvedNativePlant:true})}
rows.sort((a,b)=>b.selector.tetragram-a.selector.tetragram);assert.equal(rows[0].sign,-1);
console.log(JSON.stringify({schema:"p0-inner3-p3-red3-vigenere-v1",source:{route:"p0 red13 -> inner3 -> p3 -> unique red3 bracketed by red13",key,selector:[13,154],holdout:[154,262],clock:"phase0 at p0 rune13; continuous across punctuation"},finiteFamily:"printed key order; GP29 additive; signs +/- only; no phase/reset/rotation fit",controls:floors,rows,decision:"NEGATIVE: both signs are below every same-length authenticated solved-native IoC window on selector and holdout. The inner3 route can select p3/red3, but it does not select a working additive body decoder; missing opcode remains."},null,2));
