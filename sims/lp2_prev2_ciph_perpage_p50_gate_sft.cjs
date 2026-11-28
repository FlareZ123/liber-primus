"use strict";
/** Source-fixed 0D and leading-zero all-event oracle gates for the
 * page-private two-published-history chart. Original phase zero, left endpoint.
 * All gated outputs are free, still present in later published contexts.
 * Run: node sims/lp2_prev2_ciph_perpage_p50_gate_sft.cjs
 */
const fs=require("node:fs"),path=require("node:path");
const {FILES,input,compile:compileExact,compatible,scan:scanExact}=require("./lp2_prev2_ciph_exact_source_locator_sft.cjs");
const {groups,compile,scan}=require("./lp2_prev2_ciph_perpage_min_exception_sft.cjs");
const check=(x,m)=>{if(!x)throw Error(m);};
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
/** @param {{a:number,page:number,c:number[]}[]} ps @param {(i:number)=>boolean} gate */
function events(ps,gate,base=0){
 const out=[];
 for(const {a,c,page} of ps)for(let i=2;i<c.length;i++){
  if(c[i]===c[i-1]||gate(a+i))continue;
  out.push([a+i-base,page*841+29*c[i-2]+c[i-1],c[i]]);
 }
 return out;
}
let st=0x14A2F014;
const rng=()=>{st^=st<<13;st^=st>>>17;st^=st<<5;return st>>>0;};
function plant(spans,t,offset,gate){
 let gates=0,oracles=0,ordinary=0;
 const ps=spans.map(({a,page,c})=>{
  const out=[],rows=new Map();
  for(let i=0;i<c.length;i++){
   const p=t[offset+a+i];if(i<2){out.push((p+7)%29);continue;}
   const row=out[i-2]*29+out[i-1];
   if(!rows.has(row)){
    const q=Array.from({length:29},(_,j)=>j);
    for(let j=28;j>0;j--){const k=rng()%(j+1);[q[j],q[k]]=[q[k],q[j]];}
    const k=q.indexOf(row%29);[q[k],q[21]]=[q[21],q[k]];rows.set(row,q);
   }
   let v=rows.get(row)[p];
   if(gate(a+i)){gates++;const x=rng()%29;if(x!==v)oracles++;v=x;}
   else{ordinary++;check(rows.get(row).indexOf(v)===p,"Plant inverse");}
   out.push(v);
  }
  return {a,page,c:out};
 });
 return {ps,gates,oracles,ordinary};
}
function run(data,grid){
 const tokens=grid.rows.flat();check(tokens.length===256,"Grid");
 const spans=data.spans.map(({page,a,b})=>({page,a,c:data.cipher.slice(a,b)}));
 const specs=[["0D",t=>/^0[0-9]$/.test(t),[111,103,106,127]],["leading-zero",t=>t[0]==="0",[63,58,62,71]]];
 return specs.map(([name,test,minima],j)=>{
  const gate=i=>test(tokens[(i-1+256)%256]),gs=groups(spans,gate),g=compile(gs);
  check(tokens.filter(test).length===[5,60][j],"Gate size");
  let repeat=0,initial=0,free=0;
  for(const {a,c} of spans)for(let i=0;i<c.length;i++){
   if(i<2)initial++;else if(c[i]===c[i-1])repeat++;else if(gate(a+i))free++;
  }
  check(free===[240,2983][j]&&repeat===85&&initial===110,"Event counts");
  const aligned=data.refs.map(({name,tape},k)=>{const r=scan(g,tape,data.N);check(r.min===minima[k],"Original optimum");return {name,...r};});
  const perPage=spans.filter(p=>[3,10,35].includes(p.page)).map(p=>{
   const q=compileExact(events([p],gate,p.a));
   return {page:p.page,results:scanExact(q,data.refs,p.c.length)};
  });
  const hits=perPage.map(p=>p.results.map(x=>x.hits).join(",")).join(";");
  check(hits===(j===0?"0,0,0,0;0,0,0,0;0,3,0,0":"86,293,493,398;2,21,17,14;3,23,15,11"),"Independent-page gate");
  const plants=[];
  for(const [k,offset] of [[0,18000],[3,45000]]){
   const ref=data.refs[k],{ps,...counts}=plant(spans,ref.tape,offset,gate),q=compileExact(events(ps,gate));
   const right=compatible(q,ref.tape,offset),wrong=compatible(compileExact(events(ps,()=>false)),ref.tape,offset);
   const full=scanExact(q,data.refs,data.N);
   check(right&&!wrong&&full[k].examples[0]===offset&&full.reduce((a,b)=>a+b.hits,0)===1,"Plant source");
   plants.push({source:ref.name,offset,...counts,full});
  }
  const p35=spans.find(p=>p.page===35),sensitivity=[199,224].map(i=>({local:i,global:p35.a+i,phase:(p35.a+i-1)%256,token:tokens[(p35.a+i-1)%256],isGate:gate(p35.a+i)}));
  return {name,free,repeat,initial,ordinary:data.N-free-repeat-initial,aligned,perPage,plants,sensitivity};
 });
}
if(require.main===module){
 const data=input(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/liber-primus/lp2-transcription.txt"),FILES.map(x=>read(x[1])));
 console.log(JSON.stringify(run(data,JSON.parse(read("resources/liber-primus/base60-grid.json"))),null,2));
}
module.exports={run,events};
