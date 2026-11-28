"use strict";
/** Exact minimum arbitrary oracle-event count in a page-private two-published-C
 * history bijection, with first two runes/page and adjacent repeats already free.
 * Run: node sims/lp2_prev2_ciph_perpage_min_exception_sft.cjs
 */
const fs=require("node:fs"),path=require("node:path");
const {FILES,input}=require("./lp2_prev2_ciph_exact_source_locator_sft.cjs");
const A=29,check=(x,m)=>{if(!x)throw Error(m);};
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
/** @param {number[]} a */
function mask(a){let z=0,k=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++,k++)if(a[i]===a[j])z|=1<<k;return z;}
function best(n,conf){
 let sz=0,keep=0;
 for(let s=1;s<1<<n;s++){
  let k=0,j=0,ok=true;
  for(let a=0;a<n;a++){j+=(s>>a)&1;for(let b=a+1;b<n;b++,k++)if((s>>a&1)&&(s>>b&1)&&(conf>>k&1))ok=false;}
  if(ok&&j>sz){sz=j;keep=s;}
 }
 return {cost:n-sz,keep};
}
const cache=Array.from({length:5},(_,n)=>Uint8Array.from({length:1<<(n*(n-1)/2)},(_,z)=>best(n,z).cost));
/** @param {{page:number,a:number,c:number[]}[]} spans */
function groups(spans,gate=()=>false){
 const out=[];
 for(const {a,c,page} of spans){
  const m=new Map();
  for(let i=2;i<c.length;i++){
   if(c[i]===c[i-1]||gate(a+i))continue;
   const k=c[i-2]*A+c[i-1];if(!m.has(k))m.set(k,[]);m.get(k).push(i);
  }
  for(const [row,ix] of m.entries())out.push({page,row,ix:ix.map(i=>a+i),cv:ix.map(i=>c[i])});
 }
 return out;
}
function compile(gs){
 const pairs=[],three=[],four=[];
 for(const {ix,cv} of gs){
  const cm=mask(cv);
  if(ix.length===1)continue;
  if(ix.length===2)pairs.push(ix[0],ix[1],cm);
  else if(ix.length===3)three.push(...ix,cm);
  else if(ix.length===4)four.push(...ix,cm);
  else throw Error("Original group exceeds four");
 }
 return {pairs:Int32Array.from(pairs),three:Int32Array.from(three),four:Int32Array.from(four)};
}
function cost(g,t,s){
 let v=0;const {pairs,three,four}=g;
 for(let i=0;i<pairs.length;i+=3)v+=Number(t[s+pairs[i]]===t[s+pairs[i+1]])^pairs[i+2];
 for(let i=0;i<three.length;i+=4){
  const a=t[s+three[i]],b=t[s+three[i+1]],c=t[s+three[i+2]];
  v+=cache[3][((a===b)|((a===c)<<1)|((b===c)<<2))^three[i+3]];
 }
 for(let i=0;i<four.length;i+=5){
  const a=t[s+four[i]],b=t[s+four[i+1]],c=t[s+four[i+2]],d=t[s+four[i+3]];
  v+=cache[4][((a===b)|((a===c)<<1)|((a===d)<<2)|((b===c)<<3)|((b===d)<<4)|((c===d)<<5))^four[i+4]];
 }
 return v;
}
function scan(g,t,n){
 const h=new Uint32Array(3000);let min=Infinity,offset=-1,ties=0;
 for(let s=0;s<=t.length-n;s++){const v=cost(g,t,s);h[v]++;if(v<min){min=v;offset=s;ties=1;}else if(v===min)ties++;}
 const total=t.length-n+1,quantiles={};let cum=0;
 for(let i=0;i<h.length;i++){cum+=h[i];for(const p of [.01,.05,.5,.95,.99])if(!(p in quantiles)&&cum>=p*total)quantiles[p]=i;}
 return {min,offset,ties,quantiles,countAtMost86:h.slice(0,87).reduce((a,b)=>a+b,0),total,histogram:Array.from(h).map((v,i)=>v?[i,v]:null).filter(Boolean)};
}
/** Independent subset optimizer, using direct pair comparisons. */
function fitSubset(p,c){
 const n=p.length;check(n<=16,"Unexpected large row");let best=0,keep=0;
 for(let m=1;m<1<<n;m++){let k=0,ok=true;
  for(let i=0;i<n;i++)if(m>>i&1){k++;for(let j=i+1;j<n;j++)if((m>>j&1)&&((p[i]===p[j])!==(c[i]===c[j])))ok=false;}
  if(ok&&k>best){best=k;keep=m;}
 }
 return {cost:n-best,keep};
}
function replay(ps,tape,offset){
 const omitted=[],chart=new Map();let ordinary=0,initial=0,repeat=0,fixed=0;
 for(const g of groups(ps)){
  const p=g.ix.map(i=>tape[offset+i]),c=g.cv,{keep}=fitSubset(p,c),f=new Map(),b=new Map();
  for(let j=0;j<p.length;j++){
   if(!(keep>>j&1)){omitted.push(g.ix[j]);continue;}
   check(!f.has(p[j])||f.get(p[j])===c[j],"Forward");check(!b.has(c[j])||b.get(c[j])===p[j],"Reverse");
   f.set(p[j],c[j]);b.set(c[j],p[j]);ordinary++;
  }
  const pc=[],cc=[];for(let j=0;j<A;j++){if(!f.has(j))pc.push(j);if(!b.has(j))cc.push(j);}
  check(pc.length===cc.length,"Completion");for(let j=0;j<pc.length;j++){f.set(pc[j],cc[j]);b.set(cc[j],pc[j]);}
  chart.set(g.page*A*A+g.row,{f,b});
 }
 const om=new Set(omitted);
 for(const {page,a,c} of ps){const cc=[];
  for(let i=0;i<c.length;i++){
   if(i<2){initial++;cc.push(c[i]);continue;}
   if(c[i]===c[i-1]){repeat++;cc.push(c[i]);continue;}
   if(om.has(a+i)){cc.push(c[i]);continue;}
   const row=cc[i-2]*A+cc[i-1],q=chart.get(page*A*A+row),p=tape[offset+a+i];
   check(q.f.get(p)===c[i]&&q.b.get(c[i])===p,"Replay");cc.push(q.f.get(p));fixed++;
  }
 }
 check(fixed===ordinary,"Ordinary count");return {cost:omitted.length,ordinary,repeat,initial,omitted};
}
let st=0x14A2F013;
const rng=()=>{st^=st<<13;st^=st>>>17;st^=st<<5;return st>>>0;};
function plant(spans,tape,offset,cap){
 const exceptions=[];
 const ps=spans.map(({a,page,c})=>{const out=[],rows=new Map(),prior=new Map(),bad=new Set();
  for(let i=0;i<c.length;i++){
   const p=tape[offset+a+i];if(i<2){out.push((p+7)%A);continue;}
   const row=out[i-2]*A+out[i-1];
   if(!rows.has(row)){const q=Array.from({length:A},(_,j)=>j);for(let j=A-1;j>0;j--){const k=rng()%(j+1);[q[j],q[k]]=[q[k],q[j]];}const k=q.indexOf(row%A);[q[k],q[21]]=[q[21],q[k]];rows.set(row,q);}
   const q=rows.get(row);let v=q[p];
   // A deliberate conflicting event in a previously clean row; the known
   // oracle mask makes one removal per such row sufficient and necessary.
   if(exceptions.length<cap&&!bad.has(row)&&prior.has(row)&&v!==out[i-1]){
    const [pp,cc]=prior.get(row);
    if(pp!==p)v=cc;else{v=(cc+1)%A;if(v===out[i-1])v=(v+1)%A;}
    check(v!==q[p]&&v!==out[i-1],"Plant event");exceptions.push(a+i);bad.add(row);
   }
   if(v!==out[i-1]&&!prior.has(row))prior.set(row,[p,v]);out.push(v);
  }
  return {a,page,c:out};
 });
 check(exceptions.length===cap,"Cap");return {ps,exceptions};
}
function run(data){
 const spans=data.spans.map(({page,a,b})=>({page,a,c:data.cipher.slice(a,b)})),gs=groups(spans),g=compile(gs),hist={};
 for(const x of gs)hist[x.ix.length]=(hist[x.ix.length]||0)+1;
 check(JSON.stringify(hist)===JSON.stringify({1:9499,2:1405,3:136,4:11}),"Row histogram");
 const plants=[];
 for(let j=0;j<data.refs.length;j++)for(const cap of [0,86]){
  const {name,tape}=data.refs[j],offset=[18000,30000,60000,45000][j],{ps,exceptions}=plant(spans,tape,offset,cap),r=replay(ps,tape,offset);
  check(r.cost===cap,"Plant optimum");plants.push({name,cap,offset,actualOracle:exceptions,...r});
 }
 const original=data.refs.map(({name,tape},j)=>{
  const s=scan(g,tape,data.N),r=replay(spans,tape,s.offset);check(r.cost===s.min,"Witness optimum");
  check(s.min===[121,112,116,138][j]&&s.offset===[19065,91458,55940,146090][j],"Original result");
  const pageCosts=spans.map(({page})=>({page,cost:cost(compile(gs.filter(x=>x.page===page)),tape,s.offset)}));
  check(pageCosts.reduce((a,x)=>a+x.cost,0)===s.min,"Page total");return {name,...s,witness:r,pageCosts};
 });
 return {N:data.N,hist,plants,original};
}
module.exports={run,groups,compile,cost,scan,mask,best,fitSubset};
if(require.main===module){
 const data=input(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/liber-primus/lp2-transcription.txt"),FILES.map(x=>read(x[1])));
 console.log(JSON.stringify(run(data),null,2));
}
