"use strict";
// Exact p47 shared-clock pair incompatibility and CSP gate, Node22, no network.
const fs=require("node:fs"),path=require("node:path");const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
function clockExperiment(gp,transcription,dictionary,ink){
 const mod=x=>(x%29+29)%29,check=(b,m)=>{if(!b)throw Error(m)};
 const raw=gp.pages.find(p=>p.page===47).indices.slice(38,212);
 const rows=Array.from({length:29},(_,i)=>raw.slice(6*i,6*i+6));
 const features=rows.map(v=>[...v,...[v,v.slice(1,-1),v.slice(2,-2)].flatMap(a=>[a.reduce((x,y)=>mod(x+y),0),a.reduce((x,y)=>mod(x*y),1)])]);
 const glyph=new Map(gp.runes.map((r,i)=>[r,i]));
 const words=(transcription.split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>glyph.get(x)));
 const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
 check(words.length===2896&&words.flat().length===12956&&words.flat().every((v,i)=>v===tape[i]),"canonical");
 const tokens=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(s){s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){a.push(21);i+=3}else if(s.startsWith("IO",i)){a.push(27);i+=2}else{const t=tokens.find(t=>s.startsWith(t.s,i));check(t,"token");a.push(t.i);i+=t.s.length}}return a}
 const byLen=new Map();for(const line of dictionary.split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+(\d+)$/);if(!m)continue;const p=encode(m[1]),a=byLen.get(p.length)||new Map();a.set(p.join(","),p);byLen.set(p.length,a)}
 for(const [k,a] of byLen)byLen.set(k,[...a.values()]);
 let cursor=0;const pages=gp.pages.filter(p=>p.page<=55).map(p=>{const st=cursor;cursor+=p.indices.length;return {page:p.page,st,end:cursor}});
 const reds=ink.pages.flatMap(p=>{const s=pages.find(x=>x.page===p.page);return s?(p.red_spans||[]).map(r=>({st:s.st+r.start,end:s.st+r.start+r.length})):[]});
 cursor=0;const groups=words.map((w,i)=>{const st=cursor;cursor+=w.length;return {w,i,st,pages:pages.filter(p=>p.st<cursor&&p.end>st).map(p=>p.page),red:reds.some(p=>p.st<cursor&&p.end>st)}});
 const targets=groups.filter(x=>!x.red&&!x.pages.includes(47)&&(x.w.length===11||x.w.length===12));
 check(targets.length===44,"black length11/12");
 const key={a:12,b:2,l:16,beta:14};
 const chart=Array.from({length:29},(_,s)=>mod(key.a*s+key.b));
 const shifts=features.map(row=>row.map(v=>mod(key.l*v+key.beta)));
 const FULL=(1<<24)-1;
 const mask=Array.from({length:29},(_,c)=>Array.from({length:29},(_,p)=>{
   const m=new Int32Array(29);
   for(let k=0;k<12;k++){m[shifts[chart[c]][k]]|=1<<k;m[shifts[chart[p]][k]]|=1<<(k+12)}return m
 }));
 // One exact lexical domain: ignore first rune, retain action mask at every later rune.
 function domain(w){
   let out=[];for(const p of byLen.get(w.length)||[]){
     const m=p.slice(1).map((x,j)=>mask[w[j]][p[j]][mod(w[j+1]-x)]);
     if(m.every(Boolean))out.push({p,m});
   }return out;
 }
 // Candidate conjunctions over a shared action vector. Each tuple is sufficient for the group's
 // interior under the relaxed unknown initial plaintext; no clock or initial state is inferred.
 function tuples(g,kind){
   const n=kind==="period12"?12:29, ds=domain(g.w), seen=new Map();
   for(const {p,m} of ds)for(let phase=0;phase<(kind==="period12"?12:1);phase++){
     const t=new Int32Array(n);t.fill(FULL);let ok=true;
     for(let j=0;j<m.length;j++){
       const v=kind==="period12"?(phase+j+1)%12:kind==="stateC"?g.w[j]:p[j];
       t[v]&=m[j];if(!t[v]){ok=false;break}
     }
     if(ok)seen.set(t.join(","),t);
   }
   return {i:g.i,nativeWords:ds.length,tuples:[...seen.values()]};
 }
 function compatible(t,u){for(let k=0;k<t.length;k++)if(!(t[k]&u[k]))return false;return true}
 function pairConflict(x,y){for(const t of x.tuples)for(const u of y.tuples)if(compatible(t,u))return false;return true}
 // A clique of k pairwise incompatible nonempty word constraints forces >=k-1 misses.
 // Exact maximum clique on this small graph, with a deterministic node cap. Empty domains
 // are counted separately as mandatory misses. Greedy coloring gives an upper bound.
 function certificate(data){
   const empty=data.filter(x=>!x.tuples.length).map(x=>x.i), non=data.filter(x=>x.tuples.length),n=non.length;
   const adj=Array.from({length:n},()=>new Set());let edgeCount=0;
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(pairConflict(non[i],non[j])){adj[i].add(j);adj[j].add(i);edgeCount++}
   let best=[],nodes=0,complete=true;const cap=1000000;
   function colorOrder(P){
     let remaining=[...P],order=[],bounds=[],color=0;
     while(remaining.length){color++;const next=[],chosen=[];for(const v of remaining){if(chosen.every(u=>!adj[v].has(u))){chosen.push(v);order.push(v);bounds.push(color)}else next.push(v)}remaining=next}
     return {order,bounds};
   }
   function dfs(R,P){
     if(++nodes>cap){complete=false;return}
     const {order,bounds}=colorOrder(P);
     for(let k=order.length-1;k>=0;k--){
       if(R.length+bounds[k]<=best.length)return;
       const v=order[k],next=order.slice(0,k).filter(u=>adj[v].has(u)),q=[...R,v];
       if(q.length>best.length)best=q;
       if(next.length)dfs(q,next);if(!complete)return;
     }
   }
   dfs([],Array.from({length:n},(_,i)=>i));
   for(let j=0;j<best.length;j++)for(let k=j+1;k<best.length;k++)check(adj[best[j]].has(best[k]),"invalid clique");
   return {empty,edgeCount,nonempty:n,maxClique:best.map(i=>non[i].i),nodes,complete,mandatoryMissLowerBound:empty.length+Math.max(0,best.length-1)};
 }
 function solve(data,budget=0,cap=200000){
   const n=data[0].tuples[0]?.length||data.find(x=>x.tuples.length)?.tuples[0].length||29;
   const initial=new Int32Array(n);initial.fill(FULL);
   const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
   let nodes=0,complete=true,first=null;
   function propagate(D){
     let changed=true;while(changed){changed=false;let dead=0;const counts=Array.from({length:n},()=>new Uint8Array(24));
       for(const g of data){
         const allow=new Int32Array(n);let viable=0;
         for(const t of g.tuples){
           if(!compatible(t,D))continue;
           viable++;for(let j=0;j<n;j++)allow[j]|=t[j]&D[j];
         }
         if(!viable){if(++dead>budget)return false;continue}
         for(let j=0;j<n;j++){let z=D[j]&~allow[j];while(z){const v=z&-z;counts[j][31-Math.clz32(v)]++;z^=v}}
       }
       for(let j=0;j<n;j++){let z=D[j],before=z;while(z){const v=z&-z;if(counts[j][31-Math.clz32(v)]+dead>budget)D[j]^=v;z^=v}
         if(!D[j])return false;if(D[j]!==before)changed=true}
     }return true
   }
   function dfs(D){
     if(++nodes>cap){complete=false;return false}
     if(!propagate(D))return false;
     let k=-1,best=25;for(let j=0;j<n;j++){let p=pop(D[j]);if(p>1&&p<best){best=p;k=j}}
     if(k<0){first=[...D].map(x=>31-Math.clz32(x));return true}
     let z=D[k];while(z){const v=z&-z;z^=v;const E=D.slice();E[k]=v;if(dfs(E))return true;if(!complete)return false}return false;
   }
   const found=dfs(initial);
   return {budget,found,complete,nodes,first};
 }
 function plant(kind,seed){
   const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
   const n=kind==="period12"?12:29,action=Array.from({length:n},()=>rng(24));
   const planted=targets.map(g=>{
     const p=byLen.get(g.w.length)[rng(byLen.get(g.w.length).length)],phase=rng(n),c=[rng(29)];
     for(let j=1;j<p.length;j++){
       const v=kind==="period12"?(phase+j)%12:kind==="stateC"?c[j-1]:p[j-1],k=action[v];
       c.push(mod(p[j]+shifts[chart[k<12?c[j-1]:p[j-1]]][k%12]));
     }
     const back=[p[0]];for(let j=1;j<c.length;j++){
       const v=kind==="period12"?(phase+j)%12:kind==="stateC"?c[j-1]:back[j-1],k=action[v];
       back.push(mod(c[j]-shifts[chart[k<12?c[j-1]:back[j-1]]][k%12]));
     }
     check(back.every((x,j)=>x===p[j]),"plant replay");
     return {i:g.i,w:c,p};
   });
   const data=planted.map(g=>tuples(g,kind)),D=Int32Array.from(action,k=>1<<k);
   check(data.every(g=>g.tuples.some(t=>compatible(t,D))),"true clock omitted");
   const cert=certificate(data);check(cert.mandatoryMissLowerBound===0,"false pair conflict");
   const result=solve(data,0,20000);
   return {kind,seed,action,cert,result};
 }
 const ds=targets.map(g=>({i:g.i,length:g.w.length,pages:g.pages,words:domain(g.w).length}));
 check(ds.every(x=>x.words),"frozen finalist loses domain");
 const results=["period12","stateC","stateP"].map(kind=>{
   const data=targets.map(g=>tuples(g,kind)),cert=certificate(data);
   const exact=cert.mandatoryMissLowerBound>3?{skipped:"explicit clique certificate excludes <=3 misses"}:solve(data,3);
   return {kind,domains:data.map(g=>({i:g.i,nativeWords:g.nativeWords,tuples:g.tuples.length})),cert,exact};
 });
 const plants=[plant("period12",3301),plant("stateC",3302),plant("stateP",3303)];
 return {key,targets:ds,results,plants};
}
const p=["resources/liber-primus/lp2-corpus.json","resources/transcriptions/lp2-image-corrected.txt","resources/control/english_wordfreq_textblob.txt","resources/liber-primus/lp2-ink-annotations.json"];
console.log(JSON.stringify(clockExperiment(JSON.parse(read(p[0])),read(p[1]),read(p[2]),JSON.parse(read(p[3]))),null,2));
