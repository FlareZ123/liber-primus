'use strict';
// LP2 word exterior pair indexed arbitrary chart: exact finite dictionary search.
function run(gp,printed,lexicon){
 const rmap=new Map(gp.runes.map((x,i)=>[x,i]));
 const tokens=gp.translit.map((x,i)=>[x,i]).sort((a,b)=>b[0].length-a[0].length);
 const words=printed.split("%").slice(0,55).join("").replace(/\/\s*/gu,"").match(/[\u16A0-\u16FF]+/gu).map(w=>[...w].map(x=>rmap.get(x)));
 const physical=gp.pages.filter(p=>p.page>=0&&p.page<=55).flatMap(p=>p.indices);
 if(words.length!==2896||words.flat().join(",")!==physical.join(","))throw Error("Source mismatch");
 const cutoff=gp.pages.filter(p=>p.page<40).reduce((s,p)=>s+p.indices.length,0);
 /** @param {string} w */
 function encode(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/K/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");let a=[];while(w.length){let t=tokens.find(t=>w.startsWith(t[0]));if(!t)return null;a.push(t[1]);w=w.slice(t[0].length)}return a}
 /** @param {number[]} a */
 function shape(a){let m=new Map;return a.map(x=>{if(!m.has(x))m.set(x,m.size);return m.get(x)}).join(",")}
 const index=new Map, bylen=new Map;
 for(const l of lexicon.split("\n")){const m=l.trim().match(/^([a-z]+)\s+(\d+)$/u);if(!m)continue;let w=encode(m[1]);if(!w||w.length<3)continue;w=w.slice(1,-1);let p=shape(w),key=w.join(",");if(!index.has(p))index.set(p,new Map);index.get(p).set(key,w);if(!bylen.has(w.length))bylen.set(w.length,[]);bylen.get(w.length).push(w)}
 const dictionary=new Set([...index.values()].flatMap(m=>[...m.keys()]));
 const obs=[];let offset=0;
 for(let i=0;i<words.length;i++){const w=words[i];if(w.length>=3)obs.push({i,k:w[0]*29+w.at(-1),b:w.slice(1,-1),train:offset<cutoff});offset+=w.length}
 /** @param {any[]} rows */
 function group(rows){const g=new Map;for(const x of rows){if(!g.has(x.k))g.set(x.k,[]);g.get(x.k).push({...x,d:[...(index.get(shape(x.b))??new Map).values()]})}return g}
 /** @param {any[]} g @param {number} cap */
 function solve(g,cap){let best=-1,bestMap=null,nodes=0,aborted=false;let map=new Int8Array(29).fill(-1),inv=new Int8Array(29).fill(-1),all=g.filter(x=>x.d.length),chosen=[],bestChosen=[];
 function valid(b,p){for(let j=0;j<b.length;j++){let x=b[j],y=p[j];if(map[x]>=0&&map[x]!==y||inv[y]>=0&&inv[y]!==x)return false}return true}
 function dfs(rest,score){if(score>best){best=score;bestMap=[...map];bestChosen=chosen.slice()}if(best===all.length||score+rest.length<=best)return;if(++nodes>cap){aborted=true;return}
 let k=-1,ds=null;for(let i=0;i<rest.length;i++){let x=rest[i],cand=x.d.filter(p=>valid(x.b,p));if(ds===null||cand.length<ds.length){k=i;ds=cand}if(ds.length===0)break}
 const x=rest[k],r=rest.filter((_,i)=>i!==k);
 for(const p of ds){let added=[];for(let j=0;j<x.b.length;j++){let c=x.b[j],v=p[j];if(map[c]<0){map[c]=v;inv[v]=c;added.push(c)}}chosen.push(x.i);dfs(r,score+1);chosen.pop();for(let c of added){inv[map[c]]=-1;map[c]=-1}if(best===all.length||aborted)return}dfs(r,score)}
 dfs(all,0);return {best,bestMap,bestChosen,nodes,aborted,total:g.length,patternEligible:all.length}}
 /** @param {number[]} map */
 function complete(map){let used=new Set(map.filter(x=>x>=0)),free=Array.from({length:29},(_,i)=>i).filter(x=>!used.has(x));return map.map(x=>x>=0?x:free.shift())}
 function fit(rows,cap){let rr=[],keys=new Map;for(const [k,g] of group(rows)){let x=solve(g,cap);rr.push({k,...x});keys.set(k,complete(x.bestMap))}return {rr,keys}}
 function decode(rows,keys){let hits=0,truth=0,runes=0,covered=0;for(const x of rows){let m=keys.get(x.k)??Array.from({length:29},(_,i)=>i),p=x.b.map(v=>m[v]);hits+=dictionary.has(p.join(","));if(x.truth){truth+=p.reduce((s,v,j)=>s+(v===x.truth[j]),0);runes+=p.length;covered+=p.join(",")===x.truth.join(",")}if(new Set(m).size!==29||p.some((v,j)=>m.indexOf(v)!==x.b[j]))throw Error("not bijective")}return {words:rows.length,hits,truth,runes,covered}}
 function summary(f){return {states:f.rr.length,best:f.rr.reduce((s,x)=>s+x.best,0),upper:f.rr.reduce((s,x)=>s+(x.aborted?x.patternEligible:x.best),0),patternEligible:f.rr.reduce((s,x)=>s+x.patternEligible,0),nodes:f.rr.reduce((s,x)=>s+x.nodes,0),aborted:f.rr.filter(x=>x.aborted).map(({k,best,patternEligible,nodes})=>({k,best,patternEligible,nodes})),incompatible:f.rr.filter(x=>!x.aborted&&x.best<x.patternEligible).map(({k,best,patternEligible,nodes})=>({k,best,patternEligible,nodes}))}}
 let seed=0x10c1cada;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 function perm(){let a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function oracleCoverage(rows){let seen=new Map;for(const x of rows.filter(x=>x.train)){if(!seen.has(x.k))seen.set(x.k,new Set);for(const v of x.b)seen.get(x.k).add(v)}let seenCount=0,held=0,full=0,states=new Set,ambigBits=0;const novel=new Map;for(const x of rows.filter(x=>!x.train)){const s=seen.get(x.k)??new Set;held+=x.b.length;seenCount+=x.b.filter(v=>s.has(v)).length;full+=x.b.every(v=>s.has(v));if(!novel.has(x.k))novel.set(x.k,new Set);for(const v of x.b)if(!s.has(v))novel.get(x.k).add(v);if(!seen.has(x.k))states.add(x.k)}
 for(const [k,n] of novel){const available=29-(seen.get(k)?.size??0);for(let i=0;i<n.size;i++)ambigBits+=Math.log2(available-i)}
 return {heldRunes:held,seenCount,fullySeenWords:full,unseenStates:states.size,ambiguityBits:ambigBits}}
 const full=fit(obs,20000),train=fit(obs.filter(x=>x.train),20000),test=obs.filter(x=>!x.train);
 let out={source:{words:words.length,runes:physical.length,cutoff,interiors:obs.length,dict:dictionary.size},original:{full:summary(full),fullReplay:decode(obs,full.keys),train:summary(train),held:decode(test,train.keys),oracle:oracleCoverage(obs)},controls:[]};
 for(let p=0;p<2;p++){
 const ks=new Map;let rows=obs.map(x=>{if(!ks.has(x.k))ks.set(x.k,perm());let pool=bylen.get(x.b.length),truth=pool[rand(pool.length)],b=truth.map(v=>ks.get(x.k)[v]);return {...x,b,truth}});
 const a=fit(rows.filter(x=>x.train),20000),b=fit(rows,20000),held=rows.filter(x=>!x.train);out.controls.push({type:"native-plant",full:summary(b),fullReplay:decode(rows,b.keys),train:summary(a),held:decode(held,a.keys),oracle:oracleCoverage(rows)})
 }
 const random=obs.map(x=>{let p=perm();return {...x,b:x.b.map(v=>p[v])}}),rr=fit(random,20000);out.controls.push({type:"independent-per-word-rune-shuffle",full:summary(rr),fullReplay:decode(random,rr.keys)});
 return out
}
module.exports={run};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');const out=run(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/liber-primus/lp2-transcription.txt'),read('resources/control/english_wordfreq_textblob.txt'));require('node:assert/strict').equal(out.original.full.best,2333);require('node:assert/strict').equal(out.original.full.upper,2333);console.log(JSON.stringify(out,null,2))}
