"use strict";

/**
 * Execute the frozen p47 q-layer PRODUCT direction cycle as an additive
 * key schedule, rather than repeating the original K-row alone.
 * No fitted phases, row order, orientation, sign per coordinate or keys.
 * Run: node sims/lp2_p47_qcycle_key_receiver_sft.cjs
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildCleanNativeTrigram } = require("./lp2_agent15_clean_lp1_trigram.cjs");
const root = path.resolve(__dirname, "..");
const read = p => fs.readFileSync(path.join(root,p),"utf8");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const solved = JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const model = buildCleanNativeTrigram({corpus,referenceText:read("resources/liber-primus/lp1-plaintext-reference.txt")});
const runeIndex = new Map(corpus.runes.map((r,i)=>[r,i]));
const getPage = p => corpus.pages.find(x=>x.page===p).indices;
const mod = x => ((x%29)+29)%29;
const asNative = name => [...solved.sections.find(x=>x.name===name).source_text].map(x=>runeIndex.get(x)).filter(x=>x!==undefined);
const native = [asNative("p56_an_end"),asNative("p57_parable")];
assert.deepEqual(native.map(x=>x.length),[85,95]);
assert.deepEqual(native[1],getPage(57));
const rect = getPage(47).slice(38,212);
assert.equal(rect.length,174);
const rows = Array.from({length:29},(_,r)=>rect.slice(6*r+1,6*r+5));
const product = row => row.reduce((p,x)=>mod(p*x),1);
const sum = row => mod(row.reduce((a,b)=>a+b,0));
const cycle = [2];
while(product(rows[cycle[cycle.length-1]])!==cycle[0]){
  const next=product(rows[cycle[cycle.length-1]]);
  assert(!cycle.includes(next));
  cycle.push(next);
}
assert.deepEqual(cycle,[2,13,7]);
assert.deepEqual(cycle.map(r=>sum(rows[r])),[7,2,24]);

/** @param {number[]} plain @param {number[]} key @param {number} sign @param {boolean} hold */
function encrypt(plain,key,sign,hold){
  let i=0;
  return plain.map(p=>hold&&p===0?0:mod(p-sign*key[i++%key.length]));
}

/**
 * Exact dynamic program: state is key phase and the last two plaintext
 * symbols, sufficient for the trigram objective. Counts all legal paths.
 * @param {number[]} cipher @param {number[]} key @param {number} sign
 */
function heldInverse(cipher,key,sign){
  let states=new Map([["0,-1,-1",{phase:0,a:-1,b:-1,score:0,plain:[],count:1n}]]);
  for(let i=0;i<cipher.length;i++){
    const c=cipher[i],next=new Map();
    for(const st of states.values()){
      const emit=(p,phase)=>{
        const score=st.score+(i>=2?model.scoreStream([st.a,st.b,p]).mean:0);
        const id=[phase,st.b,p].join(",");
        const old=next.get(id);
        const count=(old?.count??0n)+st.count;
        if(!old||score>old.score)next.set(id,{phase,a:st.b,b:p,score,plain:st.plain.concat(p),count});
        else old.count=count;
      };
      if(c===0)emit(0,st.phase);
      const p=mod(c+sign*key[st.phase]);
      if(p!==0)emit(p,(st.phase+1)%key.length);
    }
    states=next;
    if(!states.size)return {count:"0",firstImpossibleRune:i};
  }
  const values=[...states.values()];
  const best=values.reduce((a,b)=>a.score>=b.score?a:b);
  const count=values.reduce((n,v)=>n+v.count,0n);
  assert.deepEqual(encrypt(best.plain,key,sign,true),cipher);
  return {count:String(count),mean:best.score/(cipher.length-2),plain:best.plain};
}

/** @param {number[]} key @param {number[]} cipher @param {number} sign */
function decode(key,cipher,sign){
  const ordinary=cipher.map((c,i)=>mod(c+sign*key[i%key.length]));
  assert.deepEqual(encrypt(ordinary,key,sign,false),cipher);
  return {ordinary:{mean:model.scoreStream(ordinary).mean,plain:ordinary},held:heldInverse(cipher,key,sign)};
}

// Authentic p56 control: original plaintext and original ciphertext, known
// prime-minus-one encryption, with transparent F and consuming-prime clock.
const primes=[];
for(let x=2;primes.length<85;x++)if(primes.every(p=>p*p>x||x%p!==0))primes.push(x);
const phi=primes.map(p=>mod(p-1));
assert.deepEqual(encrypt(native[0],phi,-1,true),getPage(56));
const p56=heldInverse(getPage(56),phi,-1);
assert(p56.count!=="0");

const trans=read("resources/liber-primus/lp2-transcription.txt").replace(/\r/g,"");
const lines=trans.split(/^\s*%\s*$/m)[13].split("/").map(s=>[...s].map(x=>runeIndex.get(x)).filter(x=>x!==undefined)).filter(a=>a.length);
assert.deepEqual(lines.map(x=>x.length),[24,21,23,23,22,23,22,25,21,22,22,24]);
const receivers=[
  {id:"p2-full",start:2,cipher:getPage(2)},
  {id:"p13-full",start:13,cipher:getPage(13)},
  {id:"p13-line3",start:13,cipher:lines[2]},
  {id:"p7-full",start:7,cipher:getPage(7)},
  {id:"p7-black",start:7,cipher:getPage(7).slice(0,194)},
  {id:"p2-p13-p7-continuous",start:2,cipher:cycle.flatMap(getPage)},
];
assert.deepEqual(receivers.map(x=>x.cipher.length),[201,272,23,208,194,681]);

/** @param {number} start @param {"raw"|"sum"} emission */
function makeKey(start,emission){
  const phase=cycle.indexOf(start);
  const order=cycle.slice(phase).concat(cycle.slice(0,phase));
  return emission==="raw"?order.flatMap(r=>rows[r]):order.map(r=>sum(rows[r]));
}
const accuracy=(a,b)=>a.filter((v,i)=>v===b[i]).length;
const controls=[];
const results=[];
for(const emission of ["raw","sum"]){
  for(const sign of [-1,1]){
    for(const r of receivers){
      const key=makeKey(r.start,emission);
      const d=decode(key,r.cipher,sign);
      results.push({receiver:r.id,emission,sign,key,rawMean:model.scoreStream(r.cipher).mean,...d});
    }
    const key=makeKey(2,emission);
    for(const plain of native){
      const d=decode(key,encrypt(plain,key,sign,false),sign);
      assert.deepEqual(d.ordinary.plain,plain);
      const f=heldInverse(encrypt(plain,key,sign,true),key,sign);
      assert(f.count!=="0");
      assert(f.mean>=model.scoreStream(plain).mean-1e-12);
      controls.push({emission,sign,length:plain.length,mean:model.scoreStream(plain).mean,heldCount:f.count,heldAccuracy:accuracy(plain,f.plain),heldMean:f.mean});
    }
  }
}
console.log(JSON.stringify({
  cycle,rows:cycle.map(r=>rows[r]),nativeMeans:native.map(a=>model.scoreStream(a).mean),
  p56:{count:p56.count,accuracy:accuracy(p56.plain,native[0]),length:native[0].length},
  controls,results
},null,2));
