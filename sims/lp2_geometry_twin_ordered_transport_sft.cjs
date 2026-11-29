"use strict";
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
function experiment(transcription,runes,lp1,trials=10000){
 const idx=new Map(runes.map((x,i)=>[x,i]));
 function parse(text,page){
  let gs=[],g=[],line=1,off=0,breaks=[];
  const finish=()=>{if(g.length)gs.push({page,group:gs.length+1,offset:g[0].offset,split:[...new Set(g.map(s=>s.line))].map(k=>g.filter(s=>s.line===k).length),values:g.map(s=>s.value)});g=[]};
  for(const ch of text){const value=idx.get(ch);if(value!==undefined)g.push({line,offset:off++,value});else if(ch==="/"){line++;breaks.push(off)}else if(!/\s/u.test(ch))finish()}finish();
  return {page,groups:gs,breaks:[...new Set(breaks)].filter(x=>x>0&&x<off),total:off}
 }
 const geom=g=>g.offset+":"+g.split.join(",");
 function census(pages){
  const all=pages.flatMap(p=>p.groups), m=new Map(), len=new Map();
  for(const g of all){const n=g.values.length;if(!len.has(n))len.set(n,[]);len.get(n).push(g);if(g.split.length<2)continue;const k=geom(g);if(!m.has(k))m.set(k,[]);m.get(k).push(g)}
  const classes=[...m.values()].filter(b=>b.length>1);
  const controls={};for(const n of new Set(classes.map(b=>b[0].values.length))){const gg=len.get(n);const freq=new Map();for(const g of gg){const k=g.values.join(",");freq.set(k,(freq.get(k)||0)+1)}const equal=[...freq.values()].reduce((a,k)=>a+k*(k-1)/2,0);controls[n]={groups:gg.length,pairs:gg.length*(gg.length-1)/2,equal}}
  const pairs=classes.flatMap(b=>b.flatMap((a,i)=>b.slice(i+1).map(z=>({a,b:z,positions:a.values.reduce((s,v,j)=>s+(v===z.values[j]),0)}))));
  return {groups:all.length,wraps:all.filter(g=>g.split.length>1).length,classes:classes.length,pairs:pairs.length,identical:pairs.filter(p=>p.positions===p.a.values.length).length,controls,pairDetails:pairs}
 }
 const parts=transcription.split(/^\s*%\s*$/m), pages=[];
 for(let p=0;p<=55;p++)if(p!==50)pages.push(parse(parts[p<50?p:p-1],p));
 const scans=[1,3,4,5,6,7,8,9,10,11,12,13,14,15,16];
 const lp1parts=lp1.split(/^\s*%\s*$/m).filter(t=>[...t].some(ch=>idx.has(ch)));
 if(lp1parts.length!==scans.length)throw Error("LP1 page count "+lp1parts.length);
 const controls=lp1parts.map((t,i)=>parse(t,scans[i]));
 const source=census(pages), historical=census(controls);
 const actual47=pages.find(p=>p.page===47).groups.filter(g=>g.split.length>1).map(geom);
 const locked47=new Set(actual47);
 const nullInput=pages.filter(p=>p.page!==47).map(p=>({page:p.page,breaks:p.breaks,lengths:p.groups.map(g=>g.values.length),total:p.total}));
 function layout(lengths,breaks){
  const keys=[];let off=0,j=0;
  for(const n of lengths){let end=off+n;while(j<breaks.length&&breaks[j]<=off)j++;
   if(j<breaks.length&&breaks[j]<end){let split=[],start=off;while(j<breaks.length&&breaks[j]<end){split.push(breaks[j]-start);start=breaks[j++]}split.push(end-start);keys.push(off+":"+split.join(","))}
   off=end;
  }return keys
 }
 for(const p of pages){
  const want=p.groups.filter(g=>g.split.length>1).map(geom), got=layout(p.groups.map(g=>g.values.length),p.breaks);
  if(JSON.stringify(want)!==JSON.stringify(got))throw Error("source layout mismatch p"+p.page)
 }
 let state=0x8a39d47b;
 function random(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
 function shuffle(xs){const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 let hist={}, h47={}, pairsSum=0, p47sum=0,ge17=0,ge2=0,both=0, target=0, exacttwo=0;
 const g1="44:4,2",g2="206:1,5";
 for(let k=0;k<trials;k++){
  const m=new Map(actual47.map(g=>[g,1]));let pairCount=0,p47=0,hit1=0,hit2=0;
  for(const p of nullInput){
   const ks=layout(shuffle(p.lengths),p.breaks);
   for(const g of ks){const count=m.get(g)||0;pairCount+=count;m.set(g,count+1);if(locked47.has(g))p47++;if(g===g1)hit1++;if(g===g2)hit2++;if(p.page===32&&g===g1)target++}
  }
  pairsSum+=pairCount;p47sum+=p47;hist[pairCount]=(hist[pairCount]||0)+1;h47[p47]=(h47[p47]||0)+1;
  if(pairCount>=17)ge17++;if(p47>=2)ge2++;if(pairCount>=17&&p47>=2)both++;if(hit1&&hit2)exacttwo++;
 }
 return {source,historical,null:{trials,seed:"0x8a39d47b",meanPairs:pairsSum/trials,ge17,meanP47Partners:p47sum/trials,ge2,both,targetP32:target,bothP47Geometries:exacttwo,hist,h47}}
}
const r=experiment(read("resources/lp2-transcription.txt"),JSON.parse(read("resources/liber-primus/lp2-corpus.json")).runes,read("resources/transcriptions/lp1_wulfic_canonical.txt"));
assert.deepEqual([r.source.groups,r.source.wraps,r.source.classes,r.source.pairs,r.source.identical],[2928,388,15,17,0]);
assert.deepEqual([r.historical.groups,r.historical.wraps,r.historical.classes,r.historical.pairs,r.historical.identical],[698,74,3,3,0]);
const target=r.source.pairDetails.find(p=>p.a.page===32&&p.b.page===47);
assert.deepEqual(target.a.values,[21,17,12,27,20,24]);
assert.deepEqual(target.b.values,[17,7,27,18,22,11]);
assert.equal(target.positions,0);
assert.deepEqual([r.null.ge17,r.null.ge2,r.null.both,r.null.targetP32,r.null.bothP47Geometries],[7401,312,287,74,27]);
console.log(JSON.stringify(r,null,2));
