// Agent1: source-ranked glibc 2.15 TYPE_4 / keyskip1 gate.
// TYPE_4 is the 256-byte-state glibc random() family. This tests the same
// frozen 433 PGP-timestamp seeds and the existing one-skip GP29 receiver;
// no seed or language-model tuning is performed here.
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const gate=require("./lp2_glibc215_pgp_keyskip1_sft.cjs");
const N=12956,HOLD=512,WIDTH=64;
function read(p){return fs.readFileSync(path.resolve(__dirname,"..",p),"utf8");}
function rawRandom4(seed){
 let u=seed>>>0;if(!u)u=1;
 const s=new Uint32Array(63);s[0]=u;let word=u|0;
 for(let i=1;i<63;i++){
  const hi=Math.trunc(word/127773),lo=word%127773;
  word=16807*lo-2836*hi;if(word<0)word+=2147483647;s[i]=word>>>0;
 }
 let f=1,r=0;
 const next=()=>{const v=(s[f]+s[r])>>>0;s[f]=v;if(++f===63)f=0;if(++r===63)r=0;return v>>>1;};
 for(let i=0;i<630;i++)next();
 return next;
}
function key4(seed,len){
 const next=rawRandom4(seed),a=new Uint8Array(len),limit=Math.floor(2147483648/29)*29;
 for(let i=0;i<len;i++){let v;do{v=next();}while(v>=limit);a[i]=v%29;}
 return a;
}
function rnd(seed){let s=seed>>>0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};}
function stats(rows,field){
 const xs=rows.map(x=>x[field]).filter(Number.isFinite),mean=xs.reduce((a,b)=>a+b,0)/xs.length;
 const sd=Math.sqrt(xs.reduce((a,b)=>a+(b-mean)**2,0)/xs.length);
 return {n:xs.length,min:Math.min(...xs),max:Math.max(...xs),mean,sd};
}
function top(rows,field,n=20){
 return rows.slice().sort((a,b)=>b[field]-a[field]||a.seed-b.seed).slice(0,n)
  .map(x=>({rank:x.rank,seed:x.seed,seed32:x.seed32,score:x.score,prefixScore:x.prefixScore,holdScore:x.holdScore,skips:x.skips,prefixSkips:x.prefixSkips}));
}
function csv(rows){
 const cols=["rank","seed","seed32","score","prefixScore","holdScore","skips","prefixSkips"];
 return [cols.join(","),...rows.map(x=>cols.map(k=>x[k]).join(","))].join("\n")+"\n";
}
function main(){
 const corpus=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
 const seeds=JSON.parse(read("im-results/agent50-2667-pgp-seeds.json")).candidates;
 const C=corpus.pages.filter(x=>x.page<=55).flatMap(x=>x.indices);
 if(C.length!==N||C.slice(1).filter((x,i)=>x===C[i]).length!==86)throw Error("bad LP2 corpus");
 const gibran=read("resources/control/gibran_prophet_58585.txt");
 const emerson=read("resources/control/emerson_essays_2944.txt");
 const shakespeare=read("resources/control/shakespeare_first300k.txt");
 const L=gate.model([gate.convert(gibran,corpus.translit),gate.convert(emerson,corpus.translit)]);
 const P=gate.convert(shakespeare,corpus.translit).slice(0,N);
 if(P.length!==N)throw Error("short positive-control plaintext");
 const expected=[1533291934,1605677114,1546670659,1819191273,269690297,1983852152,95218321,463090098,1513966762,2091549312];
 const native=rawRandom4(123456789),actual=expected.map(()=>native());
 if(actual.some((x,i)=>x!==expected[i]))throw Error("glibc TYPE_4 native vector mismatch");
 const controlKey=key4(0x12345678,N*2+16),controlEnc=gate.plant(P,controlKey,0x31415926);
 const control=gate.beam(controlEnc.C,controlKey,L,{width:WIDTH,trace:true,hold:HOLD});
 const controlCorrect=control.P.reduce((s,x,i)=>s+(x===P[i]),0);
 const controlResult={n:P.length,trueSkips:controlEnc.sk,decodedSkips:control.skips,correct:controlCorrect,
  prefixCorrect:control.P.slice(0,N-HOLD).reduce((s,x,i)=>s+(x===P[i]),0),
  holdoutExact:control.P.slice(-HOLD).reduce((s,x,i)=>s+(x===P[N-HOLD+i]),0),
  score:control.score,prefixScore:control.prefixScore,holdScore:control.holdScore};
 const candidates=seeds.map(x=>({rank:x.rank,seed:x.seed,seed32:x.seed>>>0,
  ...gate.beam(C,key4(x.seed,N*2+16),L,{width:WIDTH,trace:false,hold:HOLD})}));
 const rng=rnd(0x76203519),used=new Set(seeds.map(x=>x.seed>>>0)),nullSeeds=[];
 while(nullSeeds.length<500){const seed=Math.floor(rng()*4294967296);if(!used.has(seed)){used.add(seed);nullSeeds.push(seed);}}
 const nulls=nullSeeds.map((seed,rank)=>({rank,seed,seed32:seed>>>0,
  ...gate.beam(C,key4(seed,N*2+16),L,{width:WIDTH,trace:false,hold:HOLD})}));
 const cp=stats(candidates,"prefixScore"),np=stats(nulls,"prefixScore");
 const ch=stats(candidates,"holdScore"),nh=stats(nulls,"holdScore");
 const cs=stats(candidates,"score"),ns=stats(nulls,"score");
 const threshold=np.mean+3.69*np.sd;
 const summary={
  experiment:"glibc-2.15 TYPE_4 source-ranked PGP seed / keyskip1 gate",
  parameters:{generator:"glibc random() TYPE_4",degree:63,separation:1,stateBytes:256,warmupDraws:630,
   reducer:"reject raw outputs >= floor(2^31/29)*29; then mod 29",
   receiver:"continuous offset 0; positive additive sign; at most one key-symbol skip per emitted rune",
   ciphertextRunes:C.length,adjacentRepeats:86,candidateSeeds:seeds.length,nullSeeds:nulls.length,width:WIDTH,holdoutRunes:HOLD},
  generatorSelfTest:{seed:123456789,expected,actual},
  positiveControl:controlResult,
  candidates:{prefix:cp,holdout:ch,full:cs,approximateFamilywisePrefixThreshold:threshold,
   maxMinusNullMax:cp.max-np.max,aboveThreshold:candidates.filter(x=>x.prefixScore>threshold).length,
   aboveNullMax:candidates.filter(x=>x.prefixScore>np.max).length,topByPrefix:top(candidates,"prefixScore",20),
   topByHoldout:top(candidates,"holdScore",10),topByFull:top(candidates,"score",10),
   skipCountRange:[Math.min(...candidates.map(x=>x.skips)),Math.max(...candidates.map(x=>x.skips))]},
  nulls:{prefix:np,holdout:nh,full:ns,topByPrefix:top(nulls,"prefixScore",10)},
  interpretation:"A positive requires a source-ranked seed to clear the frozen prefix/null gate and independently recover coherent withheld plaintext. Skip counts are descriptive path outputs, not independent evidence."
 };
 fs.writeFileSync(path.resolve(__dirname,"..","im-results/lp2-glibc215-type4-keyskip1-full-gate.json"),JSON.stringify(summary,null,2)+"\n");
 fs.writeFileSync(path.resolve(__dirname,"..","im-results/lp2-glibc215-type4-keyskip1-candidates.csv"),csv(candidates));
 fs.writeFileSync(path.resolve(__dirname,"..","im-results/lp2-glibc215-type4-keyskip1-nulls.csv"),csv(nulls));
 console.log(JSON.stringify(summary,null,2));
}
main();
