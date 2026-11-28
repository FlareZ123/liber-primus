"use strict";
/** Arbitrary row/shell selector relaxation. No state transition or row label assumed. */
const assert=require("node:assert/strict");
const mod=x=>((x%29)+29)%29;
const inv=Array.from({length:29},(_,x)=>x?Array.from({length:28},(_,i)=>i+1).find(y=>x*y%29===1):0);
function experiment(gp,transcript,dictionary){
 const map=new Map(gp.runes.map((x,i)=>[x,i]));
 const words=(transcript.split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>map.get(x)));
 assert.equal(words.length,2896);assert.deepEqual(words.flat(),gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices));
 const rows=Array.from({length:29},(_,i)=>gp.pages.find(p=>p.page===47).indices.slice(38+6*i,44+6*i));
 const table=[0,1].map(v=>Array.from({length:3},(_,d)=>rows.map(row=>v?[row.slice(d,6-d).reduce((a,b)=>mod(a+b),0),row.slice(d,6-d).reduce((a,b)=>mod(a*b),1)]:[row[d],row[5-d]])));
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
 // Exact chart bitsets for each possible difference pair, each permitted source layer.
 // Three modes: raw only at depth, descriptors only at depth, arbitrary row+layer+representation+side orientation.
 const modes=[table[0],table[1],Array.from({length:3},()=>table.flat(2).flatMap(([a,b])=>[[a,b],[b,a]]))];
 const keyIndex=(l,b)=>(l-1)*29+b;
 const decode=k=>[Math.floor(k/29)+1,k%29];
 function masks(t){
  return t.map(pairs=>{
   const m=Array.from({length:841},()=>0n);
   for(let l=1;l<29;l++)for(let b=0;b<29;b++){
    const bit=1n<<BigInt(keyIndex(l,b));
    for(const [u,v] of pairs)m[29*mod(l*u+b)+mod(l*v+b)]|=bit;
   }
   return m;
  });
 }
 function compatible(c,p,ms){
  let s=(1n<<812n)-1n;
  for(let j=0;j<Math.floor(c.length/2);j++){
   const k=c.length-1-j;
   s&=ms[j%3][29*mod(c[j]-p[j])+mod(c[k]-p[k])];
   if(s===0n)break;
  }
  return s;
 }
 function gate(cs,ms){
  const counts=new Uint8Array(812),per=[],survivors=[];
  for(const c of cs){
   let union=0n,n=0;
   for(const p of lex[c.length]){
    const s=compatible(c,p,ms);if(s){n++;union|=s;survivors.push(p)}
   }
   let charts=0;
   for(let i=0;i<812;i++)if((union>>BigInt(i))&1n){counts[i]++;charts++}
   per.push({words:n,charts});
  }
  const hist=Array(cs.length+1).fill(0);let max=0,best=[];
  for(let i=0;i<812;i++){const n=counts[i];hist[n]++;if(n>max){max=n;best=[]}if(n===max&&n>0)best.push(decode(i))}
  return {per,hist,max,bestCount:best.length,best:best.slice(0,20)};
 }
 const report=[];
 for(let m=0;m<3;m++){
  const ms=masks(modes[m]);const key=[17,6],plants=anchors.map(({w},i)=>lex[w.length][(31+37*i)%lex[w.length].length]);
  const encrypt=(p,i)=>{const c=p.slice();for(let j=0;j<Math.floor(p.length/2);j++){
   const pairs=modes[m][j%3],v=pairs[(13*i+17*j)%pairs.length],k=p.length-1-j;c[j]=mod(p[j]+key[0]*v[0]+key[1]);c[k]=mod(p[k]+key[0]*v[1]+key[1])
  }return c};
  const ciphertext=plants.map(encrypt);
  for(let i=0;i<plants.length;i++)assert((compatible(ciphertext[i],plants[i],ms)>>BigInt(keyIndex(...key)))&1n);
  const calibration=gate(ciphertext,ms);assert.equal(calibration.max,7);
  const original=gate(anchors.map(x=>x.w),ms);
  report.push({m,sourcePairCounts:modes[m].map(x=>new Set(x.map(y=>y.join(","))).size),calibration,original});
 }
 return {anchors:anchors.map(x=>[x.i,x.w.length]),report};
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs");const read=p=>fs.readFileSync(p,"utf8");console.log(JSON.stringify(experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt")),null,2))}
