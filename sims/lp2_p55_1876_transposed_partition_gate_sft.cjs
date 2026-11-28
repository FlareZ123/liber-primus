#!/usr/bin/env node
'use strict';
/* Agent50. Fixed source 7x1876 event rectangle, arbitrary per-column alphabet bijections.
 * Compare fixed forward/reverse columns and every global row order; no key fitting.
 * Also calculate exact relaxed pair-count minima over arbitrary column-length order.
 * Source shape from lp2_p55_core_1876_event_period_sft.cjs, not author-authenticated.
 * Run from repository: node sims/lp2_p55_1876_transposed_partition_gate_sft.cjs
 */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function experiment(gp,punct,native){
  const H=7,W=1876,N=H*W,L=12956;
  const src=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
  const marks=punct.events.filter(e=>e.page<=55&&![57,58,59,60,125].includes(e.index));
  if(src.length!==L||marks.length!==175||N!==L+marks.length+1)throw Error("source counts");
  const A=Array(N).fill(-1);let m=0;
  for(let i=0;i<L;i++){while(m<marks.length&&marks[m].rune_offset<=i)m++;A[i+m]=src[i]}
  const columns=Array.from({length:W},(_,c)=>Array.from({length:H},(_,r)=>A[r*W+c]).filter(x=>x>=0));
  const lens=columns.map(c=>c.length),sizeCounts=[5,6,7].map(k=>lens.filter(x=>x===k).length);
  if(sizeCounts.join()!=="9,158,1709")throw Error("column sizes");
  const spell=gp.translit.map((w,i)=>({w:w.toUpperCase(),i})).sort((a,b)=>b.w.length-a.w.length);
  const donor=[];
  for(const word of native.match(/[A-Za-z]+/g)||[]){
    const s=word.toUpperCase().replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').replace(/ING/g,'NG');
    for(let i=0;i<s.length;){const t=spell.find(t=>s.startsWith(t.w,i));if(!t)throw Error("bad native token");donor.push(t.i);i+=t.w.length}
  }
  function summary(cols){
    let n=0,e=0,allDistinct=0,triples=0;const histogram={};
    for(const col of cols){const h=Array(29).fill(0);for(const x of col)h[x]++;
      const v=h.filter(x=>x>0).sort((a,b)=>b-a),k=v.join("+");
      histogram[k]=(histogram[k]||0)+1;n+=col.length*(col.length-1)/2;
      e+=v.reduce((s,x)=>s+x*(x-1)/2,0);allDistinct+=+(v.length===col.length);triples+=+(v[0]>=3);
    }
    return {n,e,rate:e/n,allDistinct,triples,histogram};
  }
  function split(tape,sizes){let i=0;const out=sizes.map(n=>{const c=tape.slice(i,i+n);i+=n;return c});if(i!==tape.length)throw Error("split");return out}
  function permutations(a){return a.length?a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(o=>[x,...o])):[[]]}
  const full=columns.filter(c=>c.length===7),pairs=Array.from({length:H},()=>Array(H).fill(0));
  for(const c of full)for(let a=0;a<H;a++)for(let b=0;b<H;b++)pairs[a][b]+=+(c[a]===c[b]);
  const orders=permutations([0,1,2,3,4,5,6]);
  const lag3N=full.length*4;
  const counts=orders.map(order=>({order,e:order.slice(0,4).reduce((s,r,i)=>s+pairs[r][order[i+3]],0)})).sort((a,b)=>a.e-b.e);
  const lag3=cols=>cols.filter(c=>c.length===7).reduce((s,c)=>s+c.slice(0,4).filter((x,i)=>x===c[i+3]).length,0);
  const starts=Array.from({length:24},(_,i)=>Math.floor(i*(donor.length-L)/23));
  const controls=starts.flatMap(start=>[false,true].map(reverse=>{
    const tape=donor.slice(start,start+L),cols=split(tape,reverse?lens.slice().reverse():lens);
    return {start,reverse,lag3:lag3(cols),...summary(cols)};
  }));
  const range=(a,k)=>[Math.min(...a.map(x=>x[k])),Math.max(...a.map(x=>x[k]))];
  const plain=split(donor.slice(0,L),lens),encrypted=plain.map((col,c)=>col.map(x=>(x+17*c+13)%29));
  if(JSON.stringify(summary(plain))!==JSON.stringify(summary(encrypted))||lag3(plain)!==lag3(encrypted))throw Error("plant invariant");
  const shuffled=encrypted.map(c=>c.slice().reverse()).reverse();
  if(summary(shuffled).e!==summary(plain).e||summary(shuffled).allDistinct!==summary(plain).allDistinct)throw Error("arbitrary permutation invariant");
  // Exact relaxed minimum across ALL column-length permutations of one fixed donor window.
  function minPairs(tape){
    const [amax,bmax,cmax]=sizeCounts,S=(amax+1)*(bmax+1),inf=1000000,ix=(a,b)=>a*(bmax+1)+b;
    const costs=Array.from({length:3},(_,j)=>Array.from({length:L},(_,i)=>{
      const n=j+5;if(i+n>L)return inf;let e=0;for(let a=0;a<n;a++)for(let b=0;b<a;b++)e+=+(tape[i+a]===tape[i+b]);return e;
    }));
    let old=new Int32Array(S).fill(inf),cur=new Int32Array(S).fill(inf);old[0]=0;
    for(let g=0;g<W;g++){cur.fill(inf);
      for(let a=0;a<=Math.min(amax,g);a++)for(let b=0;b<=Math.min(bmax,g-a);b++){
        const c=g-a-b;if(c>cmax)continue;const v=old[ix(a,b)];if(v===inf)continue;const i=7*g-2*a-b;
        if(a<amax)cur[ix(a+1,b)]=Math.min(cur[ix(a+1,b)],v+costs[0][i]);
        if(b<bmax)cur[ix(a,b+1)]=Math.min(cur[ix(a,b+1)],v+costs[1][i]);
        if(c<cmax)cur[ix(a,b)]=Math.min(cur[ix(a,b)],v+costs[2][i]);
      }
      [old,cur]=[cur,old];
    }
    return old[ix(amax,bmax)];
  }
  const relaxed=[0,L,2*L,3*L,donor.length-L].map(start=>({start,minEqual:minPairs(donor.slice(start,start+L))}));
  const original=summary(columns),fixed={controls:controls.length,lag3N,lag3:range(controls,"lag3"),equal:range(controls,"e"),allDistinct:range(controls,"allDistinct"),triples:range(controls,"triples")};
  if(original.e!==1374||original.n!==38349||counts.length!==5040||fixed.equal[0]<=original.e||fixed.lag3[0]<=counts.at(-1).e||relaxed.some(x=>x.minEqual>original.e))throw Error("unexpected gate result");
  return {shape:[H,W],physicalMarks:marks.length,blank:1,sizeCounts,original,globalRowOrders:{n:counts.length,lag3N,min:counts[0],max:counts.at(-1)},fixedColumnOrderNative:fixed,plant:{lag3:lag3(encrypted),summary:summary(encrypted)},arbitraryColumnOrderRelaxed:relaxed,donorLength:donor.length};
}
const result=experiment(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),JSON.parse(read('resources/liber-primus/lp2-punctuation-identity.json')),read('resources/control/gibran_prophet_58585.txt'));
console.log(JSON.stringify(result,null,2));
console.log('SFT PASS: fixed column-order transposition conditional negative; arbitrary column-order aggregate relaxation inconclusive');

