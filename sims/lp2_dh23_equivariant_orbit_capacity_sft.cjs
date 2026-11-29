'use strict';
const fs=require('node:fs');
function run(corpus,raws){const names=corpus.translit,idx=new Map(names.map((v,i)=>[v,i])); const tokens=[...names].sort((a,b)=>b.length-a.length); function enc(s){let out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/K/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");for(let i=0;i<w.length;){let t=tokens.find(t=>w.startsWith(t,i));if(!t){i++;continue}out.push(idx.get(t));i+=t.length}}return Uint8Array.from(out)}
const C=Uint8Array.from(corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices)),N=C.length,fs=new Int32Array(29); for(const a of C)fs[a]++;
const cs=Array.from(fs).sort((a,b)=>a-b);
const cuts=[0,3,8,15,23,27,33,40,54,56],chapters=cuts.slice(0,-1).map((p,i)=>Uint8Array.from(corpus.pages.filter(v=>v.page>=p&&v.page<cuts[i+1]).flatMap(v=>v.indices)));
const parent=new Int8Array(58),lc=new Int8Array(58),rc=new Int8Array(58);
function root(v){while(parent[v]!==v){parent[v]=parent[parent[v]];v=parent[v]}return v}
function cap(P,offset,Q,skipF,limit=23){for(let i=0;i<58;i++){parent[i]=i;lc[i]=i<29?1:0;rc[i]=i>=29?1:0}let m=1;
for(let j=0;j<Q.length;j++){const x=P[offset+j];if(skipF&&x===0)continue;let a=root(x),b=root(29+Q[j]);if(a===b)continue;if(lc[a]+rc[a]<lc[b]+rc[b]){const t=a;a=b;b=t}parent[b]=a;lc[a]+=lc[b];rc[a]+=rc[b];m=Math.max(m,lc[a],rc[a]);if(m>limit)return {m,used:j+1}}return {m,used:Q.length}}
const donors=raws.map(enc),stats=[];
for(let d=0;d<donors.length;d++){const P=donors[d],n=P.length-N+1;let exactFixed=0,maxFixed=0,feasible22=0,feasible23=0,sumUsed=0,maxUsed=0,first=[];const pf=new Int32Array(29);for(let j=0;j<N-1;j++)pf[P[j]]++;for(let a=0;a<n;a++){pf[P[a+N-1]]++;const ps=Array.from(pf).sort((a,b)=>a-b);let x=0,y=0,nmatch=0;while(x<29&&y<29){if(ps[x]===cs[y]){nmatch++;x++;y++}else if(ps[x]<cs[y])x++;else y++}maxFixed=Math.max(maxFixed,nmatch);if(nmatch>=6)exactFixed++;const q=cap(P,a,C,true);sumUsed+=q.used;maxUsed=Math.max(maxUsed,q.used);if(q.m<=23){feasible23++;if(q.m<=22)feasible22++;if(first.length<10)first.push([a,q])}pf[P[a]]--}
stats.push({donor:d,encodedLength:P.length,windows:n,maxFixed,exactFixed,feasible22,feasible23,meanProbe:sumUsed/n,maxUsed,first})}
let state=3301;function rng(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0}function perm(n){const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=rng()%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const controls=[];for(let d=0;d<donors.length;d++)for(const g of [22,23]){const p=donors[d].slice(0,N),a=perm(29),b=perm(29),inv=Array(29);for(let i=0;i<29;i++)inv[a[i]]=i;const q=Uint8Array.from(p,x=>{const k=inv[x],step=rng()%g;return b[k<g?(k+step)%g:k]});const cc=cap(p,0,q,false,23);let fixed=0;const pfs=Array(29).fill(0),qfs=Array(29).fill(0);for(let i=0;i<p.length;i++){pfs[p[i]]++;qfs[q[i]]++}for(let i=g;i<29;i++)if(pfs[a[i]]===qfs[b[i]])fixed++;controls.push({donor:d,g,m:cc.m,fixed})}
return {N,cs,stats,controls}}
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
const out=run(JSON.parse(fs.readFileSync(paths[0],'utf8')),paths.slice(1).map(p=>fs.readFileSync(p,'utf8')));
console.log(JSON.stringify(out,null,2));
