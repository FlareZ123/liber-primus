'use strict';
/** Agent49: exact arbitrary cumulative-prime-state additive chart with private chapter keys and free word-entry IVs. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/control/dwyl-english-alpha-gp13-14-only.txt"];
const run=function run(raw,tier="textblob",mode="ordinary",slopeSpec="all",wantMax=true,chapterSpec="0",anchorCount=7,nodeLimit=10000000){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29,FULL=(1<<29)-1;
 const gp=JSON.parse(raw[0]),idx=new Map(gp.runes.map((r,i)=>[r,i])),tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 const words=(raw[1].split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>idx.get(x)));
 const flat=words.flat(),canonical=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);check(words.length===2896&&flat.length===12956&&flat.every((x,i)=>x===canonical[i]),"canonical words");
 const hold=mode==="F",weights=gp.prime.map((q,i)=>hold&&i===0?0:q);
 function encode(s){s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){a.push(21);i+=3;}else if(s.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>s.startsWith(x.s,i));check(z,"token");a.push(z.i);i+=z.s.length;}}return a;}
 const byLen=new Map();
 function add(s){const p=encode(s),k=p.join(","),a=byLen.get(p.length)||new Map();if(!a.has(k)){const st=[];let r=0;for(const x of p){st.push(r);r=(r+weights[x])%29;}a.set(k,{p,st,label:s});}byLen.set(p.length,a);}
 for(const line of raw[2].split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+(\d+)$/);if(m)add(m[1]);}
 check([...byLen.values()].reduce((n,a)=>n+a.size,0)===29060,"base lexicon");
 if(tier==="extended")for(const line of raw[3].split(/\r?\n/)){const w=line.trim();if(/^[a-z]+$/.test(w))add(w);}
 for(const [l,a] of byLen)byLen.set(l,[...a.values()]);
 const cuts=[0,729,1874,3612,5506,6527,7960,9640,12648,12956],chapter=Number(chapterSpec);
 check(Number.isInteger(chapter)&&chapter>=0&&chapter<9&&anchorCount>=3,"chapter options");
 let offset=0;
 const chapterWords=words.map((c,i)=>{const x={c,i,offset};offset+=c.length;return x;}).filter(x=>x.offset>=cuts[chapter]&&x.offset<cuts[chapter+1]);
 const anchors=chapterWords.slice().sort((a,b)=>b.c.length-a.c.length||a.i-b.i).slice(0,anchorCount);
 check(anchors.length===anchorCount,"anchors");
 const anchorInfo=anchors.map(a=>({i:a.i,length:a.c.length,offset:a.offset-cuts[chapter]}));
 const ror=(m,r)=>r?((m>>>r)|(m<<(29-r)))&FULL:m;
 const bitcount=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24;};
 function domain(c,u){
  const out=[];for(const w of byLen.get(c.length)||[]){const key=new Int8Array(29).fill(-1);let ok=true;for(let j=0;j<c.length;j++){const x=w.p[j],r=w.st[j];if(hold&&x===0){if(c[j]!==0){ok=false;break;}continue;}const d=mod(c[j]-u*x);if(key[r]>=0&&key[r]!==d){ok=false;break;}key[r]=d;}
   if(ok){const pairs=[];for(let r=0;r<29;r++)if(key[r]>=0)pairs.push([r,key[r]]);out.push({...w,pairs});}}
  return out;
 }
 function match(p,allowed){let m=FULL;for(const [r,d] of p.pairs){m&=ror(allowed[d],r);if(!m)break;}return m;}
 function assign(key,p,shift){
  const a=key.slice();for(const [r,d] of p.pairs){const j=(r+shift)%29;if(a[j]>=0&&a[j]!==d)throw Error("incompatible assignment");a[j]=d;}return a;
 }
 function masks(key){let free=0;const m=new Int32Array(29);for(let r=0;r<29;r++){if(key[r]<0)free|=1<<r;else m[key[r]]|=1<<r;}for(let d=0;d<29;d++)m[d]|=free;return m;}
 // Gauge: the starting state of any one included anchor may be set to zero,
 // rotating the entire secret K table without altering any ciphertext.
 function solve(domains,subset,limit=Infinity){
  if(subset.some(j=>!domains[j].length))return {sat:false,nodes:0,tests:0};
  const root=subset.reduce((a,b)=>domains[a].length<=domains[b].length?a:b),rest=subset.filter(x=>x!==root);
  let nodes=0,tests=0,cut=false,answer=null;
  function dfs(key,remaining,chosen){
   if(++nodes>limit){cut=true;return false;}if(!remaining.length){answer={key:[...key],chosen:chosen.map(({j,p,s})=>({j,label:p.label,p:p.p,s}))};return true;}
   const allowed=masks(key);let best=-1,bestN=Infinity,bestOptions=null;
   for(const j of remaining){let count=0,options=[];for(const p of domains[j]){tests++;const m=match(p,allowed);if(m){count+=bitcount(m);options.push([p,m]);if(count>=bestN)break;}}
    if(count===0)return false;if(count<bestN){best=j;bestN=count;bestOptions=options;}}
   check(best>=0,"MRV");const next=remaining.filter(j=>j!==best);
   for(const [p,mask] of bestOptions){let m=mask;while(m){const bit=m&-m,s=31-Math.clz32(bit);m^=bit;if(dfs(assign(key,p,s),next,[...chosen,{j:best,p,s}]))return true;if(cut)return false;}}
   return false;
  }
  for(const p of domains[root]){const key=assign(new Int8Array(29).fill(-1),p,0);if(dfs(key,rest,[{j:root,p,s:0}]))break;if(cut)break;}
  return {sat:answer!==null,cut,nodes,tests,witness:answer};
 }
 // Enumerate compatible partial-chart subsets once rather than restarting
 // a separate CSP for every subset size. The smallest included anchor is
 // the gauge root; every support subset has exactly one such root.
 function solveMax(domains,limit=10000000){
  let best=0,witness=null,nodes=0,tests=0,cut=false;
  function filter(d,key){
   const allowed=masks(key),out=[];
   for(const a of d){
    const opts=[];let n=0;
    for(const o of a.opts){tests++;let m=o.m;for(const [r,v] of o.p.pairs){m&=ror(allowed[v],r);if(!m)break;}if(m){opts.push({p:o.p,m});n+=bitcount(m);}}
    if(n)out.push({j:a.j,opts,n});
   }
   return out;
  }
  const initial=domains.map((d,j)=>({j,opts:d.map(p=>({p,m:FULL})),n:d.length*29}));
  function dfs(key,remain,chosen){
   if(++nodes>limit){cut=true;return;}
   if(chosen.length>best){best=chosen.length;witness={key:[...key],chosen:chosen.map(({j,p,s})=>({j,label:p.label,p:p.p,s}))};}
   if(chosen.length+remain.length<=best)return;
   let k=0;for(let i=1;i<remain.length;i++)if(remain[i].n<remain[k].n)k=i;
   const a=remain[k],rest=remain.filter((_,i)=>i!==k);
   for(const o of a.opts){
    let m=o.m;while(m){const bit=m&-m,s=31-Math.clz32(bit);m^=bit;const next=assign(key,o.p,s);
     dfs(next,filter(rest,next),[...chosen,{j:a.j,p:o.p,s}]);if(cut||best===domains.length)return;
     if(chosen.length+remain.length<=best)return;}
   }
   if(chosen.length+rest.length>best)dfs(key,rest,chosen);
  }
  // The first included anchor is the gauge root; all preceding indices
  // are excluded. MRV include/exclude enumerates the remaining subsets.
  for(let i=0;i<domains.length;i++){
   if(domains.length-i<=best)break;
   for(const p of domains[i]){
    const key=assign(new Int8Array(29).fill(-1),p,0);
    dfs(key,filter(initial.slice(i+1),key),[{j:i,p,s:0}]);
    if(cut||best===domains.length)break;
   }
   if(cut||best===domains.length)break;
  }
  return {maximum:best,witness,nodes,tests,cut};
 }
 function subsets(n,k){const out=[];function f(i,a){if(a.length===k){out.push(a);return;}for(let j=i;j<=n-(k-a.length);j++)f(j+1,[...a,j]);}f(0,[]);return out;}
 const slopes=slopeSpec==="all"?Array.from({length:28},(_,i)=>i+1):slopeSpec.split(",").map(Number);
 const results=[];
 for(const u of slopes){
  const d=anchors.map(a=>domain(a.c,u)),sizes=d.map(a=>a.length),z=solveMax(d,nodeLimit);
  const all={sat:z.maximum===anchorCount,cut:z.cut};
  results.push({u,sizes,all,maximum:z.maximum,partial:z.witness,nodes:z.nodes,tests:z.tests,cut:z.cut});
 }
 // Exact mask-versus-naive rotation check. Includes unknown chart entries.
 let seed=0x49bf01,regressions=0;const rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};
 for(let trial=0;trial<5000;trial++){const k=Int8Array.from({length:29},()=>rng()%3===0?-1:rng()%29),pairs=Array.from({length:1+rng()%14},()=>[rng()%29,rng()%29]);let brute=0;for(let s=0;s<29;s++)if(pairs.every(([r,d])=>k[(r+s)%29]<0||k[(r+s)%29]===d))brute|=1<<s;check(match({pairs},masks(k))===brute,"rotation mask");regressions++;}
 // Hidden arbitrary additive state charts, independent entry states, source-sized
 // native dictionary controls. First witness may be an ambiguous key; never label
 // it as uniquely recovered without separate evidence.
 const plants=[];for(const u of [1,17]){const key=Array.from({length:29},()=>rng()%29),chosen=anchors.map(a=>{const d=byLen.get(a.c.length),w=d[rng()%d.length],s=rng()%29,c=w.p.map((p,i)=>hold&&p===0?0:mod(u*p+key[(s+w.st[i])%29]));return {w,s,c};});const d=chosen.map(a=>domain(a.c,u));const result=solve(d,anchors.map((_,i)=>i),10000000);
  check(result.sat,"native plant rejected");const witness=result.witness;for(const {j,p,s} of witness.chosen){let r=s;const c=p.map(x=>{if(hold&&x===0)return 0;const y=mod(u*x+witness.key[r]);r=(r+weights[x])%29;return y;});check(c.every((x,i)=>x===chosen[j].c[i]),"witness replay");}
  const k=witness.key,truth=chosen.filter((a,j)=>a.w.p.join()===witness.chosen.find(x=>x.j===j).p.join()).length,rotation=Array.from({length:29},(_,s)=>s).find(s=>k.every((x,r)=>x<0||x===key[(r+s)%29]));
  plants.push({u,originalWords:chosen.map(a=>a.w.label),domainSizes:d.map(x=>x.length),nodes:result.nodes,tests:result.tests,truthWords:truth,knownKeyCells:k.filter(x=>x>=0).length,truthRotation:rotation??null,witness});}
 return {chapter,chapterLength:cuts[chapter+1]-cuts[chapter],anchorInfo,anchorCount,nodeLimit,tier,mode,slopeSpec,wantMax,regressions,lexicon:[...byLen.entries()].map(([l,a])=>[l,a.length]),anchors:anchors.map(a=>({i:a.i,length:a.c.length})),results,plants};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8')),process.argv[2]||'textblob',process.argv[3]||'ordinary',process.argv[4]||'all',process.argv[5]!=='no-max'),null,2));}
