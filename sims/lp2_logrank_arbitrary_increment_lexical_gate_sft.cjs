'use strict';
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/control/dwyl-english-alpha-gp13-14-only.txt"];
const run=function run(raw,root=15){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29;
 const gp=JSON.parse(raw[0]),idx=new Map(gp.runes.map((r,i)=>[r,i])),tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 const words=(raw[1].split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>idx.get(x)));
 const flat=words.flat(),canonical=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);check(words.length===2896&&flat.length===12956&&flat.every((x,i)=>x===canonical[i]),"canonical words");
 const log=Array(29).fill(0);let q=1;for(let i=1;i<=28;i++){log[q]=i;q=q*root%29;}check(new Set(log).size===29,"rank map");
 let off=0;const anchors=[];for(let i=0;i<words.length;i++){const c=words[i];if(c.length>=13){check(off>0,"prior rune");anchors.push({i,len:c.length,r:c.map((x,j)=>log[mod(x-flat[off+j-1])])});}off+=c.length;}
 anchors.sort((a,b)=>b.len-a.len||a.i-b.i);check(anchors.map(a=>a.i).join()==="754,1353,2341,631,833,2752,2886","anchors");
 const byLen=new Map();
 function add(s){s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");let p=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){p.push(21);i+=3;}else if(s.startsWith("IO",i)){p.push(27);i+=2;}else{const z=tok.find(x=>s.startsWith(x.s,i));check(z,"token");p.push(z.i);i+=z.s.length;}}let a=byLen.get(p.length)||new Map();a.set(p.join(","),p);byLen.set(p.length,a);}
 for(const line of raw[2].split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+(\d+)$/);if(m)add(m[1]);}
 check([...byLen.values()].reduce((n,a)=>n+a.size,0)===29060,"base lexicon");
 for(const line of raw[3].split(/\r?\n/)){const w=line.trim();if(/^[a-z]+$/.test(w))add(w);}
 const lex=Object.fromEntries([13,14].map(l=>[l,[...byLen.get(l).values()]]));check(lex[13].length===17566&&lex[14].length===11342,"extended lexicon");
 function domain(r,u){const d=new Map();for(const p of lex[r.length]){const w=new Int8Array(29).fill(-1);let ok=true;for(let j=0;j<p.length-1;j++){const x=p[j],v=mod(p[j+1]-x-u*(r[j+1]-r[j]));if(w[x]>=0&&w[x]!==v){ok=false;break;}w[x]=v;}if(ok){const pairs=[];for(let x=0;x<29;x++)if(w[x]>=0)pairs.push([x,w[x]]);d.set(w.join(","),{p,pairs});}}return [...d.values()];}
 function solve(ds){let best=0,witness=null,nodes=0,tests=0,cut=false;const limit=10000000;const ord=ds.map((_,i)=>i).sort((a,b)=>ds[a].length-ds[b].length);function dfs(w,at,chosen){if(++nodes>limit){cut=true;return;}if(chosen.length>best){best=chosen.length;witness={w:[...w],chosen:chosen.slice()};}if(best===ds.length||chosen.length+ord.length-at<=best)return;for(let j=at;j<ord.length;j++){if(chosen.length+ord.length-j<=best)return;const k=ord[j];for(const p of ds[k]){tests++;if(!p.pairs.every(([x,v])=>w[x]<0||w[x]===v))continue;const a=w.slice();for(const [x,v] of p.pairs)a[x]=v;dfs(a,j+1,[...chosen,{k,p:p.p}]);if(cut||best===ds.length)return;}}}dfs(new Int8Array(29).fill(-1),0,[]);return {best,witness,nodes,tests,cut};}
 let seed=0x8ac4bb;const rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};
 const plants=[];for(const u of [1,17]){const w=Array.from({length:29},()=>rng()%29),inv=Array.from({length:28},(_,i)=>i+1).find(x=>mod(x*u)===1),p=anchors.map(a=>lex[a.len][rng()%lex[a.len].length]),rs=p.map(a=>{let s=rng()%29;return a.map(x=>{const r=mod((x-s)*inv);s=mod(s+w[x]);return r;});}),d=rs.map(r=>domain(r,u)),sol=solve(d);check(sol.best===7&&!sol.cut,"plant");for(const {k,p:a} of sol.witness.chosen){let s=mod(a[0]-u*rs[k][0]);for(let j=0;j<a.length;j++){check(mod(s+u*rs[k][j])===a[j],"witness replay");if(j+1<a.length)s=mod(s+sol.witness.w[a[j]]);}}plants.push({u,truthWords:sol.witness.chosen.filter(a=>a.p.join()===p[a.k].join()).length,knownCells:sol.witness.w.filter(x=>x>=0).length,sizes:d.map(x=>x.length),...sol});}
 const original=[];for(let u=1;u<=28;u++){const d=anchors.map(a=>domain(a.r,u)),sol=solve(d);original.push({u,sizes:d.map(x=>x.length),...sol});}
 return {root,anchors,lexicon:{13:lex[13].length,14:lex[14].length},plants,original};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8')),Number(process.argv[2]||15)),null,2));}
