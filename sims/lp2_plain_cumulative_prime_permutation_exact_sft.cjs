'use strict';
/** Agent49: exact chapter-local cumulative plaintext-prime permutation-chart reachability. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/control/dwyl-english-alpha-gp13-14-only.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt","resources/control/shakespeare_first300k.txt","resources/external/2013-book-of-law-I.txt","resources/external/relikd-solved-gp29-native-v1.json"];
const run=function run(raw,mode="ordinary",chapterSpec="0,8",slopeSpec="all",cap=2000000,controls=true,fitTarget=100,anchorFraction=.25,permutation=true){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29,hold=mode==="F";
 const gp=JSON.parse(raw[0]),idx=new Map(gp.runes.map((r,i)=>[r,i])),tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),g=gp.prime.map((x,i)=>hold&&i===0?0:x%29);
 function encodeWord(s){s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){a.push(21);i+=3;}else if(s.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>s.startsWith(x.s,i));check(z,"token "+s);a.push(z.i);i+=z.s.length;}}return a;}
 function words(s){return (s.match(/[A-Za-z]+/g)||[]).map(encodeWord);}
 const sources=raw.slice(4,8).map(words),native=JSON.parse(raw[8]).sections.map(s=>(s.source_text.match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>idx.get(x))));
 const original=(raw[1].split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>idx.get(x)));
 const c=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),flat=original.flat();check(c.length===12956&&original.length===2896&&flat.every((x,i)=>x===c[i]),"original tape");
 const cuts=[0,729,1874,3612,5506,6527,7960,9640,12648,12956],chapters=Array.from({length:9},()=>[]);let pos=0,ci=0;
 for(const w of original){while(pos>=cuts[ci+1])ci++;check(pos+w.length<=cuts[ci+1],"chapter boundary splits word");chapters[ci].push(w);pos+=w.length;}
 const lex=new Set();
 function add(w){if(w.length)lex.add(w.join(","));}
 for(const line of raw[2].split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+(\d+)$/);if(m)add(encodeWord(m[1]));}
 for(const line of raw[3].split(/\r?\n/)){const w=line.trim();if(/^[a-z]+$/.test(w))add(encodeWord(w));}
 for(const seq of [...sources,...native])for(const w of seq)add(w);
 const roots=new Map();
 function node(){return {edge:new Int32Array(29).fill(-1),children:[],end:false};}
 const nodes=[node()];
 for(const k of lex){const w=k.split(",").map(Number);if(!roots.has(w.length)){roots.set(w.length,nodes.length);nodes.push(node());}let j=roots.get(w.length);for(const x of w){let z=nodes[j].edge[x];if(z<0){z=nodes.length;nodes[j].edge[x]=z;nodes[j].children.push(x);nodes.push(node());}j=z;}nodes[j].end=true;}
 const widthCounts={};for(const k of lex){const n=k.split(",").length;widthCounts[n]=(widthCounts[n]||0)+1;}
 function rng(v){return()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return v>>>0;};}
 const rand=rng(0x49ea31),all=Array.from({length:29},(_,i)=>i);
 function encrypt(p,k,u){let s=0;return p.map(x=>{if(hold&&x===0)return 0;const z=mod(u*x+k[s]);s=mod(s+g[x]);return z;});}
 function anchor(fullCipher,lens,truth=null,key=null){
  let start=0,wi=0,off=0,best=-1;
  for(let j=0;j<lens.length;j++){if(off<=Math.floor(fullCipher.length*anchorFraction)&&lens[j]>best){best=lens[j];start=off;wi=j;}off+=lens[j];}
  const shift=truth?truth.slice(0,start).reduce((s,x)=>(s+g[x])%29,0):0;
  return {start,wi,cipher:fullCipher.slice(start),lens:lens.slice(wi),truth:truth?truth.slice(start):null,key:key?key.map((_,i)=>key[(i+shift)%29]):null};
 }
 function search(cipher,lens,u,key0=null,state0=0,learn=true,budget=cap){
  const inv=all.find(x=>x*u%29===1),key=key0?Int8Array.from(key0):new Int8Array(29).fill(-1),p=new Uint8Array(cipher.length);
  const wordStarts=[],wordEnds=[],rootAt=new Int32Array(cipher.length),endAt=new Uint8Array(cipher.length);
  let off=0,used=0,assigned=0;
  for(const v of key)if(v>=0){check(!permutation||!(used&(1<<v)),"nonbijective key");used|=1<<v;assigned++;}
  for(const n of lens){wordStarts.push(off);wordEnds.push(off+n);rootAt[off]=roots.get(n)??-1;endAt[off+n-1]=1;off+=n;}
  check(off===cipher.length,"length vector");
  let visits=0,cut=false,witness=null,maxConsumed=0,maxComplete=0;
  function dfs(i,s,j,mask,nknown){
   if(++visits>budget){cut=true;return false;}
   if(i>maxConsumed)maxConsumed=i;
   if(i===cipher.length){witness={key:[...key],state:s,plaintext:[...p],known:nknown};return true;}
   if(j<0)return false;
   const nd=nodes[j],z=cipher[i],k=key[s],end=endAt[i];
   function descend(x,next,ns,newmask,n){
    if(next<0||end&&!nodes[next].end)return false;
    p[i]=x;if(end)maxComplete=Math.max(maxComplete,i+1);
    return dfs(i+1,ns,end?(i+1===cipher.length?0:rootAt[i+1]):next,newmask,n);
   }
   if(hold&&z===0&&nd.edge[0]>=0){if(descend(0,nd.edge[0],s,mask,nknown))return true;if(cut)return false;}
   if(k>=0){const x=mod(inv*(z-k));return (!hold||x!==0)&&descend(x,nd.edge[x],mod(s+g[x]),mask,nknown);}
   if(!learn)return false;
   for(const x of nd.children){
    if(hold&&x===0)continue;const d=mod(z-u*x),bit=1<<d;if(permutation&&(mask&bit))continue;
    key[s]=d;const ok=descend(x,nd.edge[x],mod(s+g[x]),mask|bit,nknown+1);key[s]=-1;
    if(ok)return true;if(cut)return false;
   }
   return false;
  }
  const sat=dfs(0,state0,rootAt[0],used,assigned);
  return {sat,cut,visits,maxConsumed,maxComplete,witness};
 }
 function solve(a,u){
  let fit=0,n=0;while(n<a.lens.length&&fit+a.lens[n]<=fitTarget){fit+=a.lens[n];n++;}
  check(fit>0&&fit<a.cipher.length,"fit target");
  const z=search(a.cipher.slice(0,fit),a.lens.slice(0,n),u);
  let held=null;
  if(z.sat){
   const w=z.witness,k=w.key.slice(),missing=k.flatMap((x,i)=>x<0?[i]:[]);
   if(permutation&&missing.length===1)k[missing[0]]=all.find(x=>!k.includes(x));
   if(missing.length===0||permutation&&missing.length===1){
    const h=search(a.cipher.slice(fit),a.lens.slice(n),u,k,w.state,false);
    held={sat:h.sat,cut:h.cut,visits:h.visits,maxConsumed:h.maxConsumed,maxComplete:h.maxComplete,matches:a.truth&&h.witness?h.witness.plaintext.reduce((n,x,i)=>n+Number(x===a.truth[fit+i]),0):null,preview:h.witness?h.witness.plaintext.slice(0,100).map(x=>gp.translit[x]).join(" "):null};
   }
  }
  const w=z.witness;
  return {u,start:a.start,initialWordLength:a.lens[0],fit,holdLength:a.cipher.length-fit,sat:z.sat,cut:z.cut,visits:z.visits,maxConsumed:z.maxConsumed,maxComplete:z.maxComplete,known:w?w.known:null,key:w?w.key:null,fitMatches:a.truth&&w?w.plaintext.reduce((n,x,i)=>n+Number(x===a.truth[i]),0):null,truthKeyMatches:a.key&&w?w.key.reduce((n,x,i)=>n+Number(x===a.key[i]),0):null,fitPreview:w?w.plaintext.map(x=>gp.translit[x]).join(" "):null,held};
 }
 const slopes=slopeSpec==="all"?all.slice(1):slopeSpec.split(",").map(Number),result={mode,chapterSpec,slopeSpec,cap,fitTarget,anchorFraction,permutation,lexicon:lex.size,widthCounts,trieNodes:nodes.length,plants:[],original:[]};
 if(controls)for(const [source,start,u] of [[2,1000,1],[3,200,17]]){
  const ws=[];let length=0,j=start;while(length<308){ws.push(sources[source][j]);length+=sources[source][j++].length;}
  const p=ws.flat(),key=permutation?all.slice():all.map(()=>rand()%29);if(permutation)for(let i=28;i>0;i--){const j=rand()%(i+1);[key[i],key[j]]=[key[j],key[i]];}
  const a=anchor(encrypt(p,key,u),ws.map(w=>w.length),p,key);check(encrypt(a.truth,a.key,u).every((x,i)=>x===a.cipher[i]),"plant gauge");
  const fixed=search(a.cipher,a.lens,u,a.key,0,false);check(fixed.sat&&!fixed.cut,"fixed true key must reach complete plant");
  check(encrypt(fixed.witness.plaintext,a.key,u).every((x,i)=>x===a.cipher[i]),"fixed-key witness replay");
  result.plants.push({source:source===2?"Shakespeare":"Crowley I",literalF:hold?a.truth.filter(x=>x===0).length:0,fixedKey:{sat:fixed.sat,visits:fixed.visits,exactPlaintext:fixed.witness.plaintext.reduce((n,x,i)=>n+Number(x===a.truth[i]),0),length:a.truth.length},...solve(a,u)});
 }
 if(chapterSpec!=="none")for(const j of chapterSpec.split(",").map(Number)){
  const ws=chapters[j],a=anchor(ws.flat(),ws.map(w=>w.length));const rows=[];
  for(const u of slopes)rows.push(solve(a,u));
  result.original.push({chapter:j,rows});
 }
 return result;
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8')),process.argv[2]||"ordinary",process.argv[3]||"0,8",process.argv[4]||"all",Number(process.argv[5]||2000000),process.argv[6]!=="no-controls",Number(process.argv[7]||100),Number(process.argv[8]||.25),process.argv[9]!=="arbitrary"),null,2));}
