"use strict";
/** Exact maximum-weight assignment relaxation of whole-word GP29 pair codebook.
 * Every failed word can cover at most its number of distinct pair constraints.
 */
const assert=require("node:assert/strict"),N=841;
const {lexMarginals,constraints}=require("./lp2_arbitrary_pair_bijection_lexical_sft.cjs");
/** @param {Uint16Array[]} w square nonnegative integer weight matrix */
function assignment(w){
 const n=w.length,u=new Int32Array(n+1),v=new Int32Array(n+1),p=new Int32Array(n+1),way=new Int32Array(n+1),minv=new Int32Array(n+1),used=new Uint8Array(n+1);
 for(let i=1;i<=n;i++){
  p[0]=i;let j0=0;minv.fill(1000000000);used.fill(0);
  do{
   used[j0]=1;const i0=p[j0],row=w[i0-1];let delta=1000000000,j1=0;
   for(let j=1;j<=n;j++)if(!used[j]){
    const cur=-row[j-1]-u[i0]-v[j];
    if(cur<minv[j]){minv[j]=cur;way[j]=j0}
    if(minv[j]<delta){delta=minv[j];j1=j}
   }
   for(let j=0;j<=n;j++)if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta;
   j0=j1;
  }while(p[j0]!==0);
  do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0);
 }
 const key=new Int32Array(n);let value=0;
 for(let j=1;j<=n;j++){key[p[j]-1]=j-1;value+=w[p[j]-1][j-1]}
 // Exact dual certificate: all reduced costs nonnegative, matched reduced costs zero.
 let dual=0;for(let i=1;i<=n;i++){dual+=u[i]+v[i];for(let j=1;j<=n;j++)assert(-w[i-1][j-1]-u[i]-v[j]>=0)}
 assert.equal(-dual,value);return {value,key:[...key]};
}
function score(cs){
 const active=cs.filter(c=>!c.impossible),failed=cs.length-active.length,w=Array.from({length:N},()=>new Uint16Array(N)),cache=new Map();let total=0;
 function bits(m){if(!cache.has(m)){const a=[];for(let j=0;j<N;j++)if(m&(1n<<BigInt(j)))a.push(j);cache.set(m,a)}return cache.get(m)}
 for(const c of active)for(const [x,m] of c.entries){total++;for(const p of bits(m))w[x][p]++}
 const z=assignment(w),deficit=total-z.value;let n=0,capacity=0;
 for(const c of active.slice().sort((a,b)=>b.pairCount-a.pairCount)){if(capacity>=deficit)break;capacity+=c.pairCount;n++}
 assert(capacity>=deficit);
 return {words:cs.length,patternFailures:failed,totalConstraints:total,maxSatisfied:z.value,minimumViolatedConstraints:deficit,minimumBadWords:failed+n,maximumCoveredWords:cs.length-failed-n};
}
function control(){
 let seed=3301;const r=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let t=0;t<100;t++){
  const n=5,w=Array.from({length:n},()=>Uint16Array.from({length:n},()=>r(12)));let best=0;
  function rec(i,used,s){if(i===n){best=Math.max(best,s);return}for(let j=0;j<n;j++)if(!(used&(1<<j)))rec(i+1,used|(1<<j),s+w[i][j])}
  rec(0,0,0);assert.equal(assignment(w).value,best)
 }
 return 100;
}
function experiment(data,pg,cg,reverse){
 const cs=constraints(data.words,cg,lexMarginals(data.lex,pg,reverse));return {pg,cg,reverse,result:score(cs)};
}
module.exports={assignment,score,control,experiment};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs"),read=p=>fs.readFileSync(p,"utf8"),data=inputs(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt"));console.log(JSON.stringify({control:control(),result:experiment(data,process.argv[2]||"outer",process.argv[3]||"outer",process.argv[4]==="true")},null,2))}
