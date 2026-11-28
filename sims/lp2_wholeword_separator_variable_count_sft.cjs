"use strict";
/** Director #3557 — extend exact donor inventory gate to variable token counts. */
const paths=[
  "im-results/lp2-wholeword-separator-edit-bound-output.json",
  "im-results/lp2-wholeword-spelling-lattice-output.json",
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp1-plaintext-reference.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt"
];
function analyze(raw){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const prior=JSON.parse(raw[0]), lattice=JSON.parse(raw[1]), gp=JSON.parse(raw[2]);
 const norm=w=>w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 const tokens=new Map(gp.translit.map((s,i)=>[s,gp.runes[i]]));tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
 const ids=new Map(), caps=[];
 function id(raw){const w=norm(raw);if(ids.has(w))return ids.get(w);let suffix=Array(w.length+1);suffix[w.length]=[""];for(let i=w.length-1;i>=0;i--){const out=new Set();for(let k=1;k<=3&&i+k<=w.length;k++){const g=tokens.get(w.slice(i,i+k));if(g)for(const tail of suffix[i+k])out.add(g+tail)}suffix[i]=[...out]}assert(suffix[0].length,"unencodable "+w);let a=suffix[0];if(w==="WISDOM")a=[...new Set([...a,"WIDSOM".split("").map(c=>tokens.get(c)).join("")])];const i=caps.length;ids.set(w,i);caps.push(a.length);return i}
 const ref=raw[3].split(/### (\d+)\n/),rs=new Map();for(let i=1;i<ref.length;i+=2)rs.set(+ref[i],ref[i+1].replace(/^\[[^\n]*\]$/gm,"").replace(/[’']/g,"").match(/[A-Z]+/g)||[]);
 const native=[rs.get(1),rs.get(3),rs.get(5),rs.get(6).concat(rs.get(9)),[10,11,12,13].flatMap(i=>rs.get(i)),rs.get(14),rs.get(15).concat(rs.get(16)),rs.get(56),rs.get(57)];
 function english(s){const start=s.search(/\*\*\* START OF/i);if(start>=0)s=s.slice(s.indexOf("\n",start)+1);const end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);return s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]}
 const names=["WARNING","WELCOME","SOME WISDOM","KOAN1","LOSS OF DIVINITY","KOAN2","AN INSTRUCTION","AN END","PARABLE","solved concatenated descriptive","Emerson","Gibran","Shakespeare","Blake"];
 const donors=[...native,native.flat(),...raw.slice(4).map(english)].map((words,i)=>({name:names[i],words:Int32Array.from(words,id)}));
 const full=lattice.scopes.find(s=>s.name==="all");
 for(const d of donors){const old=full.donors.find(x=>x.name===d.name).typoBroad;assert(old.windows===Math.max(0,d.words.length-full.original.n+1),"donor count mismatch "+d.name)}
 // Cap each donor separately. For shorter donor, its entire inventory upper-bounds all shorter windows.
 let scans=0;const memo=new Map();
 function maxCap(M){if(memo.has(M))return memo.get(M);const rows=[];for(const d of donors){const w=d.words,n=Math.min(M,w.length),count=new Uint32Array(caps.length);let u=0,best=0,start=0;for(let j=0;j<n;j++){let x=w[j];if(count[x]++<caps[x])u++}best=u;for(let j=n;j<w.length;j++){let x=w[j-n],y=w[j];if(count[x]--<=caps[x])u--;if(count[y]++<caps[y])u++;if(u>best){best=u;start=j-n+1}}rows.push({name:d.name,cap:best,start,window:n});scans++}const answer={M,cap:Math.max(...rows.map(x=>x.cap)),donors:rows};memo.set(M,answer);return answer}
 const rows=[];for(const s of prior.scopes){const old=lattice.scopes.find(x=>x.name===s.name);
  const w=s.nonincrease.witness;if(!w||w.lambda!==prior.scale||w.alpha!==0){rows.push({name:s.name,N:s.N,D:s.D,U:s.U,variableBound:s.variableBound,refinedVariableBound:s.variableBound,reason:"No λ=1, α=0 DP witness needed for this tiny deficit."});continue}
  // For any partition with e edits, final count n'≤N+e, and integer-weighted D≥G−eS.
  // Upper envelope: exact at N plus Lipschitz, and direct relaxed maximum at N+e.
  function admissible(e){const p=maxCap(s.N+e),upper=Math.min(s.U+e,p.cap);return {e,M:p.M,upper,rawCap:p.cap,maximumLHS:(upper+e)*prior.scale,required:w.minimum,possible:(upper+e)*prior.scale>=w.minimum}}
  let lo=s.variableBound,hi=Math.max(lo,s.deficit+1);
  assert(admissible(hi).possible,"search high not possible");
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(admissible(mid).possible)hi=mid;else lo=mid+1}
  const boundary=admissible(lo),previous=lo>0?admissible(lo-1):null;
  assert(boundary.possible&&(!previous||!previous.possible||lo===s.variableBound),"monotone crossing");
  rows.push({name:s.name,N:s.N,D:s.D,U:s.U,variableBound:s.variableBound,refinedVariableBound:lo,nonincreaseBound:s.nonincrease.bound,fixedBound:s.fixed.bound,certificate:w,previous,boundary});
 }
 // Small independent consistency tests of sliding update against explicit count sums.
 let toyChecks=0;
 for(const d of donors){for(const n of [1,3,7,19]){const w=d.words.slice(0,Math.min(65,d.words.length));if(n>w.length)continue;const c=new Uint32Array(caps.length);let score=0;for(let j=0;j<n;j++){let x=w[j];if(c[x]++<caps[x])score++}for(let j=0;j+n<=w.length;j++){if(j){let x=w[j-1],y=w[j+n-1];if(c[x]--<=caps[x])score--;if(c[y]++<caps[y])score++;}let m=new Map();for(let k=j;k<j+n;k++)m.set(w[k],(m.get(w[k])||0)+1);assert(score===[...m].reduce((a,[k,v])=>a+Math.min(v,caps[k]),0),"sliding mismatch");toyChecks++}}}
 return {rows,scans,uniqueNormalizedWords:ids.size,toyChecks,capacities:[...memo.values()].sort((a,b)=>a.M-b.M),donorCounts:donors.map(d=>({name:d.name,n:d.words.length}))};
}
module.exports={analyze,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(analyze(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
