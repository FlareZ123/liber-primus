#!/usr/bin/env node
"use strict";
// Full fingerprint occupancy census; no target-selected signature filtering.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
/** @param {number[]} f */
function topology(f) {
  const id=Array(29).fill(-1), lengths=[], basins=[];
  for(let i=0;i<29;i++){
    if(id[i]>=0)continue;
    const seen=new Map(),path=[];let j=i;
    while(id[j]<0&&!seen.has(j)){seen.set(j,path.length);path.push(j);j=f[j];}
    let k=id[j];
    if(k<0){k=lengths.length;lengths.push(path.length-seen.get(j));basins.push(0);}
    for(const v of path){id[v]=k;basins[k]++;}
  }
  return lengths.map((l,i)=>[l,basins[i]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}
/** @param {number[]} v */
function signatures(v){
  const sum=x=>x.reduce((a,b)=>(a+b)%29,0);
  const product=x=>x.reduce((a,b)=>(a*b)%29,1);
  const S=[],P=[];
  for(let d=0;d<3;d++){
    const s=[],p=[];
    for(let row=0;row<29;row++){const x=v.slice(6*row+d,6*row+6-d);s.push(sum(x));p.push(product(x));}
    S.push(topology(s));P.push(topology(p));
  }
  const cols=Array.from({length:6},(_,j)=>v.filter((_,i)=>i%6===j));
  const shells=[[],[],[]];
  for(let i=0;i<174;i++){const r=Math.floor(i/6),c=i%6;shells[Math.min(r,28-r,c,5-c)].push(v[i]);}
  const row=v.slice(12,18);
  return [...P,...S,P,S,...P.map((x,i)=>[x,S[i]]),[P,S],cols.map(sum),cols.map(product),shells.map(sum),[0,1,2].map(d=>{const x=row.slice(d,6-d);return [sum(x),product(x)];})].map(x=>JSON.stringify(x));
}
/** @param {{pages:Array<{page:number,indices:number[]}>}} corpus */
function census(corpus){
  const names=["P6","P4","P2","S6","S4","S2","P_all","S_all","joint6","joint4","joint2","all6","colsum","colprod","shellsum","row2_nested"];
  const maps=names.map(()=>new Map());let target,n=0;
  for(const p of corpus.pages.filter(p=>p.page<=55&&p.page!==50)){
    for(let i=0;i+174<=p.indices.length;i++){
      n++;const s=signatures(p.indices.slice(i,i+174));
      if(p.page===47&&i===38)target=s;
      for(let j=0;j<s.length;j++)maps[j].set(s[j],(maps[j].get(s[j])||0)+1);
    }
  }
  return {n,results:names.map((name,i)=>({name,classes:maps[i].size,singletons:[...maps[i].values()].filter(x=>x===1).length,target_count:maps[i].get(target[i]),target:JSON.parse(target[i])}))};
}
const corpus = JSON.parse(fs.readFileSync(path.join(__dirname,"../resources/liber-primus/lp2-corpus.json"),"utf8"));
const output = census(corpus);
assert.equal(output.n,3870);
assert.deepEqual(output.results.map(x=>[x.classes,x.singletons,x.target_count]),[[1277,913,4],[1533,1135,3],[1735,1295,3],[1735,1335,1],[1666,1246,9],[1740,1313,4],[3862,3854,1],[3868,3866,1],[3538,3365,1],[3632,3496,1],[3661,3528,1],[3870,3870,1],[3870,3870,1],[2690,2428,1],[3572,3286,1],[3866,3862,1]]);
console.log(JSON.stringify(output,null,2));