/* Exact partition-type witness for the arbitrary-column-order extension:
 * every length-six column with multiplicities [3,3] requires a contiguous
 * six-rune native plaintext interval with precisely that multiplicity shape.
 * This condition does not depend on the ordering of any rows or columns.
 */
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const spell=gp.translit.map((w,i)=>({w:w.toUpperCase(),i})).sort((a,b)=>b.w.length-a.w.length);
function rareControl(path) {
  const d=[];
  for(const word of read(path).match(/[A-Za-z]+/g)||[]){
    const s=word.toUpperCase().replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').replace(/ING/g,'NG');
    for(let i=0;i<s.length;){const t=spell.find(t=>s.startsWith(t.w,i));if(!t)throw Error("bad native token");d.push(t.i);i+=t.w.length}
  }
  const hits=[];
  for(let i=0;i+6<=d.length;i++){
    const f=new Map();
    for(let j=i;j<i+6;j++)f.set(d[j],(f.get(d[j])||0)+1);
    if(f.size===2&&[...f.values()].every(x=>x===3))hits.push(i);
  }
  const L=12956;
  const disjointWindows=Array.from({length:Math.floor(d.length/L)},(_,j)=>hits.filter(i=>i>=j*L&&i+6<=(j+1)*L).length);
  return {path,length:d.length,hits,disjointWindows,covered:disjointWindows.filter(n=>n>0).length};
}
const rare=['gibran_prophet_58585.txt','shakespeare_first300k.txt','emerson_essays_2944.txt'].map(x=>rareControl('resources/control/'+x));
if(result.original.histogram['3+3']!==1||rare.map(x=>x.hits.length).join()!=='0,17,6')throw Error("rare shape regression");
console.log(JSON.stringify({arbitraryColumnOrderRareShape:{required:'one 6-rune block with multiplicities 3+3',controls:rare,scope:'exact exclusion for windows without this shape; other windows and non-native plaintext remain open'}},null,2));
