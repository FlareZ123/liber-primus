"use strict";
function experiment(inputs){
 const [gp,native,gib,sh,em]=[JSON.parse(inputs[0]),JSON.parse(inputs[1]),inputs[2],inputs[3],inputs[4]];
 const A=29,Q=841,R=24389,L=264,F=176;const mod=x=>(x%29+29)%29;const assert=(x,m)=>{if(!x)throw Error(m)};
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),rmap=new Map(gp.runes.map((s,i)=>[s,i]));
 function encode(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");while(w.length){const t=tok.find(t=>w.startsWith(t.s));assert(t,"unknown "+w);out.push(t.i);w=w.slice(t.s.length)}}return out}
 function body(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"donor bounds");return s.slice(i,j)}
 const donors=[encode(body(gib,"Almustafa, the{7} chosen","End of the Project Gutenberg EBook of The Prophet")),encode(sh),encode(body(em,"THERE is one mind","*** END OF THIS PROJECT GUTENBERG EBOOK"))];
 const train=donors.map(d=>d.slice(0,Math.floor(.7*d.length)));
 const u=new Float64Array(A),b=new Float64Array(Q),c=new Float64Array(R);
 for(const d of train)for(let i=0;i<d.length;i++){u[d[i]]++;if(i)b[d[i-1]*A+d[i]]++;if(i>=2)c[(d[i-2]*A+d[i-1])*A+d[i]]++}
 const sum=x=>x.reduce((a,b)=>a+b,0),su=sum(u);for(let z=0;z<A;z++)u[z]=(u[z]+.5)/(su+14.5);
 for(let y=0;y<A;y++){let s=sum(b.subarray(y*A,y*A+A));for(let z=0;z<A;z++)b[y*A+z]=(b[y*A+z]+8*u[z])/(s+8)}
 for(let xy=0;xy<Q;xy++){let s=sum(c.subarray(xy*A,xy*A+A));for(let z=0;z<A;z++)c[xy*A+z]=(c[xy*A+z]+8*b[(xy%A)*A+z])/(s+8)}
 const inv=Array.from({length:A},(_,a)=>Array.from({length:A},(_,j)=>j).find(j=>a*j%A===1));
 const plus=Array.from({length:A},(_,d)=>Int32Array.from({length:A},(_,z)=>(z+d)%A));
 const pairLL=2*Math.log(A);
 function offsets(C,a){return [1,2].map(j=>Int32Array.from(C[0],(x,t)=>mod((C[j][t]-x)*inv[a])))}
 function forward(C,a,end,decode=false){
  const [d,e]=offsets(C,a);let z=0,prev=new Float64Array(Q),next=new Float64Array(Q),vprev=decode?new Float64Array(Q):null,vnext=decode?new Float64Array(Q):null;const back=decode?new Uint8Array(end*Q):null;let prefix=null;
  const first=Float64Array.from(u,(p,x)=>p*u[plus[d[0]][x]]*u[plus[e[0]][x]]);let norm=sum(first);z=Math.log(norm)+pairLL;for(let x=0;x<A;x++)first[x]/=norm;
  const D0=plus[d[0]],E0=plus[e[0]],D1=plus[d[1]],E1=plus[e[1]];
  for(let x=0;x<A;x++)for(let y=0;y<A;y++){const xy=x*A+y,w=b[xy]*b[D0[x]*A+D1[y]]*b[E0[x]*A+E1[y]];prev[xy]=first[x]*w;if(decode)vprev[xy]=prev[xy]}
  norm=sum(prev);z+=Math.log(norm)+pairLL;for(let i=0;i<Q;i++)prev[i]/=norm;
  if(decode){const vmax=Math.max(...vprev);for(let i=0;i<Q;i++)vprev[i]/=vmax}
  for(let t=2;t<end;t++){
   next.fill(0);if(decode)vnext.fill(0);
   const d0=plus[d[t-2]],d1=plus[d[t-1]],d2=plus[d[t]],e0=plus[e[t-2]],e1=plus[e[t-1]],e2=plus[e[t]];
   for(let x=0;x<A;x++)for(let y=0;y<A;y++){
    const xy=x*A+y,base=xy*A,bd=(d0[x]*A+d1[y])*A,be=(e0[x]*A+e1[y])*A,py=prev[xy],basey=y*A,v=decode?vprev[xy]:0;
    for(let p=0;p<A;p++){const i=basey+p,w=c[base+p]*c[bd+d2[p]]*c[be+e2[p]];next[i]+=py*w;if(decode){const s=v*w;if(s>vnext[i]){vnext[i]=s;back[t*Q+i]=x}}}
   }
   norm=sum(next);z+=Math.log(norm)+pairLL;for(let i=0;i<Q;i++)next[i]/=norm;
   [prev,next]=[next,prev];
   if(decode){const vmax=Math.max(...vnext);for(let i=0;i<Q;i++)vnext[i]/=vmax;[vprev,vnext]=[vnext,vprev]}
   if(t===F-1)prefix=z;
  }
  if(!decode)return z;
  let best=0;for(let i=1;i<Q;i++)if(vprev[i]>vprev[best])best=i;
  const p0=new Array(end);p0[end-2]=Math.floor(best/A);p0[end-1]=best%A;for(let t=end-1;t>=2;t--){p0[t-2]=back[t*Q+best];best=p0[t-2]*A+p0[t-1]}
  const P=[p0,p0.map((p,t)=>mod(p+d[t])),p0.map((p,t)=>mod(p+e[t]))],K=C[0].map((x,t)=>mod(x-a*p0[t]));
  for(let j=0;j<3;j++)for(let t=0;t<end;t++)assert(mod(a*P[j][t]+K[t])===C[j][t],"replay");
  return {prefix,full:z,suffix:z-prefix,P,K}
 }
 let seed=0x35393301;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const render=p=>p.map(x=>x===21?"ING":x===27?"IO":gp.translit[x]).join("");
 function evaluate(C,truth=null,aTrue=null,kind="original"){
  const ranks=Array.from({length:28},(_,i)=>({a:i+1,llr:forward(C,i+1,F)})).sort((a,b)=>b.llr-a.llr),a=ranks[0].a;
  const out=forward(C,a,L,true),hit=truth?out.P.map((p,j)=>p.filter((x,t)=>x===truth[j][t]).length):null;
  const split=truth?out.P.map((p,j)=>[p.slice(0,F).filter((x,t)=>x===truth[j][t]).length,p.slice(F).filter((x,t)=>x===truth[j][t+F]).length]):null;
  return {kind,aTrue,a,ranks,margin:ranks[0].llr-ranks[1].llr,prefix:out.prefix,suffix:out.suffix,full:out.full,hit,split,text:out.P.map(render),truth:truth?truth.map(render):null,P:out.P,K:out.K,replay:3*L};
 }
 function plant(P,a,shared,kind){const K=Array.from({length:3},()=>Array.from({length:L},()=>Math.floor(rand()*A)));if(shared)K[1]=K[2]=K[0];return evaluate(P.map((p,j)=>p.map((x,t)=>mod(a*x+K[j][t]))),P,a,kind)}
 const nat=["0_welcome","0_koan_1","0_loss_of_divinity"].map(name=>[...native.sections.find(s=>s.name===name).source_text].filter(x=>rmap.has(x)).map(x=>rmap.get(x)).slice(0,L));assert(nat.every(x=>x.length===L),"native lengths");
 const lit=donors.map((d,j)=>d.slice(Math.floor(.8*d.length)+j*100,Math.floor(.8*d.length)+j*100+L)),lit2=donors.map((d,j)=>d.slice(Math.floor(.9*d.length)+j*100,Math.floor(.9*d.length)+j*100+L));
 const controls=[plant(nat,7,true,"native shared"),plant(lit,17,true,"literary shared 1"),plant(lit2,24,true,"literary shared 2"),plant(nat,7,false,"native independent"),plant(lit,17,false,"literary independent")];
 const passes=controls.slice(0,3).every(x=>x.a===x.aTrue&&x.hit.every(h=>h>=Math.ceil(.90*L))&&x.split.every(h=>h[1]>=Math.ceil(.90*(L-F)))&&x.suffix>0)&&controls.slice(3).every(x=>x.suffix<0);
 const C=[24,25,26].map((p,j)=>gp.pages.find(x=>x.page===p).indices.slice([3,2,1][j],[3,2,1][j]+L));
 assert(C.every(x=>x.length===L),"original overlap");
 const original=evaluate(C);
 return {scope:{pages:[24,25,26],offsets:[3,2,1],overlap:L,fit:F,held:L-F,slopes:28,training:train.map(x=>x.length),model:"exact interpolated GP29 trigram forward marginal, slope selected on first 176; exact fixed-slope Viterbi on all 264, suffix predictive marginal; no word boundaries"},calibration:{passes,rule:"all 3 shared plants correct slope >=90% each track full and held suffix, positive held LLR; both independent pads negative held LLR"},controls,original};
}
const fs=require("node:fs"),path=require("node:path");
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
