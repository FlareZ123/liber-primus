#!/usr/bin/env node
"use strict";

/*
 * Supplemental exact donor-bank scan for Director #3553.
 * The shared one-plaintext-predecessor 29x29 row-permutation family was
 * already conditionally excluded under native-word assumptions by Agent13's
 * all-key m=1 suffix-collision theorem and Agent27's #2371 assessment. This
 * script adds exhaustive contiguous-window coverage of the #3534 four-donor
 * register (including Latin Vulgate) and positive locator/holdout calibration;
 * it is not a new cipher-family discovery.
 */
const crypto=require("node:crypto");
const fs=require("node:fs");
const path=require("node:path");
const {FILES,input}=require("./lp2_prev2_ciph_exact_source_locator_sft.cjs");
const A=29;
const SOURCE_PINS={
 "resources/liber-primus/lp2-corpus.json":"054f2a0f780b7d46901acbe3d9bf4f0ac1801165",
 "resources/liber-primus/lp2-transcription.txt":"43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7",
 "resources/control/gibran_prophet_58585.txt":"df260a07d56bf5998d40a6360b6132c35c252d10",
 "resources/control/shakespeare_first300k.txt":"94c677ad9dd50771c6670e0c4e4dad9052b46d85",
 "resources/control/emerson_essays_2944.txt":"a92be8ba5b3511a003a22ba31523c14397aaa83a",
 "resources/control/latin-vulgate-gp-wholewords.txt":"fd15f9c814291e551c4b8b93337b4245a095ea85"
};
const PLANTS=[
 {source:"Gibran",offset:18000,seed:0x35530001},
 {source:"Shakespeare",offset:30000,seed:0x35530002},
 {source:"Emerson",offset:60000,seed:0x35530003},
 {source:"Latin Vulgate",offset:45000,seed:0x35530004}
];
function check(ok,msg){if(!ok)throw new Error(msg);}
function gitBlobSha(text){const b=Buffer.from(text,"utf8");return crypto.createHash("sha1").update("blob "+b.length+"\0","utf8").update(b).digest("hex");}
function makeScope(data){
 const cipher=Uint8Array.from(data.cipher),repeatMask=new Uint8Array(data.N),events=[];let repeats=0;
 for(const s of data.spans)for(let i=s.a+1;i<s.b;i++){if(cipher[i]===cipher[i-1]){repeatMask[i]=1;repeats++;}else events.push(i);}
 check(cipher.length===12956,"rune count");check(data.spans.length===55,"page count");check(repeats===86,"repeat count");check(events.length===12815,"event count");
 return {cipher,repeatMask,events,repeats,pageStarts:data.spans.length};
}
function newWork(){return {stamp:0,fs:new Uint32Array(A*A),is:new Uint32Array(A*A),fv:new Int8Array(A*A),iv:new Int8Array(A*A)};}
function fastCompatible(tape,start,cipher,events,w){
 const stamp=++w.stamp;
 for(let k=0;k<events.length;k++){const i=events[k],r=tape[start+i-1],p=tape[start+i],o=cipher[i],x=r*A+p,y=r*A+o;
  if(w.fs[x]===stamp){if(w.fv[x]!==o)return {ok:false,checks:k+1};}else{w.fs[x]=stamp;w.fv[x]=o;}
  if(w.is[y]===stamp){if(w.iv[y]!==p)return {ok:false,checks:k+1};}else{w.is[y]=stamp;w.iv[y]=p;}
 }
 return {ok:true,checks:events.length};
}
function naiveCompatible(tape,start,cipher,events){
 const f=new Map(),inv=new Map();
 for(const i of events){const r=tape[start+i-1],p=tape[start+i],o=cipher[i],x=r*A+p,y=r*A+o;
  if(f.has(x)&&f.get(x)!==o)return false;if(inv.has(y)&&inv.get(y)!==p)return false;f.set(x,o);inv.set(y,p);
 }
 return true;
}
function rng(seed){return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
function testCore(){
 const rand=rng(0x3553cafe);let n=0;
 for(let t=0;t<128;t++){const p=Uint8Array.from({length:90},()=>rand()%A),c=Uint8Array.from({length:90},()=>rand()%A),e=Array.from({length:70},(_,i)=>i+1);
  for(let s=0;s<10;s++){check(fastCompatible(p,s,c,e,newWork()).ok===naiveCompatible(p,s,c,e),"fast/naive regression");n++;}
 }
 return n;
}
function scan(refs,cipher,events){
 const w=newWork(),bySource=[];
 for(const ref of refs){const windows=ref.tape.length-cipher.length+1;let hits=0,checks=0;const examples=[];
  for(let start=0;start<windows;start++){const z=fastCompatible(ref.tape,start,cipher,events,w);checks+=z.checks;if(z.ok){hits++;if(examples.length<10)examples.push(start);}}
  bySource.push({source:ref.name,windows,hits,examples,avgChecksPerWindow:checks/windows});
 }
 return {bySource,totalWindows:bySource.reduce((a,x)=>a+x.windows,0),totalHits:bySource.reduce((a,x)=>a+x.hits,0)};
}
function plant(data,ref,offset,seed,scope){
 const plain=ref.tape.slice(offset,offset+data.N),rand=rng(seed);
 const rows=Array.from({length:A},()=>{const a=Array.from({length:A},(_,i)=>i);for(let j=A-1;j>0;j--){const k=rand()%(j+1);[a[j],a[k]]=[a[k],a[j]];}return Uint8Array.from(a);});
 const cipher=new Uint8Array(data.N);
 for(const s of data.spans){cipher[s.a]=(plain[s.a]+7)%A;for(let i=s.a+1;i<s.b;i++)cipher[i]=scope.repeatMask[i]?cipher[i-1]:rows[plain[i-1]][plain[i]];}
 return {plain,cipher};
}
function log2Fact(n){let z=0;for(let i=2;i<=n;i++)z+=Math.log2(i);return z;}
function mapStats(p,c,positions){
 const f=new Int8Array(A*A).fill(-1),inv=new Int8Array(A*A).fill(-1),m=new Uint8Array(A);
 for(const i of positions){const r=p[i-1],x=r*A+p[i],y=r*A+c[i];check(f[x]<0||f[x]===c[i],"forward chart conflict");check(inv[y]<0||inv[y]===p[i],"inverse chart conflict");if(f[x]<0){f[x]=c[i];inv[y]=p[i];m[r]++;}}
 return {f,inv,m,cellsKnown:Array.from(m).reduce((a,b)=>a+b,0),rowsVisited:m.filter(x=>x>0).length,ambiguityBits:Array.from(m).reduce((a,x)=>a+log2Fact(A-x),0)};
}
function trainingAndHoldout(data,p,c,scope){
 const train=[],held=[],cuts=[];
 for(const s of data.spans){const cut=s.a+Math.floor(.8*(s.b-s.a));cuts.push({s,cut});for(let i=s.a+1;i<s.b;i++)if(!scope.repeatMask[i])(i<cut?train:held).push(i);}
 const tm=mapStats(p,c,train),fm=mapStats(p,c,scope.events);let known=0,forced=0,ambiguous=0,wrong=0;
 for(const i of held){const r=p[i-1],o=c[i],y=r*A+o;if(tm.inv[y]>=0){known++;if(tm.inv[y]!==p[i])wrong++;}else if(tm.m[r]===A-1){let mi=-1,mo=-1;for(let z=0;z<A;z++){if(tm.f[r*A+z]<0)mi=z;if(tm.inv[r*A+z]<0)mo=z;}if(mi>=0&&mo===o){forced++;if(mi!==p[i])wrong++;}else ambiguous++;}else ambiguous++;}
 check(known+forced+ambiguous===held.length,"held accounting");check(wrong===0,"oracle-state error");
 let causal=0,complete=0,stopped=0;
 for(const {s,cut} of cuts){let heldCount=0;for(let i=cut;i<s.b;i++)if(!scope.repeatMask[i])heldCount++;let prev=p[cut-1],decoded=0,stop=false;
  for(let i=cut;i<s.b;i++){if(scope.repeatMask[i]){stop=true;break;}const r=prev,o=c[i],y=r*A+o;let next=tm.inv[y];
   if(next<0&&tm.m[r]===A-1){let mi=-1,mo=-1;for(let z=0;z<A;z++){if(tm.f[r*A+z]<0)mi=z;if(tm.inv[r*A+z]<0)mo=z;}if(mi>=0&&mo===o)next=mi;}
   if(next<0){stop=true;break;}check(next===p[i],"causal held error");prev=next;decoded++;causal++;
  }
  if(decoded===heldCount)complete++;else stopped++;
 }
 return {trainEvents:train.length,heldEvents:held.length,trainChart:{cellsKnown:tm.cellsKnown,rowsVisited:tm.rowsVisited,ambiguityBits:tm.ambiguityBits},fullChart:{cellsKnown:fm.cellsKnown,rowsVisited:fm.rowsVisited,ambiguityBits:fm.ambiguityBits},oracleStateHeld:{known,forced,ambiguous,wrong},causalHeld:{decoded:causal,pagesComplete:complete,pagesStopped:stopped}};
}
function run(data){
 const scope=makeScope(data),regressionComparisons=testCore(),original=scan(data.refs,scope.cipher,scope.events);
 check(original.totalHits===0,"original unexpectedly matched a pinned donor");
 const positivePlants=[];
 for(const item of PLANTS){const ref=data.refs.find(x=>x.name===item.source);check(ref,"missing plant source");const planted=plant(data,ref,item.offset,item.seed,scope),locator=scan(data.refs,planted.cipher,scope.events),own=locator.bySource.find(x=>x.source===item.source);
  check(locator.totalHits===1&&own&&own.hits===1&&own.examples[0]===item.offset,"plant not uniquely located");
  const training=trainingAndHoldout(data,planted.plain,planted.cipher,scope);check(training.causalHeld.decoded>0,"causal decoder recovered nothing");
  positivePlants.push({source:item.source,offset:item.offset,seed:item.seed,locator,training});
 }
 return {schemaVersion:"lp2-prev-plain-symbol-chart-locator-v1",sourcePins:SOURCE_PINS,scope:{cipherRunes:scope.cipher.length,runeBearingPages:scope.pageStarts,freePageInitials:scope.pageStarts,repeatExceptions:scope.repeats,ordinaryEvents:scope.events.length,sourceWindows:original.totalWindows},regressionComparisons,original,positivePlants};
}
module.exports={SOURCE_PINS,makeScope,fastCompatible,naiveCompatible,testCore,scan,plant,mapStats,trainingAndHoldout,run};
if(require.main===module){
 const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8");
 for(const [file,expected] of Object.entries(SOURCE_PINS))check(gitBlobSha(read(file))===expected,"source pin mismatch: "+file);
 const corpus=JSON.parse(read("resources/liber-primus/lp2-corpus.json")),transcription=read("resources/liber-primus/lp2-transcription.txt"),raw=FILES.map(x=>read(x[1]));
 process.stdout.write(JSON.stringify(run(input(corpus,transcription,raw)),null,2)+"\n");
}
