"use strict";
/** Exact two-alphabet source-Hill crib locator over GF(29).
 * Fixed source matrices; no plaintext boundaries; independent fit/held positions.
 * An arbitrary outer permutation beta and inner permutation alpha obey
 * A*beta(C)=alpha(P) blockwise. Equal P symbols impose homogeneous rows in beta.
 * All coefficient-row sums equal, so beta can be normalized to beta(0)=0,beta(1)=1.
 */
function experiment(raw,opt={}){
 const Q=29,mod=x=>(x%29+29)%29,assert=(x,m)=>{if(!x)throw Error(m)};
 const gp=JSON.parse(raw[0]),solved=JSON.parse(raw[1]);
 const mats=raw[2].trim().split(/\n\s*\n/).map(s=>s.trim().split(/\r?\n/).map(r=>r.trim().split(/\s+/).map(Number)));
 const mi=opt.matrix??0,M=mats[mi].map(r=>r.map(mod)),d=M.length;
 const invert=x=>Array.from({length:Q},(_,j)=>j).find(j=>mod(j*x)===1);
 const iv=Array.from({length:Q},(_,j)=>j?invert(j):0);
 function inverse(A){let n=A.length,B=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);for(let i=0;i<n;i++){let k=B.findIndex((r,j)=>j>=i&&r[i]);assert(k>=0,"singular");[B[i],B[k]]=[B[k],B[i]];B[i]=B[i].map(x=>mod(x*iv[B[i][i]]));for(let j=0;j<n;j++)if(j!==i){let a=B[j][i];B[j]=B[j].map((x,k)=>mod(x-a*B[i][k]));}}return B.map(r=>r.slice(n));}
 const A=inverse(M),rSum=mod(A[0].reduce((a,b)=>a+b,0));
 assert(rSum!==0&&A.every(r=>mod(r.reduce((a,b)=>a+b,0))===rSum),"magic row sum");
 const trans=new Map(gp.runes.map((r,i)=>[r,i])),tok=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 function enc(s){let out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let i=0;i<w.length;){const t=w.startsWith("ING",i)?{t:"ING",i:21}:w.startsWith("IO",i)?{t:"IO",i:27}:tok.find(z=>w.startsWith(z.t,i));assert(t,"token");out.push(t.i);i+=t.t.length;}}return Uint8Array.from(out);}
 const donors=raw.slice(3).map((s,i)=>({name:["Shakespeare","Gibran","Emerson"][i],P:enc(s)})).concat(solved.sections.map(s=>({name:s.name,P:Uint8Array.from([...s.source_text].filter(r=>trans.has(r)).map(r=>trans.get(r)))})));
 const N=1680,F=840;
 let C=gp.pages.filter(p=>p.page>=33&&p.page<=39).flatMap(p=>p.indices),truth=null;
 assert(C.length===N&&N%d===0&&F%d===0,"original receiver");
 let state=opt.seed??3301033;
 function rnd(n){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;}
 function perm(){let a=Array.from({length:Q},(_,i)=>i);for(let j=Q-1;j>0;j--){let i=rnd(j+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
 function multiply(mat,v){return mat.map(r=>mod(r.reduce((s,x,j)=>s+x*v[j],0)));}
 if(opt.plant!==undefined){
  const s=donors[opt.plant],offset=opt.offset??4200,P=Array.from(s.P.slice(offset,offset+N)),alpha=perm(),beta=perm(),bi=Array(Q);beta.forEach((x,i)=>bi[x]=i);C=[];
  assert(P.length===N,"plant length");
  for(let b=0;b<N;b+=d)C.push(...multiply(M,P.slice(b,b+d).map(x=>alpha[x])).map(x=>bi[x]));
  const scale=iv[mod(beta[1]-beta[0])],shift=beta[0];
  truth={source:s.name,offset,alpha:alpha.map(x=>mod(scale*(x-rSum*shift))),beta:beta.map(x=>mod(scale*(x-shift))),P};
 }
 // Reduce coefficient rows by the translation gauge beta(0)=0.
 const rows=Array.from({length:N},(_,i)=>{let v=new Uint8Array(Q),b=i-i%d;for(let j=0;j<d;j++)v[C[b+j]]=mod(v[C[b+j]]+A[i%d][j]);return v;});
 const neq=[],eq=[];
 for(let i=0;i<F;i++)for(let j=0;j<i;j++){let count=0;for(let k=0;k<Q&&count<=2;k++)count+=rows[i][k]!==rows[j][k];if(count===2)neq.push([j,i]);else if(count===0)eq.push([j,i]);}
 // Test higher-probability repeats first (short within-block spacings).
 neq.sort((a,b)=>(a[1]-a[0])-(b[1]-b[0]));
 const mul=Array.from({length:Q},(_,a)=>Uint8Array.from({length:Q},(_,b)=>mod(a*b)));
 const sub=Array.from({length:Q},(_,a)=>Uint8Array.from({length:Q},(_,b)=>mod(a-b)));
 const basis=Array.from({length:Q},()=>new Uint8Array(Q)),piv=new Uint8Array(Q),v=new Uint8Array(Q),first=new Int32Array(Q);
 function locate(P,start){
  for(const [a,b] of eq)if(P[start+a]!==P[start+b])return {kind:"pair"};
  for(const [a,b] of neq)if(P[start+a]===P[start+b])return {kind:"pair"};
  first.fill(-1);piv.fill(0);let rank=0;
  for(let i=0;i<F;i++){
   let p=P[start+i],j=first[p];if(j<0){first[p]=i;continue;}
   for(let k=1;k<Q;k++)v[k]=sub[rows[i][k]][rows[j][k]];
   for(let k=1;k<Q;k++){let a=v[k];if(!a)continue;if(piv[k]){let b=basis[k],ma=mul[a];for(let h=k+1;h<Q;h++)v[h]=sub[v[h]][ma[b[h]]];v[k]=0;}else{let b=basis[k],ma=mul[iv[a]];for(let h=k;h<Q;h++)b[h]=ma[v[h]];piv[k]=1;rank++;break;}}
   if(rank===27)break;
  }
  if(rank<27)return {kind:"unresolved",rank};
  // Rank27 in 28 coordinates leaves a single line; no additional valid beta can exist.
  const free=Array.from({length:Q-1},(_,i)=>i+1).find(i=>!piv[i]),beta=Array(Q).fill(0);beta[free]=1;
  for(let k=Q-1;k>=1;k--)if(piv[k]){let s=0;for(let h=k+1;h<Q;h++)s+=basis[k][h]*beta[h];beta[k]=mod(-s);}
  if(new Set(beta).size!==Q)return {kind:"rank"};
  let scale=iv[beta[1]];for(let k=1;k<Q;k++)beta[k]=mul[scale][beta[k]];
  let alpha=Array(Q).fill(-1),ai=Array(Q).fill(-1);
  function val(i){let s=0;for(let k=1;k<Q;k++)s+=rows[i][k]*beta[k];return s%Q;}
  for(let i=0;i<F;i++){let p=P[start+i],a=val(i);if((alpha[p]>=0&&alpha[p]!==a)||(ai[a]>=0&&ai[a]!==p))return {kind:"rank"};alpha[p]=a;ai[a]=p;}
  // Freeze the prefix maps. Held unobserved labels cannot be assigned by fitting.
  let known=0,correct=0,consistent=true,ha=alpha.slice(),hi=ai.slice(),decoded=[];
  for(let i=F;i<N;i++){let p=P[start+i],a=val(i),x=ai[a];decoded.push(x);if(x>=0){known++;correct+=x===p;}if((ha[p]>=0&&ha[p]!==a)||(hi[a]>=0&&hi[a]!==p))consistent=false;ha[p]=a;hi[a]=p;}
  return {kind:"hit",beta,alpha,heldKnown:known,heldCorrect:correct,heldConsistent:consistent,fullAlpha:ha,decoded};
 }
 const start=opt.start??0,end=opt.end??Infinity,selected=opt.donor??null,counts=[],hits=[];
 for(let j=0;j<donors.length;j++){
  if(selected!==null&&j!==selected)continue;
  const {name,P}=donors[j],limit=Math.max(0,P.length-N+1),lo=Math.min(start,limit),hi=Math.min(end,limit);
  let count={source:name,length:P.length,lo,hi,pair:0,rank:0,unresolved:0,hit:0};
  for(let offset=lo;offset<hi;offset++){
   const r=locate(P,offset);count[r.kind]++;
   if(r.kind==="hit"||r.kind==="unresolved"){const h={source:name,offset,...r};if(r.kind==="hit"&&truth){h.betaExact=JSON.stringify(r.beta)===JSON.stringify(truth.beta);h.alphaExact=r.alpha.every((a,i)=>a<0||a===truth.alpha[i]);}hits.push(h);}
  }
  counts.push(count);
 }
 return {matrix:mi,d,rowSum:rSum,receiver:opt.plant===undefined?"original p33–39":truth.source,N,F,neq:neq.length,eq:eq.length,counts,hits,truth:truth?{source:truth.source,offset:truth.offset,beta:truth.beta,alpha:truth.alpha}:null};
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),files=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/cicada2014-openpuff-magic-squares.txt","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];console.log(JSON.stringify(experiment(files.map(p=>fs.readFileSync(path.join(root,p),"utf8")),JSON.parse(process.argv[2]??"{}")),null,2));}
