#!/usr/bin/env node
"use strict";
/**
 * Director #3534: exact two-previous-published-ciphertext chart source locator.
 * Independent row bijections over GP29; first two runes of each page free;
 * repeat emissions exempt but always retained in observed context.
 * Nine private chapter keys use source $ boundaries plus the p54 red-heading
 * split; grant two further free positions at the mid-p15 chapter reset.
 *
 * Compatibility iff all equal-row/equal-output pairs share the same plaintext
 * and distinct outputs in each row have distinct plaintext. Every surviving
 * finite partial map extends to a full permutation. No statistical score.
 */
const A=29, R=A*A;
const FILES=[
 ["Gibran","resources/control/gibran_prophet_58585.txt",62492],
 ["Shakespeare","resources/control/shakespeare_first300k.txt",217106],
 ["Emerson","resources/control/emerson_essays_2944.txt",321327],
 ["Latin Vulgate","resources/control/latin-vulgate-gp-wholewords.txt",204802]
];
function check(ok,msg){if(!ok)throw Error(msg);}
function input(corpus,transcription,raw){
 const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
 const cipher=pages.flatMap(p=>p.indices),N=cipher.length;
 check(N===12956&&pages.length===55,"original size");
 let off=0;const spans=pages.map(p=>{const a=off;off+=p.indices.length;return {page:p.page,a,b:off};});
 const g=new Map(corpus.runes.map((x,i)=>[x,i]));let count=0,dollars=[],all=[];
 for(const ch of transcription){if(g.has(ch)){all.push(g.get(ch));count++;}else if(ch==="$")dollars.push(count);}
 check(cipher.every((x,i)=>x===all[i]),"transcript mismatch");
 check(dollars.join(",")==="729,1874,3612,5506,6527,7960,9640,12956,13041","chapter cuts");
 const p54=spans.find(s=>s.page===54).a;
 const cuts=[0,...dollars.filter(x=>x<N),p54,N];
 check(cuts.join(",")==="0,729,1874,3612,5506,6527,7960,9640,12648,12956","chapter cuts including p54");
 const chapter=new Uint8Array(N),local=new Uint16Array(N);
 for(let k=0;k<cuts.length-1;k++)for(let i=cuts[k];i<cuts[k+1];i++){chapter[i]=k;local[i]=i-cuts[k];}
 const tok=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function gp(text,latin){
  const out=[];
  if(latin){const alpha="0123456789ABCDEFGHIJKLMNOPQRS";for(const line of text.split(/\r?\n/)){const w=line.trim();if(!w||w.startsWith("#"))continue;for(const ch of w){const z=alpha.indexOf(ch);check(z>=0,"Latin GP");out.push(z);}}}
  else for(const w of (text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]))
   for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else {const t=tok.find(t=>w.startsWith(t.s,i));check(t,"English GP");out.push(t.i);i+=t.s.length;}}
  return Uint8Array.from(out);
 }
 const refs=FILES.map(([name,file,n],j)=>{const tape=gp(raw[j],j===3);check(tape.length===n,"source length "+name);return {name,file,tape};});
 return {cipher,spans,N,cuts,chapter,local,refs};
}
function events(data,cipher,priv,exempt=true){
 const out=[];let totalRepeats=0,exemptBody=0,initial=0;
 for(const {a,b} of data.spans)for(let i=a;i<b;i++){
  const rep=i>a&&cipher[i]===cipher[i-1];if(rep)totalRepeats++;
  if(i-a<2||(priv&&data.local[i]<2)){initial++;continue;}
  if(rep&&exempt){exemptBody++;continue;}
  out.push([i,(priv?data.chapter[i]*R:0)+A*cipher[i-2]+cipher[i-1],cipher[i]]);
 }
 return {out,totalRepeats,exemptBody,initial};
}
function compile(es,base=0){
 const rows=new Map();
 for(const [i,r,c] of es){if(!rows.has(r))rows.set(r,new Map());const m=rows.get(r);if(!m.has(c))m.set(c,[]);m.get(c).push(i-base);}
 const equal=[],different=[];let labels=0;
 for(const m of rows.values()){
  const reps=[];
  for(const pos of m.values()){labels++;reps.push(pos[0]);for(let j=1;j<pos.length;j++)equal.push([pos[0],pos[j]]);}
  if(reps.length>1)different.push(reps);
 }
 // Fast early rejection: equality first, then larger all-different rows.
 // Neither ordering depends on a plaintext or candidate score.
 equal.sort((a,b)=>Math.max(...a)-Math.max(...b));
 different.sort((a,b)=>b.length-a.length);
 return {equal,different,labels,rows:rows.size,eventCount:es.length};
}
function compatible(g,tape,start){
 for(const [a,b] of g.equal)if(tape[start+a]!==tape[start+b])return false;
 for(const group of g.different){
  let mask=0;
  for(const i of group){const bit=1<<tape[start+i];if(mask&bit)return false;mask|=bit;}
 }
 return true;
}
function naive(es,tape,start,base=0){
 const f=new Map(),b=new Map();
 for(const [i,r,c] of es){const p=tape[start+i-base],x=r*A+p,y=r*A+c;
  if((f.has(x)&&f.get(x)!==c)||(b.has(y)&&b.get(y)!==p))return false;
  f.set(x,c);b.set(y,p);
 }
 return true;
}
function scan(g,refs,length,limit=8){
 return refs.map(({name,tape})=>{
  let hits=0,examples=[];
  const windows=tape.length-length+1;
  for(let start=0;start<windows;start++)if(compatible(g,tape,start)){hits++;if(examples.length<limit)examples.push(start);}
  return {name,windows,hits,examples};
 });
}
function predict(train,held,plain,rows){
 const inv=new Int8Array(rows*A).fill(-1),fwd=new Int8Array(rows*A).fill(-1);
 const m=new Uint8Array(rows),novel=Array.from({length:rows},()=>new Set());
 for(const [i,r,c] of train){const p=plain[i],x=r*A+p,y=r*A+c;
  check(inv[y]<0||inv[y]===p,"bad train inverse");check(fwd[x]<0||fwd[x]===c,"bad train forward");
  if(inv[y]<0){inv[y]=p;fwd[x]=c;m[r]++;}
 }
 let known=0,forced=0,correct=0,novelEvents=0;
 for(const [i,r,c] of held){
  const p=plain[i],y=r*A+c;
  if(inv[y]>=0){known++;if(inv[y]===p)correct++;}
  else {novelEvents++;novel[r].add(c);if(m[r]===28){forced++;if(fwd[r*A+p]<0)correct++;}}
 }
 let bits=0,newLabels=0,chartBits=0,trainLabels=0,visitedRows=0;
 for(let r=0;r<rows;r++){const t=novel[r].size;
  trainLabels+=m[r];if(m[r])visitedRows++;
  newLabels+=t;for(let j=0;j<t;j++)bits+=Math.log2(A-m[r]-j);
  for(let j=2;j<=A-m[r];j++)chartBits+=Math.log2(j);
 }
 return {trainEvents:train.length,heldEvents:held.length,trainLabels,visitedRows,totalRows:rows,
  known,forced,correct,novelEvents,newLabels,heldAmbiguityBits:bits,fullChartAmbiguityBits:chartBits};
}
function rng(seed){return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
function plant(data,ref,offset,seed,priv){
 const random=rng(seed),nrows=priv?9*R:R,p=ref.tape.slice(offset,offset+data.N),c=new Uint8Array(data.N);
 const perms=Array.from({length:nrows},(_,r)=>{
  const a=Array.from({length:A},(_,i)=>i);for(let j=A-1;j>0;j--){const k=random()%(j+1);[a[j],a[k]]=[a[k],a[j]];}
  // Reserve rare NG for repeat emissions, as a conservative repeat-suppressed control.
  const j=a.indexOf(r%A);[a[21],a[j]]=[a[j],a[21]];return a;
 });
 let recovered=0;
 for(const {a,b} of data.spans)for(let i=a;i<b;i++){
  if(i-a<2||(priv&&data.local[i]<2)){c[i]=(p[i]+7)%A;check((c[i]+A-7)%A===p[i],"initial control");}
  else {const r=(priv?data.chapter[i]*R:0)+A*c[i-2]+c[i-1];c[i]=perms[r][p[i]];
   check(perms[r].indexOf(c[i])===p[i],"plant inverse");}
  recovered++;
 }
 return {p,c,recovered};
}
function split(data,es,priv){
 // Shared: genuinely disjoint last section. Private: reserve last 20% of
 // each predeclared chapter so held rows have a chance of appearing in train.
 const isTrain=i=>priv?data.local[i]<Math.floor(0.8*(data.cuts[data.chapter[i]+1]-data.cuts[data.chapter[i]])):i<data.cuts[7];
 return {train:es.filter(e=>isTrain(e[0])),held:es.filter(e=>!isTrain(e[0]))};
}
function testCore(){
 const random=rng(0x3534C1C);let tests=0;
 for(let trial=0;trial<128;trial++){
  const es=Array.from({length:32},(_,i)=>[i,random()%7,random()%5]);
  const tape=Uint8Array.from({length:41},()=>random()%5),g=compile(es);
  for(let offset=0;offset<10;offset++){check(compatible(g,tape,offset)===naive(es,tape,offset),"exact equivalence");tests++;}
 }
 return tests;
}
const PLANTS=[[0,18000,0x35340001],[1,30000,0x35340002],[2,60000,0x35340003],[3,45000,0x35340004]];
function calibrate(data,priv,ids=[0,1,2,3]){
 const result=[];
 for(const id of ids){
  const [j,offset,seed]=PLANTS[id],p=plant(data,data.refs[j],offset,seed,priv);
  const e=events(data,p.c,priv),{train,held}=split(data,e.out,priv),g=compile(train),full=compile(e.out);
  const found=scan(g,data.refs,data.N);
  const hits=found.reduce((s,x)=>s+x.hits,0);
  check(compatible(g,data.refs[j].tape,offset)&&compatible(full,data.refs[j].tape,offset),"true plant excluded");
  // Full test only for surviving train starts; if too many, do the full exact scan.
  const complete=found.every(x=>x.hits===x.examples.length)?found.map((x,k)=>({...x,fullHits:x.examples.filter(z=>compatible(full,data.refs[k].tape,z)).length,
   fullExamples:x.examples.filter(z=>compatible(full,data.refs[k].tape,z))})):scan(full,data.refs,data.N);
  const coverage=predict(train,held,p.p,priv?9*R:R);
  check(coverage.correct===coverage.known+coverage.forced,"held prediction not exact");
  result.push({id,source:data.refs[j].name,offset,seed,recovered:p.recovered,initial:e.initial,repeats:e.totalRepeats,exemptBody:e.exemptBody,
   trainHits:hits,trainScan:found,fullScan:complete,coverage,trainIdentified:hits===1&&found[j].examples[0]===offset});
 }
 return result;
}
function original(data,priv){
 const e=events(data,data.cipher,priv),{train,held}=split(data,e.out,priv),g=compile(train),full=compile(e.out);
 check(e.totalRepeats===86,"repeat count");
 const trained=scan(g,data.refs,data.N),all=scan(full,data.refs,data.N);
 return {priv,initial:e.initial,totalRepeats:e.totalRepeats,exemptBody:e.exemptBody,trainEvents:train.length,heldEvents:held.length,
  trainConstraints:{rows:g.rows,labels:g.labels,equalities:g.equal.length,differentRows:g.different.length},
  fullConstraints:{rows:full.rows,labels:full.labels,equalities:full.equal.length,differentRows:full.different.length},
  trained,all};
}
function chapters(data){
 const e=events(data,data.cipher,true);
 return data.cuts.slice(0,-1).map((a,k)=>{const b=data.cuts[k+1],es=e.out.filter(x=>x[0]>=a&&x[0]<b);
  const g=compile(es,a);return {chapter:k,a,b,n:b-a,rows:g.rows,labels:g.labels,equalities:g.equal.length,
   distinctRows:g.different.length,scan:scan(g,data.refs,b-a)};});
}
function terminal(data){
 const a=data.cuts[8],b=data.N,h=data.spans.find(x=>x.page===55).a;
 // Relabel only the terminal chapter's own 841 rows, avoiding meaningless
 // ambiguity from unused charts of the other eight chapters.
 const es=events(data,data.cipher,true).out.filter(e=>e[0]>=a).map(([i,r,c])=>[i,r-8*R,c]);
 const train=es.filter(e=>e[0]<h),held=es.filter(e=>e[0]>=h),g=compile(train,a),full=compile(es,a);
 const trainCandidates=scan(g,data.refs,b-a),fullCandidates=scan(full,data.refs,b-a),witnesses=[];
 for(let j=0;j<data.refs.length;j++){
  const offset=fullCandidates[j].examples[0];if(offset===undefined)continue;
  const p=new Uint8Array(data.N);p.set(data.refs[j].tape.slice(offset,offset+b-a),a);
  const coverage=predict(train,held,p,R),inv=new Int8Array(R*A).fill(-1),fwd=new Int8Array(R*A).fill(-1);
  for(const [i,r,c] of es){const x=r*A+p[i],y=r*A+c;
   check(inv[y]<0||inv[y]===p[i],"terminal inverse");check(fwd[x]<0||fwd[x]===c,"terminal forward");
   inv[y]=p[i];fwd[x]=c;
  }
  for(let r=0;r<R;r++){
   const ps=[],cs=[];for(let x=0;x<A;x++){if(fwd[r*A+x]<0)ps.push(x);if(inv[r*A+x]<0)cs.push(x);}
   check(ps.length===cs.length,"terminal completion");
   for(let k=0;k<ps.length;k++){fwd[r*A+ps[k]]=cs[k];inv[r*A+cs[k]]=ps[k];}
  }
  // Complete original forward replay uses the stored original cipher at
  // the deliberately free positions; this is not a recovered sidecar.
  const observed=new Map(es.map(e=>[e[0],e])),replayed=[],omitted=[];
  for(let i=a;i<b;i++){
   if(!observed.has(i)){replayed.push(data.cipher[i]);omitted.push({global:i,cipher:data.cipher[i],oraclePlain:p[i]});continue;}
   const [,r,c]=observed.get(i);const prev=29*replayed[i-a-2]+replayed[i-a-1];
   check(prev===r,"terminal causal context");const output=fwd[r*A+p[i]];
   check(output===c&&inv[r*A+c]===p[i],"terminal replay");replayed.push(output);
  }
  check(replayed.every((x,i)=>x===data.cipher[a+i]),"terminal full replay with explicit free positions");
  witnesses.push({source:data.refs[j].name,offset,coverage,plain:Array.from(p.slice(a)),chartReplayEvents:es.length,omitted});
 }
 const differences=witnesses.slice(1).map(w=>({source:w.source,
  full:w.plain.filter((x,i)=>x!==witnesses[0].plain[i]).length,
  held:w.plain.slice(h-a).filter((x,i)=>x!==witnesses[0].plain[h-a+i]).length}));
 return {a,b,h,trainEvents:train.length,heldEvents:held.length,trainCandidates,fullCandidates,witnesses,differences};
}
function run(data){
 const regressions=testCore(),shared=calibrate(data,false);
 check(shared.every(x=>x.trainIdentified),"shared plant source not identified; stop before original");
 const privatePlants=calibrate(data,true);
 check(privatePlants.every(x=>x.trainIdentified),"private plant source not identified; stop before original");
 return {regressions,shared,privatePlants,originalShared:original(data,false),originalPrivate:original(data,true),independentChapterSources:chapters(data),terminal:terminal(data)};
}
module.exports={FILES,input,events,compile,compatible,naive,scan,predict,plant,split,testCore,calibrate,original,chapters,terminal,run};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const data=input(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/liber-primus/lp2-transcription.txt"),FILES.map(x=>read(x[1])));
 console.log(JSON.stringify(run(data),null,2));
}
