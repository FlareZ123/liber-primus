"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),M=x=>((x%29)+29)%29,Q=[17,24];
const corpus=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const ink=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-ink-annotations.json"),"utf8"));
const signed=fs.readFileSync(path.join(root,"resources/historical/cicada2016-4gq25-outguess.asc"),"utf8");
const transcription=fs.readFileSync(path.join(root,"resources/liber-primus/lp2-transcription.txt"),"utf8");
const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i])),runeSet=new Set(corpus.runes);
function mul([a,b],[c,d]){return[M(a*c+8*b*d),M(a*d+b*c+3*b*d)];}
function pow(x,n){let r=[1,0];while(n){if(n&1)r=mul(r,x);x=mul(x,x);n=Math.floor(n/2);}return r;}
function ev(cs){let r=[0,0],p=[1,0];for(const c of cs){r=[M(r[0]+c*p[0]),M(r[1]+c*p[1])];p=mul(p,[0,1]);}return r;}
const T=x=>pow(mul(Q,x),29),Tp=(x,n)=>{let r=x;while(n--)r=T(r);return r;};
const body=signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const words=body.match(/\b[A-Za-z]+\b/g).filter(w=>!["BEGIN","PGP","SIGNED","MESSAGE","Hash","SHA"].includes(w)).map(w=>w.toUpperCase());
function enc(word){const s=word.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),ts=corpus.translit.map((symbol,value)=>({symbol,value})).sort((a,b)=>b.symbol.length-a.symbol.length),o=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){o.push(21);i+=3;continue;}if(s.startsWith("IO",i)){o.push(27);i+=2;continue;}const t=ts.find(z=>s.startsWith(z.symbol,i));assert(t,word+"@"+i);o.push(t.value);i+=t.symbol.length;}return o;}
const reds=[];for(const p of ink.pages)for(const s of p.red_spans||[])reds.push({page:p.page,start:s.start,length:s.length,end:s.start+s.length,state:ev([...s.runes].map(r=>runeIndex.get(r)))});
const by=new Map();for(const x of reds){const k=x.state.join();if(!by.has(k))by.set(k,[]);by.get(k).push(x);}
const transitions=[];for(const source of reds){if(source.state.every(v=>v===0))continue;for(let d=1;d<words.length-1;d++)for(const target of by.get(Tp(source.state,d).join())||[])transitions.push({source,target,d});}
assert.equal(transitions.length,19);
const segments=transcription.split("%"),zero=new Set(corpus.pages.filter(p=>p.runic_count===0).map(p=>p.page));
function segment(page){let n=0;for(const z of zero)if(z<page)n++;return segments[page-n];}
function printed(page){let off=0,start=0,len=0,out=[];const flush=()=>{if(len){out.push({start,length:len,end:start+len});len=0;}};for(const ch of segment(page)){if(runeSet.has(ch)){if(!len)start=off;len++;off++;}else if(ch==="-"||ch==="."||ch==="&"||ch==="$")flush();}flush();assert.equal(off,corpus.pages.find(p=>p.page===page).runic_count);return out;}
const groups=new Map(corpus.pages.filter(p=>p.runic_count>0).map(p=>[p.page,printed(p.page)]));
function charge(shift){const out=[];for(const e of transitions){const wi=e.d+shift;if(wi<0||wi>=words.length||!groups.has(e.target.page))continue;const expectedLen=enc(words[wi]).length,start=e.target.end+wi,page=corpus.pages.find(p=>p.page===e.target.page),g=groups.get(e.target.page).find(x=>start>=x.start&&start<x.end)||null;out.push({source:[e.source.page,e.source.start,e.source.length],d:e.d,edgeWord:words[e.d],target:[e.target.page,e.target.start,e.target.length],wordIndex:wi,word:words[wi],expectedLen,start,fits:start+expectedLen<=page.runic_count,atBoundary:g?.start===start||false,containing:g,exactPrintedWord:g?.start===start&&g?.length===expectedLen||false});}return out;}
const previous=charge(-1),current=charge(0),next=charge(1);
assert.equal(next.filter(x=>x.fits).length,15);
assert.equal(next.filter(x=>x.atBoundary).length,5);
assert.deepEqual(next.filter(x=>x.exactPrintedWord).map(x=>[x.source[0],x.d,x.target[0],x.wordIndex,x.word,x.start,x.expectedLen]),[[23,32,33,33,"WILL",132,4]]);
assert.deepEqual(current.filter(x=>x.exactPrintedWord),[]);
assert.deepEqual(previous.filter(x=>x.exactPrintedWord).map(x=>[x.source[0],x.d,x.target[0],x.wordIndex,x.word,x.start,x.expectedLen]),[[15,1,40,0,"HELLO",8,5]]);
const lengthPrefixRows=next.filter(x=>x.atBoundary).map(row=>{const gs=groups.get(row.target[0]),gi=gs.findIndex(g=>g.start===row.start);let prefix=0;while(gi+prefix<gs.length&&row.wordIndex+prefix<words.length&&gs[gi+prefix].length===enc(words[row.wordIndex+prefix]).length)prefix++;return{source:row.source[0],d:row.d,target:row.target[0],wordIndex:row.wordIndex,word:row.word,start:row.start,prefix,printed:gs.slice(gi,gi+3).map(g=>g.length),signed:words.slice(row.wordIndex,row.wordIndex+3).map(w=>enc(w).length)};});
assert.deepEqual(lengthPrefixRows.filter(x=>x.prefix>0),[{source:23,d:32,target:33,wordIndex:33,word:"WILL",start:132,prefix:2,printed:[4,2,1],signed:[4,2,5]}]);
const C=corpus.pages.find(p=>p.page===33).indices.slice(132,136),key=[25,5,26,2],P=C.map((v,i)=>M(v-key[i]));
assert.deepEqual(C,[3,15,17,22]);assert.deepEqual(P,enc("WILL"));assert.deepEqual(groups.get(33).find(g=>g.start===132),{start:132,length:4,end:136});
console.log(JSON.stringify({status:"PASS",transitionPresentations:19,nextWord:{fits:next.filter(x=>x.fits).length,boundaries:next.filter(x=>x.atBoundary).length,exact:next.filter(x=>x.exactPrintedWord)},shiftControls:{previous:previous.filter(x=>x.exactPrintedWord),current:current.filter(x=>x.exactPrintedWord),next:next.filter(x=>x.exactPrintedWord)},p33:{cipher:C,key,plaintext:P,lengthPrefix:lengthPrefixRows.find(x=>x.target===33&&x.start===132)}},null,2));
