"use strict";
/**
 * P47 row-choice receiver: necessary lexical support under every pair of
 * shared affine alphabet bijections, with arbitrary row choices per rune.
 * Node.js 20+; no network. Does not assert that this is the authored cipher.
 */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const mod=x=>(x%29+29)%29;
const raw=gp.pages.find(p=>p.page===47).indices.slice(38,212);
const rows=Array.from({length:29},(_,i)=>raw.slice(6*i,6*i+6));
const desc=rows.map(v=>[v,v.slice(1,-1),v.slice(2,-2)].flatMap(a=>[
  a.reduce((x,y)=>mod(x+y),0),a.reduce((x,y)=>mod(x*y),1)]));
const all=rows.map((a,i)=>[...new Set([...a,...desc[i]])]);
const glyph=new Map(gp.runes.map((r,i)=>[r,i]));
const words=(read("resources/liber-primus/lp2-transcription.txt").split("%").slice(0,55).join("")
  .replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"")
  .match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[])
  .map(w=>[...w].map(x=>glyph.get(x)));
assert.equal(words.length,2896);
assert.deepEqual(words.flat(),gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices));
assert.equal(words.flat().length,12956);
const tokens=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
// Same native-GP spelling conventions as lp2_native_gp_source_orthography_sft.
function encode(s){
  s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
  const a=[];
  for(let i=0;i<s.length;){
    if(s.startsWith("ING",i)){a.push(21);i+=3}
    else if(s.startsWith("IO",i)){a.push(27);i+=2}
    else{const t=tokens.find(t=>s.startsWith(t.s,i));assert(t);a.push(t.i);i+=t.s.length}
  }
  return a;
}
const byLen=new Map();
for(const line of read("resources/control/english_wordfreq_textblob.txt").split(/\r?\n/)){
  const m=line.match(/^([a-z]+)\s+(\d+)$/);if(!m)continue;
  const p=encode(m[1]),k=p.join(","),a=byLen.get(p.length)||new Map();
  if(!a.has(k))a.set(k,p);byLen.set(p.length,a);
}
for(const [k,a] of byLen)byLen.set(k,[...a.values()]);
assert.equal([...byLen.values()].reduce((s,a)=>s+a.length,0),29060);
const anchors=words.map((w,i)=>({w,i})).filter(x=>x.w.length>=13)
  .sort((x,y)=>y.w.length-x.w.length||x.i-y.i);
assert.deepEqual(anchors.map(x=>x.i),[754,1353,2341,631,833,2752,2886]);
const FULL=(1<<29)-1;
const rot=(mask,s)=>((mask<<s)|(mask>>>(29-s)))&FULL;
const transpose=A=>Array.from({length:29},(_,i)=>A.flatMap((a,j)=>a.includes(i)?[j]:[]));
const toMasks=A=>A.map(a=>a.reduce((m,x)=>m|1<<x,0));
function coverage(A){
  const masks=toMasks(A);
  const counts=words.map(c=>(byLen.get(c.length)||[]).filter(p=>p.every((x,j)=>masks[x]>>c[j]&1)).length);
  return {missing:counts.filter(n=>!n).length,unique:counts.filter(n=>n===1).length,
    longMissing:counts.filter((n,i)=>!n&&words[i].length>=8).length};
}
/**
 * For each (ap,bp,ac), represent all 29 possible bc as a bitset.
 * For a given word, OR the exact candidate-plaintext intersections.
 * Maintain separate live-key sets at exactly 0..budget unsupported anchors.
 * Every key with <=budget misses is enumerated; no score or beam.
 */
