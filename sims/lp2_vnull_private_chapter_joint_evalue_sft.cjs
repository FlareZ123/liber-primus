"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const paths=["resources/liber-primus/lp2-corpus.json","resources/lp2-transcription.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/control/orthodox_daily_prayers_pg34981.txt"];
function experiment(raw,controls=64){
 const c=JSON.parse(raw[0]),runes=new Set(c.runes),bounds=[0,3,8,15,23,27,33,40,54,56];
 const parts=raw[1].split("%"),groups=Array.from({length:9},()=>[]);
 let n=0,start=0,page=0;
 const finish=()=>{if(!n)return;const p=start>=50?start+1:start;const j=bounds.findIndex((b,i)=>i<9&&p>=b&&p<bounds[i+1]);if(j<0)throw Error("group page");groups[j].push(n);n=0};
 for(const ch of parts.slice(0,55).join("%")){
  if(runes.has(ch)){if(!n)start=page;n++}else if(ch==="%")page++;else if("-.$&§0123456789".includes(ch))finish()
 }finish();
 const all=groups.flat();
 if(all.length!==2896||all.reduce((s,x)=>s+x,0)!==12956)throw Error("source counts");
 const modes=["prior-native","native","checker"],base=c.translit.slice(),sort=a=>a.sort((x,y)=>y.length-x.length);
 const labels={"prior-native":sort(["ING",...base.map(s=>s==="IA"?"IO":s)]),native:sort(base.slice()),checker:sort(base.slice())};
 function tokens(w,mode){
  w=w.toUpperCase().replace(/'/g,"");if(mode!=="checker")w=w.replace(/QU/g,"CW");if(mode==="native")w=w.replace(/ING/g,"NG").replace(/IO/g,"IA");w=w.replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
  const a=[];let i=0;while(i<w.length){const q=labels[mode].find(s=>w.startsWith(s,i));if(!q)throw Error("token "+w);a.push(base.indexOf(q==="ING"?"NG":q==="IO"?"IA":q));i+=q.length}return a
 }
 function words(t,mode){if(mode!=="prior-native")t=t.split(/\*\*\* END OF/i)[0].replace(/^.*?\*\*\* START OF[^\n]*\n/is,"");return Array.from(t.matchAll(mode==="prior-native"?/[A-Za-z]+/g:/[A-Za-z]+(?:'[A-Za-z]+)*/g),m=>tokens(m[0],mode))}
 const donors=[];for(const mode of modes)for(let j=2;j<raw.length;j++){const ww=words(raw[j],mode);donors.push({mode,donor:j-2,ww,ls:ww.map(w=>w.length)})}
 const supp=1-.664/3.448,rmax=9/256*supp,LAM=[0,.25,.5,1],MU=[.5,1,2,4],K=6;
 function tail(l,d,r){let p=(1-r)**l,s=p;for(let x=1;x<d;x++){p*=r*(l+x-1)/x;s+=p}return Math.max(0,1-s)}
 const tests=[{lam:0,mu:0,k:0,mcoef:0,hcoef:[]}];
 for(const lam of LAM){
  const r=rmax*Math.exp(lam),g=Math.log((1-rmax)/(1-r));
  tests.push({lam,mu:0,k:0,mcoef:-lam-g,hcoef:[]});
  for(let k=1;k<=K;k++)for(const mu of MU){
   const hcoef=Array.from({length:k},(_,i)=>mu-Math.log1p(Math.expm1(mu)*tail(i+1,k-i,r)));
   tests.push({lam,mu,k,mcoef:-lam-g,hcoef})
  }
 }
 if(tests.length!==101)throw Error("test count");
 const histogram=(ls,Q)=>{const h=new Int32Array(Q+2);for(const l of ls)h[Math.min(Q+1,l)]++;return h};
 function observed(ls){
  const Q=Math.max(...ls),N=ls.length,T=ls.reduce((s,x)=>s+x,0),h=histogram(ls,Q),cum=[0];
  for(let i=1;i<=Q;i++)cum[i]=cum[i-1]+h[i];
  const prepared=tests.map(t=>({...t,const:t.lam*T-t.mu*(cum[Math.min(t.k,Q)]||0)}));
  return {N,T,Q,h,cum,prepared}
 }
 function eSum(M,h,prep,cap=Infinity){
  let sum=0;
  for(const t of prep){
   let z=t.const+t.mcoef*M;for(let i=0;i<t.k;i++)z+=t.hcoef[i]*(h[i+1]||0);
   sum+=Math.exp(z);
   if(sum>cap)return sum;
  }return sum
 }
 function fit(obs){
  const {N,T,Q,cum,prepared}=obs;let best=Infinity,info=null,compatible=0,windows=0,maxM=-1;
  for(const d of donors){
   const ls=d.ls;if(ls.length<N)continue;let h=histogram(ls.slice(0,N),Math.max(Q,K)),M=ls.slice(0,N).reduce((s,x)=>s+x,0);const cap=Math.max(Q,K)+1;
   for(let i=0;i<=ls.length-N;i++){
    windows++;
    if(i){const a=ls[i-1],b=ls[i+N-1];h[Math.min(cap,a)]--;h[Math.min(cap,b)]++;M+=b-a}
    if(M>T)continue;let ok=true,s=0;for(let k=1;k<=Q;k++){s+=h[k];if(s<cum[k]){ok=false;break}}if(!ok)continue;
    compatible++;maxM=Math.max(maxM,M);
    const es=eSum(M,h,prepared,best);
    if(es<best){best=es;info={mode:d.mode,donor:d.donor,offset:i,M,nulls:T-M,hist:Array.from(h)}}
   }
  }
  return {windows,compatible,maxM,minE:best/tests.length,log10MinE:Math.log10(best/tests.length),witness:info}
 }
 const obs=groups.map(observed),chapters=obs.map((o,j)=>({chapter:j,N:o.N,T:o.T,observedHistogram:Array.from(o.h),...fit(o)}));
 let state=0x3572c9e1;
 function u32(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0}
 function rand(){return u32()/4294967296}
 function ri(n){const lim=Math.floor(4294967296/n)*n;let z;do z=u32();while(z>=lim);return z%n}
 function enc(words){
  let cp=-1,allD=0,rep=0;const lengths=[];
  for(const w of words){let len=0;for(const p of w){while(true){
   const cc=(p+(u32()&255)%29)%29;
   if(cc===cp&&rand()<supp){let z=ri(28);if(z>=cp)z++;cp=z;len++;allD++;continue}
   if(cc===cp)rep++;cp=cc;len++;break
  }}lengths.push(len)}
  return {lengths,allD,rep}
 }
 function trueE(lengths,ls){const o=observed(lengths),h=histogram(ls,Math.max(o.Q,K)),M=ls.reduce((s,x)=>s+x,0);return eSum(M,h,o.prepared)/tests.length}
 const plants=[];
 for(let j=0;j<controls;j++){
  let log10E=0,miss=0,nulls=0,rep=0;
  for(const o of obs){
   const d=donors[4+ri(8)],off=ri(d.ww.length-o.N+1),ww=d.ww.slice(off,off+o.N),ls=ww.map(w=>w.length),z=enc(ww);
   const e=trueE(z.lengths,ls);
   const bad=ls.slice(),order=ls.map((l,i)=>[l,i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[1]);
   for(let k=0;k<z.allD;k++)bad[order[k%order.length]]++;
   const eBad=trueE(bad,ls);log10E+=Math.log10(e);miss+=Math.log10(eBad);nulls+=z.allD;rep+=z.rep;
  }
  plants.push({j,log10E,misspecifiedLog10E:miss,nulls,rep})
 }
 const log10E=chapters.reduce((s,z)=>s+z.log10MinE,0);
 return {supp,rmax,tests:tests.length,chapters,log10E,pUpper:Math.min(1,10**(-log10E)),plants,plantSummary:{n:plants.length,correctReject05:plants.filter(x=>x.log10E>=Math.log10(20)).length,misspecifiedReject05:plants.filter(x=>x.misspecifiedLog10E>=Math.log10(20)).length,correctRange:[Math.min(...plants.map(x=>x.log10E)),Math.max(...plants.map(x=>x.log10E))],misspecifiedRange:[Math.min(...plants.map(x=>x.misspecifiedLog10E)),Math.max(...plants.map(x=>x.misspecifiedLog10E))]}}
}
if(require.main===module){
 const r=experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8")));
 assert.equal(r.chapters.reduce((s,x)=>s+x.windows,0),4557867);
 assert.deepEqual(r.chapters.map(x=>x.maxM),[705,1102,1682,1842,983,1405,1628,2912,300]);
 assert.ok(Math.abs(r.pUpper-.013777733112278442)<1e-12);
 assert.deepEqual([r.plantSummary.correctReject05,r.plantSummary.misspecifiedReject05],[0,64]);
 console.log(JSON.stringify(r,null,2));
}
module.exports={experiment,paths};
