'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const R=path.resolve(__dirname,'..'), M=29, mod=n=>((n%M)+M)%M;
const corpus=JSON.parse(fs.readFileSync(path.join(R,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const ink=JSON.parse(fs.readFileSync(path.join(R,'resources/liber-primus/lp2-ink-annotations.json'),'utf8'));
const tr=fs.readFileSync(path.join(R,'resources/liber-primus/lp2-transcription.txt'),'utf8').replace(/\r/g,'');
const sig=fs.readFileSync(path.join(R,'resources/historical/cicada2016-4gq25-outguess.asc'),'utf8').replace(/\r/g,'');
const ri=new Map(corpus.runes.map((r,i)=>[r,i])), parts=tr.split(/^\s*%\s*$/m);
const sw=sig.split('Hash: SHA1\n\n')[1].split('\n-----BEGIN PGP SIGNATURE-----')[0].match(/[A-Za-z]+/g).slice(0,43).map(x=>x.toUpperCase());
assert.deepEqual(sw.slice(9,14),['LIBER','PRIMUS','IS','THE','WAY']);
function seg(p){if(p===50)return '';return parts[p>=51?p-1:p]??'';}
function pageWords(p){const o=[];let off=0,st=0,c=[];const f=()=>{if(c.length){o.push({page:p,start:st,end:off,values:c.slice()});c=[];}};for(const ch of seg(p)){const v=ri.get(ch);if(v!==undefined){if(!c.length)st=off;c.push(v);off++;}else if((ch==='-'||ch==='.')&&c.length)f();}f();return o;}
function seamWords(ps){const o=[];let c=[],first=null,last=null;const f=()=>{if(c.length){o.push({values:c.slice(),first,last});c=[];first=null;last=null;}};for(const p of ps){const src=corpus.pages.find(x=>x.page===p).indices;let off=0;for(const ch of seg(p)){const v=ri.get(ch);if(v!==undefined){assert.equal(src[off],v);if(!c.length)first={page:p,local:off};last={page:p,local:off};c.push(v);off++;}else if(ch==='/'||/\s/u.test(ch)){}else f();}assert.equal(off,src.length);}f();return o;}
function H(v){const o=[];for(let i=0,j=v.length-1;i<j;i++,j--){o.push(mod(v[i]-v[j]),mod(v[i]+v[j]));}if(v.length%2)o.push(v[(v.length-1)/2]);return o;}
function hsum(v){return mod(H(v).reduce((a,b)=>a+b,0));}
function desc(v){return [v.length,mod(v.reduce((a,b)=>a+b,0)),v.reduce((a,b)=>mod(a*b),1)];}
const target=[10,11,12], has=(v)=>target.every(x=>v.includes(x));
const terminal=[];
for(const ip of ink.pages.filter(x=>x.page>=0&&x.page<=55)){const cp=corpus.pages.find(x=>x.page===ip.page);if(!(ip.large_punctuation??[]).some(([o,n,c])=>o===cp.runic_count&&n===13&&c==='red'))continue;terminal.push(pageWords(ip.page).at(-1));}
assert.equal(terminal.length,9);
const headers=terminal.filter(w=>w.values[0]===13);
assert.deepEqual(headers.map(w=>[w.page,w.start,w.values]),[[53,177,[13,9]]]);
const ep=[9,13];assert.deepEqual(ep.map(x=>sw[x]),['LIBER','WAY']);
assert.deepEqual(target.map(x=>sw[x]),['PRIMUS','IS','THE']);
const i53=ink.pages.find(x=>x.page===53), span=i53.red_spans[0];assert.equal(span.start,128);assert.equal(span.length,51);
const p53Words=pageWords(53), boundaries=new Set(p53Words.flatMap(w=>[w.start,w.end]));
const directionVariants=[
  ['start-zero',span.start+9,span.start+13],
  ['start-one',span.start+8,span.start+12],
  ['end-zero',span.start+span.length-13,span.start+span.length-9],
  ['end-one',span.start+span.length-12,span.start+span.length-8],
].map(([name,a,b])=>({name,a,b,bothBoundaries:boundaries.has(a)&&boundaries.has(b),word:p53Words.find(w=>w.start===a&&w.end===b)?.values??null}));
assert.deepEqual(directionVariants,[
  {name:'start-zero',a:137,b:141,bothBoundaries:true,word:[9,8,6,11]},
  {name:'start-one',a:136,b:140,bothBoundaries:false,word:null},
  {name:'end-zero',a:166,b:170,bothBoundaries:false,word:null},
  {name:'end-one',a:167,b:171,bothBoundaries:false,word:null},
]);
const directedWord=p53Words.find(w=>w.start===137&&w.end===141);assert(directedWord);
assert.deepEqual(desc(directedWord.values),[4,5,25]);
assert.deepEqual(H(desc(directedWord.values)),[8,0,5]);
// Prospective consumer of [A,F,g]=[8,0,5]: numbers-as-direction makes the
// middle F=0 select physical p0; the remaining flanks predict its red-title
// word lengths [A,g]=[8,5]. Charge every two-word red span before opening p0.
const twoWordRedSpans=[];
for(const pageInk of ink.pages.filter(x=>x.page>=0&&x.page<=55)){
  const ws=pageWords(pageInk.page);
  for(const z of pageInk.red_spans??[]){
    const inside=ws.filter(w=>w.start>=z.start&&w.end<=z.start+z.length);
    if(inside.length===2) twoWordRedSpans.push({page:pageInk.page,start:z.start,lengths:inside.map(w=>w.values.length),words:inside});
  }
}
assert.deepEqual(twoWordRedSpans.map(x=>[x.page,x.start,x.lengths]),[
  [0,0,[8,5]],[8,0,[4,8]],[15,0,[4,5]],[33,0,[2,8]],[33,91,[3,5]],[40,0,[3,5]],[54,0,[1,8]],
]);
const agRedSpans=twoWordRedSpans.filter(x=>x.lengths.join(',')==='8,5');
assert.deepEqual(agRedSpans.map(x=>[x.page,x.start]),[[0,0]]);
assert.deepEqual(agRedSpans[0].words.map(w=>hsum(w.values)),[1,13]); // THE / WAY
assert.deepEqual([sourceWords[1],sourceWords[13]],['THE','WAY']);
// Target-free manuscript-wide grammar charge: for every complete four-rune word,
// compute H(descriptor)=[x,page,y] and ask whether that page has a two-word red
// span with visible lengths [x,y]. P53:137 -> p0 is the unique hit.
const twoRedByPage=new Map();
for(const z of twoWordRedSpans){
  if(!twoRedByPage.has(z.page))twoRedByPage.set(z.page,[]);
  twoRedByPage.get(z.page).push(z);
}
const allForSelfAddress=[
  ...seamWords(Array.from({length:50},(_,i)=>i)),
  ...seamWords([51,52,53,54,55]),
];
const fourForSelfAddress=allForSelfAddress.filter(w=>w.values.length===4);
assert.equal(fourForSelfAddress.length,513);
const selfAddressHits=[];
for(const w of fourForSelfAddress){
  const d=desc(w.values), h=H(d), [x,page,y]=h;
  for(const z of twoRedByPage.get(page)??[]){
    if(z.lengths[0]===x&&z.lengths[1]===y){
      selfAddressHits.push({sourcePage:w.first.page,start:w.first.local,values:w.values,descriptor:d,h,targetPage:page,targetStart:z.start,targetLengths:z.lengths});
    }
  }
}
assert.deepEqual(selfAddressHits,[{
  sourcePage:53,start:137,values:[9,8,6,11],descriptor:[4,5,25],h:[8,0,5],targetPage:0,targetStart:0,targetLengths:[8,5],
}]);
const red53=pageWords(53).filter(w=>w.start>=span.start&&w.end<=span.start+span.length);assert.equal(red53.length,12);
// Post-discovery internal cross-lock: H([q,g,-q])=[A,F,g]=[8,0,5].
// Charge those as local word-start residues mod29 within the already-fixed red span.
const redStartResidues=red53.map(w=>({start:w.start,local:w.start-span.start,residue:mod(w.start-span.start),values:w.values}));
const residueA=redStartResidues.filter(w=>w.residue===8);
const residueF=redStartResidues.filter(w=>w.residue===0);
const residueG=redStartResidues.filter(w=>w.residue===5);
assert.deepEqual(residueA.map(w=>[w.start,w.values]),[[165,[6,0,12,19,5]]]);
assert.deepEqual(residueF.map(w=>[w.start,w.values]),[[128,[16,13,7,12,15]],[157,[8,4]]]);
assert.deepEqual(residueG.map(w=>[w.start,w.values]),[[133,[7,17,12,2]]]);
const hit53=red53.map(w=>({...w,h:H(w.values)})).filter(w=>has(w.h));
assert.deepEqual(hit53.map(w=>[w.start,w.values,w.h]),[[165,[6,0,12,19,5],[1,11,10,19,12]]]);
assert.notDeepEqual(hit53[0].h.filter(x=>target.includes(x)),target);
const all=[...seamWords(Array.from({length:50},(_,i)=>i)),...seamWords([51,52,53,54,55])];assert.equal(all.length,2896);
const four=all.filter(w=>w.values.length===4);assert.equal(four.length,513);
const directedDescriptorHits=four.filter(w=>desc(w.values).join(',')==='4,5,25');
assert.deepEqual(directedDescriptorHits.map(w=>[w.first.page,w.first.local,w.values]),[[53,137,[9,8,6,11]]]);
const five=all.filter(w=>w.values.length===5);assert.equal(five.length,317);
const allHits=five.map(w=>({...w,h:H(w.values)})).filter(w=>has(w.h));
assert.deepEqual(allHits.map(w=>[w.first.page,w.first.local,w.h]),[[0,117,[10,14,21,12,11]],[53,165,[1,11,10,19,12]]]);
function red(w){if(w.first.page!==w.last.page)return false;const ip=ink.pages.find(x=>x.page===w.first.page),s=w.first.local,e=w.last.local+1;return (ip?.red_spans??[]).some(z=>s>=z.start&&e<=z.start+z.length);}
const rf=five.filter(red);assert.equal(rf.length,9);
const rh=rf.map(w=>({...w,h:H(w.values)})).filter(w=>has(w.h));
assert.deepEqual(rh.map(w=>[w.first.page,w.first.local,w.h]),[[53,165,[1,11,10,19,12]]]);
// Stronger target-free control: among all nine red five-rune H shells, p53:165
// is the only one containing *any* ordinary consecutive source-index triple;
// that sole triple is exactly the endpoint-predicted {10,11,12}.
const consecutiveRed=rf.map(w=>({...w,h:H(w.values)})).map(w=>({
  ...w,
  triples:Array.from({length:27},(_,x)=>[x,x+1,x+2]).filter(t=>t.every(v=>w.h.includes(v))),
})).filter(w=>w.triples.length);
assert.deepEqual(
  consecutiveRed.map(w=>[w.first.page,w.first.local,w.triples]),
  [[53,165,[[10,11,12]]]],
);
// Independent cross-link to the p39 typed subject+verb [5,6]=EPIPHANY/SEEKS:
// the interval-selected p53 completer has the reversed raw endpoint pair [6,5].
const epiphanySeeksEndpointHits=five.filter(w=>{
  const a=w.values[0], b=w.values[4];
  return (a===5&&b===6)||(a===6&&b===5);
});
assert.deepEqual(
  epiphanySeeksEndpointHits.map(w=>[w.first.page,w.first.local,w.values,red(w)]),
  [
    [4,62,[6,10,0,6,5],false],
    [53,165,[6,0,12,19,5],true],
  ],
);
assert.deepEqual(
  epiphanySeeksEndpointHits.filter(red).map(w=>[w.first.page,w.first.local]),
  [[53,165]],
);
assert.deepEqual(H([6,5]),[1,11]); // THE / IS
console.log(JSON.stringify({terminal13Pages:9,terminalReceiver:{page:53,start:177,raw:[13,9],oriented:ep,words:ep.map(x=>sw[x])},predictedInterval:{indices:[9,10,11,12,13],words:sw.slice(9,14),interior:target},directedReceiver:{variants:directionVariants,selected:{start:137,end:141,raw:directedWord.values,descriptor:desc(directedWord.values),descriptorH:H(desc(directedWord.values)),uniqueDescriptorHits:directedDescriptorHits.map(w=>[w.first.page,w.first.local])},p0Consumer:{state:H(desc(directedWord.values)),directedPage:0,predictedRedWordLengths:[8,5],twoWordRedSpans:twoWordRedSpans.length,uniqueAgSpan:agRedSpans.map(x=>[x.page,x.start]),p0ShellReadout:[1,13],p0ShellWords:['THE','WAY'],manuscriptWideSelfAddressHits:selfAddressHits},localResidueCrosslock:{A8:residueA.map(w=>w.start),F0:residueF.map(w=>w.start),g5:residueG.map(w=>w.start)}},p53RedSpan:{completeWords:red53.length,uniqueCompleter:{start:165,raw:[6,0,12,19,5],H:[1,11,10,19,12],words:[1,11,10,19,12].map(x=>sw[x])}},controls:{allComplete:all.length,fiveRune:five.length,allFiveHits:allHits.map(w=>[w.first.page,w.first.local]),redFive:rf.length,redFiveHits:rh.map(w=>[w.first.page,w.first.local]),redFiveWithAnyConsecutiveTriple:consecutiveRed.map(w=>[w.first.page,w.first.local,w.triples]),epiphanySeeksEndpointHits:epiphanySeeksEndpointHits.map(w=>[w.first.page,w.first.local,red(w)])},decision:'LIBER9/WAY13 first acts literally as numbers-as-direction on the same red span: only red-start/zero-origin among the four ordinary local readings lands on two canonical word boundaries, selecting p53:137 [9,8,6,11]. Its descriptor [4,5,25]=[q,g,-q] is unique among all 513 complete four-rune words and H(descriptor)=[8,0,5]=[A,F,g]. Taking the middle state value literally as direction F=0 selects p0, while the remaining [A,g]=[8,5] uniquely predict p0's two-word red-title lengths among all seven two-word red spans. More strongly, charging this exact H(descriptor)=[x,page,y] -> two-red-word-lengths [x,y] grammar over all 513 complete four-rune words yields exactly one manuscript-wide hit, p53:137 -> p0; that title independently reads THE/WAY under its established H-sum shell. As a post-discovery internal cross-lock, A=8 uniquely selects p53:165 by local red-span word-start residue mod29, while F=0 remains ambiguous and g=5 has one separate start. Independently, LIBER9/WAY13 fixes the missing source-index set {10,11,12}; p53:165 is the unique same-red-span H set-completer and sole hit among all nine red five-rune words. It is also the sole red five-rune H shell containing any consecutive source-index triple at all, and that triple is exactly {10,11,12}; independently, it is the sole red five-rune word whose raw endpoints are {5,6}=EPIPHANY/SEEKS, cross-linking the p39 typed pair. The authenticated source order reconstructs LIBER PRIMUS IS THE WAY, but H does not itself emit the interior in clause order, so classify this as source-interval completion rather than a standalone plaintext decoder.'},null,2));