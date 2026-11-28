"use strict";
/** #3540 frozen single ROAD-power pair inverse; no phase/clock search.
 * Run: node sims/lp2_qroad_changing_pair_cipher_sft.cjs
 */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {buildCleanNativeTrigram}=require("./lp2_agent15_clean_lp1_trigram.cjs");
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-grid-256.json","resources/liber-primus/lp2-transcription.txt","resources/external/relikd-solved-gp29-native-v1.json","resources/liber-primus/lp1-plaintext-reference.txt"];
const mod=(x,m=29)=>((x%m)+m)%m;
/** @param {number[]} a @param {number[]} b */
function multiply(a,b){return [mod(a[0]*b[0]+8*a[1]*b[1]),mod(a[0]*b[1]+a[1]*b[0]+3*a[1]*b[1])];}
/** @param {number[]} values */
function evaluate(values){
 let total=[0,0],power=[1,0];
 for(const x of values){total=[mod(total[0]+x*power[0]),mod(total[1]+x*power[1])];power=multiply(power,[0,1]);}
 return total;
}
/** @param {string[]} inputs */
function experiment(inputs){
 const corpus=JSON.parse(inputs[0]),grid=JSON.parse(inputs[1]),transcription=inputs[2],native=JSON.parse(inputs[3]);
 const model=buildCleanNativeTrigram({corpus,referenceText:inputs[4]});
 const page=n=>corpus.pages.find(p=>p.page===n).indices;
 const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
 const parts=transcription.split(/^\s*%\s*$/m);
 const q=[17,24],powers=[],logs=new Map();
 let state=[1,0];
 for(let i=0;i<840;i++){assert(!logs.has(state.join(",")));powers.push(state);logs.set(state.join(","),i);state=multiply(state,q);}
 assert.deepEqual(state,[1,0]);
 const tokens=grid.pages.flatMap(p=>p.tokens);
 const values=tokens.map(t=>60*grid.alphabet.indexOf(t[0])+grid.alphabet.indexOf(t[1]));
 const road=k=>(k+values[k%29])%840;
 const step=k=>road(road(k));
 const advance=(k,n)=>{for(let i=0;i<n;i++)k=road(k);return k;};
 /** @param {number} n */
 function groups(n){
  const out=[];let word=[],start=0,offset=0;
  const flush=()=>{if(word.length)out.push({start,word});word=[];};
  for(const ch of parts[n>=51?n-1:n]){
   const value=runeIndex.get(ch);
   if(value!==undefined){assert.equal(value,page(n)[offset]);if(!word.length)start=offset;word.push(value);offset++;}
   else if(ch!=="/"&&!/\s/u.test(ch))flush();
  }
  flush();assert.equal(offset,page(n).length);return out;
 }
 // Fixed before language scoring: exact header offsets from the prior complete-word ROAD census.
 const receivers=[[47,38,42,212],[12,250,254,null],[52,34,38,null]].map(([n,a,b,end])=>{
  const g=groups(n),first=g.find(x=>x.start===a),second=g.find(x=>x.start===b);
  assert(first&&second);assert.equal(a+first.word.length,b);
  const ka=logs.get(evaluate(first.word).join(",")),kb=logs.get(evaluate(second.word).join(","));
  assert.equal(advance(ka,first.word.length),kb);
  const start=b+second.word.length,stop=end??page(n).length,full=page(n).slice(start,stop);
  return {n,a,b,start,stop,k:kb,first:first.word,second:second.word,c:full.slice(0,full.length-full.length%2),fringe:full.slice(full.length-full.length%2)};
 });
 assert.deepEqual([receivers[0].start,receivers[0].c.length,receivers[0].k],[44,168,335]);
 /** @param {number[]} tape @param {number} k @param {boolean} inverse */
 function action(tape,k,inverse){
  assert.equal(tape.length%2,0);const out=[],states=[];
  for(let i=0;i<tape.length;i+=2){
   states.push(k);out.push(...multiply(tape.slice(i,i+2),powers[inverse?mod(-k,840):k]));k=step(k);
  }
  return {out,states};
 }
 const solved=native.sections.map(s=>({name:s.name,p:[...s.source_text].map(x=>runeIndex.get(x)).filter(x=>x!==undefined)}));
 assert.deepEqual(solved.find(s=>s.name==="p57_parable").p,page(57));
 const result=[];
 for(const r of receivers){
  const {out:p,states}=action(r.c,r.k,true);
  assert.deepEqual(action(p,r.k,false).out,r.c);
  const windows=solved.filter(s=>s.p.length>=p.length);
  const nativeScores=[];const plants=[];
  for(const s of windows){
   // Every contiguous native window; plant the first one per independent solved record.
   for(let i=0;i+p.length<=s.p.length;i++)nativeScores.push(model.scoreStream(s.p.slice(i,i+p.length)).mean);
   const actual=s.p.slice(0,p.length),enc=action(actual,r.k,false).out,dec=action(enc,r.k,true).out;
   assert.deepEqual(dec,actual);plants.push({name:s.name,score:model.scoreStream(actual).mean,encryptedScore:model.scoreStream(enc).mean});
  }
  const negatives=[];let seed=0x35400000+r.n;
  for(let t=0;t<256;t++){
   const c=Array.from({length:p.length},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%29;});
   negatives.push(model.scoreStream(action(c,r.k,true).out).mean);
  }
  const rawScore=model.scoreStream(r.c).mean,decodedScore=model.scoreStream(p).mean;
  const seen=new Map();let k=r.k;
  while(!seen.has(k)){seen.set(k,seen.size);k=step(k);}
  result.push({...r,p,states,rawScore,decodedScore,decoded:model.spell(p),nativeWindows:nativeScores.length,nativeMin:Math.min(...nativeScores),nativeMax:Math.max(...nativeScores),plants,negativeMin:Math.min(...negatives),negativeMax:Math.max(...negatives),negativeAtLeastOriginal:negatives.filter(x=>x>=decodedScore).length,clockTransient:seen.get(k),clockPeriod:seen.size-seen.get(k)});
 }
 return {schema:"lp2-qroad-changing-pair-cipher-v1",results:result};
}
module.exports={experiment,paths};
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
