"use strict";
// #3579: origin-zero affine prime/F word-marginal receiver.
const fs=require("node:fs"),path=require("node:path");
function experiment(raw, mode="controls") {
 const gp=JSON.parse(raw[0]),gold=JSON.parse(raw[1]),ix=new Map(gp.runes.map((x,i)=>[x,i])),mod=x=>(x%29+29)%29;
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const variants=gp.translit.map((t,i)=>[t,i]).concat([["ING",21],["IO",27]]);
 const root={edges:new Int32Array(29).fill(-1),mass:0},nodes=[root],tot=new Float64Array(64),forms=new Map();
 const id=w=>String.fromCharCode(...w.map(x=>65+x));
 const nums=s=>Array.from(s,x=>x.charCodeAt(0)-65);
 const norm=s=>s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 let tokens=0;
 for(const line of raw[2].split(/\r?\n/)){
  const m=/^([a-z]+)\s+(\d+)$/.exec(line.trim());if(!m)continue;
  const t=norm(m[1]),weight=+m[2],set=new Set();
  function go(i,w){if(i===t.length){set.add(w);return}for(const [s,k] of variants)if(t.startsWith(s,i))go(i+s.length,w+String.fromCharCode(65+k))}
  go(0,"");if(!set.size)continue;tokens++;
  for(const w of set)forms.set(w,(forms.get(w)||0)+weight/set.size);
 }
 for(const [w,m] of forms){let n=0;for(const x of nums(w)){let z=nodes[n].edges[x];if(z<0){z=nodes.length;nodes[n].edges[x]=z;nodes.push({edges:new Int32Array(29).fill(-1),mass:0})}n=z}nodes[n].mass+=m;tot[w.length]+=m}
 const edge=new Int32Array(nodes.length*29),mass=new Float64Array(nodes.length);for(let i=0;i<nodes.length;i++){edge.set(nodes[i].edges,i*29);mass[i]=nodes[i].mass}
 const primes=[];for(let n=2;primes.length<2000;n++){let ok=true;for(const p of primes){if(p*p>n)break;if(n%p===0){ok=false;break}}if(ok)primes.push(n)}
 const residues=primes.map(p=>(p-1)%29),keys=[];for(let a=1;a<29;a++)for(let b=0;b<29;b++)keys.push({a,b,K:Uint8Array.from(residues,x=>(a*x+b)%29)});
 function rng(seed){let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0}}
 function shuffle(a,R){a=a.slice();for(let i=a.length-1;i>0;i--){const j=R()%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function words(t,sep=()=>true){let w=[],out=[];for(const x of t){if(ix.has(x))w.push(ix.get(x));else if(sep(x)&&w.length){out.push(w);w=[]}}if(w.length)out.push(w);return out}
 function encrypt(P,K){let s=0;return P.map(w=>{let start=s;const C=w.map(p=>p===0?0:mod(p+K[s++]));return {P:w,C,start,end:s}})}
 function inverseMass(C,K,s){function visit(i,j,n){if(i===C.length)return mass[n];let sum=0,c=C[i],base=n*29;if(c===0){const e=edge[base];if(e>=0)sum+=visit(i+1,j,e)}const p=c-K[j];const q=p<0?p+29:p;if(q){const e=edge[base+q];if(e>=0)sum+=visit(i+1,j+1,e)}return sum}return visit(0,s,0)}
 function rank(C){const N=C.reduce((x,w)=>x+w.length,0),W=C.filter(w=>w.length>=5);assert(N+64<residues.length,"prime capacity");assert(W.length,"no selected groups");let scores=[];
  for(const {a,b,K} of keys){let sum=0,covered=0;for(const w of W){let m=0;for(let s=0;s<N;s++)m+=inverseMass(w,K,s);if(m>0)covered++;sum+=Math.log(0.05+0.95*(m/(N*tot[w.length]))*Math.pow(29,w.length))}
   scores.push({a,b,score:sum/W.length,covered})}
  scores.sort((x,y)=>y.score-x.score||x.a-y.a||x.b-y.b);return {N,selected:W.length,best:scores[0],second:scores[1],maxCovered:Math.max(...scores.map(x=>x.covered)),scores};
 }
 const p56=words(gold.sections.find(x=>x.name==="p56_an_end").source_text),p56enc=encrypt(p56,keys[0].K).flatMap(x=>x.C);assert(id(p56enc)===id(gp.pages.find(x=>x.page===56).indices),"p56 native replay");
 const specs=[["0_koan_1",1,0,357901],["0_loss_of_divinity",7,11,357902],["0_welcome",19,4,357903]];
 const result={mode,tokens,forms:forms.size,trieNodes:nodes.length,priorByLength:[...tot],authenticReplay:p56enc.length,controls:[]};
 if(mode==="controls"){
 for(const [name,a,b,seed] of specs){const P=words(gold.sections.find(x=>x.name===name).source_text),key=keys.find(x=>x.a===a&&x.b===b),R=rng(seed),enc=encrypt(P,key.K),C=enc.flatMap(x=>x.C),selected=enc.filter(x=>x.C.length>=5),inVocab=selected.filter(x=>forms.has(id(x.P)));
 assert(inVocab.every(x=>inverseMass(x.C,key.K,x.start)>=forms.get(id(x.P))-1e-8),"true lexical edge missing");
 const positive=rank(shuffle(enc.map(x=>x.C),R)),truth=positive.scores.findIndex(x=>x.a===a&&x.b===b)+1;
 const lengths=shuffle(P.map(w=>w.length),R);let pos=0;const falseWords=lengths.map(l=>{const w=C.slice(pos,pos+l);pos+=l;return w});assert(pos===C.length,"false partition");
 const falseBoundary=rank(shuffle(falseWords,R)),wrong=rank(shuffle(P.map(w=>w.map(p=>(p+R()%29)%29)),R));
 const compact=x=>({N:x.N,selected:x.selected,best:x.best,second:x.second,maxCovered:x.maxCovered});
 result.controls.push({name,key:[a,b],seed,inVocab:inVocab.length,trueEdges:inVocab.length,truthRank:truth,positive:compact(positive),falseBoundary:compact(falseBoundary),wrongFamily:compact(wrong)});
 }
 const minPositive=Math.min(...result.controls.map(x=>x.positive.best.score)),maxNegative=Math.max(...result.controls.flatMap(x=>[x.falseBoundary.best.score,x.wrongFamily.best.score]));
 result.gate={minPositive,maxNegative,pass:result.controls.every(x=>x.truthRank===1&&x.positive.best.score>x.positive.second.score&&x.trueEdges===x.inVocab)&&minPositive>maxNegative};
 }
 if(mode==="discovery"||mode==="holdout"){
  const original=words(raw[3].split("%").slice(0,55).join("%"),x=>x!=="%"&&x!=="/"&&!/\s/u.test(x)),tape=gp.pages.filter(x=>x.page<56).flatMap(x=>x.indices);
  assert(original.length===2896&&id(original.flat())===id(tape),"original tape mismatch");
  let off=0,groups=[];for(const w of original){const s=off;off+=w.length;if(mode==="discovery"&&s<729){assert(off<=729,"discovery cut");groups.push(w)}if(mode==="holdout"&&s>=729&&s<1874){assert(off<=1874,"holdout cut");groups.push(w)}}
  if(mode==="discovery"){result.discovery=rank(groups)}else{throw Error("holdout must freeze candidate before evaluating; standalone discovery only")}
 }
 return result;
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/english_wordfreq_textblob.txt","resources/transcriptions/lp2-image-corrected.txt"];
const mode=process.argv[2]||"controls";
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8")),mode),null,2));
