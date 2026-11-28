'use strict';
const fs=require('node:fs');
const path=require('node:path');
function experiment(read){
 const base="resources/liber-primus/",ctrl="resources/control/";
 const C=JSON.parse(read(base+"lp2-corpus.json")),ts=[{tok:"ING",i:21},{tok:"IO",i:27},...C.translit.map((tok,i)=>({tok,i}))].sort((a,b)=>b.tok.length-a.tok.length),mod=x=>(x+29)%29;
 /** @param {string} word */
 function wordGP(word){word=word.toUpperCase().replace(/QU/g,"CW").replace(/[KVQZ]/g,x=>({K:"C",V:"U",Q:"C",Z:"S"})[x]);let a=[];for(let i=0;i<word.length;){const t=ts.find(t=>word.startsWith(t.tok,i));if(!t)throw Error(word);a.push(t.i);i+=t.tok.length;}return a;}
 const words=s=>(s.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g)||[]).map(w=>w.replace(/'/g,"")).filter(w=>w.length>1||/[aio]/.test(w));
 const srcPaths=[ctrl+"gibran_prophet_58585.txt",ctrl+"emerson_essays_2944.txt",ctrl+"shakespeare_first300k.txt",base+"lp1-plaintext-reference.txt"];
 const source=srcPaths.map(p=>words(read(p)));
 const dict=new Set(read(ctrl+"english_wordfreq_textblob.txt").split(/\r?\n/).map(x=>x.match(/^([a-z]+) (\d+)$/)?.[1]).filter(Boolean).filter(x=>x.length>1||/[aio]/.test(x)));
 for(const ws of source)for(const w of ws)dict.add(w);
 if(JSON.stringify(words(read(base+"lp1-plaintext-reference.txt").split("### 57")[1]).flatMap(wordGP))!==JSON.stringify(C.pages.find(p=>p.page===57).indices))throw Error("native p57 control");
 function node(){return {end:false,child:new Map()}}
 const root=node(),suffix=node();let max=0;
 function insert(t,a,start){for(let i=start;i<a.length;i++){const x=a[i];if(!t.child.has(x))t.child.set(x,node());t=t.child.get(x)}t.end=true}
 for(const w of dict){const a=wordGP(w);max=Math.max(max,a.length);insert(root,a,0);for(let i=0;i<a.length;i++)insert(suffix,a,i)}
 const memo=new Map(),states=[];
 function reduce(node){const edges=[...node.child.entries()].sort((a,b)=>a[0]-b[0]).map(([x,y])=>[x,reduce(y)]);const k=JSON.stringify([node.end,edges]);if(memo.has(k))return memo.get(k);const id=states.length;memo.set(k,id);states.push({end:node.end,edges});return id}
 const rid=reduce(root),sid=reduce(suffix),N=states.length;
 // A terminal state can either finish a longer dictionary word or start a new full word.
 const transitions=states.map(s=>{const out=s.edges.slice();if(s.end)for(const e of states[rid].edges)if(!out.some(x=>x[0]===e[0]&&x[1]===e[1]))out.push(e);return out});
 const lookup=transitions.map(edges=>{const a=Array.from({length:29},()=>[]);for(const [x,y] of edges)a[x].push(y);return a});
 /** @param {number[]} d */
 function feasible(d){let active=new Set([sid*N+sid]),counts=[];for(let i=0;i<d.length;i++){const next=new Set(),di=d[i];for(const v of active){const a=Math.floor(v/N),b=v%N;for(const [x,u] of transitions[a])for(const w of lookup[b][mod(x-di)]){next.add(u*N+w);if(next.size>1000000)return {status:"cap",i,counts};}}active=next;counts.push(active.size);if(!active.size)return {status:"empty",i,counts};}return {status:"feasible",counts,final:active.size}}
 const diff=(a,b)=>a.map((x,i)=>mod(x-b[i]));
 const a=C.pages.find(p=>p.page===8).indices.slice(38,206),b=C.pages.find(p=>p.page===47).indices.slice(38,206),src=source.map(ws=>ws.flatMap(wordGP));
 const native=feasible(diff(src[1].slice(10000,10168),src[2].slice(20000,20168)));
 if(native.status!=="feasible")throw Error("positive control");
 const original=feasible(diff(a,b));
 // Exact same distribution-independent independent-key controls.
 let state=0x33012847;function rand(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%29}
 const random=feasible(Array.from({length:168},rand));
 return {dict:dict.size,maxWordRunes:max,minimizedStates:N,root:rid,suffixRoot:sid,range:[38,206],excludedTwin:[206,212],native,original,independentUniform:random,conclusion:"Feasible only means a pair of dictionary-word streams exists; no coherent plaintext, common key, or actual original mechanism established. Dictionary includes all heldout word types but no order; arbitrary initial suffix and final prefix allowed."};
}
console.log(JSON.stringify(experiment(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')),null,2));
