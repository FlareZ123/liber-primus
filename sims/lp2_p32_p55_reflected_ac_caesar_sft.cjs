#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const ROOT=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(ROOT,p),"utf8");
const cp=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const solved=JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const controls=[read("resources/control/shakespeare_first300k.txt"),read("resources/control/gibran_prophet_58585.txt"),read("resources/control/emerson_essays_2944.txt")];
const M=29,m=x=>((x%M)+M)%M,page=n=>cp.pages.find(p=>p.page===n).indices,tr=a=>a.map(x=>cp.translit[x]).join("");
const L32=[25,23,23,21,22,7],L55=[24,22,22,8],p32=page(32),p55=page(55);assert.equal(p32.length,121);assert.equal(p55.length,76);
const split=(v,lens)=>{let o=0;return lens.map(n=>{const z=v.slice(o,o+n);o+=n;return z})};
const orient=(v,lens,mirror)=>mirror?split(v,lens).flatMap(x=>[...x].reverse()):[...v];
const iocN=a=>{const h=Array(M).fill(0);for(const x of a)h[x]++;return h.reduce((s,v)=>s+v*(v-1),0)};
const idx=new Map(cp.runes.map((r,i)=>[r,i]));const native=solved.sections.map(s=>({name:s.name,v:[...s.source_text].filter(c=>idx.has(c)).map(c=>idx.get(c))}));
function floor(len){let count=0,n=Infinity,where=null;for(const s of native)for(let i=0;i+len<=s.v.length;i++){count++;const z=iocN(s.v.slice(i,i+len));if(z<n){n=z;where=[s.name,i]}}return{count,minNumerator:n,minIoc:n/(len*(len-1)),where}}
const tok=cp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
function words(text){const W=[];for(let w of text.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const v=[];let ok=true;for(let j=0;j<w.length;){const t=w.startsWith("ING",j)?{s:"ING",i:21}:w.startsWith("IO",j)?{s:"IO",i:27}:tok.find(x=>w.startsWith(x.s,j));if(!t){ok=false;break}v.push(t.i);j+=t.s.length}if(ok&&v.length)W.push(v)}return W}
const C=new Map(),N=new Map(),alpha=.15;for(const W of controls.map(words)){const cut=Math.floor(W.length*.57);for(const w of W.slice(0,cut))for(let i=0;i+3<w.length;i++){const[a,b,c,d]=w.slice(i,i+4),k=((a*M+b)*M+c)*M+d,ctx=(a*M+b)*M+c;C.set(k,(C.get(k)||0)+1);N.set(ctx,(N.get(ctx)||0)+1)}}
function tetra(v){let s=0,n=0;for(let i=0;i+3<v.length;i++){const[a,b,c,d]=v.slice(i,i+4),k=((a*M+b)*M+c)*M+d,ctx=(a*M+b)*M+c;s+=Math.log(((C.get(k)||0)+alpha)/((N.get(ctx)||0)+alpha*M));n++}return s/n}
const key=24;assert.equal(cp.translit[key],"A");assert.equal(cp.prime[key],97);assert.equal(cp.prime[key]+key,p32.length);
const floors={p32:floor(121),p55:floor(76)};assert.deepEqual([floors.p32.count,floors.p32.minNumerator,floors.p55.count,floors.p55.minNumerator],[1990,708,2304,260]);
const rawIoc={p32:iocN(p32)/(121*120),p55:iocN(p55)/(76*75)};assert(rawIoc.p32<floors.p32.minIoc);assert(rawIoc.p55<floors.p55.minIoc);
const rows=[];for(const mirror of [true,false])for(const sign of [-1,1]){const a=orient(p32,L32,mirror).map(x=>m(x+sign*key)),b=orient(p55,L55,mirror).map(x=>m(x+sign*key));const replayA=orient(a.map(x=>m(x-sign*key)),L32,mirror),replayB=orient(b.map(x=>m(x-sign*key)),L55,mirror);assert.deepEqual(replayA,p32);assert.deepEqual(replayB,p55);rows.push({orientation:mirror?"reflected-line-order":"unreflected",sign,p32:{tetragram:tetra(a),ioc:iocN(a)/(121*120),first100:tr(a.slice(0,100))},p55Holdout:{tetragram:tetra(b),ioc:iocN(b)/(76*75),first76:tr(b)}})}
rows.sort((a,b)=>b.p32.tetragram-a.p32.tetragram);assert.deepEqual([rows[0].orientation,rows[0].sign],["reflected-line-order",1]);
console.log(JSON.stringify({schema:"p32-p55-reflected-ac-caesar-v1",source:{oakLabel:"Ac/A",gp0Key:key,p32Checksum:"97+24=121",p32Lines:L32,p55Lines:L55,reflection:"reverse rune order within each physical line"},family:"reflected vs unreflected read orientation x +/- one-rune Ac GP29 Caesar; full p32 selector and full p55 holdout",controls:floors,rawIoc,rows,decision:"NEGATIVE: p32 selects reflected/+A, but p55 holdout remains non-native. More strongly, every variant preserves page IoC, which lies below every matched solved-native GP window on both pages. Reflection remains artwork/navigation evidence, not this direct reversible Ac label key."},null,2));
