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
 const labels=(d,off=0)=>Array.from({length:87},(_,i)=>{const r=Math.floor(i/3),s=i%3;return orbit(d[off+6*r+s],d[off+6*r+5-s])});
 const hist=a=>{const m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);return m};
 function stats(a){const h=hist(a),rep=[...h].filter(([x,n])=>n>1).map(([x])=>x),color=new Map(rep.map(x=>[x,+diag(x)+":"+h.get(x)]));const rows=Array.from({length:29},(_,r)=>a.slice(3*r,3*r+3));const rowSig=rows.map(row=>row.map(x=>h.get(x)===1?("s"+ +diag(x)):("r"+color.get(x))).sort().join("|")).sort().join(";");return {h,rep,color,rows,rowSig}}
 function exact(a,b){
  const x=stats(a),y=stats(b);if(x.rowSig!==y.rowSig)return null;
  const order=x.rep.slice().sort((a,b)=>y.rep.filter(v=>y.color.get(v)===x.color.get(a)).length-y.rep.filter(v=>y.color.get(v)===x.color.get(b)).length);
  const targetRows=y.rows.map(row=>row.map(v=>y.h.get(v)===1?("s"+ +diag(v)):("v"+v)).sort().join("|"));
  const m=new Map(),used=new Set();
  function rowKey(row){return row.map(v=>x.h.get(v)===1?("s"+ +diag(v)):(m.has(v)?("v"+m.get(v)):("u"+x.color.get(v)))).sort().join("|")}
  function partialY(row){return row.map(v=>y.h.get(v)===1?("s"+ +diag(v)):(used.has(v)?("v"+v):("u"+y.color.get(v)))).sort().join("|")}
  function rec(i){if(i===order.length)return true;const u=order[i];for(const v of y.rep){if(used.has(v)||x.color.get(u)!==y.color.get(v))continue;m.set(u,v);used.add(v);const xs=x.rows.map(rowKey).sort().join(";"),ys=y.rows.map(partialY).sort().join(";");if(xs===ys&&rec(i+1))return true;used.delete(v);m.delete(u)}return false}
  if(!rec(0))return null;
  const taken=new Set(),rowMap=[];
  for(const row of x.rows){const key=rowKey(row),j=targetRows.findIndex((k,i)=>!taken.has(i)&&k===key);check(j>=0,"row matching");taken.add(j);rowMap.push(j);const yrow=y.rows[j],left=row.filter(v=>x.h.get(v)===1).sort((a,b)=>+diag(a)-+diag(b)),right=yrow.filter(v=>y.h.get(v)===1).sort((a,b)=>+diag(a)-+diag(b));left.forEach((v,i)=>m.set(v,right[i]))}
  check(m.size===x.h.size&&new Set(m.values()).size===m.size,"injective orbit witness");for(let i=0;i<29;i++)check(x.rows[i].map(v=>m.get(v)).sort((a,b)=>a-b).join()===y.rows[rowMap[i]].slice().sort((a,b)=>a-b).join(),"row replay");
  return {rowMap,orbitMap:[...m]};
 }
 // Exact degree-frequency signature, calculated with rolling histograms in each of six phases.
 function degreeSignature(a){const h=hist(a),d=new Int16Array(176);for(const [v,n] of h)d[88*+diag(v)+n]++;return d}
 function scan(t,keep=3){
  const targetDeg=degreeSignature(t),targetRowSig=stats(t).rowSig,results=[];
  for(const [name,d] of donors){const w=Math.max(0,d.length-173);let degree=0,coarse=0,full=0;const witnesses=[];
   for(let phase=0;phase<6;phase++){
    if(phase>=w)continue;
    const tape=[];for(let off=phase;off+5<d.length;off+=6)for(let s=0;s<3;s++)tape.push(orbit(d[off+s],d[off+5-s]));
    const count=new Int16Array(841),deg=new Int16Array(176);
    function bump(v,delta){const old=count[v],k=88*+diag(v);if(old)deg[k+old]--;count[v]+=delta;if(count[v])deg[k+count[v]]++}
    for(let i=0;i<87;i++)bump(tape[i],1);
    for(let off=phase,j=0;off<w;off+=6,j+=3){
     if(deg.every((v,k)=>v===targetDeg[k])){
      degree++;const a=tape.slice(j,j+87);
      if(stats(a).rowSig===targetRowSig){coarse++;const z=exact(a,t);if(z){full++;if(witnesses.length<keep)witnesses.push({off,...z})}}
     }
     if(off+6<w){for(let k=0;k<3;k++){bump(tape[j+k],-1);bump(tape[j+87+k],1)}}
    }
   }results.push({name,windows:w,degree,coarse,full,witnesses})
  }return {totals:Object.fromEntries(["windows","degree","coarse","full"].map(k=>[k,results.reduce((a,b)=>a+b[k],0)])),results}
 }
 let seed=1013301;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function plant(a){const m=new Map();for(const cls of byType){const b=shuffle(cls.slice());cls.forEach((x,i)=>m.set(x,b[i]))}const p=labels(a),rows=Array.from({length:29},(_,r)=>shuffle(p.slice(3*r,3*r+3).map(x=>m.get(x))));const t=shuffle(rows).flat();check(exact(p,t),"planted witness");return t}
 const p=corpus.pages.find(x=>x.page===47).indices.slice(38,212);check(p.length===174&&p.slice(0,6).join()==="1,3,15,4,7,25","target");
 const target=labels(p),original=scan(target),controls=[];
 for(const [j,off] of [[0,12345],[1,2345],[2,45678]]){const [name,d]=donors[j],a=labels(d,off),t=plant(d.slice(off,off+174)),s=scan(t);check(exact(a,t),"true plant");check(s.results[j].full>0,"plant locator");controls.push({name,off,totals:s.totals})}
 check(original.totals.windows===602094,"scope");
 return {schema:"p47-stationary-shell-row-transport-v1",original,controls};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
