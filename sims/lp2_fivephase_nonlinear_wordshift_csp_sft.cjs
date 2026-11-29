"use strict";
/**
 * Exact five-phase nonlinear substitution with private word shifts.
 * Node CommonJS. No dependencies. Search caps are explicit; CAP is not UNSAT.
 * Original ciphertext and matched-length native plants.
 */
const fs = require("node:fs");
const path = require("node:path");
const paths = [
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/control/english_wordfreq_textblob.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/liber-primus/lp1-plaintext-reference.txt"
];
function experiment(files) {
 const gp=JSON.parse(files[0]),lut=new Map(gp.runes.map((x,i)=>[x,i])),src=[];
 let w=[],page=0,start=0;
 function finish(){if(w.length)src.push({i:src.length,c:w,page:start>=50?start+1:start});w=[]}
 for(const ch of files[1].split("%").slice(0,55).join("%")){if(lut.has(ch)){if(!w.length)start=page;w.push(lut.get(ch))}else if(ch==="%")page++;else if(ch!=="/"&&!/\s/.test(ch))finish()}finish();
 if(src.length!==2896||src.flatMap(x=>x.c).join(",")!==gp.pages.filter(x=>x.page<=55).flatMap(x=>x.indices).join(","))throw Error("corpus mismatch");
 const tokens=gp.translit.map((v,k)=>[v,k]).sort((a,b)=>b[0].length-a[0].length);
 /** @param {string} word @returns {number[]} */
 function encode(word){const s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),out=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){out.push(21);i+=3;continue}if(s.startsWith("IO",i)){out.push(27);i+=2;continue}const z=tokens.find(v=>s.startsWith(v[0],i));if(!z)throw Error(s);out.push(z[1]);i+=z[0].length}return out}
 const sig=x=>x.length+":"+x.slice(5).map((v,i)=>+(v===x[i])).join("")+x.slice(10).map((v,i)=>+(v===x[i])).join("");
 const D=new Map(),seen=new Set(),pools=[];
 for(const list of [files[2].split(/\r?\n/).map(x=>x.split(" ")[0]),...files.slice(3).map(x=>x.match(/[A-Za-z]+/g))]){
  const by=new Map();pools.push(by);
  for(const s of list){if(!/^[A-Za-z]+$/.test(s))continue;const p=encode(s),L=p.length;if(!by.has(L))by.set(L,[]);by.get(L).push(p);const k=p.join(",");if(seen.has(k))continue;seen.add(k);const q=sig(p);if(!D.has(q))D.set(q,[]);D.get(q).push({p,s})}
 }
 const ALL=(1<<29)-1,mod=x=>(x+58)%29;
 let rng=33012026;
 function rand(n){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n}
 function pop(n){n-=((n>>>1)&0x55555555);n=(n&0x33333333)+((n>>>2)&0x33333333);return (((n+(n>>>4))&0x0f0f0f0f)*0x01010101)>>>24}
 /** Build word candidate tables only for selected word lengths. */
 function wordDomains(source){return source.filter(x=>x.c.length>=10).map(x=>({...x,options:(D.get(sig(x.c))??[]).map(({p,s})=>{const seen=new Set(),u=[],cv=[],idx=[];for(let j=0;j<p.length;j++){const v=(j%5)*29+p[j];if(seen.has(v))continue;seen.add(v);u.push(v);cv.push(x.c[j]);idx.push(v*29+x.c[j])}return {p,s,u,cv,idx,mask:ALL}})})).sort((a,b)=>a.options.length-b.options.length||b.c.length-a.c.length||a.i-b.i)}
 /** @param {Int16Array|number[]} A Partial forward substitution charts. */
 function build(A){const bad=new Int32Array(145),allowed=new Int32Array(145*29);
  for(let u=0;u<145;u++)if(A[u]>=0){const phase=Math.floor(u/29);for(let c=0;c<29;c++)bad[phase*29+c]|=1<<mod(c-A[u])}
  for(let u=0;u<145;u++)for(let c=0;c<29;c++)allowed[u*29+c]=A[u]>=0?1<<mod(c-A[u]):ALL&~bad[Math.floor(u/29)*29+c];
  return allowed
 }
 function maskFor(o,allowed){let mask=o.mask;for(const ind of o.idx){mask&=allowed[ind];if(!mask)break}return mask}
 /** Exact feasibility under shared phase permutations and arbitrary per-word shifts. */
 function solve(groups,nodeCap=3000,checkCap=2000000){
  const A=new Int16Array(145).fill(-1),chosen=[];
  let nodes=0,checks=0,deep=0,capped=false,solution=null;
  function search(rem){nodes++;deep=Math.max(deep,chosen.length);if(nodes>nodeCap){capped=true;return false}if(!rem.length){solution={chart:Array.from(A),words:chosen.map(x=>[x.i,x.s,x.h])};return true}
   const allowed=build(A);let best=-1,bestN=Infinity;const next=[];
   for(let j=0;j<rem.length;j++){const g=rem[j],options=[];let n=0;for(const o of g.options){if(++checks>checkCap){capped=true;return false}const mask=maskFor(o,allowed);if(mask){options.push({...o,mask});n+=chosen.length?pop(mask):1}}if(!n)return false;next.push({...g,options});if(n<bestN){bestN=n;best=j}}
   const g=next.splice(best,1)[0];for(const o of g.options){let mask=chosen.length?o.mask:1;while(mask){const bit=mask&-mask;mask^=bit;const h=31-Math.clz32(bit),undo=[];for(let j=0;j<o.u.length;j++){const u=o.u[j],v=mod(o.cv[j]-h);if(A[u]<0){A[u]=v;undo.push(u)}else if(A[u]!==v)throw Error("assignment")}
    chosen.push({i:g.i,s:o.s,h});if(search(next))return true;chosen.pop();for(const u of undo)A[u]=-1;if(capped)return false
   }}return false
  }
  const sat=search(groups);return {status:sat?"SAT":capped?"CAP":"UNSAT",nodes,checks,deep,solution}
 }
 function compact({solution,...res}){return res}
 function plant(pool){const charts=Array.from({length:5},()=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}),plain=[],shifts=[];
  const enc=src.map(x=>{const p=pool.get(x.c.length)[rand(pool.get(x.c.length).length)],h=rand(29);plain.push(p);shifts.push(h);const c=p.map((v,j)=>mod(charts[j%5][v]+h));const back=c.map((v,j)=>charts[j%5].indexOf(mod(v-h)));if(back.join(",")!==p.join(","))throw Error("plant replay");return {...x,c}});return {enc,plain,charts,shifts}}
 function evaluatePlant(pool){
  const pl=plant(pool),d=wordDomains(pl.enc),fit=d.filter(x=>x.i<1448),hold=d.filter(x=>x.i>=1448);
  const res=solve(fit,10000,8000000);
  if(!res.solution)return {fit:fit.length,hold:hold.length,...compact(res)};
  const A=res.solution.chart,u=A.findIndex(x=>x>=0),shift=mod(A[u]-pl.charts[Math.floor(u/29)][u%29]),allowed=build(A);
  let known=0,correct=0,heldTrue=0,heldUnique=0,heldUniqueCorrect=0,heldRunes=0,heldExactRunes=0,heldTotalCandidates=0;
  for(let i=0;i<A.length;i++)if(A[i]>=0){known++;correct+=Number(A[i]===mod(pl.charts[Math.floor(i/29)][i%29]+shift))}
  for(const g of hold){const opts=g.options.filter(o=>maskFor(o,allowed)),trueIn=opts.some(o=>o.p.join(",")===pl.plain[g.i].join(","));heldTrue+=Number(trueIn);heldUnique+=Number(opts.length===1);heldUniqueCorrect+=Number(opts.length===1&&trueIn);heldRunes+=g.c.length;if(opts.length===1&&trueIn)heldExactRunes+=g.c.length;heldTotalCandidates+=opts.length}
  return {fit:fit.length,hold:hold.length,...compact(res),known,correct,gauge:shift,heldTrue,heldUnique,heldUniqueCorrect,heldRunes,heldExactRunes,heldTotalCandidates};
 }
 const orig=wordDomains(src);if(orig.length!==109)throw Error("long word count");
 const results={dict:seen.size,sourceWords:src.length,sourceRunes:src.flatMap(x=>x.c).length,n:orig.length,original:[],chapters:[],disjoint:[],plants:[]};
 for(const n of [2,3,4,8,12]){const res=solve(orig.slice(0,n));results.original.push({n,indices:orig.slice(0,n).map(x=>x.i),...compact(res)})}
 const bounds=[[0,2],[3,7],[8,14],[15,22],[23,26],[27,32],[33,39],[40,53],[54,55]];
 for(const [lo,hi] of bounds){const g=orig.filter(x=>x.page>=lo&&x.page<=hi);const res=solve(g);results.chapters.push({lo,hi,n:g.length,indices:g.map(x=>x.i),...compact(res)})}
 for(let j=0;j<orig.length;j+=8){const g=orig.slice(j,j+8);const res=solve(g);results.disjoint.push({n:g.length,indices:g.map(x=>x.i),...compact(res)})}
 for(const i of [1,2,3])results.plants.push({source:i,...evaluatePlant(pools[i])});
 return results;
}
if (require.main === module) console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
module.exports = {experiment,paths};
