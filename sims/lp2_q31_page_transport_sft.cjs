"use strict";
// #3571. Only the eight pinned q31 saturation witnesses; no donor search.
function run(t,cs,s){
const gp=JSON.parse(cs),R=gp.runes.join(""),rg=new RegExp("["+R+"]+","gu");
let physical=0,tape="",pages=[],pageTape={};
for(const c of t){if(c==="%"){physical++;continue;}if(c==="/"||/\s/u.test(c))continue;const p=physical+(physical>=50?1:0);pages.push(p);tape+=c;if(R.includes(c))(pageTape[p]??=[]).push(R.indexOf(c));}
for(const p of gp.pages)if((pageTape[p.page]||[]).join(",")!==p.indices.join(","))throw Error("page mismatch");
const groups=[...tape.matchAll(rg)].filter(m=>pages[m.index]<56).map((m,i)=>({w:m[0],i,p:pages[m.index],q:pages[m.index+m[0].length-1]}));
const N=groups.length,counts=new Map();for(const z of groups){if(!counts.has(z.w))counts.set(z.w,[]);counts.get(z.w).push(z)}
if(N!==2896||counts.size!==2731||groups.filter(z=>z.p!==z.q).length!==32)throw Error("geometry");
const norm=w=>w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
const tokens=new Map(gp.translit.map((x,i)=>[x,gp.runes[i]]));tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
const cache=new Map();function variants(raw){
 const w=norm(raw);if(cache.has(w))return cache.get(w);const suffix=new Map([[w.length,[""]]]);
 for(let i=w.length-1;i>=0;i--){const out=new Set();for(let k=1;k<=3&&i+k<=w.length;k++){const g=tokens.get(w.slice(i,i+k));if(g)for(const tail of suffix.get(i+k))out.add(g+tail)}suffix.set(i,[...out])}
 const v=suffix.get(0);if(!v.length)throw Error(w);if(w==="WISDOM")v.push("WIDSOM".split("").map(c=>tokens.get(c)).join(""));
 const x={w,V:[...new Set(v)]};cache.set(w,x);return x;
}
let sh=s;const start=sh.search(/\*\*\* START OF/i);if(start>=0)sh=sh.slice(sh.indexOf("\n",start)+1);const end=sh.search(/\*\*\* END OF/i);if(end>=0)sh=sh.slice(0,end);
const ws=(sh.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]).map(variants);
const rep=[...counts.values()].filter(z=>z.length>1),need=groups.filter(z=>counts.get(z.w).length>1&&z.p===z.q).map(z=>z.p);
const dist=(p,z)=>Math.max(0,z.p-p,p-z.q);
// Ordered interval-to-point matching has Monge costs: uncross any crossing.
function minDist(need,supply){let v=new Int32Array(need.length+1);v.fill(1e8);v[0]=0;for(const s of supply)for(let j=need.length;j>0;j--)v[j]=Math.min(v[j],v[j-1]+dist(need[j-1],s));return v.at(-1)}
function maxLocal(need,supply){let taken=Array(supply.length).fill(-1);function aug(i,seen){for(let j=0;j<supply.length;j++){if(seen.has(j)||dist(need[i],supply[j]))continue;seen.add(j);if(taken[j]<0||aug(taken[j],seen)){taken[j]=i;return true}}return false}let n=0;for(let i=0;i<need.length;i++)if(aug(i,new Set))n++;return n}
function brute(need,supply){let best=Infinity;function f(i,used,score){if(i===need.length){best=Math.min(best,score);return}for(let j=0;j<supply.length;j++)if(!used.has(j)){used.add(j);f(i+1,used,score+dist(need[i],supply[j]));used.delete(j)}}f(0,new Set,0);return best}
let seed=3571;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}let controls=0;
for(let i=0;i<1000;i++){let a=Array.from({length:1+rnd(4)},()=>rnd(6)).sort((a,b)=>a-b),b=Array.from({length:a.length+rnd(3)},()=>{let p=rnd(6);return {p,q:p+rnd(2)}}).sort((a,b)=>a.p-b.p||a.q-b.q);if(!b.every((z,j)=>j===0||z.q>=b[j-1].q))continue;if(minDist(a,b)!==brute(a,b))throw Error("Monge failure");controls++}
let rows=[];
for(let off=1509;off<=1516;off++){
 const donor=ws.slice(off,off+N),freq=new Map();for(const z of donor)freq.set(z.w,(freq.get(z.w)||0)+1);
 const sat=[...freq].filter(([w,n])=>n>31*cache.get(w).V.length).map(([w,n])=>({w,n,ex:n-31*cache.get(w).V.length}));
 const cap=[...freq].reduce((n,[w,f])=>n+Math.min(f,31*cache.get(w).V.length),0);
 if(cap!==2731||sat.reduce((n,z)=>n+z.ex,0)!==165)throw Error("saturation");
 const names=new Set(sat.map(x=>x.w)),supply=groups.filter(z=>names.has(donor[z.i].w));
 if(!supply.every((z,i)=>!i||z.p>=supply[i-1].p&&z.q>=supply[i-1].q))throw Error("unordered intervals");
 const byType=sat.map(x=>supply.filter(z=>donor[z.i].w===x.w));let groupLB=0;
 for(const occ of rep){const req=occ.filter(z=>z.p===z.q).map(z=>z.p);groupLB+=Math.min(...byType.map(s=>req.length-maxLocal(req,s)))}
 const local=maxLocal(need,supply),pageDeficits=[];
 for(let p=0;p<56;p++){const n=need.filter(x=>x===p).length,cap=supply.filter(z=>dist(p,z)===0).length;if(n>cap)pageDeficits.push({p,n,cap});}
 rows.push({off,cap,sat,need:need.length,supply:supply.length,maxLocal:local,minCross:need.length-local,minDistance:minDist(need,supply),groupLB,pageDeficits});
}
return {controls,repTypes:rep.length,repOcc:rep.reduce((n,x)=>n+x.length,0),rows};
}
module.exports={run};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),root=path.resolve(__dirname,"..");
const out=run(...["resources/transcriptions/lp2-image-corrected.txt","resources/liber-primus/lp2-corpus.json","resources/control/shakespeare_first300k.txt"].map(p=>fs.readFileSync(path.join(root,p),"utf8")));
assert.deepEqual(out.rows.map(x=>x.minCross),[11,12,11,12,11,11,9,10]);
assert.deepEqual(out.rows.map(x=>x.minDistance),[13,14,13,14,13,13,11,12]);console.log(JSON.stringify(out,null,2));}
