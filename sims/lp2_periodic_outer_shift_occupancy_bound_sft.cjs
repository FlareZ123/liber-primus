#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
function occupancyGate(corpus){
  const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length),c=pages.flatMap(p=>p.indices),seams=new Set();let at=0;for(const p of pages){at+=p.indices.length;seams.add(at-1)}
  if(c.length!==12956||pages.length!==55)throw Error("unexpected original source inventory");
  const hist=a=>a.reduce((h,v)=>(h[v]=(h[v]||0)+1,h),{});
  function dp(lows,hi,E,D,p){
    const stride=D+1;let v=new Float64Array((E+1)*stride);v[0]=1;const probs=[];
    for(const lo of lows){
      const extra=1-(1-p)**(hi-lo),b=[(1-p)**lo];for(let k=1;k<=lo;k++)b.push(b[k-1]*(lo-k+1)/k*p/(1-p));
      const w=new Float64Array(v.length);
      for(let i=0;i<=E;i++)for(let d=0;d<=D;d++){
        const a=v[i*stride+d];if(!a)continue;const nd=Math.min(D,d+1);
        w[i*stride+d]+=a*b[0]*(1-extra);w[i*stride+nd]+=a*b[0]*extra;
        for(let k=1;k<=lo&&i+k<=E;k++)w[(i+k)*stride+nd]+=a*b[k];
      }
      v=w;let s=0;for(let i=0;i<=E;i++)s+=v[i*stride+D];probs.push(s)
    }
    const max=Math.max(...probs);return {maxBound:max,argmax:probs.indexOf(max)+1,probs};
  }
  // Independent tiny exhaustive Bernoulli coupling check: two phases, lengths 2,1, upper 3 each.
  const tiny=dp([1,2],3,1,2,.25).probs[1];let exact=0;
  for(let m=0;m<64;m++){
    const bits=Array.from({length:6},(_,i)=>(m>>i)&1),k=bits.reduce((a,b)=>a+b,0),base=bits[0]+bits[3]+bits[4],occupied=Number(bits.slice(0,3).some(Boolean))+Number(bits.slice(3).some(Boolean));
    if(base<=1&&occupied>=2)exact+=.25**k*.75**(6-k)
  }
  if(Math.abs(tiny-exact)>1e-14)throw Error("small exact coupling control");
  function bound(period){
    const n=new Array(period).fill(0),e=new Array(period).fill(0);
    for(let i=0;i+1<c.length;i++)if(!seams.has(i)){n[i%period]++;if(c[i]===c[i+1])e[i%period]++}
    const E=e.reduce((s,v)=>s+v,0),D=e.filter(v=>v>0).length,lo=Math.min(...n),hi=Math.max(...n),p=1/28;
    return {period,opportunities:hist(n),eventCounts:hist(e),E,D,lo,hi,uniformMinimum:dp(Array(period).fill(lo),hi,E,D,p),sortedMinimum:dp(n.slice().sort((a,b)=>a-b),hi,E,D,p)};
  }
  return {source:{runes:c.length,pages:pages.length,transitions:c.length-pages.length},tinyControl:{dp:tiny,exhaustive:exact},results:[bound(256),bound(512)]};
}
if(require.main===module)console.log(JSON.stringify(occupancyGate(JSON.parse(fs.readFileSync('resources/liber-primus/lp2-corpus.json','utf8'))),null,2));
module.exports={occupancyGate};
