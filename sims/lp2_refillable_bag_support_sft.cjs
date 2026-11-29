'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
function solve(gp,tr,ink){
 const pages=gp.pages.slice(0,56), starts=new Map(), C=[], line=new Set(), page=new Set(), large=new Set(), word=new Set();
 const chunks=tr.split('%').map(x=>x.trim()).filter(x=>[...x].some(c=>gp.runes.includes(c)));
 let ci=0;
 for(const p of pages){
  starts.set(p.page,C.length);page.add(C.length);
  if(!p.indices.length)continue;
  const text=chunks[ci++];let local=[];
  for(const ch of text){
   const i=gp.runes.indexOf(ch);
   if(i>=0){local.push(i);continue;}
   const t=C.length+local.length;
   if(ch==='/')line.add(t);
   if(ch==='-'||ch==='.')word.add(t);
  }
  assert.deepEqual(local,p.indices,'source page '+p.page);C.push(...local);
 }
 assert.equal(C.length,12956);
 for(const p of ink.pages)if(p.page<56)for(const m of p.large_punctuation||[])large.add(starts.get(p.page)+m[0]);
 const union=(...sets)=>new Set(sets.flatMap(x=>[...x]));
 const families={none:new Set(),page,line,large,pageLarge:union(page,large),pageLineLarge:union(page,line,large),allPrinted:union(page,line,large,word)};
 const coords=t=>{let p=pages[0];for(const q of pages)if(starts.get(q.page)<=t&&q.indices.length)p=q;else if(starts.get(q.page)>t)break;return [p.page,t-starts.get(p.page)]};
 function compute(a,allowed,m,initialPartial=false){
  const n=a.length,d=new Int32Array(n+1).fill(n+1),back=new Int32Array(n+1).fill(-1);d[0]=0;
  for(let i=0;i<n;i++){
   if(d[i]>n)continue;let seen=0;
   for(let j=i;j<n&&j<i+m;j++){
    const b=1<<a[j];if(seen&b)break;seen|=b;
    const t=j+1,charge=t===n||t-i===m||allowed.has(t)||initialPartial&&i===0?0:1;
    if(d[i]+charge<d[t]){d[t]=d[i]+charge;back[t]=i;}
   }
  }
  const cuts=[];for(let t=n;t>0;t=back[t]){assert(back[t]>=0);cuts.push([back[t],t]);}
  cuts.reverse();
  assert.equal(cuts.filter(([s,t])=>t<n&&t-s!==m&&!allowed.has(t)&&!(initialPartial&&s===0)).length,d[n]);
  return {extra:d[n],bags:cuts.length,first:cuts.slice(0,10)};
 }
 function greedy(a){
  let cuts=[],seen=0,s=0;
  for(let i=0;i<a.length;i++){const bit=1<<a[i];if(seen&bit){cuts.push([s,i]);s=i;seen=0;}seen|=bit;}
  if(s<a.length)cuts.push([s,a.length]);return cuts;
 }
 function strict(a,boundaries,m){
  const cuts=[...new Set([0,...boundaries,a.length])].filter(x=>x>=0&&x<=a.length).sort((a,b)=>a-b);
  let invalid=0,blocks=0,first=null,badSegments=0;
  for(let z=0;z+1<cuts.length;z++){
   let bad=false;
   for(let s=cuts[z];s<cuts[z+1];s+=m){const t=Math.min(s+m,cuts[z+1]);blocks++;const last=new Map();
    for(let i=s;i<t;i++){if(last.has(a[i])){invalid++;bad=true;first??=[last.get(a[i]),i];}last.set(a[i],i);}
   }
   if(bad)badSegments++;
  }
  return {blocks,invalid,badSegments,segments:cuts.length-1,first};
 }
 let checks=0;
 for(let n=1;n<=7;n++)for(let k=0;k<3**n;k++){
  let x=k,a=[];for(let i=0;i<n;i++){a.push(x%3);x=Math.floor(x/3);}
  const allowed=new Set([2,5]);let best=Infinity,gmin=Infinity,partial=Infinity;
  for(let mask=0;mask<2**(n-1);mask++){
   let s=0,v=0,vp=0,ok=true,bags=0;
   for(let t=1;t<=n;t++)if(t===n||(mask>>(t-1)&1)){
    const u=a.slice(s,t);if(u.length>3||new Set(u).size!==u.length){ok=false;break;}
    if(t<n&&u.length!==3&&!allowed.has(t)){v++;if(s!==0)vp++;}bags++;s=t;
   }
   if(ok){best=Math.min(best,v);partial=Math.min(partial,vp);gmin=Math.min(gmin,bags);}
  }
  assert.equal(compute(a,allowed,3).extra,best);assert.equal(compute(a,allowed,3,true).extra,partial);assert.equal(greedy(a).length,gmin);checks++;
 }
 const modes=[];
 for(const hold of [false,true]){
  const a=[],clock=[0];
  for(const x of C){if(!hold||x!==0)a.push(x);clock.push(a.length);}
  const m=hold?28:29,transform=s=>new Set([...s].map(x=>clock[x]).filter(x=>x!==undefined));
  const g=greedy(a),phase=[];
  let maxDistinct=0,maxDistinctAt=0,left=0;const last=new Map();
  for(let i=0;i<a.length;i++){left=Math.max(left,(last.get(a[i])??-1)+1);last.set(a[i],i);if(i-left+1>maxDistinct){maxDistinct=i-left+1;maxDistinctAt=left;}}
  for(let first=1;first<=m;first++)phase.push(strict(a,new Set([first]),m).invalid);
  const rows={};
  for(const [name,s] of Object.entries(families)){
   const b=transform(s);const cuts=[...b].filter(x=>x>0&&x<a.length);
   const strictResult=strict(a,b,m),d=compute(a,b,m),partial=compute(a,b,m,true);
   rows[name]={internalTypedCuts:cuts.length,strict:strictResult,minimumHiddenRefills:d.extra,minimumHiddenWithUnknownInitialPhase:partial.extra};
  }
  const inverse=[];for(let t=0;t<C.length;t++)if(!hold||C[t]!==0)inverse.push(t);
  const first=rows.pageLineLarge.strict.first;
  const adjacent=[],typed=transform(families.pageLineLarge);
  for(let i=1;i<a.length;i++)if(a[i]===a[i-1])adjacent.push({i,physical:coords(inverse[i]),value:a[i],typed:typed.has(i)});
  modes.push({hold,alphabet:m,n:a.length,minArbitraryBags:g.length,minArbitraryRefills:g.length-1,longestGreedyBag:Math.max(...g.map(([s,t])=>t-s)),maxDistinct,maxDistinctAt,exhaustionOnlyUnknownPhase:{tested:phase.length,minDuplicates:Math.min(...phase),zeroPhases:phase.filter(x=>x===0).length},rows,firstCombinedContradiction:first?.map(i=>coords(inverse[i])),adjacentCount:adjacent.length,adjacentWithoutCombinedTypedCut:adjacent.filter(x=>!x.typed).length,firstUntypedAdjacent:adjacent.find(x=>!x.typed)});
 }
 // Mixed F: every full bag must contain all 28 nonzero symbols, consecutive
 // in the nonzero projection. Its longest unique interval is <28.
 assert(modes[1].maxDistinct<28);
 const mixed={fullBagImpossible:true,minimumHiddenRefills:Object.fromEntries(Object.entries(modes[1].rows).map(([k,v])=>[k,v.minimumHiddenRefills])),minimumHiddenWithUnknownInitialPhase:Object.fromEntries(Object.entries(modes[1].rows).map(([k,v])=>[k,v.minimumHiddenWithUnknownInitialPhase]))};
 return {checks,sourceRunes:C.length,sourcePages:pages.length,modes,mixed};
}
if(require.main===module){const read=p=>fs.readFileSync(path.join(root,p),'utf8');console.log(JSON.stringify(solve(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/liber-primus/lp2-transcription.txt'),JSON.parse(read('resources/liber-primus/lp2-ink-annotations.json'))),null,2));}
module.exports={solve};
