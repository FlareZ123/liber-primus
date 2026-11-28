"use strict";

/**
 * Literal recursive SHED clock: 6 -> 4 -> 2 -> 6, PRODUCT directs the
 * row, SUM is the frozen additive emission. No learned target phases.
 * Also charge arbitrary secret bijections indexed by (layer,row).
 * Run: node sims/lp2_p47_layered_shed_clock_sft.cjs
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {buildCleanNativeTrigram} = require("./lp2_agent15_clean_lp1_trigram.cjs");
const root = path.resolve(__dirname,"..");
const read = p => fs.readFileSync(path.join(root,p),"utf8");
const corpus = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const native = JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json"));
const model = buildCleanNativeTrigram({corpus,referenceText:read("resources/liber-primus/lp1-plaintext-reference.txt")});
const mod = x => ((x%29)+29)%29;
const page = n => corpus.pages.find(p=>p.page===n).indices;
const rect = page(47).slice(38,212);
assert.equal(rect.length,174);
const rows = Array.from({length:29},(_,i)=>rect.slice(6*i,6*i+6));
const next=[], shift=[];
for(let d=0;d<3;d++)for(let r=0;r<29;r++){
  const a=rows[r].slice(d,6-d);
  next.push(29*((d+1)%3)+a.reduce((p,x)=>p*x%29,1));
  shift.push(a.reduce((p,x)=>(p+x)%29,0));
}

/** @param {number} start */
function orbit(start){
  const seen=new Map(), trace=[];
  let s=start;
  while(!seen.has(s)){seen.set(s,trace.length);trace.push(s);s=next[s];}
  return {trace,transient:seen.get(s),period:trace.length-seen.get(s)};
}
const initial=2, sourceOrbit=orbit(initial);
assert.deepEqual(sourceOrbit,{trace:[2,52,84,7,35,85,0],transient:4,period:3});
assert.deepEqual(sourceOrbit.trace.map(s=>shift[s]),[3,17,14,20,3,2,26]);

/** @param {number[]} p @param {number} start @param {number} sign @param {boolean} hold */
function encrypt(p,start,sign,hold){
  let s=start;
  return p.map(x=>{
    if(hold&&x===0)return 0;
    const y=mod(x-sign*shift[s]);s=next[s];return y;
  });
}
/** @param {number[]} c @param {number} start @param {number} sign */
function ordinary(c,start,sign){
  let s=start;
  const p=c.map(x=>{const y=mod(x+sign*shift[s]);s=next[s];return y;});
  assert.deepEqual(encrypt(p,start,sign,false),c);
  return p;
}
/** Exact F-transparent inverse; no phase reset. @param {number[]} c @param {number} start @param {number} sign */
function held(c,start,sign){
  let states=new Map([[start,{s:start,a:-1,b:-1,count:1n,score:0,prev:null,p:-1}]]);
  for(let i=0;i<c.length;i++){
    const dst=new Map();
    for(const v of states.values()){
      const emit=(p,s)=>{
        const score=v.score+(i>=2?model.scoreStream([v.a,v.b,p]).mean:0);
        const id=29*29*s+29*(v.b+1)+p+1;
        const old=dst.get(id);
        const count=(old?.count??0n)+v.count;
        if(!old||score>old.score)dst.set(id,{s,a:v.b,b:p,count,score,prev:v,p});
        else old.count=count;
      };
      if(c[i]===0)emit(0,v.s);
      const p=mod(c[i]+sign*shift[v.s]);
      if(p!==0)emit(p,next[v.s]);
    }
    states=dst;
    if(!states.size)return {paths:"0",firstImpossible:i};
  }
  const vals=[...states.values()];
  let best=vals.reduce((a,b)=>a.score>=b.score?a:b);
  const paths=vals.reduce((a,b)=>a+b.count,0n).toString(), plain=[];
  while(best.prev!==null){plain.push(best.p);best=best.prev;}
  plain.reverse();
  assert.deepEqual(encrypt(plain,start,sign,true),c);
  return {paths,plain,mean:model.scoreStream(plain).mean};
}
/** @param {number[]} a */
function stats(a){
  const h=Array(29).fill(0);
  for(const x of a)h[x]++;
  return {mode:Math.max(...h),pairs:h.reduce((v,n)=>v+n*(n-1),0)};
}
/**
 * Exact maximal mode and collision numerator over independent arbitrary
 * GP29 permutations per state. Sort each histogram descending and align.
 * @param {number[]} c @param {number} start
 */
