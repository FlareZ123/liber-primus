"use strict";
/** Exact arc consistency and all-different support for an arbitrary pair bijection. */
const assert=require("node:assert/strict"),N=841;
const {pairCode}=require("./lp2_arbitrary_pair_bijection_lexical_sft.cjs");
function pattern(a){const m=new Map();return a.map(x=>{if(!m.has(x))m.set(x,m.size);return m.get(x)}).join(",")}
function lexGroups(lex,geometry,reverse){
 const g=new Map();
 for(let L=2;L<lex.length;L++)for(const w of lex[L]){
  const p=pairCode(w,geometry);if(reverse)p.reverse();
  const k=L+":"+pattern(p);if(!g.has(k))g.set(k,new Map());g.get(k).set(p.join(","),p);
 }
 return new Map([...g].map(([k,v])=>[k,[...v.values()]]));
}
function problem(words,geometry,groups){
 const constraints=words.map((w,i)=>{const c=pairCode(w,geometry);return {i,c,options:groups.get(w.length+":"+pattern(c))||[]}}).filter(x=>x.c.length);
 const ids=[...new Set(constraints.flatMap(x=>x.c))],allowed=Array.from({length:N},()=>new Uint8Array(N));
 for(const c of ids)allowed[c].fill(1);
 return {constraints,ids,allowed};
}
/** Full matching, then retain exactly those edges in some matching covering every active left node.
 * Orient unmatched L->R, matched R->L. Unmatched edge is supported iff it is on an
 * alternating cycle or its R endpoint reaches a free R along an alternating path.
 */
