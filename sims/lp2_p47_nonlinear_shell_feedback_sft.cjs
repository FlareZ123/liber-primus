"use strict";
/** Nonlinear p47 shell feedback; freeze 2026-11-28 before original scoring. */
const assert=require("node:assert/strict");
const M=x=>((x%29)+29)%29;
const inv=Array.from({length:29},(_,x)=>x?Array.from({length:28},(_,i)=>i+1).find(y=>x*y%29===1):0);
/** @param {object} gp @param {string} transcript @param {string} dictionary @param {object} native @param {object} model */
function experiment(gp,transcript,dictionary,native,model){
 const map=new Map(gp.runes.map((x,i)=>[x,i]));
 const parse=t=>(t.match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>map.get(x)));
 const words=parse(transcript.split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,""));
 const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
 assert.equal(words.length,2896);assert.deepEqual(words.flat(),tape);
 const rows=Array.from({length:29},(_,i)=>gp.pages.find(p=>p.page===47).indices.slice(38+6*i,44+6*i));
 const table=[0,1].map(v=>Array.from({length:3},(_,d)=>rows.map(row=>v?[row.slice(d,6-d).reduce((a,b)=>M(a+b),0),row.slice(d,6-d).reduce((a,b)=>M(a*b),1)]:[row[d],row[5-d]])));
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 const bylen=Array.from({length:30},()=>new Map());
 for(const line of dictionary.split(/\r?\n/)){
  const m=/^([a-z]+)\s+(\d+)$/i.exec(line.trim());if(!m)continue;
  let s=m[1].toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),a=[];
  while(s){if(s.startsWith("ING")){a.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){a.push(27);s=s.slice(2);continue}const t=tokens.find(([v])=>s.startsWith(v));if(!t){a=[];break}a.push(t[1]);s=s.slice(t[0].length)}
  if(a.length&&a.length<30)bylen[a.length].set(a.join(","),a);
 }
 const lex=bylen.map(x=>[...x.values()]);
 const anchors=words.map((w,i)=>({w,i})).filter(x=>x.w.length>=13);
 assert.equal(anchors.length,7);
 /** @param {number[][]} ws @param {number} v @param {number} feedback @param {number[]} key @param {boolean} decrypt */
 function transform(ws,v,feedback,key,decrypt){
  const [a,b,l,beta]=key;let state=2;
  return ws.map(w=>{const out=w.slice();for(let j=0;j<=Math.floor((w.length-1)/2);j++){
   const k=w.length-1-j,ks=table[v][j%3][M(a*state+b)],sign=decrypt?-1:1;
   out[j]=M(w[j]+sign*(l*ks[0]+beta));if(k!==j)out[k]=M(w[k]+sign*(l*ks[1]+beta));
   const f=feedback===(decrypt?0:1)?out:w;state=k===j?f[j]:M(f[j]*f[k]);
  }return out});
 }
 const encode=(a,b,l,beta)=>(((a-1)*29+b)*28+l-1)*29+beta;
 const decode=i=>{const beta=i%29;i=Math.floor(i/29);const l=i%28+1;i=Math.floor(i/28);return [Math.floor(i/29)+1,i%29,l,beta]};
 /** Independently ignore first shell of each word; enumerate all affine charts exactly. */
 function support(cs,v,f){
  const counts=new Uint8Array(28*29*28*29),per=[];
  for(const c of cs){
   const seen=new Set();
   for(const p of lex[c.length]){
    const pairs=[],n=c.length;
    for(let j=1;j<=Math.floor((n-1)/2);j++){
     const x=f?c:p,k=n-1-j,s=M(x[j-1]*x[k+1]);
     pairs.push([s,j%3,M(c[j]-p[j]),k===j?-1:M(c[k]-p[k])]);
    }
    for(let a=1;a<29;a++)for(let b=0;b<29;b++){
     let k0=-1,d0=0,lambda=0,beta=0,ok=true;
     for(const [s,d,D,E] of pairs){
      const ks=table[v][d][M(a*s+b)];
      for(let side=0;side<(E<0?1:2);side++){
       const k=ks[side],delta=side?E:D;
       if(k0<0){k0=k;d0=delta;continue}
       if(lambda){if(M(lambda*k+beta)!==delta){ok=false;break}}
       else if(k===k0){if(delta!==d0){ok=false;break}}
       else{lambda=M((delta-d0)*inv[M(k-k0)]);if(!lambda){ok=false;break}beta=M(d0-lambda*k0)}
      }if(!ok)break
     }
     if(ok){if(lambda)seen.add(encode(a,b,lambda,beta));else for(let l=1;l<29;l++)seen.add(encode(a,b,l,M(d0-l*k0)))}
    }
   }
   for(const i of seen)counts[i]++;
   per.push(seen.size);
  }
  const hist=Array(cs.length+1).fill(0);let max=0,best=[];
  for(let i=0;i<counts.length;i++){const n=counts[i];hist[n]++;if(n>max){max=n;best=[]}if(n===max&&n>0)best.push(decode(i))}
  return {per,hist,max,bestCount:best.length,best:best.slice(0,20)};
 }
 const solved=parse(native.sections.find(s=>s.name==="p57_parable").source_text);
 assert.deepEqual(solved.flat(),gp.pages.find(p=>p.page===57).indices);
 const report={lex:lex.reduce((a,b)=>a+b.length,0),anchors:anchors.map(x=>[x.i,x.w.length]),controlScore:model.scoreStream(solved.flat()).mean,modes:[]};
 for(let v=0;v<2;v++)for(let f=0;f<2;f++){
  const key=[7+v,12+f,11+v+f,9];
  const plant=anchors.map(({w},i)=>lex[w.length][(127*i+19)%lex[w.length].length]);
  const held=words.filter(w=>w.length===11||w.length===12).slice(0,15).map((w,i)=>lex[w.length][(83*i+31)%lex[w.length].length]);
  const ct=transform(plant.concat(held),v,f,key,false);
  assert.deepEqual(transform(ct,v,f,key,true),plant.concat(held));
  const calibration=support(ct.slice(0,7),v,f);
  assert.equal(calibration.max,7);
  const recovered=calibration.bestCount===1?calibration.best[0]:null;
  if(recovered)assert.deepEqual(recovered,key);
  const heldExact=recovered?transform(ct,v,f,recovered,true).slice(7).filter((w,i)=>w.join(",")===held[i].join(",")).length:null;
  const direct=[1,28].map(l=>{
   const k=[1,0,l,0],p=transform(words,v,f,k,true);
   assert.deepEqual(transform(p,v,f,k,false),words);
   const pc=transform(solved,v,f,k,false);assert.deepEqual(transform(pc,v,f,k,true),solved);
   const long=p.filter(w=>w.length>=7),hits=long.filter(w=>bylen[w.length].has(w.join(","))).length;
   return {l,mean:model.scoreStream(p.flat()).mean,longWords:long.length,hits,first:p.slice(0,25).map(w=>model.spell(w)).join(" ")};
  });
  report.modes.push({v,f,calibration,heldExact,direct,original:support(anchors.map(x=>x.w),v,f)});
 }
 return report;
}
module.exports={experiment};
if(require.main===module){
 const fs=require("node:fs");const {buildCleanNativeTrigram}=require("./lp2_agent15_clean_lp1_trigram.cjs");
 const read=p=>fs.readFileSync(p,"utf8");
 const gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
 const model=buildCleanNativeTrigram({corpus:gp,referenceText:read("resources/liber-primus/lp1-plaintext-reference.txt")});
 console.log(JSON.stringify(experiment(gp,read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt"),JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json")),model),null,2));
}
