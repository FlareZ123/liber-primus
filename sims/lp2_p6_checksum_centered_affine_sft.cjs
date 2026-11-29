'use strict';
const {paths,prepare}=require('./lp2_p6_checksum_lexical_affine_sft.cjs');
function centered(f,mode="original"){
 const mod=x=>(x%29+29)%29, dot=(a,b)=>mod(a.reduce((s,x,i)=>s+x*b[i],0)), sum=a=>mod(a.reduce((x,y)=>x+y,0)), pack=a=>a.reduce((x,y)=>29*x+y,0), shape=v=>v.slice(0,3).map(x=>mod(x-v[3])), text=v=>v.map(x=>f.translit[x]).join("");
 function inv(a){let n=a.length,b=a.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);for(let i=0;i<n;i++){let j=i;while(j<n&&!b[j][i])j++;if(j===n)return null;[b[i],b[j]]=[b[j],b[i]];let k=1;while(mod(k*b[i][i])!==1)k++;b[i]=b[i].map(x=>mod(x*k));for(j=0;j<n;j++)if(i!==j){k=b[j][i];b[j]=b[j].map((x,l)=>mod(x-k*b[i][l]))}}return b.map(r=>r.slice(n))}
 const mul=(a,b)=>a.map(row=>b[0].map((_,j)=>dot(row,b.map(r=>r[j]))));
 const T=f.anchors.map(a=>[...shape(a.c),1]);let omit=-1,Ti=null,base;
 for(let i=0;i<5;i++){const t=T.filter((_,j)=>i!==j);const v=inv(t);if(v){omit=i;Ti=v;base=[0,1,2,3,4].filter(j=>j!==i);break}}
 if(omit<0)throw Error("rank deficient");
 const weights=mul([T[omit]],Ti)[0], bins=f.anchors.map(a=>f.broad.filter(v=>sum(v)===a.ps).map(v=>({p:v,q:shape(v)}))), Q=new Map(bins[omit].map(o=>[pack(o.q),o]));
 const lex=new Map();for(const v of f.broad){const s=pack(shape(v));if(!lex.has(s))lex.set(s,[]);lex.get(s).push(v)}
 const decode=(k,c)=>k.A.map((r,i)=>mod(dot(r,c)+k.B[i])), encode=(k,p)=>k.Ai.map(r=>dot(r,p.map((x,i)=>mod(x-k.B[i]))));
 function build(outputs){const mat=mul(Ti,outputs.map(o=>o.q)),A=Array.from({length:3},(_,j)=>mat.slice(0,3).map(row=>row[j])),B=mat[3],Ai=inv(A);return {A,B,Ai}}
 let all=0,matching=0,keys=[];const choices=base.map(i=>bins[i]);
 for(const a of choices[0])for(const b of choices[1])for(const c of choices[2])for(const d of choices[3]){all++;const t=[a,b,c,d],v=Array.from({length:3},(_,j)=>dot(weights,t.map(o=>o.q[j]))),e=Q.get(pack(v));if(!e)continue;matching++;const k=build(t);if(!k.Ai)continue;let words=[];for(let j=0;j<4;j++)words[base[j]]=t[j].p;words[omit]=e.p; if(!f.anchors.every((a,i)=>pack(decode(k,shape(a.c)))===pack(shape(words[i]))))throw Error("anchor mismatch");keys.push({...k,words})}
 let C=f.held.map(w=>shape(w.v)),P=null,trueKey=null,trueIndex=null;let seed=3301;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 if(mode==="plant"){P=f.plants[1];trueIndex=rand(keys.length);trueKey=keys[trueIndex];C=P.map(v=>{let q=encode(trueKey,shape(v)),shift=rand(29),word=[...q.map(x=>mod(x+shift)),shift];return shape(word)})}
 function evalKey(k,from,to){let hits=0,unique=0,exact=0,shapeExact=0,examples=[];for(let i=from;i<to;i++){let v=decode(k,C[i]),q=pack(v),possible=lex.get(q)||[];if(pack(encode(k,v))!==pack(C[i]))throw Error("bad replay");if(possible.length){hits++;if(possible.length===1)unique++;if(examples.length<10)examples.push(possible.map(text))}if(P){if(pack(shape(P[i]))===q)shapeExact++;if(possible.length===1&&pack(possible[0])===pack(P[i]))exact++}}return {hits,unique,exact,shapeExact,examples}}
 let scores=keys.map((k,i)=>({i,score:evalKey(k,0,293).hits})),max=Math.max(...scores.map(o=>o.score)),leaders=scores.filter(o=>o.score===max).map(o=>({i:o.i,A:keys[o.i].A,B:keys[o.i].B,anchorWords:keys[o.i].words.map(text),discovery:evalKey(keys[o.i],0,293),held:evalKey(keys[o.i],293,509)}));
 let maxFull=0,fullTies=0,fullId=-1;for(const o of scores){let s=o.score+evalKey(keys[o.i],293,509).hits;if(s>maxFull){maxFull=s;fullTies=1;fullId=o.i}else if(s===maxFull)fullTies++}
 return {mode,omittedAnchor:f.anchors[omit].p,weights,bins:bins.map(x=>x.length),fourTupleCount:all,checksumCompatible:matching,invertible:keys.length,dictionaryShapes:lex.size,max,leaders:leaders.slice(0,10),leaderCount:leaders.length,fullMax:maxFull,fullTies,fullExample:fullId>=0?{id:fullId,words:keys[fullId].words.map(text),result:evalKey(keys[fullId],0,509)}:null,plant:trueKey?{id:trueIndex,leader:leaders.some(x=>x.i===trueIndex),result:evalKey(trueKey,0,509)}:null}
}
module.exports={centered};
if(require.main===module){const fs=require('node:fs');const f=prepare(paths.map(p=>fs.readFileSync(p,'utf8')));console.log(JSON.stringify([centered(f),centered(f,'plant')],null,2));}
