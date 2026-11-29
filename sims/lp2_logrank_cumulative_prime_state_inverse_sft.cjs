"use strict";
const fs=require("node:fs");
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt"];
const experiment=function experiment(raw,which){
 const [g,solved,gibran,shakespeare]=[JSON.parse(raw[0]),JSON.parse(raw[1]),raw[2],raw[3]];
 const A=(x,m)=>{if(!x)throw Error(m)},mod=x=>((x%29)+29)%29,ri=new Map(g.runes.map((x,i)=>[x,i]));
 const pairs=g.translit.map((x,i)=>[x,i]).concat([["ING",21],["IO",27]]).sort((a,b)=>b[0].length-a[0].length);
 function tape(s){return [...s].filter(x=>ri.has(x)).map(x=>ri.get(x))}
 function encode(s){let a=[];for(let word of (s.toUpperCase().match(/[A-Z]+/g)||[])){word=word.replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");while(word){let p=pairs.find(x=>word.startsWith(x[0]));A(p,"GP chart "+word);a.push(p[1]);word=word.slice(p[0].length)}}return a}
 const pow=[0],log=new Uint8Array(29);let v=1;for(let j=1;j<29;j++){A(!log[v],"primitive root");pow.push(v);log[v]=j;v=v*15%29}A(v===1&&pow.length===29&&new Set(pow).size===29,"rank chart");
 const prime=g.prime.map(p=>mod(p-1));
 function encrypt(P,key,c0){const [u,a,b,iv]=key,inv=Array.from({length:29},(_,i)=>i).find(i=>i*u%29===1);let s=iv,c=c0;const C=[c];for(const p of P){const rank=mod((p-s)*inv);c=(c+pow[rank])%29;C.push(c);s=mod(s+a*prime[p]+b)}return C}
 function ranks(C){return Uint8Array.from(C.slice(1).map((c,i)=>log[mod(c-C[i])]))}
 function decode(C,key){let s=key[3],P=[];const [u,a,b]=key;for(const rank of ranks(C)){const p=(s+u*rank)%29;P.push(p);s=mod(s+a*prime[p]+b)}return P}
 const native=solved.sections.map(s=>tape(s.source_text));A(native.length===9&&native.flat().length===2979,"native control lengths");
 function language(train){const n1=new Uint32Array(29),n2=new Uint32Array(841),n3=new Uint32Array(24389),d2=new Uint32Array(29),d3=new Uint32Array(841);let N=0;for(const P of train){for(let i=0;i<P.length;i++){let p=P[i];N++;n1[p]++;if(i>=1){const q=P[i-1];n2[q*29+p]++;d2[q]++}if(i>=2){const qr=P[i-2]*29+P[i-1];n3[qr*29+p]++;d3[qr]++}}}const L=new Int32Array(24389);for(let q=0;q<29;q++)for(let r=0;r<29;r++)for(let p=0;p<29;p++){const p1=(n1[p]+1)/(N+29),p2=(n2[r*29+p]+10*p1)/(d2[r]+10),p3=(n3[(q*29+r)*29+p]+10*p2)/(d3[q*29+r]+10);L[(q*29+r)*29+p]=Math.round(1e6*Math.log(p3))}return L}
 function score(P,L,start=2,end=P.length){let sum=0;for(let i=Math.max(start,2);i<end;i++)sum+=L[(P[i-2]*29+P[i-1])*29+P[i]];return {integer:sum,mean:sum/(1e6*(end-Math.max(start,2)))}}
 function fit(C,n,L){const R=ranks(C).slice(0,n),Ptab=new Uint8Array(841),inc=new Uint8Array(29),shift=new Uint8Array(29),top=[];let count=0,best=-Infinity,ties=0;
 for(let u=1;u<29;u++){
  for(let j=0;j<29;j++)for(let s=0;s<29;s++)Ptab[j*29+s]=(s+u*j)%29;
  for(let a=0;a<29;a++)for(let b=0;b<29;b++){
   for(let p=0;p<29;p++)inc[p]=(a*prime[p]+b)%29;
   for(let iv=0;iv<29;iv++){
    let s=iv,prev=0,prev2=0,v=0;
    for(let i=0;i<n;i++){
     const p=Ptab[R[i]*29+s];
     if(i>=2)v+=L[(prev2*29+prev)*29+p];
     prev2=prev;prev=p;s+=inc[p];if(s>=29)s-=29;
    }
    count++;
    if(v>best){best=v;ties=1}else if(v===best)ties++;
    if(top.length<12||v>top[top.length-1].score){const rec={key:[u,a,b,iv],score:v};let i=top.findIndex(x=>x.score<v);if(i<0)i=top.length;top.splice(i,0,rec);if(top.length>12)top.pop()}
   }
  }
 }
 A(count===682892,"all keys");return {count,ties,top}
 }
 const C0=g.pages.slice(0,3).flatMap(p=>p.indices),prefix=g.pages[0].indices.length-1;
 A(C0.length===729&&prefix===261,"original geometry");
 const L=language(native);const n=prefix;
 const specimens=[
 {name:"Gibran fixed native offset 1000",P:encode(gibran).slice(1000,1728),key:[16,22,17,9],c0:13,L},
 {name:"Shakespeare fixed native offset 3000",P:encode(shakespeare).slice(3000,3728),key:[7,23,17,11],c0:5,L},
 {name:"original p0-2",C:C0,L}
 ];
 const results=[];for(const t of specimens){if(which&&t.name!==which)continue;const C=t.C??encrypt(t.P,t.key,t.c0);A(C.length===729,"specimen length");if(t.P)A(decode(C,t.key).join()===t.P.join(),"planted inverse");const F=fit(C,n,t.L);const candidates=F.top.map(x=>{const P=decode(C,x.key);A(encrypt(P,x.key,C[0]).join()===C.join(),"candidate replay");return {...x,train:score(P,t.L,2,n).mean,held:score(P,t.L,n).mean,plaintext:P.map(i=>g.runes[i]).join(""),latin:P.slice(n,n+100).map(i=>g.translit[i]).join(" "),correct:t.P?P.filter((p,i)=>p===t.P[i]).length:null,heldCorrect:t.P?P.slice(n).filter((p,i)=>p===t.P[n+i]).length:null}});results.push({name:t.name,plantKey:t.key??null,n,holdout:C.length-1-n,count:F.count,topTies:F.ties,repeatCount:C.slice(1).filter((x,i)=>x===C[i]).length,candidates})}
 return {sourceRoot:15,scope:"continuous differential GP-prime state, all 28 nonzero emission slopes, all 29^2 increment coefficients, all 29 states",originalLength:C0.length,trainRuneCount:n,heldRuneCount:728-n,languageNativeSections:native.map(x=>x.length),nativeMean:native.map(P=>score(P,L).mean),results};
};
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,"utf8")),process.argv[2]),null,2));