function allDifferent(ids,d){
 const right=new Int16Array(N).fill(-1),left=new Int16Array(N).fill(-1),seen=new Int32Array(N);let tick=0;
 const adj=Array.from({length:N},()=>[]);for(const c of ids)for(let p=0;p<N;p++)if(d[c][p])adj[c].push(p);
 function augment(c){for(const p of adj[c])if(seen[p]!==tick){seen[p]=tick;if(right[p]<0||augment(right[p])){right[p]=c;left[c]=p;return true}}return false}
 for(const c of ids.slice().sort((a,b)=>adj[a].length-adj[b].length)){tick++;if(!augment(c))return {ok:false,removed:0}}
 const G=Array.from({length:2*N},()=>[]),R=Array.from({length:2*N},()=>[]);
 function edge(a,b){G[a].push(b);R[b].push(a)}
 for(const c of ids)for(const p of adj[c])if(left[c]===p)edge(N+p,c);else edge(c,N+p);
 const reaches=new Uint8Array(2*N),q=[];for(let p=0;p<N;p++)if(right[p]<0){reaches[N+p]=1;q.push(N+p)}
 for(let j=0;j<q.length;j++)for(const v of R[q[j]])if(!reaches[v]){reaches[v]=1;q.push(v)}
 const vis=new Uint8Array(2*N),order=[];
 function dfs(v){vis[v]=1;for(const w of G[v])if(!vis[w])dfs(w);order.push(v)}
 for(let v=0;v<2*N;v++)if(!vis[v])dfs(v);
 const comp=new Int32Array(2*N).fill(-1);let k=0;
 function dfs2(v){comp[v]=k;for(const w of R[v])if(comp[w]<0)dfs2(w)}
 for(let i=order.length-1;i>=0;i--)if(comp[order[i]]<0){dfs2(order[i]);k++}
 let removed=0;for(const c of ids)for(const p of adj[c])if(left[c]!==p&&!reaches[N+p]&&comp[c]!==comp[N+p]){d[c][p]=0;removed++}
 return {ok:true,removed,left:[...left]};
}
function propagate(P,maxIter=100){
 const {constraints,ids,allowed:d}=P;let passes=0,tested=0;
 for(;passes<maxIter;passes++){
  let removed=0;
  for(const w of constraints){
   const masks=w.c.map(()=>new Uint8Array(N)),options=[];
   outer:for(const p of w.options){
    tested++;for(let j=0;j<p.length;j++)if(!d[w.c[j]][p[j]])continue outer;
    options.push(p);for(let j=0;j<p.length;j++)masks[j][p[j]]=1;
   }
   if(!options.length)return {status:"unsat",why:"empty word",word:w.i,passes:passes+1,tested};
   w.options=options;
   for(let j=0;j<w.c.length;j++){
    const a=d[w.c[j]],m=masks[j];for(let p=0;p<N;p++)if(a[p]&&!m[p]){a[p]=0;removed++}
   }
  }
  const z=allDifferent(ids,d);if(!z.ok)return {status:"unsat",why:"Hall",passes:passes+1,tested};removed+=z.removed;
  if(!removed)break;
 }
 const forced=ids.filter(c=>d[c].reduce((a,b)=>a+b,0)===1).length;
 return {status:passes===maxIter?"cutoff":"fixed-point",passes:passes+1,tested,forced,pairTypes:ids.length,wordOptions:constraints.reduce((s,w)=>s+w.options.length,0),uniqueWords:constraints.filter(w=>w.options.length===1).length};
}
function experiment(data,pg,cg,reverse){
 const groups=lexGroups(data.lex,pg,reverse),counts=[158,255,383,437,224,326,378,669,66],out=[];let start=0;
 for(let i=0;i<counts.length;i++){const w=data.words.slice(start,start+counts[i]);const z=propagate(problem(w,cg,groups));out.push({chapter:i,start,...z});start+=counts[i]}
 assert.equal(start,data.words.length);return {pg,cg,reverse,chapters:out};
}
function control(data){
 // Exhaustive tiny all-different support oracle, with dummy unoccupied right nodes.
 let seed=3301;const rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let t=0;t<200;t++){
  const d=Array.from({length:N},()=>new Uint8Array(N)),ids=[0,1,2,3],supported=ids.map(()=>new Uint8Array(6));let count=0;
  for(const c of ids)for(let p=0;p<6;p++)d[c][p]=rnd(3)!==0;
  function rec(i,used,a){if(i===4){count++;a.forEach((p,j)=>supported[j][p]=1);return}for(let p=0;p<6;p++)if(d[i][p]&&!(used&(1<<p)))rec(i+1,used|(1<<p),a.concat(p))}
  rec(0,0,[]);const z=allDifferent(ids,d);assert.equal(z.ok,count>0);
  if(z.ok)for(const c of ids)assert.deepEqual([...d[c].slice(0,6)],[...supported[c]]);
 }
 const key=Array.from({length:N},(_,i)=>i);for(let i=N-1;i;i--){const j=rnd(i+1);[key[i],key[j]]=[key[j],key[i]]}
 const plain=data.words.slice(158+255+383+437+224+326+378,158+255+383+437+224+326+378+669).map(w=>data.lex[w.length][rnd(data.lex[w.length].length)]);
 const cipher=plain.map(w=>{const z=w.slice();for(let i=0;i<w.length>>1;i++){const p=key[29*w[i]+w[w.length-1-i]];z[i]=p/29|0;z[w.length-1-i]=p%29}return z});
 const P=problem(cipher,"outer",lexGroups(data.lex,"outer",false)),result=propagate(P);assert.equal(result.status,"fixed-point");
 for(let i=0;i<cipher.length;i++){const c=pairCode(cipher[i],"outer"),p=pairCode(plain[i],"outer");for(let j=0;j<c.length;j++)assert(P.allowed[c[j]][p[j]])}
 return {smallOracleTrials:200,result};
}
module.exports={experiment,control,lexGroups,problem,propagate,allDifferent};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs"),read=p=>fs.readFileSync(p,"utf8"),data=inputs(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt"));
const args=process.argv.slice(2);console.log(JSON.stringify(args[0]==="control"?control(data):experiment(data,args[0]||"outer",args[1]||"outer",args[2]==="true"),null,2))}
