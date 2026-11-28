"use strict";
/** All-seed p15 ordinal-matrix driven rank28 inverse. Exact modal maximum; native unigram fit only. */
function experiment(raw,options={}){
 const gp=JSON.parse(raw[0]), q=28, N=q**4, mod=(x,m=q)=>(x%m+m)%m;
 const M=[[14,22,7,0],[9,1,2,6],[6,4,3,5],[8,23,14,10]], I=M.map((r,i)=>r.map((_,j)=>+(i===j)));
 const A=options.drive==="plain"?M.map((r,i)=>r.map((x,j)=>mod(x-I[i][j]))):M;
 const clock=options.clock??"hold",transport=options.transport??"cyclic",escape=options.escape??28,kind=options.kind??"original";
 const check=(x,m)=>{if(!x)throw Error(m)};
 const enc=(s)=>{let out=[];const tok=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let i=0;i<w.length;){const a=w.startsWith("ING",i)?{t:"ING",i:21}:w.startsWith("IO",i)?{t:"IO",i:27}:tok.find(z=>w.startsWith(z.t,i));check(a,"native tokenize");out.push(a.i);i+=a.t.length;}}return out;};
 const donors=raw.slice(1).map(enc);
 const rank=p=>p<escape?p:p-1,unrank=r=>r<escape?r:r+1;
 const pow=[1];for(let i=1;i<28;i++)pow.push(pow.at(-1)*15%29);
 check(new Set(pow).size===28,"primitive root"); const logs=Array(29);for(let i=0;i<28;i++)logs[pow[i]]=i;
 const step=r=>transport==="cyclic"?r+1:pow[r],rstep=d=>transport==="cyclic"?d-1:logs[d];
 const vec=(a,x)=>a.map(r=>mod(r.reduce((s,z,j)=>s+z*x[j],0)));
 const mat=(a,b)=>a.map(r=>b[0].map((_,j)=>mod(r.reduce((s,z,k)=>s+z*b[k][j],0))));
 function rows(C){
  let H=I.map(r=>r.slice()),off=[0,0,0,0],slot=0,block=[],eqs=[],repeats=0;
  for(let i=1;i<C.length;i++){let d=mod(C[i]-C[i-1],29);if(!d){repeats++;if(clock==="hold")continue;}
   const r=d?rstep(d):0;
   if(d)eqs.push({a:H[slot].slice(),b:mod(r-off[slot]),i});
   block.push(r);slot++;
   if(slot===4){H=mat(A,H);off=vec(A,off).map((x,j)=>mod(x+block[j]));slot=0;block=[];}
  }return {eqs,repeats,tail:slot};
 }
 function decode(C,seed){
  let v=seed.slice(),slot=0,block=[],p=[];
  for(let i=1;i<C.length;i++){const d=mod(C[i]-C[i-1],29);
   if(!d){p.push(escape);if(clock==="hold")continue;}
   const r=d?rstep(d):0;
   if(d)p.push(unrank(mod(r-v[slot])));
   block.push(r);slot++;
   if(slot===4){v=vec(A,v).map((x,j)=>mod(x+block[j]));slot=0;block=[];}
  }return p;
 }
 function encrypt(P,seed,iv){
  let v=seed.slice(),slot=0,block=[],C=[iv];
  for(const p of P){if(p===escape){C.push(C.at(-1));if(clock==="hold")continue;}
   let r=p===escape?0:mod(rank(p)+v[slot]);if(p!==escape)C.push(mod(C.at(-1)+step(r),29));block.push(r);slot++;
   if(slot===4){v=vec(A,v).map((x,j)=>mod(x+block[j]));slot=0;block=[];}
  }return C;
 }
 const counts=new Float64Array(29).fill(.5);for(const p of donors[0])counts[p]++;
 const norm=counts.reduce((a,b)=>a+b,0),scores=Array.from({length:28},(_,r)=>Math.log(counts[unrank(r)]/norm));
 const score=p=>p.reduce((s,x)=>s+Math.log(counts[x]/norm),0)/p.length;
 let C,truth,seed=null,source=null;
 if(kind==="original"){C=gp.pages.filter(p=>p.page>=16&&p.page<=22).flatMap(p=>p.indices);check(C.length===1744,"fixed chapter");}
 else {source=kind==="control1"?1:2;const start=kind==="control1"?4200:6000;truth=donors[source].slice(start,start+1743);seed=kind==="control1"?[9,18,2,7]:[15,5,23,11];C=encrypt(truth,seed,12);check(decode(C,seed).every((p,i)=>p===truth[i]),"plant invert");}
 const data=rows(C),cut=800;
 // Split 4-digit seeds into two 28^2 indices. Store equations contiguously by each half-seed.
 const eq=data.eqs, L=eq.length, T=eq.filter(x=>x.i<cut).length, H=q*q;
 const l=new Uint8Array(H*L),r=new Uint8Array(H*L);
 for(let u=0;u<H;u++){let x=u%q,y=Math.floor(u/q),base=u*L;for(let j=0;j<L;j++){let e=eq[j];l[base+j]=mod(e.b-e.a[0]*x-e.a[1]*y);r[base+j]=mod(e.a[2]*x+e.a[3]*y);}}
 // Exact integer modal count for every seed and rank, plus fixed native unigram score on training.
 const hist=new Uint16Array(q),trainHist=new Uint16Array(q);
 let best=-Infinity,bestSeed=-1,maxMode=0,maxModeSeed=-1,maxTrainMode=0,maxTrainSeed=-1,ties=0;
 for(let u=0;u<H;u++){let lu=u*L;for(let v=0;v<H;v++){let rv=v*L;hist.fill(0);trainHist.fill(0);let mo=0,tm=0;
   for(let j=0;j<T;j++){let z=l[lu+j]-r[rv+j];if(z<0)z+=q;let f=++trainHist[z];if(f>tm)tm=f;}
   let sc=0;for(let z=0;z<q;z++){hist[z]=trainHist[z];sc+=trainHist[z]*scores[z];}
   let s=u+H*v;if(sc>best+1e-9){best=sc;bestSeed=s;ties=1;}else if(Math.abs(sc-best)<=1e-9)ties++;
   if(tm>maxTrainMode){maxTrainMode=tm;maxTrainSeed=s;}
   mo=tm;
   for(let j=T;j<L;j++){let z=l[lu+j]-r[rv+j];if(z<0)z+=q;let f=++hist[z];if(f>mo)mo=f;}
   if(mo>maxMode){maxMode=mo;maxModeSeed=s;}
 }}
 const digits=s=>[s%q,Math.floor(s/q)%q,Math.floor(s/q**2)%q,Math.floor(s/q**3)];
 const key=digits(bestSeed),P=decode(C,key),rep=encrypt(P,key,C[0]);check(rep.every((x,i)=>x===C[i]),"original replay");
 const floor=donors.map((p,di)=>{const n=C.length-1,c=new Uint16Array(29);let min=Infinity,off=-1;for(let i=0;i<p.length;i++){c[p[i]]++;if(i>=n)c[p[i-n]]--;if(i>=n-1){let max=0;for(let j=0;j<29;j++)if(c[j]>max)max=c[j];if(max<min){min=max;off=i-n+1;}}}return {di,windows:p.length-n+1,min,off};});
 const mode=P.reduce((a,x)=>(a[x]++,a),Array(29).fill(0));check(Math.max(...mode)<=Math.max(maxMode,data.repeats),"all-key modal");
 const out={kind,drive:options.drive??"cipher",clock,transport,escape,matrix:A,n:C.length,rankEvents:L,repeats:data.repeats,fitRankEvents:T,states:N,sourceFloor:floor,maxMode:Math.max(maxMode,data.repeats),maxModeSeed:digits(maxModeSeed),maxTrainMode,maxTrainSeed:digits(maxTrainSeed),bestTrainKey:key,ties,trainScore:score(P.slice(0,cut-1)),holdScore:score(P.slice(cut-1)),holdPreview:P.slice(cut-1,cut+99).map(x=>gp.translit[x]).join(""),replay:rep.length};
 if(truth){out.truth=seed;out.recovered=P.filter((x,i)=>x===truth[i]).length;out.heldRecovered=P.slice(cut-1).filter((x,i)=>x===truth[i+cut-1]).length;out.truthMode=Math.max(...truth.reduce((a,x)=>(a[x]++,a),Array(29).fill(0)));}
 return out;
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");const files=["resources/liber-primus/lp2-corpus.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];console.log(JSON.stringify(experiment(files.map(p=>fs.readFileSync(path.join(root,p),"utf8")),JSON.parse(process.argv[2]??"{}")),null,2));}
