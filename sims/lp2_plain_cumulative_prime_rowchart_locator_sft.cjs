'use strict';
/** Agent49: exact all-secret cumulative plaintext-state source locator. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/blake-marriage-1906-gutenberg45315.txt","resources/external/relikd-solved-gp29-native-v1.json"];
const run=function run(raw,mode="prime"){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29;
 const gp=JSON.parse(raw[0]),pages=gp.pages.filter(p=>p.page<56&&p.indices.length),C=Uint8Array.from(pages.flatMap(p=>p.indices)),N=C.length;
 const idx=new Map(gp.runes.map((r,i)=>[r,i])),t=[],dollars=[];
 for(const ch of raw[1]){if(idx.has(ch))t.push(idx.get(ch));else if(ch==="$")dollars.push(t.length);}
 check(N===12956&&pages.length===55&&C.every((v,i)=>v===t[i]),"canonical original");
 let offset=0;const pg=new Map();for(const p of pages){pg.set(p.page,offset);offset+=p.indices.length;}
 const cuts=[0,...dollars.filter(x=>x<N),pg.get(54),N];check(cuts.join()==="0,729,1874,3612,5506,6527,7960,9640,12648,12956","chapter bounds");
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const a=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));check(z,"English token");a.push(z.i);i+=z.s.length;}}}return Uint8Array.from(a);}
 const names=["Gibran","Shakespeare","Emerson","Crowley I","Crowley II","Crowley III","Blake"];
 const refs=raw.slice(2,9).map(encode);check(refs.slice(0,3).map(a=>a.length).join()==="62492,217106,321327","pinned native lengths");
 const hold=mode==="prime-F",relax=mode==="prime-repeat-oracle",weights=gp.prime.map((q,i)=>mode==="index"?i:hold&&i===0?0:q);
 const state=p=>{const s=new Uint8Array(p.length+1);for(let i=0;i<p.length;i++)s[i+1]=(s[i]+weights[p[i]])%29;return s;};
 const ss=refs.map(state);
 // Each chart row has arbitrary independent bijective labels. Donor absolute prefix
 // state differs from receiver's zero-origin state by a constant rotation of row labels.
 // Thus scanning absolute prefix states is exact even for unknown initial state.
 function checker(c,ignore=relax){
  const fs=new Int32Array(841),bs=new Int32Array(841),f=new Uint8Array(841),b=new Uint8Array(841);let stamp=0;
  return (p,s,start)=>{const id=++stamp;for(let i=0;i<c.length;i++){const x=p[start+i],y=c[i],r=29*s[start+i];
    if(hold&&x===0){if(y!==0)return i;continue;}
    if(ignore&&i&&c[i]===c[i-1])continue;
    if(fs[r+x]===id&&f[r+x]!==y||bs[r+y]===id&&b[r+y]!==x)return i;
    fs[r+x]=id;f[r+x]=y;bs[r+y]=id;b[r+y]=x;
   }return c.length;};
 }
 function scan(c,fit=Math.floor(c.length*.8),ignore=relax){
  const fn=checker(c,ignore);
  return refs.map((p,k)=>{let max=-1,example=null,fitHits=0,fullHits=0,checks=0,fitExamples=[],fullExamples=[];const windows=Math.max(0,p.length-c.length+1);
   for(let j=0;j<windows;j++){const n=fn(p,ss[k],j);checks+=n+Number(n<c.length);if(n>max){max=n;example=j;}if(n>=fit){fitHits++;if(fitExamples.length<10)fitExamples.push(j);}if(n===c.length){fullHits++;if(fullExamples.length<10)fullExamples.push(j);}}
   return {source:names[k],windows,maxCompatiblePrefix:max,example,fitHits,fitExamples,fullHits,fullExamples,checks};
  });
 }
 function naive(c,p,s,start,ignore=relax){const f=new Map,b=new Map;for(let i=0;i<c.length;i++){const x=p[start+i],y=c[i],r=s[start+i]*29;if(hold&&x===0){if(y!==0)return i;continue;}if(ignore&&i&&c[i]===c[i-1])continue;if(f.has(r+x)&&f.get(r+x)!==y||b.has(r+y)&&b.get(r+y)!==x)return i;f.set(r+x,y);b.set(r+y,x);}return c.length;}
 function rng(seed){return()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
 let regressions=0;const rnd=rng(0x49ca53);
 for(let t=0;t<100;t++){const p=Uint8Array.from({length:150},()=>rnd()%29),c=Uint8Array.from({length:100},()=>rnd()%29),s=state(p),fn=checker(c);for(let j=0;j<30;j++){check(fn(p,s,j)===naive(c,p,s,j),"timestamp oracle");regressions++;}}
 function plant(source,start,seed,additive){
  const p=refs[source].slice(start,start+N),s=state(p),rand=rng(seed),maps=Array.from({length:29},()=>{const a=Array.from({length:29},(_,i)=>i);if(additive){const k=rand()%29;return a.map(x=>(x+k)%29);}for(let i=28;i>0;i--){const j=rand()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;});
  const c=Uint8Array.from(p,(x,i)=>hold&&x===0?0:maps[s[i]][x]);check(checker(c)(p,s,0)===N,"known plant");
  const fit=Math.floor(N*.8),training=scan(c.slice(0,fit),fit,false),hits=training.reduce((sum,x)=>sum+x.fullHits,0);
  check(training[source].fullExamples.includes(start)&&hits===1,"blind source location");
  const inv=new Int8Array(841).fill(-1),shift=new Int8Array(29).fill(-1);let compact=true,seen=0;
  for(let i=0;i<fit;i++){if(hold&&p[i]===0)continue;const r=s[i],x=p[i],y=c[i],j=r*29+y;if(inv[j]<0)seen++;inv[j]=x;const k=mod(y-x);if(shift[r]<0)shift[r]=k;else if(shift[r]!==k)compact=false;}
  let conditional=0,causal=0,cur=s[fit];
  if(!hold){for(let i=fit;i<N;i++)if(inv[s[i]*29+c[i]]>=0){check(inv[s[i]*29+c[i]]===p[i],"oracle prediction");conditional++;}
   for(let i=fit;i<N;i++){const x=compact&&shift[cur]>=0?mod(c[i]-shift[cur]):inv[cur*29+c[i]];if(x<0)break;check(x===p[i]&&maps[cur][x]===c[i],"causal inverse/replay");causal++;cur=(cur+weights[x])%29;}}
  return {source:names[source],start,seed,additive,fit,holdout:N-fit,trainingHits:hits,learnedEntries:seen,compact,conditionalKnown:hold?null:conditional,causalRecovered:hold?null:causal,training};
 }
 const plants=[plant(0,18000,0x49cafe,false),plant(1,30000,0x49babe,true)];
 const scopes=[{name:"p0-55",lo:0,hi:N},...cuts.slice(0,-1).map((lo,k)=>({name:`chapter${k}`,lo,hi:cuts[k+1]})),...([29,47].map(p=>({name:`p${p}`,lo:pg.get(p),hi:pg.get(p)+gp.pages[p].indices.length})))];
 const original=scopes.map(o=>{const c=C.slice(o.lo,o.hi),fit=Math.floor(c.length*.8);return {...o,length:c.length,fit,rows:scan(c,fit)};});
 const native=JSON.parse(raw[9]),p56=[...native.sections.find(x=>x.name==="p56_an_end").source_text].filter(x=>idx.has(x)).map(x=>idx.get(x));
 const primes=[];for(let x=2;primes.length<p56.length;x++)if(!primes.some(p=>p*p<=x&&x%p===0))primes.push(x);
 let cursor=0;const p56c=p56.map(x=>x===0?0:mod(x+primes[cursor++]-1));check(p56c.length===85&&p56c.every((v,i)=>v===gp.pages[56].indices[i])&&cursor===84,"authentic p56");
 return {mode,weights,regressions,sourceLengths:refs.map((x,i)=>[names[i],x.length]),authenticP56:{matches:85,consumed:cursor},plants,original};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8')),process.argv[2]||'prime'),null,2));}
