#!/usr/bin/env node
'use strict';

/**
 * Issue #3499: literal SHED -> WITHIN center row of p47's frozen 29x6 rectangle.
 *
 * Freeze p47[38..212) as the existing row-major 29x6 rectangle, remove rows
 * 0 and 28, and inspect only original row14 (the unique center of 27 interior
 * rows). No alternate row/orientation/phase is searched.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');
const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const grid=JSON.parse(read('resources/liber-primus/lp2-grid-256.json'));
const transcription=read('resources/liber-primus/lp2-transcription.txt');
const signed=read('resources/historical/cicada2016-4gq25-outguess.asc');

const MOD=29,ORDER=840,mod=x=>((x%MOD)+MOD)%MOD;
const p47=corpus.pages.find(p=>p.page===47).indices;
const block=p47.slice(38,212);
assert.equal(block.length,174);
const rows=Array.from({length:29},(_,r)=>block.slice(6*r,6*r+6));
assert.deepEqual(rows[0],[1,3,15,4,7,25]);
assert.deepEqual(rows[28],[19,1,10,27,11,3]);
const center=rows[14];
assert.deepEqual(center,[28,18,15,23,20,5]);
assert.deepEqual(center.map(v=>corpus.translit[v]),['EA','E','S','D','L','C']);

const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
const parts=transcription.split(/^\s*%\s*$/m);
let offset=0,line=1;
const sites=[];
for(const ch of parts[47]){
  const v=runeIndex.get(ch);
  if(v!==undefined){
    if(offset>=122&&offset<128)sites.push({page:47,offset,line,row:14,column:offset-122,value:v,translit:corpus.translit[v]});
    offset++;
  }else if(ch==='/')line++;
}
assert.deepEqual(sites.map(x=>x.offset),[122,123,124,125,126,127]);
assert.ok(sites.every(x=>x.line===6));
assert.deepEqual(sites.map(x=>x.value),center);

const clear=signed
  .split('-----BEGIN PGP SIGNATURE-----')[0]
  .split(/\n\n/u).slice(1).join('\n');
const sourceWords=clear.split(/[^A-Za-z0-9]+/u)
  .filter(x=>/^[A-Za-z]+$/u.test(x)).map(x=>x.toUpperCase());
assert.equal(sourceWords.length,43);
const zeroOrigin=center.map(v=>sourceWords[v]??null);
const oneOrigin=center.map(v=>v>=1?sourceWords[v-1]??null:null);
assert.deepEqual(zeroOrigin,['THE','MAP','WORDS','ROAD','MEANING','EPIPHANY']);
assert.deepEqual(oneOrigin,['ARE','THE','ITS','THE','THEIR','EMPTY']);

function multiply(x,y){
  return [
    mod(x[0]*y[0]+8*x[1]*y[1]),
    mod(x[0]*y[1]+x[1]*y[0]+3*x[1]*y[1]),
  ];
}
function evaluate(values){
  let total=[0,0],power=[1,0];
  for(const coefficient of values){
    total=[mod(total[0]+coefficient*power[0]),mod(total[1]+coefficient*power[1])];
    power=multiply(power,[0,1]);
  }
  return total;
}
const Q=[17,24],dlog=new Map();
let qState=[1,0];
for(let exponent=0;exponent<ORDER;exponent++){
  dlog.set(qState.join(','),exponent);
  qState=multiply(qState,Q);
}
assert.deepEqual(qState,[1,0]);
const field=evaluate(center);
const exponent=dlog.get(field.join(','));
assert.deepEqual(field,[11,18]);
assert.equal(exponent,729);
const qCoordinate=[Math.floor(exponent/29),exponent%29];
assert.deepEqual(qCoordinate,[25,4]);

function seamWords(pages,tape){
  const words=[];let current=[],first=null;
  const flush=()=>{if(current.length){words.push({values:current.slice(),first,tape});current=[];first=null;}};
  for(const page of pages){
    const segment=parts[page>=51?page-1:page]??'';
    let local=0;
    for(const ch of segment){
      const value=runeIndex.get(ch);
      if(value!==undefined){
        if(!current.length)first={page,local};
        current.push(value);local++;
      }else if(ch==='/'||/\s/u.test(ch)){}else flush();
    }
  }
  flush();return words;
}
const allWords=[
  ...seamWords(Array.from({length:50},(_,i)=>i),'p0-49'),
  ...seamWords([51,52,53,54,55],'p51-55'),
];
const exponentOf=values=>dlog.get(evaluate(values).join(','));
const stateMatches=allWords.filter(w=>exponentOf(w.values)===exponent)
  .map(w=>({first:w.first,length:w.values.length,values:w.values}));
assert.deepEqual(stateMatches,[
  {first:{page:8,local:119},length:5,values:[4,14,27,22,11]},
  {first:{page:54,local:172},length:4,values:[19,5,22,2]},
]);

const tokens=grid.pages.flatMap(p=>p.tokens),alphabet=grid.alphabet;
const token60=t=>60*alphabet.indexOf(t[0])+alphabet.indexOf(t[1]);
const nextRoad=k=>(k+token60(tokens[k%29]))%ORDER;
const roadPath=[exponent];
for(let i=0;i<center.length;i++)roadPath.push(nextRoad(roadPath.at(-1)));
assert.deepEqual(roadPath,[729,826,169,278,480,601,738]);
const landing=roadPath.at(-1);
const landingMatches=allWords.filter(w=>exponentOf(w.values)===landing)
  .map(w=>({first:w.first,length:w.values.length,values:w.values}));
assert.deepEqual(landingMatches,[
  {first:{page:15,local:107},length:4,values:[3,23,24,5]},
  {first:{page:25,local:8},length:5,values:[15,13,5,22,4]},
  {first:{page:27,local:53},length:9,values:[19,0,27,28,5,17,6,25,0]},
  {first:{page:46,local:173},length:5,values:[18,22,24,21,25]},
]);

console.log(JSON.stringify({
  status:'PASS',
  hypothesis:'literal SHED rows0/28 then WITHIN = original rectangle row14 only',
  center:{values:center,translit:center.map(v=>corpus.translit[v]),sites},
  signedRegister:{
    zeroOrigin,
    oneOrigin,
    decision:'ordered direct reads do not form a typed instruction; origin is not authenticated',
  },
  qField:{
    value:field,
    exponent,
    coordinate:qCoordinate,
    zeroOriginCoordinate:qCoordinate.map(v=>sourceWords[v]),
    oneOriginCoordinate:qCoordinate.map(v=>sourceWords[v-1]),
    exactCompleteWordStateMatches:stateMatches,
    ownLengthRoadPath:roadPath,
    roadLanding:landing,
    roadLandingCompleteWordMatches:landingMatches,
  },
  decision:'No unique typed next receiver or plaintext/key is produced. Close the direct SHED-center-row hypothesis without rotating, reversing, choosing another row, or tuning a phase.',
},null,2));
