"use strict";
/** Director #3566: order-free two-sided support-degree lower bound. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const paths = [
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt",
];
function prefix(a) {
  const p = [0]; for (const x of a) p.push(p.at(-1) + x); return p;
}
function bound(a,b) {
  const A = prefix([...a].sort((x,y)=>y-x));
  const B = prefix([...b].sort((x,y)=>y-x));
  let k = 1;
  for (const [X,Y] of [[A,B],[B,A]]) for (let t=1,j=1;t<X.length;t++) {
    while (Y[j]<X[t]) j++;
    k=Math.max(k,Math.ceil(j/t));
  }
  return k;
}
function toyChecks() {
  let checks=0;
  for(let n=1;n<4**9;n++){
    let x=n,aa=[0,0,0],bb=[0,0,0],ad=[0,0,0],bd=[0,0,0];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const v=x%4; x=Math.floor(x/4); aa[i]+=v; bb[j]+=v;
      if(v){ad[i]++;bd[j]++;}
    }
    assert(bound(aa.filter(Boolean),bb.filter(Boolean))<=Math.max(...ad,...bd));
    checks++;
  }
  return checks;
}
function analyze(inputs) {
  const gp=JSON.parse(inputs[1]),R=gp.runes.join(""),rg=new RegExp("["+R+"]+","gu");
  let physical=0,tape="",page=[],pageTape={};
  for(const c of inputs[0]){
    if(c==="%"){physical++;continue;}
    if(c==="/"||/\s/u.test(c))continue;
    const p=physical+(physical>=50?1:0);page.push(p);tape+=c;
    if(R.includes(c))(pageTape[p]??=[]).push(R.indexOf(c));
  }
  for(const p of gp.pages)assert.deepEqual(pageTape[p.page]||[],p.indices);
  const groups=[...tape.matchAll(rg)].filter(m=>page[m.index]<56).map(m=>m[0]);
  assert.equal(groups.length,2896);assert.equal(groups.reduce((s,x)=>s+x.length,0),12956);
  const norm=w=>w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
  const tokens=new Map(gp.translit.map((s,i)=>[s,gp.runes[i]]));
  tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
  const cache=new Map();
  function enc(raw){
    const w=norm(raw);if(cache.has(w))return cache.get(w);let g="";
    for(let i=0;i<w.length;){
      let hit=false;
      for(let k=Math.min(3,w.length-i);k>=1;k--){
        const x=tokens.get(w.slice(i,i+k));if(x){g+=x;i+=k;hit=true;break;}
      }
      assert(hit,"unencodable "+w);
    }
    cache.set(w,g);return g;
  }
  function english(s){
    const start=s.search(/\*\*\* START OF/i);
    if(start>=0)s=s.slice(s.indexOf("\n",start)+1);
    const end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);
    return (s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]).map(enc);
  }
  function profile(ws){
    const m=new Map();for(const w of ws)m.set(w,(m.get(w)||0)+1);
    return [...m.values()].sort((a,b)=>b-a);
  }
  const c=profile(groups),N=groups.length;
  function inverse(p){
    const a=new Int32Array(N+1);let j=0;
    for(let i=1;i<=N;i++){while(p[j]<i)j++;a[i]=j;}
    return a;
  }
  const C=prefix(c),Ci=inverse(C),results=[];
  for(let d=0;d<4;d++){
    const ws=english(inputs[d+2]);let f=new Map(),h=new Int32Array(N+1);
    function change(w,v){
      const old=f.get(w)||0,now=old+v;
      if(old)h[old]--;if(now){h[now]++;f.set(w,now);}else f.delete(w);
    }
    for(let i=0;i<N;i++)change(ws[i],1);
    let min=Infinity,max=0,hist={},best=null;
    const P=new Int32Array(N+1),Pi=new Int32Array(N+1);
    for(let start=0;start+N<=ws.length;start++){
      if(start){change(ws[start-1],-1);change(ws[start+N-1],1);}
      let j=0,sum=0;
      for(let k=N;k>=1;k--)for(let z=0;z<h[k];z++){j++;sum+=k;P[j]=sum;}
      assert.equal(sum,N);
      let t=1;for(let i=1;i<=N;i++){while(P[t]<i)t++;Pi[i]=t;}
      let lower=1,witness=null;
      for(let i=1;i<=j;i++){
        const q=Math.ceil(Ci[P[i]]/i);
        if(q>lower){lower=q;witness={side:"P",t:i,mass:P[i],distinctNeeded:Ci[P[i]]};}
      }
      for(let i=1;i<C.length;i++){
        const q=Math.ceil(Pi[C[i]]/i);
        if(q>lower){lower=q;witness={side:"C",t:i,mass:C[i],distinctNeeded:Pi[C[i]]};}
      }
      hist[lower]=(hist[lower]||0)+1;
      if(lower<min){min=lower;best={start,witness,distinct:j,maxCount:P[1]};}
      max=Math.max(max,lower);
    }
    results.push({name:["Emerson","Gibran","Shakespeare","Blake"][d],windows:ws.length-N+1,min,max,hist,best});
  }
  return {original:{N,D:c.length,profile:c.reduce((a,v)=>(a[v]=(a[v]||0)+1,a),{})},toyChecks:toyChecks(),results};
}
if(require.main===module){
  const root=path.resolve(__dirname,"..");
  const result=analyze(paths.map(p=>fs.readFileSync(path.join(root,p),"utf8")));
  console.log(JSON.stringify(result,null,2));
  assert.deepEqual(result.results.map(x=>[x.windows,x.min,x.max]),[[71817,64,155],[9647,85,139],[51294,34,55],[1685,85,115]]);
}
module.exports={analyze,bound,toyChecks,paths};
