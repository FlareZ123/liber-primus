"use strict";
/** Compact reversible program synthesis over source-visible p6 corridor operands.
 * No page-specific fitted parameters; independent train/holdout.
 * Search up to 4 primitive operations by exact meet-in-the-middle.
 */
const assert=require("node:assert/strict");
const mod=(x,m=29)=>((x%m)+m)%m;
const inv=Array.from({length:29},(_,x)=>x?Array.from({length:28},(_,i)=>i+1).find(y=>x*y%29===1):0);
const sum=x=>mod(x.reduce((a,b)=>a+b,0));
const H=x=>{const n=x.length,h=Math.floor(n/2),y=x.slice();for(let j=0;j<h;j++){const k=n-1-j;y[j]=mod(x[j]-x[k]);y[k]=mod(x[j]+x[k])}return y};
const Hi=x=>{const n=x.length,h=Math.floor(n/2),y=x.slice();for(let j=0;j<h;j++){const k=n-1-j;y[j]=mod(15*(x[k]+x[j]));y[k]=mod(15*(x[k]-x[j]))}return y};
const reverse=x=>x.slice().reverse();
const rotate=(x,k)=>{k=mod(k,x.length);return x.slice(k).concat(x.slice(0,k))};
const mult=([a,b],[c,d])=>[mod(a*c+8*b*d),mod(a*d+b*c+3*b*d)];
const Q=[[1,0]];for(let i=1;i<840;i++)Q.push(mult(Q[i-1],[17,24]));
const logs=new Map(Q.map((x,i)=>[29*x[0]+x[1],i]));assert.equal(logs.size,840);
function pairwise(x,f,outer){const y=x.slice();for(let j=0;j<Math.floor(x.length/2);j++){const a=outer?j:2*j,b=outer?x.length-1-j:2*j+1;[y[a],y[b]]=f([x[a],x[b]])}return y}
const pack=x=>x.reduce((a,b)=>29*a+b,0);
function unpack(n,L){const y=Array(L);for(let j=L-1;j>=0;j--){y[j]=n%29;n=Math.floor(n/29)}return y}
function inverseBig(a,m){let r0=m,r1=(a%m+m)%m,s0=0n,s1=1n;while(r1){const q=r0/r1;[r0,r1]=[r1,r0%r1];[s0,s1]=[s1,s0-q*s1]}assert.equal(r0,1n);return (s0%m+m)%m}
/** @param {object} gp @param {string} signedText @param {object} grid */
function inputs(gp,signedText,grid){
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 function spell(w){let s=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),a=[];while(s){if(s.startsWith("ING")){a.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){a.push(27);s=s.slice(2);continue}const t=tokens.find(([v])=>s.startsWith(v));assert(t);a.push(t[1]);s=s.slice(t[0].length)}return a}
 const clear=signedText.split("-----BEGIN PGP SIGNATURE-----")[0],words=clear.slice(clear.indexOf("Hello.")).split(/[^A-Za-z0-9]+/).filter(w=>/^[A-Za-z]+$/.test(w));
 assert.equal(words.length,43);
 const p6=gp.pages.find(p=>p.page===6).indices;
 const title=[p6.slice(71,75),p6.slice(75,76),p6.slice(76,80),p6.slice(80,82)];assert.deepEqual(title,[[24,16,14,17],[19],[6,27,15,17],[14,12]]);
 const blocks=[0,0,0,0,1,2,2,2,2,3,3],slots=[0,1,2,3,0,0,1,2,3,0,1];
 const D=Hi([1,27,28,17]).concat([20],Hi([18,18,15,13]),Hi([14,26]));
 const sigma=title.flat().map((x,i)=>mod(x+D[i]));assert.deepEqual(sigma,[4,0,0,25,10,7,0,28,0,5,18]);
 const delta=[3,2,26,1,0,1,3,20,6,1,3];
 const specs=[[32,30,3],[33,132,4],[34,4,2],[35,25,5],[36,169,5,2],[37,146,4],[38,57,6],[39,132,5],[40,71,4],[41,178,7,3],[42,211,8,1]];
 const rows=specs.map(([page,start,len,drop],i)=>{const c=gp.pages.find(p=>p.page===page).indices.slice(start,start+len).filter((_,j)=>j!==drop),p=spell(words[page]);assert.equal(c.length,p.length);return {page,start,len:c.length,block:blocks[i],slot:slots[i],title:title.flat()[i],comp:D[i],sigma:sigma[i],delta:delta[i],q:Math.floor(start/29),r:start%29,c,p}});
 const primes=[];for(let n=2;primes.length<300;n++)if(!primes.some(p=>p*p<=n&&n%p===0))primes.push(n);
 const bytes=grid.bytes,alpha=grid.alphabet.replace("f",""),b59=grid.pages.flatMap(p=>p.tokens.map(t=>59*alpha.indexOf(t[0])+alpha.indexOf(t[1])));
 assert.equal(bytes.length,256);assert.equal(b59.length,256);
 return {rows,title,primes,bytes,b59};
}
/** Every primitive acts independently on a complete prepared word, with fixed source metadata. */
function primitives(data){
 const ops=[];
 function add(name,f,g=f){ops.push({name,f,g})}
 add("reverse",reverse);
 add("H",H,Hi);add("H^-1",Hi,H);
 add("prefix",x=>x.map((_,i)=>sum(x.slice(0,i+1))),x=>x.map((v,i)=>mod(v-(i?x[i-1]:0))));
 add("difference",x=>x.map((v,i)=>mod(v-(i?x[i-1]:0))),x=>x.map((_,i)=>sum(x.slice(0,i+1))));
 const scalars=[["K",()=>2],["e",()=>3],["qDH",()=>4],["g",()=>5],["a",()=>6],["A",()=>8],["b",()=>15],["B",()=>19],["p",()=>23],["one",()=>1],["title",r=>r.title],["comp",r=>r.comp],["sigma",r=>r.sigma],["sigma/len",r=>mod(r.sigma*inv[r.len])],["delta",r=>r.delta],["addrQ",r=>r.q],["addrR",r=>r.r],["len",r=>r.len],["slot",r=>r.slot],["table@page",r=>data.bytes[r.page]],["table@start",r=>data.bytes[r.start]],["prime(title)",r=>data.primes[r.title]-1]];
 for(const [name,s] of scalars){
  for(const sign of [-1,1])add("add "+sign+" "+name,(x,r)=>x.map(v=>mod(v+sign*s(r))),(x,r)=>x.map(v=>mod(v-sign*s(r))));
  if(data.rows.every(r=>mod(s(r))!==0))for(const sign of [-1,1]){const k=r=>sign===1?mod(s(r)):inv[mod(s(r))],ki=r=>inv[k(r)];add("multiply "+sign+" "+name,(x,r)=>x.map(v=>mod(v*k(r))),(x,r)=>x.map(v=>mod(v*ki(r))))}
  if(["one","K","e","slot","title","delta","addrR"].includes(name))for(const sign of [-1,1])add("rotate "+sign+" "+name,(x,r)=>rotate(x,sign*s(r)),(x,r)=>rotate(x,-sign*s(r)));
 }
 add("reciprocal",x=>x.map(v=>inv[v]));
 for(const e of [3,5,9,11,13,15,19,23,25,27]){
  const pow=(x,n)=>{let y=1;for(let j=0;j<n;j++)y=mod(y*x);return y};
  const ei=Array.from({length:27},(_,i)=>i+1).find(j=>e*j%28===1);assert(ei);
  const a=Array.from({length:29},(_,x)=>pow(x,e)),b=Array.from({length:29},(_,x)=>pow(x,ei));
  add("power "+e,x=>x.map(v=>a[v]),x=>x.map(v=>b[v]));
 }
 for(const basis of ["raw","H","Hinv","prime"]){
  const ts=data.title.map(x=>basis==="H"?H(x):basis==="Hinv"?Hi(x):basis==="prime"?x.map(v=>data.primes[v]-1):x);
  for(const clock of ["zero","slot","page"])for(const sign of [-1,1]){const k=(r,j)=>{const t=ts[r.block],phase=clock==="slot"?r.slot:clock==="page"?r.page:0;return t[(j+phase)%t.length]};add("title "+basis+" "+clock+" "+sign,(x,r)=>x.map((v,j)=>mod(v+sign*k(r,j))),(x,r)=>x.map((v,j)=>mod(v-sign*k(r,j))))}
 }
 for(const k of [1,2,3,4,5,6,8,15,19,23,28]){
  add("triangular shear "+k,x=>x.map((v,j)=>mod(v+k*(j?x[j-1]:0))),x=>{const y=[];for(let j=0;j<x.length;j++)y.push(mod(x[j]-k*(j?y[j-1]:0)));return y});
  add("triangular unshear "+k,x=>{const y=[];for(let j=0;j<x.length;j++)y.push(mod(x[j]-k*(j?y[j-1]:0)));return y},x=>x.map((v,j)=>mod(v+k*(j?x[j-1]:0))));
 }
 for(const outer of [false,true]){
  for(const [name,s] of scalars.filter(([n])=>["K","e","a","A","b","B","p","title","delta","addrR","addrQ","table@page"].includes(n))){
   for(const sign of [-1,1])add("Qpair "+outer+" "+name+" "+sign,(x,r)=>pairwise(x,v=>mult(v,Q[mod(sign*s(r),840)]),outer),(x,r)=>pairwise(x,v=>mult(v,Q[mod(-sign*s(r),840)]),outer));
  }
  const qlog=v=>{const i=29*v[0]+v[1];return unpack(i===0?0:logs.get(i)+1,2)};
  const qexp=v=>{const i=pack(v);return i===0?[0,0]:Q[i-1]};
  add("Qlog "+outer,x=>pairwise(x,qlog,outer),x=>pairwise(x,qexp,outer));
  add("Qexp "+outer,x=>pairwise(x,qexp,outer),x=>pairwise(x,qlog,outer));
  for(const [label,t] of [["60",data.bytes],["59",data.b59]])for(const sign of [-1,1]){
   add("Feistel "+label+" "+outer+" "+sign,x=>pairwise(x,([u,v])=>[v,mod(u+sign*t[v])],outer),x=>pairwise(x,([u,v])=>[mod(v-sign*t[u]),u],outer));
  }
 }
 // Literal base29 integer additions/multiplication, capturing carry across word coordinates.
 for(const [name,s] of scalars.filter(([n])=>["K","e","a","A","b","B","p","title","addrQ","addrR","table@page","table@start"].includes(n))){
  for(const sign of [-1,1])add("integer add "+name+" "+sign,(x,r)=>unpack(mod(pack(x)+sign*s(r),29**x.length),x.length),(x,r)=>unpack(mod(pack(x)-sign*s(r),29**x.length),x.length));
  if(data.rows.every(r=>mod(s(r))!==0)){
   const coeff=new Map(data.rows.map(r=>{const m=BigInt(29**r.len),a=BigInt(s(r));return [r.page,[a,inverseBig(a,m),m]]}));
   const apply=(x,r,j)=>{const z=coeff.get(r.page);return unpack(Number(BigInt(pack(x))*z[j]%z[2]),x.length)};
   add("integer multiply "+name,(x,r)=>apply(x,r,0),(x,r)=>apply(x,r,1));
   add("integer divide "+name,(x,r)=>apply(x,r,1),(x,r)=>apply(x,r,0));
  }
 }
 return ops;
}
/** Apply program over independent rows. */
function run(seq,ws,rows,ops,backward=false){let x=ws;for(const j of backward?seq.slice().reverse():seq){const f=backward?ops[j].g:ops[j].f;x=x.map((w,i)=>f(w,rows[i]))}return x}
const signature=x=>String.fromCharCode(...x.flat());
/** Enumerate all programs of <=4 primitives, exact all collisions. */
function search(rows,held,ops,source,target,heldSource,heldTarget){
 const n=ops.length;
 const src=source,tgt=target;
 const forward=(ws,j)=>ws.map((w,i)=>ops[j].f(w,rows[i]));
 const backward=(ws,j)=>ws.map((w,i)=>ops[j].g(w,rows[i]));
 const dict=new Map();let stored=0;
 function insert(x,a,b){const key=signature(x),id=(a+1)*(n+1)+b+1,old=dict.get(key);if(old===undefined)dict.set(key,id);else if(Array.isArray(old))old.push(id);else dict.set(key,[old,id]);stored++}
 function getSeq(id){const a=Math.floor(id/(n+1))-1,b=id%(n+1)-1;return [a,b].filter(i=>i>=0)}
 insert(src,-1,-1);
 for(let i=0;i<n;i++){const x=forward(src,i);insert(x,i,-1);for(let j=0;j<n;j++)insert(forward(x,j),i,j)}
 let trainMatches=0,heldMatches=0,minLength=Infinity,examples=[],heldExamples=[];
 function probe(x,suffix){const found=dict.get(signature(x));if(found===undefined)return;for(const id of Array.isArray(found)?found:[found]){
   const seq=getSeq(id).concat(suffix);trainMatches++;minLength=Math.min(minLength,seq.length);
   const z=run(seq,heldSource,held,ops),exact=z.filter((w,i)=>signature([w])===signature([heldTarget[i]])).length;
   if(examples.length<20)examples.push({seq:seq.map(i=>ops[i].name),exactHeld:exact});
   if(exact===held.length){heldMatches++;if(heldExamples.length<20)heldExamples.push(seq.map(i=>ops[i].name))}
 }}
 probe(tgt,[]);
 for(let i=0;i<n;i++){const x=backward(tgt,i);probe(x,[i]);for(let j=0;j<n;j++)probe(backward(x,j),[j,i])}
 return {primitives:n,stored,distinct:dict.size,trainMatches,heldMatches,minLength:Number.isFinite(minLength)?minLength:null,examples,heldExamples};
}
function experiment(gp,signedText,grid){
 const data=inputs(gp,signedText,grid),ops=primitives(data);
 // Each primitive roundtrips on real and independent pseudorandom inputs.
 for(const op of ops)for(const r of data.rows)for(const w of [r.c,r.p,Array.from({length:r.len},(_,j)=>mod(j*11+r.page*7))])assert.deepEqual(op.g(op.f(w,r),r),w,op.name);
 const train=data.rows.slice(0,4),held=data.rows.slice(4),c=train.map(r=>r.c),p=train.map(r=>r.p),hc=held.map(r=>r.c),hp=held.map(r=>r.p);
 const wanted=["Qlog true","title H slot -1","integer multiply a","triangular shear 5"],seq=wanted.map(name=>ops.findIndex(o=>o.name===name));assert(seq.every(i=>i>=0));
 const plant=run(seq,c,train,ops),hplant=run(seq,hc,held,ops);
 const calibration=search(train,held,ops,c,plant,hc,hplant);assert(calibration.heldMatches>0);
 const original=search(train,held,ops,c,p,hc,hp);
 return {source:train.map(r=>r.page),holdout:held.map(r=>r.page),calibration,original,primitiveNames:ops.map(o=>o.name)};
}
module.exports={inputs,primitives,run,signature,search,experiment};
if(require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync(p,"utf8");console.log(JSON.stringify(experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/historical/cicada2016-4gq25-outguess.asc"),JSON.parse(read("resources/liber-primus/lp2-grid-256.json"))),null,2))}
