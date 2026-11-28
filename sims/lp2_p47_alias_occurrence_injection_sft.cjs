"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname,"..");
const corpus = JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const signed = fs.readFileSync(path.join(root,"resources/historical/cicada2016-4gq25-outguess.asc"),"utf8");
const words = signed.split("-----BEGIN PGP SIGNATURE-----")[0].slice(signed.indexOf("Hello.")).split(/[^A-Za-z0-9]+/u).filter(x=>/^[A-Za-z]+$/u.test(x)).map(x=>x.toUpperCase());
const rect = corpus.pages.find(p=>p.page===47).indices.slice(38,212);
assert.equal(words.length,43); assert.equal(rect.length,174);
/** @param {number[]} rect @param {string[]} words */
function analyze(rect,words){
 const hits=[];for(let row=0;row<29;row++){const vals=rect.slice(row*6,row*6+6);for(let d=0;d<3;d++){const a=vals.slice(d,6-d);const pair=[a.reduce((s,x)=>(s+x)%29,0),a.reduce((s,x)=>s*x%29,1)];const starts=words.flatMap((w,i)=>w===words[pair[0]]&&words[i+1]===words[pair[1]]?[i]:[]);if(starts.length)hits.push({row,d,pair,starts});}}
 const publicRows=new Set([2,8,19]),stateRows=new Set([2,3,4,5,6,8,15,19,23]);
 const scopes={global:(h,j)=>"0",layer:(h,j)=>String(h.d),component:(h,j)=>String(j),layerComponent:(h,j)=>`${h.d}/${j}`,publicClass:(h,j)=>String(publicRows.has(h.row)),stateClass:(h,j)=>String(stateRows.has(h.row)),row:(h,j)=>String(h.row)};
 function solve(group,scope,injective){
  let best=-1,count=0;const direct=new Map(),reverse=new Map();
  function visit(i,n){
   if(n+group.length-i<best)return;
   if(i===group.length){if(n>best){best=n;count=0;}if(n===best)count++;return;}
   const h=group[i];
   for(const start of h.starts){
    const additions=[];let valid=true;
    for(let j=0;j<2;j++){
     const key=scope(h,j)+"/"+h.pair[j], rev=scope(h,j)+"/"+(start+j);
     if(direct.has(key)&&direct.get(key)!==start+j || injective&&reverse.has(rev)&&reverse.get(rev)!==h.pair[j]){valid=false;break;}
     if(!direct.has(key)){direct.set(key,start+j);additions.push([direct,key]);}
     if(injective&&!reverse.has(rev)){reverse.set(rev,h.pair[j]);additions.push([reverse,rev]);}
    }
    if(valid)visit(i+1,n+1);
    for(const [map,key] of additions.reverse())map.delete(key);
   }
   visit(i+1,n);
  }
  visit(0,0);return{best,count};
 }
 const results={};for(const [name,scope] of Object.entries(scopes)){results[name]={all:solve(hits,scope,true),public:solve(hits.filter(h=>publicRows.has(h.row)),scope,true),allDeterministic:solve(hits,scope,false),publicDeterministic:solve(hits.filter(h=>publicRows.has(h.row)),scope,false)};}
 const aliases=Object.fromEntries([...new Set(words.slice(0,29))].map(w=>[w,words.slice(0,29).flatMap((v,i)=>v===w?[i]:[])]).filter(([,ids])=>ids.length>1));
 const classes=Object.values(aliases);
 const map=Array.from({length:29},(_,i)=>i);
 function* perms(xs){if(!xs.length){yield [];return;}for(let i=0;i<xs.length;i++)for(const tail of perms(xs.filter((_,j)=>i!==j)))yield [xs[i],...tail];}
 let permutationCount=0,maxAll=0;const fitPublic=[];
 const matches=h=>h.starts.includes(map[h.pair[0]])&&map[h.pair[1]]===map[h.pair[0]]+1;
 function enumerate(i){
  if(i===classes.length){permutationCount++;const good=hits.filter(matches);maxAll=Math.max(maxAll,good.length);if(hits.filter(h=>publicRows.has(h.row)).every(matches))fitPublic.push({map:Object.fromEntries(Object.entries(aliases).map(([w,ids])=>[w,ids.map(i=>[i,map[i]])])),holdoutHits:good.filter(h=>!publicRows.has(h.row)).map(h=>[h.row,h.d]),holdoutFailures:hits.filter(h=>!publicRows.has(h.row)&&!matches(h)).map(h=>[h.row,h.d])});return;}
  const ids=classes[i];for(const p of perms(ids)){ids.forEach((x,j)=>map[x]=p[j]);enumerate(i+1);}
 }
 enumerate(0);
 return{hits,results,aliases,permutationCount,maxAll,fitPublic};
}
const result=analyze(rect,words);
assert.equal(result.hits.length,12);
assert.equal(result.results.global.all.best,8);
assert.equal(result.results.layerComponent.all.best,10);
assert.equal(result.results.row.all.best,12);
assert.equal(result.permutationCount,5760);
assert.equal(result.maxAll,8);
assert.equal(result.fitPublic.length,4);
assert.equal(Math.max(...result.fitPublic.map(x=>x.holdoutHits.length)),3);
console.log(JSON.stringify(result,null,2));
