"use strict";
const fs=require("node:fs"),path=require("node:path");
function experiment(texts){
 const check=(b,m)=>{if(!b)throw Error(m)};
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]),ri=new Map(corpus.runes.map((x,i)=>[x,i]));
 const alpha=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const out=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3}else if(w.startsWith("IO",i)){out.push(27);i+=2}else{const t=alpha.find(x=>w.startsWith(x.s,i));check(t,"unrecognized word "+w);out.push(t.i);i+=t.s.length}}}return out}
 const donors=texts.slice(2).map((x,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(x)]).concat(native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]));
 const orbit=(a,b)=>Math.min(a,b)*29+Math.max(a,b),diag=x=>x%29===Math.floor(x/29);
 const all=Array.from({length:29},(_,i)=>Array.from({length:29-i},(_,j)=>orbit(i,i+j))).flat(), byType=[all.filter(x=>!diag(x)),all.filter(diag)];
 const labels=(d,off=0,n=29)=>Array.from({length:3*n},(_,i)=>{const r=Math.floor(i/3),s=i%3;return orbit(d[off+6*r+s],d[off+6*r+5-s])});
 function signatures(a,n){const m=new Map();for(let i=0;i<n*3;i++){const x=a[i];if(!m.has(x))m.set(x,[]);m.get(x).push(Math.floor(i/3))}const z=new Map();for(const [x,rs] of m){const sig=+diag(x)+":"+rs.join(",");if(!z.has(sig))z.set(sig,[]);z.get(sig).push(x)}return z}
 function equivalent(a,b,n){const x=signatures(a,n),y=signatures(b,n);return x.size===y.size&&[...x].every(([s,xs])=>y.get(s)?.length===xs.length)}
 function witness(a,b,n){const x=signatures(a,n),y=signatures(b,n),m=new Map();check(equivalent(a,b,n),"witness gate");for(const [sig,xs] of x)xs.forEach((k,i)=>m.set(k,y.get(sig)[i]));for(let r=0;r<n;r++){const pred=a.slice(3*r,3*r+3).map(k=>m.get(k)).sort((a,b)=>a-b),truth=b.slice(3*r,3*r+3).sort((a,b)=>a-b);check(pred.join()===truth.join(),"exact row multiset replay")}return m}
 function scan(t){const targetCounts=Array.from({length:29},(_,r)=>t.slice(3*r,3*r+3).filter(diag).length),stats=[];
  for(const [name,d] of donors){const w=Math.max(0,d.length-173);let diagPrefix=0,diagFull=0,prefix=0,full=0;const offsets=[];
   for(let off=0;off<w;off++){let r=0;for(;r<29;r++){let k=0;for(let s=0;s<3;s++)k+=d[off+6*r+s]===d[off+6*r+5-s];if(k!==targetCounts[r])break}if(r<20)continue;diagPrefix++;if(r===29)diagFull++;
    const a=labels(d,off);if(!equivalent(a,t,20))continue;prefix++;if(r===29&&equivalent(a,t,29)){full++;witness(a,t,29);if(offsets.length<20)offsets.push(off)}
   }stats.push({name,windows:w,diagPrefix,diagFull,prefix,full,offsets})
  }return {totals:Object.fromEntries(["windows","diagPrefix","diagFull","prefix","full"].map(k=>[k,stats.reduce((a,b)=>a+b[k],0)])),stats}
 }
 let seed=20261128;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function plant(a){const m=new Map();for(const cls of byType){const b=shuffle(cls.slice());cls.forEach((x,i)=>m.set(x,b[i]))}const p=labels(a),t=[];for(let r=0;r<29;r++)t.push(...shuffle(p.slice(3*r,3*r+3).map(x=>m.get(x))));witness(p,t,29);return t}
 const p=corpus.pages.find(x=>x.page===47).indices.slice(38,212);check(p.length===174&&p.slice(0,6).join()==="1,3,15,4,7,25","target");
 const target=labels(p),original=scan(target),controls=[];
 for(const [j,off] of [[0,12345],[1,2345],[2,45678]]){const [name,d]=donors[j],t=plant(d.slice(off,off+174)),s=scan(t);check(s.stats[j].offsets.includes(off)||s.stats[j].full>20,"planted donor missing");controls.push({name,off,totals:s.totals})}
 check(original.totals.windows===602094,"scope");
 return {schema:"p47-stationary-shell-exchange-v1",original,controls};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
