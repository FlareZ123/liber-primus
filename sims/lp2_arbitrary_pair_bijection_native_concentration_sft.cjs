"use strict";
/** All-secret pair substitution concentration over native GP donor streams. */
const assert=require("node:assert/strict"),N=841;
const {pairCode}=require("./lp2_arbitrary_pair_bijection_lexical_sft.cjs");
const geoms=["adj-left","adj-right","outer","stream0","stream1"];
function encodeWords(text,gp){
 const a=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 return (text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]).map(w=>{
  const p=[];for(let i=0;i<w.length;){if(w.startsWith("ING",i)){p.push(21);i+=3;continue}if(w.startsWith("IO",i)){p.push(27);i+=2;continue}const t=a.find(([s])=>w.startsWith(s,i));assert(t);p.push(t[1]);i+=t[0].length}return p;
 });
}
function stream(words,g){
 if(g.startsWith("stream")){const p=words.flat(),offset=Number(g.slice(-1)),a=[];for(let i=offset;i+1<p.length;i+=2)a.push(29*p[i]+p[i+1]);return a}
 return words.flatMap(w=>pairCode(w,g));
}
function stats(a){
 const h=new Uint32Array(N);for(const x of a)h[x]++;
 return {count:a.length,distinct:h.filter(x=>x>0).length,orderedCollisions:h.reduce((s,n)=>s+n*(n-1),0),mode:Math.max(...h)};
}
/** Every exact pair-count contiguous donor window. */
function windows(a,n){
 if(a.length<n)return null;
 const h=new Uint32Array(N),freq=new Uint32Array(n+1);freq[0]=N;
 let distinct=0,collisions=0,mode=0;
 function add(x){let k=h[x]++;freq[k]--;freq[k+1]++;if(!k)distinct++;collisions+=2*k;mode=Math.max(mode,k+1)}
 function remove(x){let k=h[x]--;freq[k]--;freq[k-1]++;if(k===1)distinct--;collisions-=2*(k-1);while(mode&&!freq[mode])mode--}
 for(let i=0;i<n;i++)add(a[i]);
 let minDistinct=distinct,maxDistinct=distinct,minCollisions=collisions,maxCollisions=collisions,minMode=mode,maxMode=mode;
 for(let i=n;i<a.length;i++){remove(a[i-n]);add(a[i]);minDistinct=Math.min(minDistinct,distinct);maxDistinct=Math.max(maxDistinct,distinct);minCollisions=Math.min(minCollisions,collisions);maxCollisions=Math.max(maxCollisions,collisions);minMode=Math.min(minMode,mode);maxMode=Math.max(maxMode,mode)}
 return {windows:a.length-n+1,minDistinct,maxDistinct,minCollisions,maxCollisions,minMode,maxMode};
}
/** Exact maximum mode and collision total under arbitrary independent bijections by state.
 * All row histograms sorted descending and aligned, attaining both maxima by rearrangement.
 */
function bound(symbols,states,q){
 const h=Array.from({length:q},()=>new Uint32Array(N));
 for(let i=0;i<symbols.length;i++)h[states[i]][symbols[i]]++;
 const sorted=h.map(x=>x.sort().reverse()),sum=Array.from({length:N},(_,i)=>sorted.reduce((a,r)=>a+r[i],0));
 return {maxMode:sum[0],maxCollisions:sum.reduce((s,n)=>s+n*(n-1),0),states:q};
}
function compareOriginal(words,donors){
 const result=[];
 for(const g of geoms){
  const a=stream(words,g),actual=stats(a),native=[];
  for(const d of donors)for(const pg of geoms){const p=stream(d.words,pg),w=windows(p,a.length);if(w)native.push({name:d.name,geometry:pg,...w})}
  const envelope={maxDistinct:Math.max(...native.map(x=>x.maxDistinct)),minCollisions:Math.min(...native.map(x=>x.minCollisions)),minMode:Math.min(...native.map(x=>x.minMode)),windows:native.reduce((s,x)=>s+x.windows,0)};
  const phase=[1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,19,23,29,43,59,60,87,256].map(q=>({q,...bound(a,a.map((_,i)=>i%q),q)}));
  const depth=g.startsWith("stream")?null:bound(a,words.flatMap(w=>pairCode(w,g).map((_,i)=>i)),Math.max(...words.map(w=>w.length>>1)));
  result.push({geometry:g,actual,envelope,native,phase,depth});
 }
 return result;
}
function control(){
 let seed=3301;const rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let t=0;t<100;t++){
  const a=Array.from({length:40},()=>rnd(N)),n=1+rnd(40),w=windows(a,n),b=Array.from({length:a.length-n+1},(_,i)=>stats(a.slice(i,i+n)));
  assert.equal(w.maxDistinct,Math.max(...b.map(x=>x.distinct)));assert.equal(w.minCollisions,Math.min(...b.map(x=>x.orderedCollisions)));assert.equal(w.minMode,Math.min(...b.map(x=>x.mode)));
 }
 const a=Array.from({length:200},()=>rnd(N)),q=5,states=a.map((_,i)=>i%q),keys=Array.from({length:q},()=>{const p=Array.from({length:N},(_,i)=>i);for(let i=N-1;i;i--){const j=rnd(i+1);[p[i],p[j]]=[p[j],p[i]]}return p}),c=a.map((v,i)=>keys[states[i]][v]),b=bound(c,states,q),p=stats(a);
 assert(b.maxCollisions>=p.orderedCollisions&&b.maxMode>=p.mode);
 return {windowOracleTrials:100,plant:p,bound:b};
}
function experiment(data,gp,donorTexts){
 const donors=donorTexts.map(x=>({name:x.name,words:encodeWords(x.text,gp)}));
 return {control:control(),donors:donors.map(d=>({name:d.name,words:d.words.length,runes:d.words.reduce((s,w)=>s+w.length,0)})),whole:compareOriginal(data.words,donors)};
}
module.exports={experiment,encodeWords,stream,windows,bound,stats};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs"),read=p=>fs.readFileSync(p,"utf8"),gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json")),data=inputs(gp,read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt")),names=["shakespeare_first300k.txt","gibran_prophet_58585.txt","emerson_essays_2944.txt"];console.log(JSON.stringify(experiment(data,gp,names.map(name=>({name,text:read("resources/control/"+name)}))),null,2))}
