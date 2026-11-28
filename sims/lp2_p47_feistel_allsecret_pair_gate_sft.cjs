"use strict";
/** All-secret pair Feistel recovery plus literal p47 six-column network.
 * Word boundaries fixed; odd unpaired centers ignored in gates (a relaxation).
 */
const assert=require("node:assert/strict"),M=x=>((x%29)+29)%29;
function inputs(gp,transcript,dictionary){
 const rm=new Map(gp.runes.map((x,i)=>[x,i]));
 const words=(transcript.split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>rm.get(x)));
 assert.equal(words.length,2896);assert.deepEqual(words.flat(),gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices));
 const rows=Array.from({length:29},(_,i)=>gp.pages.find(p=>p.page===47).indices.slice(38+6*i,44+6*i)),columns=Array.from({length:6},(_,j)=>rows.map(w=>w[j]));
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 const bylen=Array.from({length:30},()=>new Map());
 for(const line of dictionary.split(/\r?\n/)){
  const m=/^([a-z]+)\s+(\d+)$/i.exec(line.trim());if(!m)continue;
  let s=m[1].toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),a=[];
  while(s){if(s.startsWith("ING")){a.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){a.push(27);s=s.slice(2);continue}const t=tokens.find(([v])=>s.startsWith(v));if(!t){a=[];break}a.push(t[1]);s=s.slice(t[0].length)}
  if(a.length&&a.length<30)bylen[a.length].set(a.join(","),a);
 }
 const lex=bylen.map(x=>[...x.values()]);
 return {words,columns,lex,anchors:words.map((w,i)=>({w,i})).filter(x=>x.w.length>=13)};
}
/** @param {number} n @param {boolean} outer @param {boolean} flip */
function pairs(n,outer,flip){return Array.from({length:Math.floor(n/2)},(_,j)=>{const a=outer?j:2*j,b=outer?n-1-j:2*j+1;return flip?[b,a]:[a,b]})}
function pairCode(w,outer,flip=false){return pairs(w.length,outer,flip).map(([i,j])=>29*w[i]+w[j])}
function transform(w,fs,outer,pflip,cflip,decrypt){
 const from=pairs(w.length,outer,decrypt?cflip:pflip),to=pairs(w.length,outer,decrypt?pflip:cflip),y=w.slice();
 for(let j=0;j<from.length;j++){let [a,b]=from[j].map(i=>w[i]);
  if(decrypt){for(let k=fs.length-1;k>=0;k--)[a,b]=[M(b-fs[k][a]),a]}
  else{for(const f of fs)[a,b]=[b,M(a+f[b])]}
  y[to[j][0]]=a;y[to[j][1]]=b;
 }
 return y;
}
/** Two-round Feistel arbitrary F/G: derive exact partial table assignments. */
function assignment(p,c,outer,pflip,cflip){
 const P=pairCode(p,outer,pflip),C=pairCode(c,outer,cflip),v=new Int8Array(58).fill(-1);
 for(let j=0;j<P.length;j++){
  const a=Math.floor(P[j]/29),b=P[j]%29,x=Math.floor(C[j]/29),y=C[j]%29;
  const f=M(x-a),g=M(y-b);
  if((v[b]>=0&&v[b]!==f)||(v[29+x]>=0&&v[29+x]!==g))return null;
  v[b]=f;v[29+x]=g;
 }
 const entries=[];for(let i=0;i<58;i++)if(v[i]>=0)entries.push([i,v[i]]);
 return {p,entries};
}
const compatible=(a,b)=>a.entries.every(([i,x])=>b[i]<0||b[i]===x);
function merge(a,b){const v=b.slice();for(const [i,x] of a.entries)v[i]=x;return v}
/** Exact maximum number of dictionary-covered words with one common two-function key.
 * Stop after one witness at the first feasible support level; no key fitting to skipped anchors.
 */