function stateBound(c,start){
  const h=Array.from({length:87},()=>Array(29).fill(0));
  let s=start;
  for(const x of c){h[s][x]++;s=next[s];}
  const aligned=Array(29).fill(0);
  for(const row of h){
    row.sort((a,b)=>b-a);
    for(let j=0;j<29;j++)aligned[j]+=row[j];
  }
  return {mode:aligned[0],pairs:aligned.reduce((v,n)=>v+n*(n-1),0)};
}
/**
 * All-secret phase-3 modal bound with arbitrary literal F interruptions.
 * For a fixed nonzero plaintext label, each phase has one fixed ciphertext
 * image. Enumerate all 29^3 image triples, including repeated images.
 * Compress nonzero runs; at each zero allow hold or consume. Ignore the
 * omitted output of the rest of the chart, making this a relaxation.
 * Any starting phase allowed. A literal plaintext F count is at most the
 * number of ciphertext zeroes.
 * @param {number[]} cipher
 */
function maxModalF3(cipher){
  const blocks=[];let hist=Array.from({length:3},()=>Array(29).fill(0)),n=0,zeros=0;
  for(const x of cipher){
    if(x===0){blocks.push({hist,rem:n%3,zero:true});hist=Array.from({length:3},()=>Array(29).fill(0));n=0;zeros++;}
    else{hist[n%3][x]++;n++;}
  }
  blocks.push({hist,rem:n%3,zero:false});
  let max=-1,best=null;
  for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let c=0;c<29;c++){
    let s0=0,s1=0,s2=0;
    for(const {hist:h,rem,zero} of blocks){
      let t0=s0+h[0][a]+h[1][b]+h[2][c];
      let t1=s1+h[0][b]+h[1][c]+h[2][a];
      let t2=s2+h[0][c]+h[1][a]+h[2][b];
      if(rem===1)[t0,t1,t2]=[t2,t0,t1];
      if(rem===2)[t0,t1,t2]=[t1,t2,t0];
      if(zero){
        s0=Math.max(t0,t2+Number(c===0));
        s1=Math.max(t1,t0+Number(a===0));
        s2=Math.max(t2,t1+Number(b===0));
      }else{s0=t0;s1=t1;s2=t2;}
    }
    const value=Math.max(s0,s1,s2);
    if(value>max){max=value;best=[a,b,c];}
  }
  return {nonF:max,zeros,best};
}
/** Slow independent oracle for the small test. @param {number[]} c */
function bruteSmall(c){
  let best=0;
  for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let d=0;d<29;d++){
    const key=[a,b,d];
    const walk=(i,s,n)=>{
      if(i===c.length){best=Math.max(best,n);return;}
      if(c[i]===0)walk(i+1,s,n);
      walk(i+1,(s+1)%3,n+Number(c[i]===key[s]));
    };
    for(let s=0;s<3;s++)walk(0,s,0);
  }
  return best;
}
assert.equal(maxModalF3([0,7,7,0,2,0,7,4]).nonF,bruteSmall([0,7,7,0,2,0,7,4]));
assert.equal(maxModalF3([1,2,3,1,2,3]).nonF,6);
const alphabet=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
/** @param {string} text */
function encode(text){
  const out=[];
  for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
    for(let i=0;i<w.length;){
      if(w.startsWith("ING",i)){out.push(21);i+=3;}
      else if(w.startsWith("IO",i)){out.push(27);i+=2;}
      else{const t=alphabet.find(x=>w.startsWith(x.s,i));assert(t);out.push(t.i);i+=t.s.length;}
    }
  }
  return out;
}
/** Exact minimum over every contiguous window of the given donor tape. @param {number[]} a @param {number} n */
function minWindows(a,n){
  if(a.length<n)return null;
  const h=Array(29).fill(0);
  for(let i=0;i<n;i++)h[a[i]]++;
  let pairs=h.reduce((v,x)=>v+x*(x-1),0),minPairs=pairs,minMode=Math.max(...h);
  for(let i=n;i<a.length;i++){
    const x=a[i-n],y=a[i];
    if(x!==y){pairs-=2*(h[x]-1);h[x]--;pairs+=2*h[y];h[y]++;}
    minPairs=Math.min(minPairs,pairs);minMode=Math.min(minMode,Math.max(...h));
  }
  return {windows:a.length-n+1,minMode,minPairs};
}
const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
const solved=native.sections.map(x=>({name:x.name,p:[...x.source_text].map(r=>runeIndex.get(r)).filter(x=>x!==undefined)}));
const p56=solved.find(x=>x.name==="p56_an_end").p,p57=solved.find(x=>x.name==="p57_parable").p;
assert.deepEqual([p56.length,p57.length],[85,95]);
assert.deepEqual(p57,page(57));
const primes=[];
for(let i=2;primes.length<85;i++)if(primes.every(p=>p*p>i||i%p!==0))primes.push(i);
let cursor=0;
assert.deepEqual(p56.map(x=>x===0?0:mod(x+primes[cursor++]-1)),page(56));
const controls=[];
for(const p of [p56,p57])for(const sign of [-1,1]){
  const ordinaryCipher=encrypt(p,initial,sign,false), fCipher=encrypt(p,initial,sign,true);
  assert.deepEqual(ordinary(ordinaryCipher,initial,sign),p);
  const f=held(fCipher,initial,sign);assert.notEqual(f.paths,"0");
  assert(f.mean>=model.scoreStream(p).mean-1e-12);
  const bound=stateBound(ordinaryCipher,initial),actual=stats(p);
  assert(bound.mode>=actual.mode&&bound.pairs>=actual.pairs);
  const fBound=maxModalF3(fCipher);
  assert(Math.max(fBound.zeros,fBound.nonF+sourceOrbit.transient)>=actual.mode);
  controls.push({length:p.length,sign,truthMean:model.scoreStream(p).mean,paths:f.paths,accuracy:f.plain.filter((x,i)=>x===p[i]).length,ordinaryBound:bound,actual,fBound});
}
const donors=["shakespeare_first300k.txt","gibran_prophet_58585.txt","emerson_essays_2944.txt"].map(name=>({name,p:encode(read("resources/control/"+name))}));
const machineRoute=sourceOrbit.trace.map(s=>s%29);
assert.deepEqual(machineRoute,[2,23,26,7,6,27,0]);
const scopes=[
  {name:"old-q-route",c:[2,13,7].flatMap(page)},
  {name:"new-layered-route",c:machineRoute.flatMap(page)},
  {name:"all-unknown",c:Array.from({length:56},(_,i)=>i).flatMap(page)}
];
assert.equal(scopes[2].c.length,12956);
const results=[];
for(const {name,c} of scopes){
  const fixed=[];
  for(const sign of [-1,1]){
    const p=ordinary(c,initial,sign),h=held(c,initial,sign);
    fixed.push({sign,mean:model.scoreStream(p).mean,...stats(p),prefix:model.spell(p.slice(0,80)),held:{...h,plain:h.plain?model.spell(h.plain.slice(0,80)):undefined}});
  }
  const bounds=Array.from({length:87},(_,s)=>({s,...stateBound(c,s)}));
  const allMode=bounds.reduce((a,b)=>a.mode>=b.mode?a:b),allPairs=bounds.reduce((a,b)=>a.pairs>=b.pairs?a:b);
  const f=maxModalF3(c);
  const nativeWindows=donors.concat(solved).map(x=>({name:x.name,length:x.p.length,...minWindows(x.p,c.length)})).filter(x=>x.windows);
  results.push({name,length:c.length,raw:stats(c),fixed,sourceOrdinary:bounds[initial],allMode,allPairs,sourceF:{...f,transientAllowance:sourceOrbit.transient,modeBound:Math.max(f.zeros,f.nonF+sourceOrbit.transient)},nativeWindows});
}
const hist={};
for(let i=0;i<87;i++){const o=orbit(i),key=o.transient+":"+o.period;hist[key]=(hist[key]||0)+1;}

