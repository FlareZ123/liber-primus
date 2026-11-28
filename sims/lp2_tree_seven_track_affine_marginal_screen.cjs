"use strict";
// Fixed Director #3545 marginal screen. Run from repo root: node sims/lp2_tree_seven_track_affine_marginal_screen.cjs
const fs=require("node:fs");
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt"];
const z=paths.map(p=>fs.readFileSync(p,"utf8"));
const corpus=JSON.parse(z[0]),native=JSON.parse(z[1]);
const alpha=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
const counts=Array(29).fill(1);
for(const w of z[2].toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
  for(let i=0;i<w.length;){
    if(w.startsWith("ING",i)){counts[21]++;i+=3}
    else if(w.startsWith("IO",i)){counts[27]++;i+=2}
    else {const t=alpha.find(x=>w.startsWith(x.s,i));if(!t)throw Error(w);counts[t.i]++;i+=t.s.length}
  }
}
const total=counts.reduce((a,b)=>a+b,0),f=counts.map(x=>29*x/total);
const ri=new Map(corpus.runes.map((s,i)=>[s,i]));
const pool=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]).filter(s=>s[1].length>=137);
let seed=3545;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const perms=Array.from({length:28},(_,a)=>Array.from({length:29},(_,b)=>Array.from({length:29},(_,c)=>f[((a+1)*c+b)%29]))).flat();
function score(tapes){
  let sum=0,collisions=0;
  for(let i=0;i<137;i++){
    const v=tapes.map(t=>t[i]);let p=0;
    for(const m of perms){let q=1;for(const c of v)q*=m[c];p+=q}
    sum+=Math.log(p/812);
    for(let j=0;j<7;j++)for(let k=j+1;k<7;k++)collisions+=v[j]===v[k];
  }
  return {llr:sum,llrPerColumn:sum/137,collisions};
}
const positive=[],negative=[];
for(let b=0;b<24;b++){
  const tracks=Array.from({length:7},()=>{const [name,d]=pool[rnd(pool.length)];const off=rnd(d.length-136);return {name,off,tape:d.slice(off,off+137)}});
  // The score is exactly invariant under common affine action, so positive controls
  // can be scored directly on the solved native tape without simulating encryption.
  positive.push({...score(tracks.map(t=>t.tape)),tracks:tracks.map(({name,off})=>[name,off])});
  negative.push(score(Array.from({length:7},()=>Array.from({length:137},()=>rnd(29)))));
}
const orig=Array.from({length:7},(_,i)=>corpus.pages.find(p=>p.page===8+i).indices.slice(i===0?12:0,(i===0?12:0)+137));
console.log(JSON.stringify({seed:3545,counts,pool:pool.map(([n,d])=>[n,d.length]),positive,negative,original:score(orig)},null,2));
