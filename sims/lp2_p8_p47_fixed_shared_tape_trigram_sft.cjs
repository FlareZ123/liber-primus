'use strict';
// Exact joint trigram likelihood and Viterbi for a fixed GP29 difference. Read-only Node CommonJS SFT.
const fs=require('node:fs');
const path=require('node:path');
function experiment(read){
 const base="resources/liber-primus/", ctrl="resources/control/";
 const C=JSON.parse(read(base+"lp2-corpus.json")), Q=29,N=Q*Q,mod=x=>(x%Q+Q)%Q;
 const tokens=[{tok:"ING",i:21},...C.translit.map((tok,i)=>({tok,i}))].sort((a,b)=>b.tok.length-a.tok.length);
 /** @param {string} s */
 function gp(s){s=s.toUpperCase().replace(/[^A-Z]/g,"").replace(/[KVQZ]/g,x=>({K:"C",V:"U",Q:"C",Z:"S"})[x]);const a=[];for(let i=0;i<s.length;){const t=tokens.find(t=>s.startsWith(t.tok,i));if(!t)throw Error(s.slice(i,i+10));a.push(t.i);i+=t.tok.length;}return a;}
 const ref=read(base+"lp1-plaintext-reference.txt"),p57=gp(ref.split("### 57")[1]);
 if(JSON.stringify(p57)!==JSON.stringify(C.pages.find(p=>p.page===57).indices))throw Error("p57 encoder mismatch");
 const lp=gp(ref.split(/^### /m).slice(1).map(x=>[Number(x.split("\n")[0]),x.slice(x.indexOf("\n")+1)]).filter(([n])=>![4,7,8,56,57].includes(n)).map(([,s])=>s.replace(/^\[.*\]$/gm,"").replace(/^\(continued.*$/gmi,"")).join("\n"));
 const g=read(ctrl+"gibran_prophet_58585.txt"),G=gp(g.slice(g.indexOf("Almustafa"),g.indexOf("End of the Project Gutenberg EBook")>0?g.indexOf("End of the Project Gutenberg EBook"):undefined));
 const S=gp(read(ctrl+"shakespeare_first300k.txt")),split=Math.floor(S.length*.6),E=gp(read(ctrl+"emerson_essays_2944.txt"));
 const train=[G,S.slice(0,split)],c1=new Float64Array(Q),c2=new Float64Array(N),c3=new Float64Array(N*Q);
 for(const a of train)for(let i=0;i<a.length;i++){c1[a[i]]++;if(i>=1)c2[a[i-1]*Q+a[i]]++;if(i>=2)c3[(a[i-2]*Q+a[i-1])*Q+a[i]]++;}
 const total=c1.reduce((a,b)=>a+b,0),p1=Float64Array.from(c1,x=>(x+.5)/(total+Q*.5)),p2=new Float64Array(N),p3=new Float64Array(N*Q);
 for(let a=0;a<Q;a++){let s=0;for(let b=0;b<Q;b++)s+=c2[a*Q+b];for(let b=0;b<Q;b++)p2[a*Q+b]=(c2[a*Q+b]+10*p1[b])/(s+10);}
 for(let ab=0;ab<N;ab++){let s=0;for(let c=0;c<Q;c++)s+=c3[ab*Q+c];for(let c=0;c<Q;c++)p3[ab*Q+c]=(c3[ab*Q+c]+10*p2[(ab%Q)*Q+c])/(s+10);}
 const sub=Array.from({length:Q},(_,d)=>Int32Array.from({length:Q},(_,a)=>mod(a-d)));
 /** @param {number[]} d */
 function decode(d){
  let F=new Float64Array(N),V=new Float64Array(N),log=0,vmax=0;
  const back=new Uint8Array(d.length*N),norm=x=>{const s=x.reduce((a,b)=>a+b,0);for(let i=0;i<x.length;i++)x[i]/=s;return Math.log(s);},maxnorm=x=>{let s=0;for(const v of x)if(v>s)s=v;for(let i=0;i<x.length;i++)x[i]/=s;return Math.log(s);};
  for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){const u=sub[d[0]][a],v=sub[d[1]][b];F[a*Q+b]=V[a*Q+b]=p1[a]*p1[u]*p2[a*Q+b]*p2[u*Q+v];}
  log+=norm(F);vmax+=maxnorm(V);
  for(let i=2;i<d.length;i++){const nf=new Float64Array(N),nv=new Float64Array(N),u=sub[d[i-2]],v=sub[d[i-1]],w=sub[d[i]];
   for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){const ab=a*Q+b,off=ab*Q,off2=(u[a]*Q+v[b])*Q,ff=F[ab],vv=V[ab];for(let c=0;c<Q;c++){const bc=b*Q+c,p=p3[off+c]*p3[off2+w[c]];nf[bc]+=ff*p;const z=vv*p;if(z>nv[bc]){nv[bc]=z;back[i*N+bc]=a;}}}
   log+=norm(nf);vmax+=maxnorm(nv);F=nf;V=nv;
  }
  let best=0;for(let j=1;j<N;j++)if(V[j]>V[best])best=j;
  const a=Array(d.length);a[d.length-2]=Math.floor(best/Q);a[d.length-1]=best%Q;
  for(let i=d.length-1;i>=2;i--)a[i-2]=back[i*N+a[i-1]*Q+a[i]];
  const b=a.map((x,i)=>mod(x-d[i]));return {llr:log+d.length*Math.log(Q),mapLog:vmax,a,b};
 }
 const diff=(a,b)=>a.map((x,i)=>mod(x-b[i])),render=a=>a.map(i=>C.translit[i]).join(""),acc=(a,b)=>a.filter((x,i)=>x===b[i]).length/a.length;
 let seed=0x33012847;function pad(n){return Array.from({length:n},()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%Q;});}
 const enc=(a,k)=>a.map((x,i)=>mod(x+k[i])),L=168,plants=[];
 for(const [name,s,starts] of [["LP1-reference",lp,[[0,400],[170,800],[500,1100],[1000,1500]]],["Emerson",E,[[10000,14000],[22000,26000],[30000,34000],[40000,44000]]],["Shakespeare-heldout",S.slice(split),[[0,3000],[8000,12000],[16000,20000],[24000,28000]]]]){
  for(const [x,y] of starts){const a=s.slice(x,x+L),b=s.slice(y,y+L);if(a.length!==L||b.length!==L)throw Error("short plant "+name);const k=pad(L),j=pad(L),ca=enc(a,k),cb=enc(b,k),cc=enc(b,j),pos=decode(diff(ca,cb)),neg=decode(diff(ca,cc)),recovered=diff(ca,pos.a);if(JSON.stringify(enc(pos.b,recovered))!==JSON.stringify(cb))throw Error("plant replay");plants.push({name,x,y,commonLLR:pos.llr,independentLLR:neg.llr,commonAccuracy:acc(pos.a,a),commonBAccuracy:acc(pos.b,b),keyAccuracy:acc(recovered,k)});}
 }
 const ca=C.pages.find(p=>p.page===8).indices.slice(38,206),cb=C.pages.find(p=>p.page===47).indices.slice(38,206),d=diff(ca,cb),x=decode(d),key=diff(ca,x.a);
 if(JSON.stringify(enc(x.a,key))!==JSON.stringify(ca)||JSON.stringify(enc(x.b,key))!==JSON.stringify(cb))throw Error("original replay");
 return {p57Exact:true,trainingLengths:train.map(a=>a.length),heldoutLengths:{lp:lp.length,E:E.length,S:S.length-split},plants,original:{range:[38,206],excludedTwinRange:[206,212],length:L,llr:x.llr,mapLog:x.mapLog,delta:d,plaintextA:render(x.a),plaintextB:render(x.b),a:x.a,b:x.b,key,replay:true},continuation:"Disjoint [212,255) left untouched; arbitrary tape has no continuation generator."};
}
console.log(JSON.stringify(experiment(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')),null,2));
