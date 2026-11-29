'use strict';
// #3578: exact actual-emission context-constrained substitutions on the
// nonperiodic p56 prime-minus-one literal-F consuming clock.
function make(){
 const A=(x,m)=>{if(!x)throw Error(m)}, mod=x=>(x%29+29)%29;
 function emit(w,K,j){const c=w.map(x=>x===0?0:mod(x+K[j++]));let r=0,l=0;for(let i=1;i<c.length;i++)r+=c[i]===c[i-1];for(let i=5;i<c.length;i++)l+=c[i]===c[i-5];return {j,r,l,first:c[0],last:c.at(-1),c}}
 function options(p,di){
   const d=p.donors[di],other=p.donors[1-di],bank=new Map();
   for(const r of other.records){if(!bank.has(r.context))bank.set(r.context,new Map());bank.get(r.context).set(r.word.join(','),r.word)}
   return d.window.records.map(r=>[r.word,...[...(bank.get(r.context)?.values()??[])].filter(w=>w.join(',')!==r.word.join(','))]);
 }
 // Score lexicographically minimizes repeats, maximizes lag-five, then
 // minimizes edited word count. All actual first/last glyphs and clock offsets
 // retained. Every choice carries its actual number of consuming runes.
 function solve(opts,K,repeatCap=null){
   const N=opts.reduce((n,a)=>n+a[0].length,0),B=N+1,INF=Infinity;
   let lo=0,hi=0,dp=new Float64Array(30).fill(INF);dp[29]=0;
   const traces=[],S=repeatCap===null?1:repeatCap+1;
   const idx=(j,h,r=0)=>(j*30+h)*S+r;
   dp=new Float64Array(30*S).fill(INF);for(let r=0;r<S;r++)dp[idx(0,29,r)]=0;
   for(const a of opts){
     const n=a[0].length;A(a.every(w=>w.length===n),'same-length options');
     const consumes=a.map(w=>w.filter(x=>x!==0).length),nlo=lo+Math.min(...consumes),nhi=hi+Math.max(...consumes);
     const next=new Float64Array((nhi-nlo+1)*30*S).fill(INF),trace=new Int32Array(next.length).fill(-1);
     for(let j=lo;j<=hi;j++){
       const p=j-lo,es=a.map(w=>emit(w,K,j));
       for(let r=0;r<S;r++){
         let best=INF,second=INF,bh=-1,sh=-1;
         for(let h=0;h<30;h++){const v=dp[idx(p,h,r)];if(v<best){second=best;sh=bh;best=v;bh=h}else if(v<second){second=v;sh=h}}
         if(best===INF)continue;
         for(let k=0;k<a.length;k++){
           const m=es[k],e=Number(k!==0),non=bh===m.first?second:best,nh=bh===m.first?sh:bh;
           const relax=(v,h,seam)=>{
             if(v===INF)return;
             const rr=repeatCap===null?0:r+m.r+seam;if(rr>=S)return;
             const cost=repeatCap===null?(m.r+seam)*B*B-m.l*B+e:e*B-m.l;
             const q=idx(m.j-nlo,m.last,rr),w=v+cost;
             if(w<next[q]){next[q]=w;trace[q]=idx(p,h,r)*a.length+k}
           };
           relax(non,nh,0);relax(dp[idx(p,m.first,r)],m.first,1);
         }
       }
     }
     traces.push({trace,lo,nlo});dp=next;lo=nlo;hi=nhi;
   }
   let score=INF,end=-1;for(let i=0;i<dp.length;i++)if(dp[i]<score){score=dp[i];end=i}if(end<0)return null;
   const choices=new Array(opts.length);let at=end;
   for(let i=opts.length-1;i>=0;i--){const t=traces[i].trace[at],count=opts[i].length;A(t>=0,'witness');choices[i]=t%count;at=Math.floor(t/count)}
   A(Math.floor(at/S)===29,'initial state');
   let j=0,prev=-1,R=0,L=0,E=0,WI=0,O=0;const edits=[];
   for(let i=0;i<opts.length;i++){const k=choices[i],w=opts[i][k],m=emit(w,K,j);if(k){E++;edits.push({i,from:opts[i][0],to:w})}R+=m.r+Number(prev===m.first);WI+=m.r;L+=m.l;O+=Math.max(0,w.length-5);prev=m.last;j=m.j}
   A(score===(repeatCap===null?R*B*B-L*B+E:E*B-L),'witness score');A(repeatCap===null||R<=repeatCap,'repeat cap');
   return {R,L,E,WI,Seam:R-WI,O,finalClock:j,clockRange:[lo,hi],edits};
 }
 function checks(){
   let n=0;for(let i=0;i<24;i++){
     const K=Array.from({length:40},(_,k)=>(k*k+3*i+7*k)%29),opts=Array.from({length:4},(_,j)=>Array.from({length:3},(_,a)=>Array.from({length:1+(i+j*3)%7},(_,k)=>a===1&&k===0?0:(i*5+j*7+k*k+a*4)%29)));
     const all=[];function walk(t,j,h,R,L,E){if(t===opts.length){all.push({R,L,E});return}for(let k=0;k<opts[t].length;k++){const m=emit(opts[t][k],K,j);walk(t+1,m.j,m.last,R+m.r+Number(h===m.first),L+m.l,E+Number(k!==0))}}walk(0,0,-1,0,0,0);
     const min=all.sort((a,b)=>a.R-b.R||b.L-a.L||a.E-b.E)[0],a=solve(opts,K);A(min.R===a.R&&min.L===a.L&&min.E===a.E,'min repeat brute');n++;
     for(let r=0;r<5;r++){const b=all.filter(s=>s.R<=r).sort((a,b)=>a.E-b.E||b.L-a.L)[0],c=solve(opts,K,r);A(b?c&&b.E===c.E&&b.L===c.L:c===null,'cap brute');n++}
   }return n;
 }
 function run(s,ps,p,di){const d=p.donors[di],a=options(p,di),K=ps.shifts(p.os.N),result=solve(a,K),baseline=solve(a.map(x=>[x[0]]),K);return {name:d.name,slots:a.filter(x=>x.length>1).length,alternatives:a.reduce((n,x)=>n+x.length-1,0),baseline,result,minimumEditsUnderRepeatCap:result.R<=p.os.R?solve(a,K,p.os.R):null}}
 return {solve,checks,options,run};
}
const study=make();
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),s=require('./lp2_key_conditioned_authorial_edit_sft.cjs'),ps=require('./lp2_authorial_variable_prime_clock_sft.cjs');const p=s.prepare(s.paths.map(f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')));console.log(JSON.stringify({source:p.os,checks:study.checks(),donors:[0,1].map(i=>study.run(s,ps,p,i))},null,2))}
module.exports=study;
