"use strict";
/**
 * Seed-free saturation lower bound for causal capped accepted-plaintext feedback.
 * No original ciphertext values enter the bound. Only compare observed repeats.
 */
const mod=(a,m)=>((a%m)+m)%m;
const ok=(a,b)=>{if(!a)throw Error(b)};
/** @param {number[]} P @param {number} W @param {number} m */
function build(P,W,m=29){
 const N=P.length, nf=[],pos=[],count=new Int32Array(N+1),qp=new Int32Array(N+1),ff=new Int32Array(N+1);
 let prev=0;
 for(let i=0;i<N;i++){
  const p=P[i],c=p===0?0:mod(p+(nf.length?nf[nf.length-1]:0),m);
  qp[i+1]=qp[i]+(i>0&&prev===c?1:0);
  ff[i+1]=ff[i]+(i>0&&p===0&&P[i-1]===0?1:0);
  prev=c;if(p!==0){nf.push(p);pos.push(i);}count[i+1]=nf.length;
 }
 const latest=new Int32Array(N+1),minadj=new Int32Array(N+1);
 latest.fill(N+1);
 let ns=new Int32Array(W+1),na=new Int32Array(W+1),cs=new Int32Array(W+1),ca=new Int32Array(W+1);
 ns.fill(N+1);ns[1]=N;na[1]=-qp[N];
 if(W===1){latest[N]=N;minadj[N]=-qp[N]}
 for(let i=N-1;i>=0;i--){
  const t=count[i];if(t<W+1)break;
  cs[1]=i;ca[1]=-qp[i];
  let worst=i,best=ca[1];
  for(let d=2;d<=W;d++){
   // The last accepted key used p[t-1-d]. Any intervening F prints 0.
   const previous=P[i-1]===0?0:mod(nf[t-1]+nf[t-1-d],m);
   let after=d,c=0;
   if(P[i]!==0){
    c=mod(P[i]+nf[t-after],m);
    while(c===previous&&after>1){after--;c=mod(P[i]+nf[t-after],m)}
   }
   cs[d]=ns[after];
   ca[d]=cs[d]===N+1?0:na[after]+(c===previous?1:0);
   if(cs[d]>worst)worst=cs[d];
   if(cs[d]!==N+1&&ca[d]<best)best=ca[d];
  }
  latest[i]=worst;minadj[i]=best;
  [ns,cs]=[cs,ns];[na,ca]=[ca,na];
 }
 /** @param {number} a @param {number} b */
 function query(a,b){
  ok(0<=a&&a<b&&b<=N,"interval");
  const unavoidable=ff[b]-ff[a+1]; // no charge across reset
  const j=count[a]+W;
  if(j>=pos.length||pos[j]>=b)return {lower:unavoidable,allSaturated:false,known:null,latest:null};
  const i=pos[j]+1, sat=latest[i];
  if(sat>b)return {lower:unavoidable,allSaturated:false,known:i,latest:sat};
  // Exact relaxed minimum after the prefix; charge only F-F in discarded prefix.
  const lower=qp[b]+minadj[i]+ff[i]-ff[a+1];
  ok(lower>=unavoidable,"lower bound should include every F-F repeat");
  return {lower,allSaturated:true,known:i,latest:sat};
 }
 return {query,latest,minadj,count,pos,nf,qp,ff};
}
/** Direct sender, independent of the DP. */
function encrypt(P,seed,m=29,prior=null){
 const q=seed.slice(),C=[];let prev=prior;
 for(const p of P){
  if(p===0){C.push(0);prev=0;continue}
  let c=mod(p+q[0],m);
  while(c===prev&&q.length>1){q.shift();c=mod(p+q[0],m)}
  q.shift();q.push(p);C.push(c);prev=c;
 }
 return C;
}
function repeats(C){return C.reduce((s,c,i)=>s+(i>0&&c===C[i-1]?1:0),0)}
function* tuples(m,w,s=[]){if(!w){yield s;return}for(let i=0;i<m;i++)yield*tuples(m,w-1,s.concat(i))}
function check(){
 let state=3301,checks=0,exactChecks=0,seedTrials=0,fullySaturated=0;
 const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state};
 // Use long enough sequences to see saturation; exhaust all seeds at widths 1..W.
 for(let trial=0;trial<80;trial++){
  const m=trial%2?5:3,W=1+trial%3;
  const P=Array.from({length:36+trial%17},()=>rng()%m),d=build(P,W,m);
  for(let a=0;a<5;a++){
   const b=P.length-(a%3),v=d.query(a,b),segment=P.slice(a,b);
   let trueMin=Infinity;
   for(let w=1;w<=W;w++)for(const seed of tuples(m,w)){
    const c=encrypt(segment,seed,m);trueMin=Math.min(trueMin,repeats(c));seedTrials++;
   }
   ok(v.lower<=trueMin,"lower bound failed "+JSON.stringify({P,W,m,a,b,v,trueMin}));checks++;
   if(v.allSaturated){
    fullySaturated++;
    const i=v.known,t=d.count[i];let min=Infinity,latest=i;
    for(let w=1;w<=W;w++){
     const seed=d.nf.slice(t-w,t),prev=P[i-1]===0?0:mod(d.nf[t-1]+d.nf[t-1-w],m);
     const c=encrypt(P.slice(i,b),seed,m,prev);
     const full=[prev,...c];
     min=Math.min(min,repeats(full));
    }
    ok(v.lower===min+d.ff[i]-d.ff[a+1],"exact relaxed suffix minimum");exactChecks++;
   }
  }
 }
 return {checks,exactChecks,seedTrials,fullySaturated};
}
function encode(text,gp){
 const map=new Map(gp.translit.map((v,i)=>[v,i]));map.set("ING",21);
 const out=[];
 for(let word of text.toUpperCase().match(/[A-Z]+/g)||[]){
  word=word.replace(/QU/g,"CW").replace(/V/g,"U").replace(/K/g,"C").replace(/Z/g,"S");
  for(let i=0;i<word.length;){
   let found=false;
   for(const n of [3,2,1]){const k=map.get(word.slice(i,i+n));if(k!==undefined){out.push(k);i+=Math.min(n,word.length-i);found=true;break}}
   ok(found,"unknown GP token: "+word);
  }
 }
 return out;
}
function run(raw){
 const controls=check(),gp=JSON.parse(raw.gp),pages=gp.pages.filter(p=>p.page<56),all=pages.flatMap(p=>p.indices);
 ok(all.length===12956,"canonical unknown length");
 const chapters=[[0,2],[3,5],[6,14],[15,22],[23,26],[27,32],[33,39],[40,53],[54,55]];
 const segments=[{name:"continuous",lengths:[all.length]},{name:"nine chapter resets",lengths:chapters.map(([a,b])=>pages.filter(p=>p.page>=a&&p.page<=b).reduce((s,p)=>s+p.indices.length,0))},{name:"55 rune-bearing physical page resets",lengths:pages.map(p=>p.indices.length).filter(x=>x)}];
 for(const s of segments){
  ok(s.lengths.reduce((a,b)=>a+b,0)===all.length,"segment partition");
  let j=0;s.originalWithinRepeats=s.lengths.reduce((z,n)=>{const a=all.slice(j,j+n);j+=n;return z+repeats(a)},0);
 }
 const data=[["emerson",323083],["gibran",62696],["shakespeare",217644]].map(([name,n])=>{const P=encode(raw[name],gp);ok(P.length===n,name+" length "+P.length);return{name,P}});
 const results=[];
 for(const W of [8,13,64])for(const {name,P} of data){
  const d=build(P,W);
  for(const s of segments){
   let min=Infinity,best=-1,compatible=0,allSatWindows=0,allSatSegments=0,queries=0,sum=0;
   const witnesses=[];
   for(let start=0;start+all.length<=P.length;start++){
    let j=start,lower=0,allSat=true;
    for(const n of s.lengths){
     const v=d.query(j,j+n);lower+=v.lower;
     allSat&&=v.allSaturated;allSatSegments+=v.allSaturated?1:0;queries++;j+=n;
    }
    sum+=lower;if(allSat)allSatWindows++;
    if(lower<=s.originalWithinRepeats){compatible++;if(witnesses.length<3)witnesses.push({start,lower})}
    if(lower<min){min=lower;best=start}
   }
   results.push({W,source:name,scope:s.name,windows:P.length-all.length+1,originalWithinRepeats:s.originalWithinRepeats,minimumLowerBound:min,minOffset:best,notExcluded:compatible,allSatWindows,allSatSegments,queries,meanLowerBound:sum/(P.length-all.length+1),witnesses});
  }
 }
 return {controls,segments,results,method:"Ignore seed-dependent prefix until W+1 non-F events; allow every width 1..W. Backward saturation DP exact post-prefix minima when all states reach width1 by end; otherwise only unavoidable F-F repeats. Never fit original rune values."};
}
module.exports={run,build,encrypt,repeats,check,encode};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),r=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(r,p),"utf8");
 console.log(JSON.stringify(run({gp:read("resources/liber-primus/lp2-corpus.json"),emerson:read("resources/control/emerson_essays_2944.txt"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")}),null,2));
}