function solve(domains,need=domains.length){
 let nodes=0;
 function dfs(ds,key,chosen,left){
  nodes++;if(!left)return {key:[...key],chosen};
  if(ds.length<left)return null;
  const filtered=ds.map(d=>({i:d.i,c:d.c.filter(a=>compatible(a,key))})).filter(d=>d.c.length);
  if(filtered.length<left)return null;
  filtered.sort((a,b)=>a.c.length-b.c.length);const d=filtered[0],rest=filtered.slice(1);
  for(const a of d.c){const z=dfs(rest,merge(a,key),chosen.concat([{i:d.i,p:a.p}]),left-1);if(z)return z}
  if(rest.length>=left)return dfs(rest,key,chosen,left);
  return null;
 }
 const result=dfs(domains,new Int8Array(58).fill(-1),[],need);
 return {nodes,result};
}
function gate(words,lex,outer,pflip,cflip){
 const domains=words.map((c,i)=>({i,c:lex[c.length].map(p=>assignment(p,c,outer,pflip,cflip)).filter(Boolean)}));
 const stats=[];let result=null;
 for(let k=domains.length;k>=1;k--){const z=solve(domains,k);stats.push({k,nodes:z.nodes,feasible:!!z.result});if(z.result){result=z.result;break}}
 return {domains:domains.map(d=>d.c.length),max:result?result.chosen.length:0,stats,result};
}
/** Direct exact search over all ordered subsets of literal six columns and all signs.
 * For each program, compare every paired-position projection against dictionary.
 */
function literal(data,outer,pflip,cflip,control=null){
 const anchors=data.anchors,cs=control||anchors.map(a=>a.w),Ps=anchors.map(({w})=>new Set(data.lex[w.length].map(p=>pairCode(p,outer,pflip).join(","))));
 const C=cs.map(c=>pairCode(c,outer,cflip)),rounds=data.columns.flatMap((f,i)=>[1,-1].map(sign=>({column:i,sign,f:f.map(v=>M(sign*v))})));
 // Inverse round permutation on complete GP29 pairs.
 const rmap=rounds.map(({f})=>Uint16Array.from({length:841},(_,k)=>29*M(k%29-f[Math.floor(k/29)])+Math.floor(k/29)));
 const hist=Array(anchors.length+1).fill(0),byDepth=Array.from({length:7},()=>Array(anchors.length+1).fill(0));let max=0,programs=0,best=[];
 // Recursing inverse order; states are exact decrypted pair codes.
 function rec(xs,used,seq){
  if(seq.length){
   let n=0;for(let i=0;i<xs.length;i++)if(Ps[i].has(xs[i].join(",")))n++;
   programs++;hist[n]++;byDepth[seq.length][n]++;
   if(n>max){max=n;best=[]}if(n===max&&n>0&&best.length<20)best.push(seq.slice().reverse().map(k=>[rounds[k].column,rounds[k].sign]));
  }
  if(seq.length===6)return;
  for(let k=0;k<12;k++){const bit=1<<rounds[k].column;if(used&bit)continue;rec(xs.map(w=>w.map(v=>rmap[k][v])),used|bit,seq.concat(k))}
 }
 rec(C,0,[]);assert.equal(programs,75972);
 return {programs,max,hist,byDepth,best};
}
function experiment(gp,transcript,dictionary){
 const data=inputs(gp,transcript,dictionary),a=data.anchors;assert.equal(a.length,7);
 let state=3301;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const plants=a.map(({w},i)=>data.lex[w.length][(31+53*i)%data.lex[w.length].length]);
 const f=Array.from({length:29},()=>rnd(29)),g=Array.from({length:29},()=>rnd(29));
 const selected=[data.columns[3],data.columns[1].map(v=>M(-v)),data.columns[5],data.columns[0].map(v=>M(-v)),data.columns[2],data.columns[4]];
 const modes=[];
 for(const outer of [false,true])for(const pflip of [false,true])for(const cflip of [false,true]){
  const control=plants.map(w=>transform(w,[f,g],outer,pflip,cflip,false));
  for(let i=0;i<plants.length;i++)assert.deepEqual(transform(control[i],[f,g],outer,pflip,cflip,true),plants[i]);
  const positive=gate(control,data.lex,outer,pflip,cflip);assert.equal(positive.max,7);
  const planted=plants.map(w=>transform(w,selected,outer,pflip,cflip,false));
  const literalControl=literal(data,outer,pflip,cflip,planted);assert.equal(literalControl.max,7);
  const original=gate(a.map(x=>x.w),data.lex,outer,pflip,cflip),literalOriginal=literal(data,outer,pflip,cflip);
  modes.push({outer,pflip,cflip,positive,original,literalControl,literalOriginal});
 }
 return {anchors:a.map(x=>[x.i,x.w.length]),lexSize:data.lex.reduce((a,b)=>a+b.length,0),modes};
}
module.exports={inputs,pairs,pairCode,transform,assignment,solve,gate,literal,experiment};
if(require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync(p,"utf8");console.log(JSON.stringify(experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt")),null,2))}
