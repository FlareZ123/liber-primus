'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const Q=29,mod=x=>((x%Q)+Q)%Q;
const EXPECTED_WORDS=['YOU','WILL','BE','FOUND','GOOD','LUCK','BEWARE','FALSE','PATHS','VERIFY','OPENPGP'];
const STARTS={32:30,33:132,34:4,35:25,36:169,37:146,38:57,39:132,40:71,41:178,42:211};
const REMOVE={36:2,41:3,42:1};
const MARKERS={36:4,41:0,42:0};
function parseWords(gp,signed){
 const words=signed.split('\n\n').slice(1).join('\n\n').split('-----BEGIN PGP SIGNATURE-----')[0].split(/7A35090F/i)[0].match(/[A-Za-z]+/g).map(x=>x.toUpperCase());
 assert.equal(words.length,43);assert.equal(words[30],'SEEK');assert.equal(words[42],'OPENPGP');
 const tok=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 function native(w){
  w=w.replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S');
  const a=[];
  for(let i=0;i<w.length;){
   const t=w.startsWith('ING',i)?{t:'ING',i:21}:w.startsWith('IO',i)?{t:'IO',i:27}:tok.find(t=>w.startsWith(t.t,i));
   if(!t)throw Error('Unmapped signed-source word '+w+' at '+i);
   a.push(t.i);i+=t.t.length;
  }
  return a;
 }
 return {words,native};
}
const gp=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const ink=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-ink-annotations.json'),'utf8'));
const signed=fs.readFileSync(path.join(root,'resources/historical/cicada2016-4gq25-outguess.asc'),'utf8');
const {words,native}=parseWords(gp,signed);
assert.deepEqual(words.slice(32,43),EXPECTED_WORDS);
const red=ink.pages.find(p=>p.page===6).red_spans[0];
assert.equal(red.start,71);assert.equal(red.length,11);
const key=red.runes.split('').map(r=>gp.runes.indexOf(r));
assert.deepEqual(key,[24,16,14,17,19,6,27,15,17,14,12]);
assert.deepEqual(gp.pages[6].indices.slice(71,82),key);
const rows=[];
for(let page=32;page<=42;page++){
 const target=native(words[page]),start=STARTS[page],remove=REMOVE[page];
 const slice=gp.pages[page].indices.slice(start,start+target.length+(remove===undefined?0:1));
 if(remove!==undefined)assert.equal(slice[remove],MARKERS[page]);
 const cipher=slice.filter((_,i)=>i!==remove);
 assert.equal(cipher.length,target.length);
 const localKey=cipher.map((x,i)=>mod(x-target[i]));
 const titleKey=key[page-32],negative=mod(-titleKey);
 const decodeMinus=cipher.map(x=>mod(x-titleKey));
 const decodePlus=cipher.map(x=>mod(x+titleKey));
 const exactMinus=decodeMinus.every((x,i)=>x===target[i]);
 const exactPlus=decodePlus.every((x,i)=>x===target[i]);
 rows.push({
  page,word:words[page],start,target,cipher,localKey,titleKey,
  plusCoordinateMatches:localKey.filter(x=>x===titleKey).length,
  minusCoordinateMatches:localKey.filter(x=>x===negative).length,
  localKeyConstant:localKey.every(x=>x===localKey[0]),
  exactPlaintextMinusKey:exactMinus,exactPlaintextPlusKey:exactPlus,
  decodedMinusKey:decodeMinus,decodedPlusKey:decodePlus
 });
}
const totalCoordinates=rows.reduce((s,r)=>s+r.target.length,0);
const plusMatches=rows.reduce((s,r)=>s+r.plusCoordinateMatches,0);
const minusMatches=rows.reduce((s,r)=>s+r.minusCoordinateMatches,0);
const exactMinus=rows.filter(r=>r.exactPlaintextMinusKey).length;
const exactPlus=rows.filter(r=>r.exactPlaintextPlusKey).length;
const constantWords=rows.filter(r=>r.localKeyConstant).length;
assert.equal(totalCoordinates,50);
assert.equal(plusMatches,3);
assert.equal(minusMatches,1);
assert.equal(exactMinus,0);
assert.equal(exactPlus,0);
assert.equal(constantWords,0);

// Implementation controls: synthetic per-word shifts recover every target exactly.
for(let j=0;j<rows.length;j++){
 const r=rows[j],k=key[j];
 const syntheticMinus=r.target.map(x=>mod(x+k));
 const syntheticPlus=r.target.map(x=>mod(x-k));
 assert.deepEqual(syntheticMinus.map(x=>mod(x-k)),r.target);
 assert.deepEqual(syntheticPlus.map(x=>mod(x+k)),r.target);
}
const result={
 schema:1,
 classification:'bounded negative for one p6 red-title rune as a constant shift per selected source word',
 inputs:{
  corpus:'resources/liber-primus/lp2-corpus.json',
  inkAnnotations:'resources/liber-primus/lp2-ink-annotations.json',
  signedSource:'resources/historical/cicada2016-4gq25-outguess.asc',
  title:{page:6,start:red.start,length:red.length,runes:red.runes,indices:key},
  targetWords:EXPECTED_WORDS,
  pageStarts:STARTS,
  markerRemovals:REMOVE,
  markerValues:MARKERS
 },
 results:{
  targetCoordinates:totalCoordinates,
  plusSignCoordinateMatches:plusMatches,
  minusSignCoordinateMatches:minusMatches,
  plusSignExactWords:exactMinus,
  minusSignExactWords:exactPlus,
  wordsWithConstantLocalShift:constantWords,
  rows
 },
 controls:{syntheticPerWordShiftRoundTrips:true}
};
console.log(JSON.stringify(result,null,2));
