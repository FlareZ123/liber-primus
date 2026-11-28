"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),M=x=>((x%29)+29)%29;
const grid=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-grid-256.json"),"utf8"));
const corpus=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const transcription=fs.readFileSync(path.join(root,"resources/liber-primus/lp2-transcription.txt"),"utf8");
const tokens=grid.pages.flatMap(p=>p.tokens),a59=grid.alphabet.replace("f",""),runes=new Set(corpus.runes),zero=new Set(corpus.pages.filter(p=>p.runic_count===0).map(p=>p.page)),segments=transcription.split("%");
const b59=t=>a59.indexOf(t[0])*59+a59.indexOf(t[1]);
function segment(page){let n=0;for(const z of zero)if(z<page)n++;return segments[page-n];}
function groups(page){if(zero.has(page))return[];let off=0,start=0,len=0,out=[];const flush=()=>{if(len){out.push({start,length:len,end:start+len});len=0;}};for(const ch of segment(page)){if(runes.has(ch)){if(!len)start=off;len++;off++;}else if(ch==="-"||ch==="."||ch==="$"||ch==="&")flush();}flush();return out;}
function H(v){return[M(v[0]-v[3]),M(v[1]-v[2]),M(v[1]+v[2]),M(v[0]+v[3])];}
function dlog(base,target,p){const out=[];let x=1;for(let e=0;e<p-1;e++){if(x===target)out.push(e);x=x*base%p;}return out;}
const wordStarts=new Map(corpus.pages.map(p=>[p.page,new Map(groups(p.page).map(g=>[g.start,g]))]));
const pointerHits=[];
for(let cell=0;cell<256;cell++){const page=b59(tokens[cell]);if(page<0||page>57||zero.has(page))continue;const offset=b59(tokens[page]),word=wordStarts.get(page).get(offset);if(word)pointerHits.push({cell,page,offset,length:word.length});}
assert.equal(pointerHits.length,8);
const qAddresses=[["p8",222],["p15",236],["p23",155],["p40",153],["p53",90],["p56",121]];
const qHits=qAddresses.map(([source,cell])=>{const page=b59(tokens[cell]),offset=page>=0&&page<256?b59(tokens[page]):null,word=page>=0&&page<=57&&!zero.has(page)?wordStarts.get(page).get(offset):null;return{source,cell,page,offset,wordLength:word?.length??null};}).filter(x=>x.wordLength!==null);
assert.deepEqual(qHits,[{source:"p40",cell:153,page:33,offset:112,wordLength:4}]);
const p33=corpus.pages.find(p=>p.page===33),selected=p33.indices.slice(112,116),selectedH=H(selected);
assert.deepEqual(selected,[12,23,4,7]);assert.deepEqual(selectedH,[5,19,27,19]);
const all4=[];
for(const p of corpus.pages){for(const g of groups(p.page).filter(x=>x.length===4)){const v=p.indices.slice(g.start,g.end);all4.push({page:p.page,start:g.start,v,h:H(v)});}}
assert.equal(all4.length,524);
assert.equal(all4.filter(x=>x.v[1]===23&&x.v[2]===4).length,2);
assert.deepEqual(all4.filter(x=>x.h.join()==="5,19,27,19"),[{page:33,start:112,v:[12,23,4,7],h:[5,19,27,19]}]);
const p=23,q=4,g=5,B=19,K=M(-27),bCandidates=dlog(g,B,p),aCandidates=dlog(B,K,p);
assert.deepEqual(bCandidates,[15]);assert.deepEqual(aCandidates,[6]);
const b=bCandidates[0],a=aCandidates[0],A=5**a%p,e=Array.from({length:22},(_,i)=>i).find(x=>x>0&&b*x%22===1);
assert.deepEqual({p,g,a,b,A,B,K,e,q},{p:23,g:5,a:6,b:15,A:8,B:19,K:2,e:3,q:4});
console.log(JSON.stringify({status:"PASS",wholeGridPageOffsetHits:pointerHits.length,qClassHit:qHits[0],selectedWord:selected,H:selectedH,rawPQCount:all4.filter(x=>x.v[1]===23&&x.v[2]===4).length,HStatePacketCount:all4.filter(x=>x.h.join()==="5,19,27,19").length,reconstructed:{p,g,a,b,A,B,K,e,q}},null,2));