/**
 * Exact relaxed maximum hits in any three chosen phases of a 9-cycle,
 * over all 29^3 fixed images and every literal-F branch. The other six
 * phases still advance normally but earn zero hits.
 * @param {number[]} cipher @param {number[]} subset
 */
function maxSubset9(cipher,subset){
  const q=9, blocks=[];
  let h=new Int32Array(q*29),n=0,zeros=0;
  for(const x of cipher){
    if(x===0){blocks.push([h,n%q,true]);h=new Int32Array(q*29);n=0;zeros++;}
    else{h[(n%q)*29+x]++;n++;}
  }
  blocks.push([h,n%q,false]);
  const off=Array.from({length:q},(_,s)=>subset.map(k=>29*((k-s+q)%q)));
  const sel=new Int32Array(q).fill(-1);
  subset.forEach((v,i)=>{sel[v]=i;});
  const k=new Int32Array(3),d=new Int32Array(q),t=new Int32Array(q);
  let best=-1,keyBest;
  for(let code=0;code<29**3;code++){
    let num=code;
    for(let j=0;j<3;j++){k[j]=num%29;num=Math.floor(num/29);}
    d.fill(0);
    for(const [hist,rem,zero] of blocks){
      for(let s=0;s<q;s++){
        t[(s+rem)%q]=d[s]+hist[off[s][0]+k[0]]+hist[off[s][1]+k[1]]+hist[off[s][2]+k[2]];
      }
      if(zero){
        for(let s=0;s<q;s++){
          const p=(s+q-1)%q;
          d[s]=Math.max(t[s],t[p]+Number(sel[p]>=0&&k[sel[p]]===0));
        }
      }else d.set(t);
    }
    for(let s=0;s<q;s++)if(d[s]>best){best=d[s];keyBest=[...k];}
  }
  return {best,keyBest,zeros};
}
/**
 * Independent slow enumerator for the small 9-state F-branch control.
 * @param {number[]} c @param {number[]} subset
 */