function solve(A,aa=anchors,budget=3){
  const masks=toMasks(A);
  const bank=Array.from({length:28},(_,ci)=>Array.from({length:29},(_,c)=>
    masks.map(m=>rot(m,mod(-(ci+1)*c)))));
  const hist=Array(aa.length+1).fill(0),results=[];
  let visited=0;
  for(let ap=1;ap<29;ap++)for(let bp=0;bp<29;bp++){
    const map=Array.from({length:29},(_,p)=>mod(ap*p+bp));
    const entries=aa.map(({w})=>byLen.get(w.length).map(p=>p.map(x=>map[x])));
    for(let ci=0;ci<28;ci++){
      visited++;const m=Array(budget+1).fill(0);m[0]=FULL;let depth=0;
      for(let j=0;j<aa.length;j++){
        const active=m.reduce((s,x)=>s|x,0);if(!active)break;
        const ws=aa[j].w.map(c=>bank[ci][c]);let hits=0;
        for(const p of entries[j]){
          let b=active&~hits;
          for(let k=0;k<p.length&&b;k++)b&=ws[k][p[k]];
          hits|=b;if(hits===active)break;
        }
        for(let k=budget;k>0;k--)m[k]=(m[k]&hits)|(m[k-1]&~hits);
        m[0]&=hits;depth++;
      }
      hist[depth]++;
      if(depth===aa.length)for(let k=0;k<=budget;k++)for(let bc=0;bc<29;bc++)
        if(m[k]>>bc&1)results.push({ap,bp,ac:ci+1,bc,misses:k});
    }
  }
  assert.equal(visited,22736);
  return {visited,keys:visited*29,hist,results};
}
/**
 * Genuine reversible plant: six graph-supported perfect matchings, fixed
 * global phase mod6, arbitrary affine label maps. The recovery only uses
 * graph support and hides all matching permutations and their phase.
 */
function plant(A,key,seed){
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  const match=()=>{
    const edges=A.map(sh),right=Array(29).fill(-1);
    function dfs(i,seen){for(const j of edges[i]){
      if(seen[j])continue;seen[j]=1;
      if(right[j]<0||dfs(right[j],seen)){right[j]=i;return true}
    }return false}
    for(const i of sh(Array.from({length:29},(_,i)=>i)))assert(dfs(i,new Uint8Array(29)));
    const p=Array(29);right.forEach((i,j)=>p[i]=j);assert.equal(new Set(p).size,29);return p;
  };
  const perms=Array.from({length:6},match),{ap,bp,ac,bc}=key;
  const inv=x=>Array.from({length:28},(_,i)=>i+1).find(i=>i*x%29===1);
  let starts=[],n=0;for(const w of words){starts.push(n);n+=w.length}
  const sample=({i,w})=>{
    const p=byLen.get(w.length)[rng(byLen.get(w.length).length)];
    const c=p.map((x,j)=>mod(inv(ac)*(perms[(starts[i]+j)%6][mod(ap*x+bp)]-bc)));
    const back=c.map((x,j)=>mod(inv(ap)*(perms[(starts[i]+j)%6].indexOf(mod(ac*x+bc))-bp)));
    assert.deepEqual(back,p);return {i,p,w:c};
  };
  const aa=anchors.map(sample);
  const held=words.map((w,i)=>({w,i})).filter(x=>x.w.length===12).slice(0,8).map(sample);
  const ret=solve(A,aa,0),masks=toMasks(A);
  assert.equal(ret.results.length,1);
  assert.deepEqual(ret.results[0],{...key,misses:0});
  const cases=held.map(({w,p,i})=>{
    const cand=ret.results.flatMap(k=>byLen.get(w.length).filter(p=>
      p.every((x,j)=>masks[mod(k.ap*x+k.bp)]>>mod(k.ac*w[j]+k.bc)&1)));
    const unique=[...new Set(cand.map(x=>x.join(",")))];
    assert(unique.includes(p.join(",")));
    return {i,n:unique.length,contains:true};
  });
  return {key,perms:new Set(perms.map(p=>p.join(","))).size,exactKeys:ret.results.length,held:cases};
}
const variants=[["raw",rows],["sum-product",desc],["union",all]].flatMap(([n,A])=>
  [[n+":direct",A],[n+":reverse",transpose(A)]]);
const plain=Object.fromEntries(variants.map(([n,A])=>[n,coverage(A)]));
assert.deepEqual(Object.values(plain).map(v=>v.missing),[1195,1040,1400,1236,429,388]);
const direct=solve(all),reverse=solve(transpose(all));
assert.equal(direct.results.length,0);assert.equal(reverse.results.length,0);
const plants=[plant(all,{ap:7,bp:12,ac:19,bc:4},0x3301),
  plant(transpose(all),{ap:11,bp:8,ac:23,bc:17},0xc1cada)];
assert.deepEqual(plants.map(p=>p.held.filter(x=>x.n===1).length),[7,8]);
console.log(JSON.stringify({anchors:anchors.map(x=>({i:x.i,len:x.w.length,dict:byLen.get(x.w.length).length})),
  plain,direct,reverse,plants},null,2));
