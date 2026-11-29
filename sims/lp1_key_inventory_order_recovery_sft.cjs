"use strict";
function experiment(inputs){
 const c=JSON.parse(inputs[0]),g=JSON.parse(inputs[1]),ix=new Map(c.runes.map((x,i)=>[x,i]));
 const ext=s=>Array.from(s).filter(x=>ix.has(x)).map(x=>ix.get(x));
 const mod=x=>(x%29+29)%29,assert=(x,s)=>{if(!x)throw Error(s)};
 const C=ext(inputs[2].split("$")[1]);assert(C.length===515,"cipher length");
 const inventory=[1,9,10,10,10,16,23,26],wrong=[1,9,10,10,10,16,24,26];
 function perms(a){
  const cnt=new Map();for(const x of a)cnt.set(x,(cnt.get(x)||0)+1);
  const keys=[],v=[];function visit(){if(v.length===a.length){keys.push(v.slice());return;}for(const [x,n] of cnt)if(n){cnt.set(x,n-1);v.push(x);visit();v.pop();cnt.set(x,n);}}visit();return keys;
 }
 const trueOrders=perms(inventory),wrongOrders=perms(wrong);
 assert(trueOrders.length===6720&&wrongOrders.length===6720,"inventory count");
 let rng=0x35887301;function rand(){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return rng>>>0;}
 const arbitrary=[],seen=new Set();while(arbitrary.length<6720){const k=Array.from({length:8},()=>{let x;do{x=rand();}while(x>=4294967278);return x%29;});const s=k.join(",");if(!seen.has(s)){seen.add(s);arbitrary.push(k);}}
 function model(excluded){
  const u=new Float64Array(29).fill(.1),b=Array.from({length:29},()=>new Float64Array(29).fill(.1)),t=Array.from({length:841},()=>new Float64Array(29).fill(.1));
  for(let j=0;j<g.sections.length;j++)if(!excluded.includes(j)){
   const p=ext(g.sections[j].source_text);for(let i=0;i<p.length;i++){u[p[i]]++;if(i)b[p[i-1]][p[i]]++;if(i>=2)t[p[i-2]*29+p[i-1]][p[i]]++;}
  }
  const norm=row=>{const sum=row.reduce((a,b)=>a+b,0);return Float64Array.from(row,x=>Math.log(x/sum));};
  return {u:norm(u),b:b.map(norm),t:t.map(norm)};
 }
 // state encoding: phase*900 + (previous2+1)*30 + (previous1+1)
 function vit(tape,key,lm,initial=0,keep=false){
  let dp=new Map([[initial,{score:0,count:1,prev:null,p:-1,state:initial}]]);
  for(let i=0;i<tape.length;i++){
   const next=new Map(),c=tape[i];
   for(const [st,node] of dp){
    const j=Math.floor(st/900),a=Math.floor((st%900)/30)-1,b=(st%30)-1;
    const step=(p,k)=>{
     const state=k*900+(b+1)*30+p+1;
     const inc=a>=0?lm.t[a*29+b][p]:b>=0?lm.b[b][p]:lm.u[p];
     const score=node.score+inc,old=next.get(state);
     if(!old)next.set(state,{score,count:node.count,prev:keep?node:null,p,state});
     else {old.count+=node.count;if(score>old.score){old.score=score;old.prev=keep?node:null;old.p=p;}}
    };
    if(c===0)step(0,j);
    const p=mod(c-key[j]);if(p!==0)step(p,(j+1)%8);
   }
   dp=next;if(!dp.size)return null;
  }
  let count=0,winner=null;for(const v of dp.values()){count+=v.count;if(!winner||v.score>winner.score)winner=v;}
  if(!keep)return {score:winner.score,count,state:winner.state};
  const p=[];let w=winner;while(w.prev){p.push(w.p);w=w.prev;}p.reverse();assert(p.length===tape.length,"backtrack");
  return {score:winner.score,count,state:winner.state,p};
 }
 function enc(p,key){let j=0;return p.map(x=>x===0?0:mod(x+key[j++%8]));}
 function sweep(C,lm,keys){
  const train=C.slice(0,160),scores=[];let paths=0;
  for(const key of keys){const z=vit(train,key,lm);if(z){paths+=z.count;scores.push({key,score:z.score,count:z.count});}}
  scores.sort((a,b)=>b.score-a.score);assert(scores.length,"no training solution");
  const w=scores[0],prefix=vit(train,w.key,lm,0,true),suffix=vit(C.slice(160),w.key,lm,prefix.state,true);
  const out={total:keys.length,legalKeys:scores.length,trainPaths:paths,top:w,runnerUp:scores[1]||null,trainMargin:scores.length>1?w.score-scores[1].score:null,holdoutLegal:!!suffix};
  if(suffix){out.prediction=prefix.p.concat(suffix.p);out.holdoutScore=suffix.score;out.holdoutPaths=suffix.count;assert(enc(out.prediction,w.key).every((v,i)=>v===C[i]),"replay");}
  return out;
 }
 // Exact arbitrary q8 comparison on the all-consuming restricted subfamily.
 // For each j, D_j consists of shifts never equal to C in that phase. Product
 // gives the number of legal all-consuming q8 keys; actual F-hold family contains them.
 function unrestrictedLowerBound(C){
  const train=C.slice(0,160),D=Array.from({length:8},(_,j)=>Array.from({length:29},(_,k)=>k).filter(k=>!train.some((c,i)=>i%8===j&&c===k)));
  return {domainSizes:D.map(x=>x.length),allConsumingKeys:D.reduce((a,x)=>a*BigInt(x.length),1n).toString(),totalArbitrary:(29n**8n).toString()};
 }
 const welcomeLm=model([1,5]),welcome={right:sweep(C,welcomeLm,trueOrders),wrong:sweep(C,welcomeLm,wrongOrders),sample:sweep(C,welcomeLm,arbitrary),arbitraryLower:unrestrictedLowerBound(C)};
 // A second matched native plant, using the real key inventory but a different secret ordering.
 // Target 4 is excluded from its language model. Only encryptor receives its plaintext.
 const plantKey=[10,23,9,26,10,1,16,10],P=ext(g.sections[4].source_text),plant=enc(P,plantKey),plantLm=model([4,1,5]);
 const planted={right:sweep(plant,plantLm,trueOrders),wrong:sweep(plant,plantLm,wrongOrders),sample:sweep(plant,plantLm,arbitrary),arbitraryLower:unrestrictedLowerBound(plant)};
 return {train:160,inventory,wrong,plantKey,welcome,planted};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/transcriptions/lp1_wulfic_canonical.txt"];
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