function bruteSubset9(c,subset){
  const pos=new Map(subset.map((v,i)=>[v,i]));
  let best=0;
  for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let d=0;d<29;d++){
    const k=[a,b,d];
    const walk=(i,s,n)=>{
      if(i===c.length){best=Math.max(best,n);return;}
      if(c[i]===0)walk(i+1,s,n);
      walk(i+1,(s+1)%9,n+Number(pos.has(s)&&k[pos.get(s)]===c[i]));
    };
    for(let s=0;s<9;s++)walk(0,s,0);
  }
  return best;
}
const tiny=[0,7,7,0,2,0,7,4];
for(const sub of [[0,1,2],[0,3,6]])assert.equal(maxSubset9(tiny,sub).best,bruteSubset9(tiny,sub));
const maxTransient={3:0,9:0};
for(let s=0;s<87;s++){
  const o=orbit(s);
  assert(o.period===3||o.period===9);
  maxTransient[o.period]=Math.max(maxTransient[o.period],o.transient);
}
assert.deepEqual(maxTransient,{3:7,9:8});
/**
 * The three rotations of either subset partition the nine phases.
 * Each group has the same maximum because start phase is free.
 * Thus total hits <= 3 * min(two maxima), plus transient allowance.
 * @param {number[]} c
 */
function allFBound(c){
  const f3=maxModalF3(c),contiguous=maxSubset9(c,[0,1,2]),interleaved=maxSubset9(c,[0,3,6]);
  const mode3=Math.max(f3.zeros,f3.nonF+maxTransient[3]);
  const mode9=Math.max(f3.zeros,3*Math.min(contiguous.best,interleaved.best)+maxTransient[9]);
  return {period3:mode3,period9:mode9,modeBound:Math.max(mode3,mode9),contiguous,interleaved};
}
const seed9=Array.from({length:87},(_,s)=>s).find(s=>orbit(s).period===9);
const planted9=encrypt(p57,seed9,1,true),p9=held(planted9,seed9,1);
assert.notEqual(p9.paths,"0");
assert(p9.mean>=model.scoreStream(p57).mean-1e-12);
const plantBound=allFBound(planted9);
assert(plantBound.modeBound>=stats(p57).mode);
for(let j=0;j<results.length;j++)results[j].allF=allFBound(scopes[j].c);
console.log(JSON.stringify({sourceOrbit,machineRoute,orbitHistogram:hist,maxTransient,controls,period9Control:{seed:seed9,paths:p9.paths,accuracy:p9.plain.filter((x,i)=>x===p57[i]).length,plantBound},results},null,2));
