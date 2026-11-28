"use strict";
const paths=[
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt"
];
function lengthGate(inputs){
 const gp=JSON.parse(inputs[1]),R=gp.runes.join(""),rg=new RegExp("["+R+"]+","gu");let physical=0,tape="",pages=[];
 for(const c of inputs[0]){if(c==="%"){physical++;continue}if(c==="/"||/\s/u.test(c))continue;pages.push(physical+(physical>=50?1:0));tape+=c}
 const groups=[...tape.matchAll(rg)].filter(m=>pages[m.index]<56).map(m=>m[0]),N=groups.length;
 const norm=w=>w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 const tokens=new Map(gp.translit.map((s,i)=>[s,gp.runes[i]]));tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
 const cache=new Map();
 function variants(raw){let w=norm(raw);if(cache.has(w))return cache.get(w);let suffix=new Map([[w.length,[""]]]);for(let i=w.length-1;i>=0;i--){let out=new Set;for(let k=1;k<=3&&i+k<=w.length;k++){let g=tokens.get(w.slice(i,i+k));if(g)for(const tail of suffix.get(i+k))out.add(g+tail)}suffix.set(i,[...out])}let v=suffix.get(0);if(w==="WISDOM")v.push("WIDSOM".split("").map(c=>tokens.get(c)).join(""));let V=[...new Set(v)],rec={w,V,L:[...new Set(V.map(v=>v.length))].sort((a,b)=>a-b)};cache.set(w,rec);return rec}
 function english(s){let start=s.search(/\*\*\* START OF/i);if(start>=0)s=s.slice(s.indexOf("\n",start)+1);let end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);return(s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]).map(variants)}
 const sh=english(inputs[4]),target={};for(const c of groups)target[c.length]=(target[c.length]||0)+1;
 // Max flow grouped by identical sets of allowed lengths. Integer capacities imply exact assignment.
 function flow(ws,cap){const types=new Map;for(const x of ws){let k=x.L.join(",");if(!types.has(k))types.set(k,{L:x.L,n:0});types.get(k).n++}
  const list=[...types.values()],ls=Object.keys(cap).map(Number),T=1+list.length+ls.length,G=Array.from({length:T+1},()=>[]);
  function edge(u,v,n){const a={v,n,rev:G[v].length},b={v:u,n:0,rev:G[u].length};G[u].push(a);G[v].push(b)}
  for(let i=0;i<list.length;i++){edge(0,1+i,list[i].n);for(let j=0;j<ls.length;j++)if(list[i].L.includes(ls[j]))edge(1+i,1+list.length+j,ws.length)}
  for(let j=0;j<ls.length;j++)edge(1+list.length+j,T,cap[ls[j]]);
  let f=0;while(true){let par=Array(G.length).fill(null),q=[0];par[0]=[-1,-1];for(let i=0;i<q.length&&!par[T];i++){let u=q[i];for(let j=0;j<G[u].length;j++){let e=G[u][j];if(e.n>0&&!par[e.v]){par[e.v]=[u,j];q.push(e.v)}}}if(!par[T]){
    let reachable=new Set(q),typeSide=list.filter((_,i)=>reachable.has(1+i)),lengthSide=ls.filter((_,j)=>reachable.has(1+list.length+j)),required=typeSide.reduce((s,x)=>s+x.n,0),capacity=lengthSide.reduce((s,L)=>s+cap[L],0);
    if(required-capacity!==ws.length-f)throw Error("min cut certificate");
    return {matched:f,unmatched:ws.length-f,certificate:{lengthSide,required,capacity,deficit:required-capacity}}
   }
   let a=Infinity;for(let v=T;v!==0;){let [u,j]=par[v];a=Math.min(a,G[u][j].n);v=u}for(let v=T;v!==0;){let [u,j]=par[v],e=G[u][j];e.n-=a;G[v][e.rev].n+=a;v=u}f+=a;
  }
 }
 let rows=[];for(let offset=1509;offset<=1516;offset++){let ws=sh.slice(offset,offset+N),m=flow(ws,target);let ordered=ws.reduce((n,w,i)=>n+!w.L.includes(groups[i].length),0);const byRaw=new Map;for(let i=0;i<ws.length;i++){let x=ws[i];if(!byRaw.has(x.w))byRaw.set(x.w,{w:x.w,V:x.V.length,positions:[],codes:new Set});let g=byRaw.get(x.w);g.positions.push(i);g.codes.add(groups[i])}const failures=[...byRaw.values()].map(g=>({word:g.w,variants:g.V,count:g.positions.length,distinct:g.codes.size,cap:31*g.V,excess:g.codes.size-31*g.V,firstConflict:g.positions.find((_,j)=>new Set(g.positions.slice(0,j+1).map(i=>groups[i])).size>31*g.V)??null})).filter(g=>g.excess>0).sort((a,b)=>b.excess-a.excess);rows.push({offset,...m,orderedLengthConflicts:ordered,orderedVariableLength:{failures,minimumIndependentWordPairDeficit:failures.reduce((s,g)=>s+g.excess,0)}})}
 // Exhaustive tiny occurrence allowed-length sets, target capacities; compare brute assignment.
 let tests=0;for(let n=1;n<=4;n++)for(let mask=0;mask<7**n;mask++){let x=mask,ws=[];for(let i=0;i<n;i++){let m=x%7+1;x=Math.floor(x/7);ws.push({L:[1,2,3].filter((_,j)=>m&(1<<j))})}for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){let cap={1:a,2:b,3:n-a-b},m=flow(ws,cap).matched,rem={...cap};function brute(i){if(i===n)return 0;let best=brute(i+1);for(let k of ws[i].L)if(rem[k]){rem[k]--;best=Math.max(best,1+brute(i+1));rem[k]++}return best}if(m!==brute(0))throw Error("flow");tests++}}
 return {target,rows,controls:tests}
}
module.exports={lengthGate,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(lengthGate(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
