'use strict';
// Exact necessary fragment gate, not a dictionary-substring decoder.
// Run from repo root: node sims/lp2_shed_fragment_ramp_gate_sft.cjs
function run(c,t,e,g,s,d){
const Q=29,mod=x=>(x%Q+Q)%Q,alphabet="0123456789ABCDEFGHIJKLMNOPQRS",serial=w=>w.map(x=>alphabet[x]).join(""),inv=Array.from({length:29},(_,x)=>Array.from({length:29},(_,y)=>y).find(y=>x*y%29===1)||0);
const sig=(w,scale)=>{let v=w.slice(2).map((x,i)=>mod(x-2*w[i+1]+w[i]));if(scale){let a=v.find(x=>x)||0;if(a)v=v.map(x=>mod(x*inv[a]))}return serial(v)};
const rm=new Map(c.runes.map((x,i)=>[x,i])),pages=c.pages.filter(p=>p.page<56&&p.indices.length),chunks=t.split("%").slice(0,pages.length);
let words=[],w=[],pos=0,start=0;
for(let pi=0;pi<pages.length;pi++){
 const a=[...chunks[pi]].filter(x=>rm.has(x)).map(x=>rm.get(x));if(serial(a)!==serial(pages[pi].indices))throw Error("page mismatch");
 for(const ch of chunks[pi]){if(rm.has(ch)){if(!w.length)start=pos;w.push(rm.get(ch));pos++}else if("-.$&§".includes(ch)&&w.length){words.push({w,start});w=[]}}
}
if(w.length)words.push({w,start});if(pos!==12956||words.length!==2896)throw Error("geometry");
const slots=words.filter(x=>x.w.length>=8).map(({w,start})=>({p:w.slice(1,-1),x:w[0],y:w.at(-1),start})),lengths=[...new Set(slots.map(x=>x.p.length))].sort((a,b)=>a-b);
const tokens=["ING","IO",...c.translit].sort((a,b)=>b.length-a.length);
function gp(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");let p=[];while(w.length){let z=tokens.find(x=>w.startsWith(x));if(!z)return null;p.push(c.translit.indexOf(z==="ING"?"NG":z==="IO"?"IA":z));w=w.slice(z.length)}return p}
const parse=x=>(x.match(/[A-Za-z]+/g)||[]).map(gp).filter(Boolean);
const E=parse(e),G=parse(g),S=parse(s),D=d.split(/\r?\n/).map(l=>/^([a-z]+) (\d+)$/.exec(l)).filter(Boolean).map(x=>gp(x[1])).filter(Boolean);
const pool=[...E,...G,...S,...D],native=c.pages.find(x=>x.page===57).indices,continuous=[E.flat(),G.flat(),S.flat(),native];
let seed=3301;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const A=Array.from({length:29},()=>rnd(29)),B=Array.from({length:29},()=>rnd(29));let rows=[];
for(const m of lengths){
 const sets={word:[new Set(),new Set()],continuous:[new Set(),new Set()]};
 function add(arr,kind){for(let i=0;i+m<=arr.length;i++){const w=arr.slice(i,i+m);sets[kind][0].add(sig(w,false));sets[kind][1].add(sig(w,true));}}
 for(const w of pool)add(w,"word");for(const p of continuous)add(p,"continuous");
 for(let j=0;j<2;j++)for(const k of sets.word[j])sets.continuous[j].add(k);
 const ss=slots.filter(x=>x.p.length===m);let plant=0,shuffle=0;
 for(const slot of ss){const i=rnd(native.length-m+1),p=native.slice(i,i+m),cc=p.map((x,j)=>mod(x+j*A[slot.x]+B[slot.y]));
  if(cc.every((x,j)=>mod(x-j*A[slot.x]-B[slot.y])===p[j])&&sets.continuous[0].has(sig(cc,false)))plant++;
  let sh=p.slice();for(let j=sh.length-1;j>0;j--){let k=rnd(j+1);[sh[j],sh[k]]=[sh[k],sh[j]];}if(sets.continuous[0].has(sig(sh,false)))shuffle++;
 }
 rows.push({m,n:ss.length,wordDistinct:sets.word.map(x=>x.size),continuousDistinct:sets.continuous.map(x=>x.size),wordHits:sets.word.map((x,j)=>ss.filter(z=>x.has(sig(z.p,!!j))).length),continuousHits:sets.continuous.map((x,j)=>ss.filter(z=>x.has(sig(z.p,!!j))).length),nativePlant:plant,shuffledNative:shuffle,unmatchedOffsets:ss.filter(z=>!sets.continuous[1].has(sig(z.p,true))).map(z=>z.start).slice(0,12)});
}
return {sizes:[E.length,G.length,S.length,D.length],nativeLength:native.length,rows};
}
module.exports={run};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
 const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/emerson_essays_2944.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/english_wordfreq_textblob.txt"];
 const [c,...rest]=paths.map(read),out=run(JSON.parse(c),...rest);
 assert.equal(out.rows.reduce((n,r)=>n+r.n,0),343);
 assert.equal(out.rows.filter(r=>r.m>=8).reduce((n,r)=>n+r.n,0),109);
 assert(out.rows.filter(r=>r.m>=8).every(r=>r.continuousHits.every(v=>v===0)));
 assert(out.rows.every(r=>r.nativePlant===r.n));console.log(JSON.stringify(out,null,2));
}
