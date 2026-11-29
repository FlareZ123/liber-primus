'use strict';
// Agent17: direct historical GEB/Carroll plaintext-source gates; do not redistribute the source book.
const fs=require('node:fs'),path=require('node:path');
function run(corpus,transcript,geb){
 const check=(x,m)=>{if(!x)throw Error(m)};
 const gp=JSON.parse(corpus),pages=gp.pages.filter(p=>p.page<56&&p.indices.length),C=pages.flatMap(p=>p.indices),first=pages[0].indices;
 check(C.length===12956&&geb.length===1951562,"input size");
 const map=new Map(gp.runes.map((r,i)=>[r,i])),t=[],target=[];let w=0,chapterEnd=null;
 for(const ch of transcript){
  if(map.has(ch)) {t.push(map.get(ch));w++;}
  else if("-.&$§".includes(ch)){
   if(w){target.push(w);w=0;}
   if(ch==="$"){chapterEnd=t.length;break;}
  }
 }
 check(chapterEnd===729&&target.reduce((a,b)=>a+b,0)===729&&t.every((x,i)=>x===C[i]),"chapter geometry");
 const start=geb.indexOf("Achilles had overtaken the Tortoise"),end=geb.indexOf("A KILL-EASE!",start)+"A KILL-EASE!".length;
 check(start===119157&&end===126323,"Carroll section");
 const carroll=geb.slice(start,end).replace(/\n\s*Two-Part Invention\s*\n\s*(43|44)\s*\n/g,"\n");
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 function encode(raw,split){
  const clean=raw.replace(/([A-Za-z])-[ \t]*\r?\n\s*([A-Za-z])/g,"$1$2").replace(/([A-Za-z])['’]([A-Za-z])/g,"$1$2").toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
  const out=[],lengths=[];
  for(const word of clean.match(/[A-Z]+/g)||[]){
   const initial=out.length;
   for(let i=0;i<word.length;){
    if(!split&&word.startsWith("ING",i)){out.push(21);i+=3;continue;}
    if(word.startsWith("IO",i)){out.push(27);i+=2;continue;}
    const pair=tokens.find(([s])=>(!split||s!=="NG")&&word.startsWith(s,i));check(pair,"token");
    out.push(pair[1]);i+=pair[0].length;
   }
   lengths.push(out.length-initial);
  }
  return {t:Uint8Array.from(out),lengths};
 }
 function edit(q,ref){
  let d=Int32Array.from({length:q.length+1},(_,i)=>i),next=new Int32Array(q.length+1),best=q.length,endpoint=0;
  for(let j=0;j<ref.length;j++){
   next[0]=0;
   for(let i=1;i<=q.length;i++)next[i]=Math.min(d[i]+1,next[i-1]+1,d[i-1]+(q[i-1]===ref[j]?0:1));
   if(next[q.length]<best){best=next[q.length];endpoint=j+1;}
   [d,next]=[next,d];
  }
  return {distance:best,endpoint};
 }
 function wordLocate(q,ref){
  let count=0,bestPrefix=0,bestOffset=null,minHamming=q.length,hammingOffset=null;
  for(let j=0;j+q.length<=ref.length;j++){
   let k=0,mismatch=0;while(k<q.length&&q[k]===ref[j+k])k++;
   if(k>bestPrefix){bestPrefix=k;bestOffset=j;}
   if(k===q.length)count++;
   for(let i=0;i<q.length;i++)mismatch+=(q[i]!==ref[j+i]);
   if(mismatch<minHamming){minHamming=mismatch;hammingOffset=j;}
  }
  return {windows:Math.max(0,ref.length-q.length+1),count,bestPrefix,bestOffset,minHamming,hammingOffset,edit:edit(q,ref)};
 }
 function chartLocate(c,ref,plantedOffset=-1){
  const A=29,S=A*A*A,f=new Uint8Array(S),b=new Uint8Array(S),fs=new Uint32Array(S),bs=new Uint32Array(S),events=[];
  for(let i=2;i<c.length;i++)if(c[i]!==c[i-1])events.push(i);
  let id=0,hits=0,bestPrefix=-1,bestOffset=null,example=[],plantedFound=false;
  for(let j=0;j+c.length<=ref.length;j++){
   id++;let k=0;
   for(;k<events.length;k++){
    const i=events[k],r=A*(A*ref[j+i-2]+ref[j+i-1]),x=r+ref[j+i],y=r+c[i];
    if(fs[x]===id&&f[x]!==c[i]||bs[y]===id&&b[y]!==ref[j+i])break;
    fs[x]=id;f[x]=c[i];bs[y]=id;b[y]=ref[j+i];
   }
   if(k===events.length){hits++;if(example.length<8)example.push(j);if(j===plantedOffset)plantedFound=true;}
   if(k>bestPrefix){bestPrefix=k;bestOffset=j;}
  }
  return {events:events.length,windows:Math.max(0,ref.length-c.length+1),hits,example,bestPrefix,bestOffset,plantedFound};
 }
 const result={sourceChars:geb.length,carroll:{start,end,cleanChars:carroll.length},chapter:{runes:chapterEnd,words:target.length},variants:[]};
 for(const split of [false,true]){
  for(const [name,raw] of [["Carroll",carroll],["GEB",geb]]){
   const e=encode(raw,split),word=wordLocate(target,e.lengths),chart=chartLocate(first,e.t);
   const known=e.lengths.slice(20,20+target.length),wcontrol=wordLocate(known,e.lengths);
   check(wcontrol.count>=1&&wcontrol.minHamming===0&&wcontrol.edit.distance===0,"word control");
   const p=e.t.slice(100,100+first.length),c=new Uint8Array(p.length),tables=new Map;
   let seed=0x17a21;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
   c[0]=p[0];c[1]=p[1];
   for(let i=2;i<p.length;i++){
    const row=29*p[i-2]+p[i-1];
    if(!tables.has(row)){const v=Array.from({length:29},(_,i)=>i);for(let j=28;j>0;j--){const k=rand()%(j+1);[v[j],v[k]]=[v[k],v[j]];}tables.set(row,v);}
    c[i]=tables.get(row)[p[i]];check(tables.get(row).indexOf(c[i])===p[i],"plant inverse");
   }
   const cc=chartLocate(c,e.t,100);check(cc.plantedFound,"chart control");
   result.variants.push({name,split,sourceWords:e.lengths.length,sourceRunes:e.t.length,word,chart,controls:{wordCount:wcontrol.count,chartHits:cc.hits,chartExamples:cc.example}});
  }
 }
 check(edit([2,3,4],[9,2,3,4,8]).distance===0&&edit([2,3,4],[9,2,4,8]).distance===1,"DP control");
 return result;
}
const source='https://raw.githubusercontent.com/neuroretransmit/cicada/ade9a02889ef8acbc8cde8edbfd0a785c369f4c3/2014/007-fifth-onion/eternal-golden-braid.txt';
async function main(){const r=await fetch(source);if(!r.ok)throw Error(`source HTTP ${r.status}`);console.log(JSON.stringify(run(...["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt"].map(x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8')),await r.text()),null,2));}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={run};
