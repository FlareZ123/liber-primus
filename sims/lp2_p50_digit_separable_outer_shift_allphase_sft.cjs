#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
function runDigitLayer(corpus,grid){
  const Q=29,F=(1<<29)-1,mod=x=>((x%Q)+Q)%Q;
  const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length),c=pages.flatMap(p=>p.indices),tok=grid.pages.flatMap(p=>p.tokens);
  const low=[...new Set(tok.map(t=>t[1]))].sort(),N=low.length,assert=(b,m)=>{if(!b)throw Error(m)};
  assert(c.length===12956&&pages.length===55&&tok.length===256&&N===59,"source inventory");
  const seams=new Set();let at=0;for(const p of pages){at+=p.indices.length;seams.add(at-1)}
  function masks(xs,ignoreSeams){const m=new Uint32Array(256);for(let i=0;i+1<xs.length;i++)if(!ignoreSeams||!seams.has(i))m[i&255]|=1<<mod(xs[i+1]-xs[i]);return m}
  function rot(x,d){d=mod(d);return ((x<<d)|(x>>>(Q-d)))&F}
  function rev(x){let y=x&1;for(let z=x&~1;z;z&=z-1)y|=1<<(Q-(31-Math.clz32(z&-z)));return y}
  function bits(x){const a=[];for(let z=x;z;z&=z-1)a.push(31-Math.clz32(z&-z));return a}
  function sum(a,b){if(a===F||b===F)return F;let s=0;for(let z=a;z;z&=z-1){s|=rot(b,31-Math.clz32(z&-z));if(s===F)break}return s}
  const es=tok.map((t,i)=>{const u=tok[(i+1)&255];return {i,a:+t[0],b:+u[0],u:low.indexOf(t[1]),v:low.indexOf(u[1])}});
  const groups=new Map();for(const e of es){const key=Math.min(e.u,e.v)*N+Math.max(e.u,e.v);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e)}
  const repeat=[...groups.values()].filter(g=>g.length>1).sort((a,b)=>b.length-a.length);
  assert(es[79].a===1&&es[79].b===2&&es[79].u===es[79].v&&es[155].a===1&&es[155].b===0&&es[155].u===es[155].v,"source loops");
  function relation(){const R=new Uint32Array(N*N).fill(F);for(let i=0;i<N;i++)R[i*N+i]=1;return R}
  function queue(){return {q:[],in:new Uint8Array(N*N),head:0}}
  function push(w,i,j){if(i===j)return;const x=Math.min(i,j)*N+Math.max(i,j);if(!w.in[x]){w.in[x]=1;w.q.push(x)}}
  function narrow(R,w,i,j,x){const p=i*N+j,n=R[p]&x;if(!n)return false;if(n!==R[p]){R[p]=n;R[j*N+i]=rev(n);push(w,i,j)}return true}
  function propagate(R,w){while(w.head<w.q.length){const p=w.q[w.head++];w.in[p]=0;const i=Math.floor(p/N),j=p%N,a=R[p],b=R[j*N+i];for(let k=0;k<N;k++)if(k!==i&&k!==j){if(R[j*N+k]!==F&&!narrow(R,w,i,k,sum(a,R[j*N+k])))return false;if(R[i*N+k]!==F&&!narrow(R,w,j,k,sum(b,R[i*N+k])))return false}}return true}
  function build(allow,h){const R=relation(),w=queue();for(const e of es){if(!narrow(R,w,e.u,e.v,rot(allow[e.i],-mod(h[e.b]-h[e.a]))))return null}return {R,w}}
  function witness(R,limit){let nodes=0;function dfs(R){if(++nodes>limit)return undefined;let k=-1,opts=[];for(let i=1;i<N;i++){const b=bits(R[i]);if(b.length>1&&(k<0||b.length<opts.length)){k=i;opts=b}}if(k<0){const l=Array.from({length:N},(_,i)=>bits(R[i])[0]);for(let i=0;i<N;i++)for(let j=0;j<N;j++)assert(R[i*N+j]&(1<<mod(l[j]-l[i])),"witness inconsistent");return l}for(const v of opts){const T=R.slice(),w=queue();if(narrow(T,w,0,k,1<<v)&&propagate(T,w)){const z=dfs(T);if(z!==null)return z}}return null}return {l:dfs(R),nodes}}
  function phaseGate(m,phase,plant){
    const allow=Uint32Array.from(es,e=>F^m[(e.i-phase)&255]),tab=es.map(e=>Uint32Array.from({length:Q},(_,d)=>{const x=rot(allow[e.i],-d);return e.u>e.v?rev(x):x}));
    let pairPass=0,pathPass=0,loops=0,plantRetained=false,blind=null,blindNodes=0;
    for(const h1 of bits(allow[155]).map(x=>mod(-x)))for(const d of bits(allow[79]))for(let h3=0;h3<Q;h3++)for(let h4=0;h4<Q;h4++){
      const h=[0,h1,mod(h1+d),h3,h4];loops++;let ok=true;
      for(const g of repeat){let z=F;for(const e of g)z&=tab[e.i][mod(h[e.b]-h[e.a])];if(!z){ok=false;break}}
      if(!ok)continue;
      const b=build(allow,h);if(!b)continue;pairPass++;
      if(!propagate(b.R,b.w))continue;pathPass++;
      if(plant&&h.every((v,i)=>v===plant.h[i])){plantRetained=true;for(let i=0;i<N;i++)for(let j=0;j<N;j++)assert(b.R[i*N+j]&(1<<mod(plant.l[j]-plant.l[i])),"true low relation removed")}
      if(plant&&!blind){const w=witness(b.R,50000);blindNodes+=w.nodes;if(w.l){for(const e of es)assert(allow[e.i]&(1<<mod(h[e.b]-h[e.a]+w.l[e.v]-w.l[e.u])),"invalid solved key");blind={h,l:w.l}}}
    }
    return {phase,loops,pairPass,pathPass,...(plant?{plantRetained,blind,blindNodes}: {})};
  }
  const pageMasks=masks(c,true),certificate=[30,82,127].map(i=>({i,tokens:[tok[i],tok[(i+1)&255]],allowed:bits(F^pageMasks[i])}));
  assert(certificate.map(x=>x.allowed.join(",")).join("|")==="0,2,13,19|6,11,14,15,19,21|0,19,28","three-edge certificate");
  const original=Array.from({length:256},(_,phase)=>phaseGate(pageMasks,phase,null));
  assert(original.reduce((s,x)=>s+x.pairPass,0)===4516&&original.every(x=>x.pathPass===0),"original all-phase decision");
  let seed=0x330129;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  const plants=[];
  for(let k=0;k<3;k++){
    const h=k===0?[0,0,0,0,0]:[0,...Array.from({length:4},()=>rnd(Q))],l=low.map((_,i)=>k===0?(i<6?1+rnd(28):0):rnd(Q)),phase=[0,23,177][k];
    const inner=[rnd(Q)];for(let i=1;i<c.length;i++)inner.push(mod(inner[i-1]+1+rnd(28)));
    const sh=i=>{const t=tok[(i+phase)&255];return mod(h[+t[0]]+l[low.indexOf(t[1])])};
    const outer=inner.map((v,i)=>mod(v+sh(i)));assert(outer.every((v,i)=>mod(v-sh(i))===inner[i]),"planted true inverse");
    const res=phaseGate(masks(outer,true),phase,{h,l});assert(res.plantRetained&&res.blind,"positive plant lost");
    const recovered=outer.map((v,i)=>{const t=tok[(i+phase)&255];return mod(v-res.blind.h[+t[0]]-res.blind.l[low.indexOf(t[1])])});
    assert(recovered.slice(1).every((v,i)=>seams.has(i)||v!==recovered[i]),"blind inverse repeat");
    const exact=recovered.every((v,i)=>v===inner[i]);
    plants.push({...res,plantedH:h,plantedL:l,outerRepeats:outer.slice(1).filter((v,i)=>v===outer[i]).length,exactInnerRecovery:exact});
  }
  return {scope:{runes:c.length,pages:pages.length,withinPageTransitions:c.length-pages.length,highSymbols:5,lowSymbols:N,phaseCount:256,distinctLowPairGroups:groups.size,repeatedLowPairGroups:repeat.length},certificate,original,plants};
}
if(require.main===module){const a=JSON.parse(fs.readFileSync('resources/liber-primus/lp2-corpus.json','utf8')),b=JSON.parse(fs.readFileSync('resources/liber-primus/lp2-grid-256.json','utf8'));console.log(JSON.stringify(runDigitLayer(a,b),null,2))}
module.exports={runDigitLayer};
