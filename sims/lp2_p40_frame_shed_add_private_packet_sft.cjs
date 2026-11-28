#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const ink=JSON.parse(read('resources/liber-primus/lp2-ink-annotations.json'));
const transcription=read('resources/liber-primus/lp2-transcription.txt').split('%');
const runeIndex=new Map(gp.runes.map((r,i)=>[r,i])),mod=x=>((x%29)+29)%29;

function log(base,value,p){let v=1;for(let e=0;e<p-1;e++){if(v===value)return e;v=v*base%p;}throw Error('log');}
function inv(value,m){for(let x=1;x<m;x++)if(value*x%m===1)return x;throw Error('inv');}
function pageWords(page){
 const source=gp.pages.find(x=>x.page===page).indices,part=transcription[page>=51?page-1:page]||'';
 const out=[];let start=null,values=[],offset=0;
 for(const ch of part){
  if(runeIndex.has(ch)){assert.equal(source[offset],runeIndex.get(ch));if(start===null)start=offset;values.push(source[offset++]);}
  else if('-.&$§'.includes(ch)&&start!==null){out.push({start,end:offset,values});start=null;values=[];}
 }
 if(start!==null)out.push({start,end:offset,values});assert.equal(offset,source.length);return out;
}

const p=23,g=5,A=8,B=19,K=2,a=log(g,A,p),b=log(g,B,p),e=inv(b,p-1);
assert.deepEqual({p,g,a,b,A,B,K,e},{p:23,g:5,a:6,b:15,A:8,B:19,K:2,e:3});
const target=[a,e,b],candidates=[],exactTwoWord35=[];
for(const pageInfo of ink.pages){
 const words=pageWords(pageInfo.page);
 for(const span of (pageInfo.red_spans||[])){
  const ws=words.filter(w=>w.start>=span.start&&w.end<=span.start+span.length);
  if(ws.length===2&&ws[0].values.length===3&&ws[1].values.length===5){
   const inner=ws[1].values.slice(1,-1);
   exactTwoWord35.push({page:pageInfo.page,spanStart:span.start,sum:inner.map((v,k)=>mod(v+ws[0].values[k]))});
  }
  for(let i=0;i<ws.length;i++)for(let j=0;j<ws.length;j++){
   if(i===j||ws[j].values.length!==ws[i].values.length+2)continue;
   const short=ws[i].values,long=ws[j].values,inner=long.slice(1,-1);
   const sum=inner.map((v,k)=>mod(v+short[k]));
   candidates.push({page:pageInfo.page,spanStart:span.start,spanLength:span.length,lengths:[short.length,long.length],short,long,inner,sum,exact:sum.length===3&&sum.every((v,k)=>v===target[k])});
  }
 }
}
assert.equal(candidates.length,21);
const hits=candidates.filter(x=>x.exact);assert.equal(hits.length,1);
const hit=hits[0];
assert.deepEqual({page:hit.page,spanStart:hit.spanStart,spanLength:hit.spanLength,lengths:hit.lengths},{page:40,spanStart:0,spanLength:8,lengths:[3,5]});
assert.deepEqual(hit.short,[0,9,19]);assert.deepEqual(hit.long,[26,6,23,25,8]);
assert.deepEqual(hit.inner,[6,23,25]);assert.deepEqual(hit.sum,[6,3,15]);
assert.deepEqual(exactTwoWord35,[{page:33,spanStart:91,sum:[21,7,5]},{page:40,spanStart:0,sum:[6,3,15]}]);

console.log(JSON.stringify({
 status:'PASS',historicalDH:{p,g,A,B,K,a,b,e},
 operation:'shed first/last rune of red5; add interior componentwise to red3 mod29',
 imageSelector:'p40 frame berry mask 5 positions -> outer two absent on left -> middle 3 retained',
 solvedInstruction:'p57 SHED OUR OWN CIRCUMFERENCES / FIND THE DIVINITY WITHIN',
 p40:{short:hit.short,long:hit.long,interior:hit.inner,sum:hit.sum,interpretation:'[a,e,b]',physicalPages:hit.sum},
 charge:{endpointShedPairs:candidates.length,exactPrivatePacketHits:hits.length,exactTwoWord35},
 decision:'Provisional state/navigation opcode: p40 frame -> [6,3,15]=[a,e,b]=pages p6,p3,p15; no body plaintext.'
},null,2));
