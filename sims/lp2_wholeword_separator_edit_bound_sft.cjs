"use strict";
/** Director #3557 — source-aware separator edit lower bounds; exact integer DP. */
const paths=[
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "im-results/lp2-wholeword-spelling-lattice-output.json",
  "resources/liber-primus/lp1-plaintext-reference.txt",
  "resources/transcriptions/liber_primus_master.txt",
  "resources/external/relikd-solved-gp29-native-v1.json"
];
function analyze(raw){
 const assert=(x,m)=>{if(!x)throw Error(m)}, S=10000;
 const gp=JSON.parse(raw[1]), R=gp.runes.join(""), rg=new RegExp("["+R+"]+","gu");
 let offset=0,physical=0,tape="",positions=[],pageTape={};
 for(const c of raw[0]){if(c==="%"){physical++;continue}if(c==="/"||/\s/u.test(c))continue;let page=physical+(physical>=50?1:0);tape+=c;positions.push({offset,page});if(R.includes(c)){(pageTape[page]??=[]).push(R.indexOf(c));offset++;}}
 for(const p of gp.pages)assert(JSON.stringify(pageTape[p.page]||[])===JSON.stringify(p.indices),"physical page mismatch "+p.page);
 const groups=[...tape.matchAll(rg)].map(m=>({w:m[0],...positions[m.index],end:positions[m.index+m[0].length-1].page})).filter(x=>x.page<56);
 assert(groups.length===2896&&groups.reduce((a,x)=>a+x.w.length,0)===12956&&groups.filter(x=>x.page!==x.end).length===32,"original census");
 const upstream=JSON.parse(raw[2]), cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];
 const ref=raw[3].split(/### (\d+)\n/), rs=new Map();for(let i=1;i<ref.length;i+=2)rs.set(+ref[i],ref[i+1].replace(/^\[[^\n]*\]$/gm,"").replace(/[’']/g,"").match(/[A-Z]+/g)||[]);
 const native=[rs.get(1),rs.get(3),rs.get(5),rs.get(6).concat(rs.get(9)),[10,11,12,13].flatMap(i=>rs.get(i)),rs.get(14),rs.get(15).concat(rs.get(16)),rs.get(56),rs.get(57)];
 const names=["WARNING","WELCOME","SOME WISDOM","KOAN1","LOSS OF DIVINITY","KOAN2","AN INSTRUCTION","AN END","PARABLE"];
 const tokens=new Map(gp.translit.map((s,i)=>[s,gp.runes[i]]));tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
 const cache=new Map();function spell(raw){const w=raw.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");if(cache.has(w))return cache.get(w);let suffix=Array(w.length+1);suffix[w.length]=[""];for(let i=w.length-1;i>=0;i--){let out=new Set();for(let k=1;k<=3&&i+k<=w.length;k++){const g=tokens.get(w.slice(i,i+k));if(g)for(const tail of suffix[i+k])out.add(g+tail);}suffix[i]=[...out]}let greedy="";for(let i=0;i<w.length;){let k=Math.min(3,w.length-i);while(k&&!tokens.has(w.slice(i,i+k)))k--;assert(k,"greedy");greedy+=tokens.get(w.slice(i,i+k));i+=k;}const forms=w==="WISDOM"?[...new Set([...suffix[0],"WIDSOM".split("").map(c=>tokens.get(c)).join("")])]:suffix[0];const r={forms,greedy};cache.set(w,r);return r}
 function match(lists){const owner=new Map();function augment(i,seen){for(const s of lists[i]){if(seen.has(s))continue;seen.add(s);const old=owner.get(s);if(old===undefined||augment(old,seen)){owner.set(s,i);return true}}return false}let size=0;for(const i of lists.keys())if(augment(i,new Set()))size++;return size}
 const allNative=[...native,native.flat()];const shortCaps=allNative.map((words,i)=>({name:names[i]??"solved concatenated descriptive",n:words.length,U:match(words.map(w=>spell(w).forms))}));
 function counts(ws){const m=new Map();for(const w of ws)m.set(w,(m.get(w)||0)+1);return m}
 function boundaries(ws){let j=0;const b=new Set();for(const w of ws){j+=w.length;b.add(j)}b.delete(j);return b}
 function partition(t,b){let j=0;const out=[];for(const k of [...b,t.length].sort((a,b)=>a-b)){out.push(t.slice(j,k));j=k}return out}
 function distance(a,b){let n=0;for(const x of a)if(!b.has(x))n++;for(const x of b)if(!a.has(x))n++;return n}
 const master=raw[4].slice(raw[4].indexOf("\n\n")+2).split(/\s*\$\s*/u).filter(x=>[...x].some(c=>R.includes(c))).map(x=>x.replace(/[\/%\s]+/gu,"").split(/[-.&§]+/u).map(t=>[...t].filter(c=>R.includes(c)).join("")).filter(w=>w.length));
 const solved=[...master.slice(0,7),...master.slice(16,18)];
 const relikd=JSON.parse(raw[5]).sections;
 const nativeControls=native.map((words,i)=>{const greedy=words.map(w=>spell(w).greedy);const original=solved[i], external=[...relikd[i].source_text.matchAll(rg)].map(m=>m[0]);const length=original.join("").length;const a=boundaries(original), b=boundaries(greedy);assert(length===greedy.join("").length&&a.size===b.size,"native source counts");return {name:names[i],groups:original.length,runes:length,internalGaps:a.size,greedyBoundaryEdits:distance(a,b),externalRuneCount:external.join("").length,externalBoundaryEdits:external.join("").length===length?distance(a,boundaries(external)):null}});
 assert(nativeControls.reduce((s,x)=>s+x.groups,0)===739&&nativeControls.every(x=>x.greedyBoundaryEdits===0),"solved native comparison");
 function prepare(ws){
  const t=ws.join(""), L=t.length,N=ws.length, orig=counts(ws), D=orig.size, B=boundaries(ws), b=new Uint8Array(L+1), p=new Int32Array(L+1), originalEnd=new Int32Array(L+1);
  for(const x of B)b[x]=1;let j=0;for(const w of ws){originalEnd[j]=j+w.length;j+=w.length;}for(let j=1;j<=L;j++)p[j]=p[j-1]+b[j];
  // All lengths beyond Rmax are globally unique. Count overlapping starts, not partition tokens.
  const freq=[null];let Rmax=0;for(let k=1;k<=L;k++){let m=new Map();for(let i=0;i+k<=L;i++){const w=t.slice(i,i+k);m.set(w,(m.get(w)||0)+1)}if(m.size===L-k+1)break;freq.push(m);Rmax=k;}
  const weights=Array.from({length:Rmax+1},()=>new Int32Array(L+1));
  for(let k=1;k<=Rmax;k++)for(let j=k;j<=L;j++){let i=j-k,w=t.slice(i,j),n=orig.get(w);weights[k][j]=n?(originalEnd[i]===j?Math.floor(S/n):0):Math.floor(S/freq[k].get(w));}
  const weight=(i,j)=>j-i>Rmax?S:weights[j-i][j];
  function cost(i,j){return p[j-1]-p[i]+(j<L&&!b[j]?1:0)}
  function direct(part){let i=0,w=0,e=0;for(const token of part){let j=i+token.length;w+=weight(i,j);e+=cost(i,j);i=j}assert(i===L,"bad partition");return {w,e,n:part.length,D:counts(part).size}}
  function dp(lambda,alpha){const d=new Float64Array(L+1);let long=Infinity;for(let j=1;j<=L;j++){const q=j-Rmax-1;if(q>=0)long=Math.min(long,d[q]-lambda*p[q]);let best=long+S;for(let i=Math.max(0,j-Rmax);i<j;i++)best=Math.min(best,d[i]-lambda*p[i]+weights[j-i][j]);d[j]=best+lambda*(p[j-1]+(j<L&&!b[j]?1:0))-alpha;}return d[L]+alpha*N}
  assert(direct(ws).w<=D*S&&direct(ws).e===0,"original weighted count");
  let uniqueAnchors=0;for(const w of ws)if(w.length>Rmax||freq[w.length].get(w)===1)uniqueAnchors++;
  return {N,L,D,Rmax,uniqueAnchors,direct,dp};
 }
 function certificate(p,U,full=true){const deficit=Math.max(0,p.D-U), elementary=Math.ceil(deficit/2), equalElementary=2*Math.ceil(deficit/3);const modes={nonincrease:{alphas:[-S,-S/2,0],bound:elementary},nondecrease:{alphas:[S,1.5*S,2*S],bound:elementary},fixed:{alphas:[-S,-S/2,0,S/2,S,1.5*S,2*S],bound:equalElementary}};for(const mode of Object.values(modes)){for(const a of mode.alphas)for(let lam=S/10;lam<=2*S;lam+=full?S/20:S/5){let g=p.dp(lam,a),lb=Math.max(0,Math.ceil((g-U*S)/lam));if(lb>mode.bound){mode.bound=lb;mode.witness={lambda:lam,alpha:a,minimum:g}}}delete mode.alphas}
 modes.fixed.bound=2*Math.ceil(modes.fixed.bound/2);
 return {U,deficit,elementary,equalElementary,nonincrease:modes.nonincrease,nondecrease:modes.nondecrease,fixed:modes.fixed,variableBound:Math.min(modes.nonincrease.bound,modes.nondecrease.bound)};
 }
 // Exact exhaustive check of optimized recurrence and type-weight inequality.
 let toyChecks=0;for(let n=2;n<=7;n++){for(let bits=0;bits<1<<(n-1);bits++){const t="aababbc".slice(0,n), b=new Set();for(let j=1;j<n;j++)if(bits>>(j-1)&1)b.add(j);const p=prepare(partition(t,b)), scores=[];for(let mask=0;mask<1<<(n-1);mask++){const q=new Set();for(let j=1;j<n;j++)if(mask>>(j-1)&1)q.add(j);const w=p.direct(partition(t,q));assert(w.e===distance(b,q)&&w.w<=w.D*S,"toy cost/type lower bound");scores.push(w);toyChecks++;}for(const lam of [1000,7500,15000])for(const alpha of [-10000,0,5000,10000,20000]){const brute=Math.min(...scores.map(w=>w.w+lam*w.e-alpha*(w.n-p.N)));assert(brute===p.dp(lam,alpha),"DP mismatch");}}}
 const scopes=[8,7,0,1,2,3,4,5,6].map(i=>({name:"chapter"+i,words:groups.filter(x=>x.offset>=cuts[i]&&x.offset<cuts[i+1]).map(x=>x.w)}));scopes.push({name:"all",words:groups.map(x=>x.w)});
 const results=scopes.map(s=>{const p=prepare(s.words);const u=upstream.scopes.find(x=>x.name===s.name);assert(u.original.n===p.N&&u.original.D===p.D,"upstream scope mismatch");const U0=Math.max(...u.donors.map(d=>d.typoBroad.maximumExact??0));const U=Math.max(U0,...shortCaps.filter(x=>x.n<p.N).map(x=>x.U));return {name:s.name,N:p.N,L:p.L,D:p.D,Rmax:p.Rmax,uniqueAnchors:p.uniqueAnchors,upstreamU:U0,...certificate(p,U)}});
 // Planted controls: corrupt the greedy native partition by deterministic paired additions/deletions.
 let seed=0x3557;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 const plants=[];for(let i=0;i<native.length;i++){const ws=native[i].map(w=>spell(w).greedy),t=ws.join(""),b=boundaries(ws),D=counts(ws).size;const old=[...b],fresh=Array.from({length:t.length-1},(_,j)=>j+1).filter(x=>!b.has(x));for(const k of [1,3,Math.floor(old.length/10)]){if(!k||k>old.length||k>fresh.length)continue;const q=new Set(b),o=[...old],f=[...fresh];for(let j=0;j<k;j++){q.delete(o.splice(rand()%o.length,1)[0]);q.add(f.splice(rand()%f.length,1)[0]);}const corrupt=partition(t,q),p=prepare(corrupt),c=certificate(p,D,false);assert(c.fixed.bound<=2*k&&c.variableBound<=2*k,"native planted false rejection");plants.push({name:names[i],edits:2*k,originalDistinct:D,corruptedDistinct:p.D,fixedBound:c.fixed.bound,variableBound:c.variableBound});}}
 return {scale:S,toyChecks,shortCaps,nativeControls,plants,scopes:results};
}
module.exports={analyze,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(analyze(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
