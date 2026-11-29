'use strict';
// Shape-quotient state-capacity bound for intact word codebooks.
// q_n(v)=(v[0]-v[n-1],...,v[n-2]-v[n-1]) over GF29.
// Each state may use an arbitrary bijection of shapes and arbitrary word mean.
const paths=["resources/transcriptions/lp2-image-corrected.txt","resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/emerson_essays_2944.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
function main(src){
 const R="ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ",mod=x=>(x%29+29)%29;
 const check=(b,s)=>{if(!b)throw Error(s)}, raw=src[0],corpus=JSON.parse(src[1]),map=new Map([...R].map((x,i)=>[x,i]));
 let p=0,o=0,t="",loc=[],pageTape={};
 for(const c of raw){if(c==="%"){p++;continue}if(c==="/"||/\s/u.test(c))continue;const pg=p+(p>=50?1:0);t+=c;loc.push({p:pg,o});if(map.has(c)){(pageTape[pg]??=[]).push(map.get(c));o++}}
 for(const pg of corpus.pages)check(JSON.stringify(pageTape[pg.page]||[])===JSON.stringify(pg.indices),"page mismatch");
 const words=[...t.matchAll(new RegExp("["+R+"]+","gu"))].map(m=>({v:[...m[0]].map(c=>map.get(c)),...loc[m.index]})).filter(w=>w.p<56);
 check(words.length===2896&&words.reduce((a,w)=>a+w.v.length,0)===12956,"source counts");
 const chart=["F","U","TH","O","R","C","G","W","H","N","I","J","EO","P","X","S","T","B","E","M","L","NG","OE","D","A","AE","Y","IA","EA"].map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 function encode(w){let s=w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),v=[];while(s){if(s.startsWith("ING")){v.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){v.push(27);s=s.slice(2);continue}const x=chart.find(([a])=>s.startsWith(a));check(x,"GP encoding");v.push(x[1]);s=s.slice(x[0].length)}return v}
 function english(s){const start=s.search(/\*\*\* START OF/i);if(start>=0)s=s.slice(s.indexOf("\n",start)+1);const end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);return (s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]).map(encode)}
 function shape(v){return v.slice(0,-1).map(x=>String.fromCharCode(65+mod(x-v.at(-1)))).join("")}
 function counts(a){const c=new Map();for(const x of a)c.set(x,(c.get(x)||0)+1);return c}
 function sorted(c){return [...c.values()].sort((a,b)=>b-a)}
 function sums(a){let p=[0];for(const n of a)p.push(p.at(-1)+n);return p}
 function stats(c){const a=sorted(c);return {D:a.length,M:a[0]||0,E:a.reduce((s,n)=>s+n*(n-1)/2,0)}}
 // Necessary for K arbitrary state-permutations: any m distinct plaintext shapes
 // have at most K*m distinct ciphertext neighbors, and conversely.
 function bound(A,B){
  const a=sums(A),b=sums(B),n=a.at(-1);check(n===b.at(-1),"unequal token count");
  let k=1,j=0;for(let i=1;i<a.length;i++){while(b[j]<a[i])j++;k=Math.max(k,Math.ceil(j/i))}
  j=0;for(let i=1;i<b.length;i++){while(a[j]<b[i])j++;k=Math.max(k,Math.ceil(j/i))}
  return k
 }
 function scan(data,original){const n=original.length;if(data.length<n)return {windows:0};const A=sorted(counts(original)),c=counts(data.slice(0,n));let minK=Infinity,minKAt=-1,maxD=0,minE=Infinity,minM=Infinity,k1=0,kHist={};
 for(let i=0;i+n<=data.length;i++){
  if(i){const x=data[i-1],y=data[i+n-1],old=c.get(x);if(old===1)c.delete(x);else c.set(x,old-1);c.set(y,(c.get(y)||0)+1)}
  const B=sorted(c),k=bound(A,B),E=B.reduce((s,v)=>s+v*(v-1)/2,0);
  if(k<minK){minK=k;minKAt=i}maxD=Math.max(maxD,B.length);minE=Math.min(minE,E);minM=Math.min(minM,B[0]);kHist[k]=(kHist[k]||0)+1;if(k===1)k1++;
 }
 return {windows:data.length-n+1,minK,minKAt,maxD,minE,minM,k1,kHist}
 }
 const native=JSON.parse(src[2]).sections.map(s=>({name:s.name,v:(s.source_text.match(new RegExp("["+R+"]+","gu"))||[]).map(w=>[...w].map(c=>map.get(c)))}));
 const donors=[...native,{name:"solved-concatenated-descriptive",v:native.flatMap(s=>s.v)},...["Emerson","Gibran","Shakespeare","Blake"].map((name,i)=>({name,v:english(src[i+3])}))];
 const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];
 const scopes=[{name:"all",words},...cuts.slice(0,-1).map((o,i)=>({name:"chapter"+i,words:words.filter(w=>w.o>=o&&w.o<cuts[i+1])}))];
 const runs=[];
 for(const {name,words:w} of scopes)for(const len of [2,3,4,5,6,7,8]){
  const a=w.filter(x=>x.v.length===len).map(x=>shape(x.v));if(!a.length)continue;
  const entries=donors.map(d=>({name:d.name,...scan(d.v.filter(v=>v.length===len).map(shape),a)}));runs.push({scope:name,len,n:a.length,...stats(counts(a)),donors:entries})
 }
 // Controls: deliberately arbitrary bijective maps of complete shape vectors, not letter substitutions.
 let seed=3301;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 const plants=[];
 for(const d of donors.slice(-4)){
  const plain=d.v.filter(v=>v.length===4).slice(0,250),sh=plain.map(shape),unique=[...new Set(sh)],K=3;
  const f=Array.from({length:K},()=>new Map()),g=Array.from({length:K},()=>new Map());
  let ciphertext=[],states=[];
  for(let i=0;i<plain.length;i++){
   const j=rng(K),a=sh[i];if(!f[j].has(a)){let b;do{b=String.fromCharCode(...Array.from({length:3},()=>65+rng(29)))}while(g[j].has(b));f[j].set(a,b);g[j].set(b,a)}
   const mean=rng(29),b=f[j].get(a),c=[...b].map(x=>mod(x.charCodeAt(0)-65+mean)).concat(mean);ciphertext.push(c);states.push(j)
  }
  const cs=ciphertext.map(shape),recovered=cs.map((s,i)=>g[states[i]].get(s));check(recovered.every((s,i)=>s===sh[i]),"plant shape replay");
  const lower=bound(sorted(counts(cs)),sorted(counts(sh)));check(lower<=K,"plant lower bound");plants.push({name:d.name,n:plain.length,states:K,lower,recovered:recovered.length})
  // A one-map plant with all word means changed arbitrarily must give K=1.
  const one=plain.map(v=>{const k=rng(29);return shape(v.map(x=>mod(x+k)))});check(bound(sorted(counts(one)),sorted(counts(sh)))===1,"one-map plant");
 }
 return {runs,plants};
}
module.exports={main,paths};
if(require.main===module){const fs=require("node:fs");console.log(JSON.stringify(main(paths.map(p=>fs.readFileSync(p,"utf8"))),null,2));}
