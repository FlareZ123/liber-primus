'use strict';
// Agent17, 2026-11-28. Conditional corridor known-source inverse, not authenticated plaintext.
const fs=require('node:fs'),path=require('node:path');
function calculate(contents){
  const [corpus,signed,transcription,...donors]=[JSON.parse(contents[0]),...contents.slice(1)];
  const m=x=>(x%29+29)%29,inv=x=>{for(let a=1;a<29;a++)if(m(a*x)===1)return a;throw Error("zero inverse");},sum=v=>m(v.reduce((a,b)=>a+b,0)),center=v=>v.map(x=>m(x-sum(v)*inv(v.length))),eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const check=(v,msg)=>{if(!v)throw Error(msg);};
  const toks=corpus.translit.map((symbol,value)=>({symbol,value})).sort((a,b)=>b.symbol.length-a.symbol.length);
  function gp(word){const n=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/[^A-Z]/g,"");let out=[];for(let i=0;i<n.length;){if(n.startsWith("ING",i)){out.push(21);i+=3;continue;}if(n.startsWith("IO",i)){out.push(27);i+=2;continue;}const t=toks.find(x=>n.startsWith(x.symbol,i));if(!t)throw Error(n);out.push(t.value);i+=t.symbol.length;}return out;}
  const clear=signed.split("-----BEGIN PGP SIGNATURE-----")[0],source=clear.slice(clear.indexOf("Hello.")).split(/[^A-Za-z0-9]+/u).filter(x=>/^[A-Za-z]+$/.test(x)).map(w=>({w:w.toUpperCase(),v:gp(w)}));
  const specs=[[30,112,4],[31,126,3],[32,30,3],[33,132,4],[34,4,2],[35,25,5],[36,169,5,2],[37,146,4],[38,57,6],[39,132,5],[40,71,4],[41,178,7,3],[42,211,8,1]];
  const rows=specs.map(([p,s,n,r])=>{let C=corpus.pages.find(x=>x.page===p).indices.slice(s,s+n);if(r!==undefined)C=C.filter((_,j)=>j!==r);let P=source[p].v;check(C.length===P.length,"length");return {p,s,n:C.length,w:source[p].w,C,P,X:center(C),Y:center(P),sigma:m(sum(C)-sum(P))};});
  check(eq(rows.map(r=>r.sigma),[20,9,4,0,0,25,10,7,0,28,0,5,18]),"sums");
  /** Exact elimination over GF29, retaining a left-null contradiction certificate. */
  function solve(A,b){const d=A[0].length,B=A.map((r,i)=>[...r.map(m),m(b[i])]),T=A.map((_,i)=>A.map((_,j)=>+(i===j)));let rank=0,piv=[];for(let c=0;c<d;c++){let p=B.findIndex((r,i)=>i>=rank&&r[c]);if(p<0)continue;[B[p],B[rank]]=[B[rank],B[p]];[T[p],T[rank]]=[T[rank],T[p]];const u=inv(B[rank][c]);B[rank]=B[rank].map(x=>m(x*u));T[rank]=T[rank].map(x=>m(x*u));for(let i=0;i<B.length;i++)if(i!==rank){const z=B[i][c];B[i]=B[i].map((x,j)=>m(x-z*B[rank][j]));T[i]=T[i].map((x,j)=>m(x-z*T[rank][j]));}piv.push(c);rank++;}
    const k=B.findIndex(r=>r.slice(0,d).every(x=>!x)&&r[d]);if(k>=0){const c=T[k];check(Array.from({length:d},(_,j)=>m(A.reduce((s,r,i)=>s+c[i]*r[j],0))).every(x=>!x)&&m(b.reduce((s,x,i)=>s+x*c[i],0))===B[k][d],"certificate");return {rank,consistent:false,certificate:c,contradiction:B[k][d]};}
    let x=Array(d).fill(0);piv.forEach((p,i)=>x[p]=B[i][d]);check(A.every((r,i)=>m(r.reduce((s,a,j)=>s+a*x[j],0))===m(b[i])),"solution");return {rank,consistent:true,x,free:d-rank};
  }
  const r4=rows.filter(x=>x.n===4),affine=[];
  for(const mode of ["linear-centered","affine-centered","linear-raw","affine-raw"]){let A=r4.map(r=>[...(mode.endsWith("centered")?r.X.slice(0,3):r.C),...(mode.startsWith("affine")?[1]:[])]);affine.push({mode,pages:r4.map(r=>r.p),outputs:[0,1,2].map(j=>solve(A,r4.map(r=>r.Y[j])))});}
  function kernelSet(rs,reverse,offset){const D=420,A=[],b=[],labels=[];for(const r of rs){for(let j=0;j<r.n-1;j++){let v=Array.from({length:D},(_,k)=>r.X[(j-k%r.n+r.n)%r.n]);if(reverse)v=v.concat(Array.from({length:D},(_,k)=>r.X[(r.n-1-j+k%r.n)%r.n]));if(offset){for(let n=2;n<=7;n++)for(let i=0;i<n-1;i++)v.push(n===r.n?+(i===j):0);}A.push(v);b.push(r.Y[j]);labels.push([r.p,j]);}}let x=solve(A,b);if(!x.consistent){x.witness=x.certificate.map((a,i)=>a?[...labels[i],a]:null).filter(Boolean);delete x.certificate;}return {reverse,offset,equations:A.length,coefficients:A[0].length,...x};}
  let filters=[];for(let reverse of [false,true])for(let offset of [false,true])filters.push(kernelSet(rows,reverse,offset));
  const train=r4.map(r=>[...r.C,1]),coeff=Array.from({length:4},(_,j)=>solve(train,r4.map(r=>r.P[j])));check(coeff.every(x=>x.consistent&&x.free===0),"unique full affine");
  const A=coeff.map(x=>x.x.slice(0,4)),B=coeff.map(x=>x.x[4]),inverseCols=Array.from({length:4},(_,j)=>solve(A,Array.from({length:4},(_,i)=>+(i===j)))),bijective=inverseCols.every(x=>x.consistent&&x.free===0);
  check(bijective,"original inverse must be bijective");
  const inverse=Array.from({length:4},(_,i)=>inverseCols.map(x=>x.x[i])),apply=(a,b,v)=>a.map((r,i)=>m(r.reduce((s,z,j)=>s+z*v[j],b[i]))),decode=v=>apply(A,B,v),enc=p=>apply(inverse,[0,0,0,0],p.map((v,i)=>m(v-B[i])));check(r4.every(r=>eq(decode(r.C),r.P)),"anchors");
  const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i])),parts=transcription.split(/^\s*%\s*$/m).slice(0,55),words=[];let cur=[],sp=-1,ep=-1,so=-1;
  function flush(){if(cur.length){words.push({p:sp,end:ep,s:so,v:cur.slice()});cur=[];}}
  for(let b=0;b<parts.length;b++){const p=b>=50?b+1:b;let off=0;for(const ch of parts[b]){const v=runeIndex.get(ch);if(v!==undefined){if(!cur.length){sp=p;so=off;}ep=p;cur.push(v);off++;}else if(!/[\s/]/u.test(ch))flush();}}flush();check(words.length===2896&&words.reduce((s,r)=>s+r.v.length,0)===12956,"word parser");
  const held=words.filter(r=>r.v.length===4&&!r4.some(t=>t.p===r.p&&t.s===r.s)),id=v=>v.join(","),spell=v=>v.map(x=>corpus.translit[x]).join("");
  const dicts=donors.map(s=>{const d=new Map();for(const w of s.match(/[a-zA-Z]+/g)||[]){let v=gp(w);if(v.length===4){const k=id(v);if(!d.has(k))d.set(k,new Set());d.get(k).add(w.toUpperCase());}}return d;});
  const D=new Map();for(const d of dicts)for(const [k,vs] of d){if(!D.has(k))D.set(k,new Set());for(const v of vs)D.get(k).add(v);}
  const out=held.map(r=>{const P=decode(r.v);check(eq(enc(P),r.v),"replay");return {p:r.p,s:r.s,C:r.v,P,render:spell(P),matches:[...(D.get(id(P))||[])]};});
  const extra=[[0,49],[2,36]].map(([p,s])=>{let C=corpus.pages.find(x=>x.page===p).indices.slice(s,s+4);return {p,s,C,P:decode(C),render:spell(decode(C)),expected:gp("GOOD"),hit:eq(decode(C),gp("GOOD"))};});
  let state=170028;function next(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0;}let nulls=[];for(let t=0;t<1000;t++){const b=Array.from({length:4},()=>next()%29);let h=0;for(let r of held)if(D.has(id(apply(A,b,r.v))))h++;nulls.push(h);}
  const ps=[...D.keys()].map(k=>k.split(",").map(Number)),chosen=[];for(const v of ps){chosen.push(v);if(chosen.length>1){let z=solve(chosen.map(x=>[...x,1]),chosen.map(()=>0));if(z.rank<chosen.length){chosen.pop();continue;}}if(chosen.length===5)break;}check(chosen.length===5,"independent plant");
  const c=chosen.map(enc),recovered=Array.from({length:4},(_,j)=>solve(c.map(v=>[...v,1]),chosen.map(v=>v[j])).x);check(recovered.every((r,i)=>eq(r,[...A[i],B[i]])),"recover exact planted key");const test=ps.slice(-held.length);check(test.every(v=>eq(decode(enc(v)),v)),"plant replay");
  const dictHits=out.filter(r=>r.matches.length);
  return {rows,affine,filters,fullAffine:{A,B,inverse,bijective,heldCount:held.length,dictSizes:dicts.map(d=>d.size),unionSize:D.size,expectedUniform:held.length*D.size/29**4,dictHits,extraConditionalGOOD:extra,nulls:{n:nulls.length,min:Math.min(...nulls),max:Math.max(...nulls),mean:nulls.reduce((s,x)=>s+x,0)/nulls.length,atLeastObserved:nulls.filter(n=>n>=dictHits.length).length},plant:{training:5,held:test.length,recovered:true,exactHeld:test.length},heldOutputs:out}};
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/historical/cicada2016-4gq25-outguess.asc",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
if(require.main===module)console.log(JSON.stringify(calculate(paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'))),null,2));
module.exports={calculate,paths};
