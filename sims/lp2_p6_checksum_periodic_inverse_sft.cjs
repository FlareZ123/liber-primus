'use strict';
// Recover a periodic additive key using only the p6 corridor scalar sums.
// The 57 aligned candidate plaintext runes are never used as constraints.
const paths=["resources/liber-primus/lp2-corpus.json","im-results/lp2-p6-corridor-allsecret-filter-affine-output.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
const m=x=>(x%29+29)%29,check=(b,s)=>{if(!b)throw Error(s)};
function rref(rows,q){
 const A=rows.map(v=>Array.from(v)),piv=[];
 let rank=0;
 for(let j=0;j<q;j++){
  let k=rank;while(k<A.length&&!A[k][j])k++;if(k===A.length)continue;
  [A[k],A[rank]]=[A[rank],A[k]];let d=1;while(m(d*A[rank][j])!==1)d++;
  A[rank]=A[rank].map(x=>m(d*x));
  for(k=0;k<A.length;k++)if(k!==rank&&A[k][j]){let t=A[k][j];A[k]=A[k].map((x,l)=>m(x-t*A[rank][l]))}
  piv.push(j);rank++;
 }
 const free=Array.from({length:q},(_,i)=>i).filter(i=>!piv.includes(i)),consistent=A.slice(rank).every(v=>v[q]===0);
 if(!consistent)return {rank,consistent,free};
 const base=new Int8Array(q),basis=free.map(j=>{const a=new Int8Array(q);a[j]=1;for(let i=0;i<rank;i++)a[piv[i]]=m(-A[i][j]);return a});
 for(let i=0;i<rank;i++)base[piv[i]]=A[i][q];
 return {rank,consistent,free,base,basis}
}
function prepare(src){
 const corpus=JSON.parse(src[0]),anchors=JSON.parse(src[1]).rows,pp=new Map(),C=[],pg=[];
 for(const p of corpus.pages.filter(p=>p.page<56)){pp.set(p.page,C.length);C.push(...p.indices);pg.push(...p.indices.map(()=>p.page))}
 check(C.length===12956,"length");
 const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956],split=pp.get(43),del={36:2,41:3,42:1};
 const omit=new Set(Object.entries(del).map(([p,j])=>{const a=anchors.find(r=>r.p===Number(p));return pp.get(a.p)+a.s+j}));
 const rows=anchors.map(a=>{
  const idx=Array.from({length:a.n},(_,i)=>pp.get(a.p)+a.s+i+(del[a.p]!==undefined&&i>=del[a.p]?1:0));
  check(idx.every((x,i)=>C[x]===a.C[i]),"original prepared receiver");
  return {p:a.p,idx,sigma:a.sigma};
 });
 check(rows.flatMap(r=>r.idx).length===57&&split===10416,"geometry");
 const toks=corpus.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 function gp(text){const out=[];for(let w of text.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let j=0;j<w.length;){const z=w.startsWith("ING",j)?{t:"ING",i:21}:w.startsWith("IO",j)?{t:"IO",i:27}:toks.find(x=>w.startsWith(x.t,j));check(z,"gp");out.push(z.i);j+=z.t.length}}return out}
 const tapes=src.slice(2).map(gp),train=tapes.map(v=>v.slice(0,Math.floor(v.length*.57))),L=new Float64Array(841).fill(.5),U=new Float64Array(29).fill(.5);
 for(const v of train)for(let i=0;i<v.length;i++){U[v[i]]++;if(i)L[v[i-1]*29+v[i]]++}
 for(let a=0;a<29;a++){let s=0;for(let b=0;b<29;b++)s+=L[a*29+b];for(let b=0;b<29;b++)L[a*29+b]=Math.log(L[a*29+b]/s)}
 const us=U.reduce((a,b)=>a+b,0);for(let i=0;i<29;i++)U[i]=Math.log(U[i]/us);
 const plants=tapes.slice(0,2).map(v=>v.slice(Math.floor(v.length*.57)+1000,Math.floor(v.length*.57)+1000+C.length));check(plants.every(v=>v.length===C.length),"control length");
 const clocks=[],candidates=[];
 for(const mode of ["global","page","chapter"])for(const skip of [false,true]){
  const ph=new Int32Array(C.length).fill(-1);let last=-1,k=0;
  for(let i=0;i<C.length;i++){const frame=mode==="global"?0:mode==="page"?pg[i]:cuts.findIndex((a,j)=>j<cuts.length-1&&i>=a&&i<cuts[j+1]);if(frame!==last){k=0;last=frame}if(skip&&omit.has(i))continue;ph[i]=k++}
  const pass=[];
  for(let q=1;q<=256;q++){
   const eq=rows.map(r=>{const a=new Int8Array(q+1);for(const i of r.idx){check(ph[i]>=0,"phase");a[ph[i]%q]++}a[q]=r.sigma;return a}),form=rref(eq,q);
   if(!form.consistent)continue;
   pass.push({q,rank:form.rank,free:form.free.length});
   if(form.free.length<=5)candidates.push({mode,skip,q,ph,eq,form})
  }
  clocks.push({mode,skip,pass})
 }
 return {corpus,C,split,rows,omit:[...omit],L,U,plants,clocks,candidates}
}
const mt=Array.from({length:29},(_,c)=>Int8Array.from({length:29},(_,k)=>m(c-k)));
function potentials(C,ph,q,cut,L,U){
 const E=Array.from({length:q},()=>new Float64Array(841));
 let last=-1,trans=0,starts=0;
 for(let i=0;i<cut;i++){
  if(ph[i]<0)continue;const j=ph[i]%q,e=E[j],B=mt[C[i]];
  if(last>=0&&ph[i]===ph[last]+1){const A=mt[C[last]];for(let a=0;a<29;a++)for(let b=0;b<29;b++)e[a*29+b]+=L[A[a]*29+B[b]];trans++}
  else{for(let a=0;a<29;a++)for(let b=0;b<29;b++)e[a*29+b]+=U[B[b]];starts++}
  last=i;
 }
 return {E,trans,starts}
}
function allKey(E,form){
 const q=form.base.length,k=Int8Array.from(form.base),B=form.basis,d=B.length;
 let best=-Infinity,winner=null,visits=0,ties=0;
 // Recursion traverses each free coefficient in field order. After 29 additions
 // of a basis vector the key returns to its entry value.
 function add(v){for(let j=0;j<q;j++){let x=k[j]+v[j];k[j]=x>=29?x-29:x}}
 function grade(){let score=0,previous=k[q-1];for(let j=0;j<q;j++){score+=E[j][previous*29+k[j]];previous=k[j]}visits++;if(score>best+1e-9){best=score;winner=Array.from(k);ties=1}else if(Math.abs(score-best)<=1e-9)ties++}
 function walk(j){if(j===d){grade();return}const v=B[j];for(let x=0;x<29;x++){walk(j+1);add(v)}}
 walk(0);
 check(visits===29**d&&k.every((v,i)=>v===form.base[i]),"enumeration");
 return {key:winner,best,visits,ties}
}
function score(C,ph,key,lo,hi,L,U){
 let last=-1,ll=0,n=0,joint=0,out=[];
 for(let i=lo;i<hi;i++){
  if(ph[i]<0)continue;
  const k=key[ph[i]%key.length],p=m(C[i]-k);check(m(p+k)===C[i],"replay");
  if(last>=0&&ph[i]===ph[last]+1){const s=L[out.at(-1)*29+p];ll+=s;joint+=s;n++}else joint+=U[p];
  last=i;out.push(p)
 }
 return {mean:ll/n,n,joint,out}
}
function satisfy(eq,key){return eq.every(a=>m(key.reduce((s,k,i)=>s+k*a[i],0))===a[key.length])}
function run(f,index,kind="original"){
 const {mode,skip,q,ph,eq,form}=f.candidates[index],{L,U,split}=f;let C=f.C,trueKey=null,P=null;
 if(kind!=="original"){
  let seed=(3301+index*101+Number(kind)*1033)>>>0;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
  trueKey=Array.from(form.base);for(const v of form.basis){const x=rng()%29;trueKey=trueKey.map((k,i)=>m(k+x*v[i]))}
  check(satisfy(eq,trueKey),"planted checksum");P=f.plants[Number(kind)];C=P.map((p,i)=>ph[i]<0?p:m(p+trueKey[ph[i]%q]))
 }
 const t=Date.now(),p=potentials(C,ph,q,split,L,U),F=allKey(p.E,form);
 check(satisfy(eq,F.key),"winner checksum");
 const fit=score(C,ph,F.key,0,split,L,U),held=score(C,ph,F.key,split,C.length,L,U),raw=score(C,ph,new Array(q).fill(0),split,C.length,L,U);
 check(Math.abs(fit.joint-F.best)<1e-6,"objective replay "+(fit.joint-F.best));
 const heldTrue=P?P.slice(split).filter((v,i)=>ph[split+i]>=0):null;
 return {mode,skip,q,rank:form.rank,free:form.free.length,kind,...F,fit:fit.mean,held:held.mean,rawHeld:raw.mean,heldN:held.out.length,heldOutput:kind==="original"?held.out:undefined,heldPreview:held.out.slice(0,120).map(x=>f.corpus.translit[x]).join(""),trueKey,keyMatches:trueKey?trueKey.filter((v,i)=>F.key[i]===v).length:null,heldMatches:heldTrue?heldTrue.filter((v,i)=>held.out[i]===v).length:null,ms:Date.now()-t}
}
function toy(){
 const q=3,eq=[[1,1,0,7],[0,1,1,4]],form=rref(eq,q),E=Array.from({length:q},(_,j)=>Float64Array.from({length:841},(_,i)=>Math.sin(i*1.17+j)));
 const f=allKey(E,form);let best=-Infinity,count=0;
 for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let c=0;c<29;c++)if(satisfy(eq,[a,b,c])){count++;best=Math.max(best,E[0][c*29+a]+E[1][a*29+b]+E[2][b*29+c])}
 check(count===f.visits&&Math.abs(best-f.best)<1e-9,"toy exhaustive crosscheck");return {count,best}
}
module.exports={paths,prepare,run,toy};
if(require.main===module){const fs=require("node:fs"),f=prepare(paths.map(p=>fs.readFileSync(p,"utf8")));console.log(JSON.stringify({toy:toy(),clocks:f.clocks,omitted:f.omit,candidates:f.candidates.map(({mode,skip,q,form})=>({mode,skip,q,rank:form.rank,free:form.free.length}))},null,2));const i=Number(process.argv[2]||0);for(const k of process.argv.slice(3).length?process.argv.slice(3):["original","0","1"])console.log(JSON.stringify(run(f,i,k),null,2))}
