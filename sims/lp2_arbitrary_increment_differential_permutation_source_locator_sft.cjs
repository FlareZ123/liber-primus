"use strict";
const fs=require("node:fs");
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
const experiment=function experiment(raw,mode){
 const g=JSON.parse(raw[0]),A=(v,m)=>{if(!v)throw Error(m)},m=x=>(x%29+29)%29,inv=Array.from({length:29},(_,a)=>a?Array.from({length:29},(_,b)=>b).find(b=>a*b%29===1):0);
 const tok=g.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const a=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));A(z,"English token");a.push(z.i);i+=z.s.length;}}}return Uint8Array.from(a)}
 const names=["Gibran","Shakespeare","Emerson","Crowley I","Crowley II","Crowley III","Blake"],refs=raw.slice(1,8).map(encode);A(refs.map(x=>x.length).join()==="62492,217106,321327,6958,7059,7484,18355","pinned donors");
 const MUL=Uint8Array.from({length:841},(_,i)=>Math.floor(i/29)*(i%29)%29),SUB=Uint8Array.from({length:841},(_,i)=>m(Math.floor(i/29)-(i%29)));
 function equations(D){const prev=new Int32Array(29).fill(-1),E=[];for(let i=0;i<D.length;i++){const d=D[i];if(prev[d]>=0)E.push([prev[d],i]);prev[d]=i}E.sort((a,b)=>(a[1]-a[0])-(b[1]-b[0])||a[0]-b[0]);return E}
 function prefix(P){const Q=new Uint8Array((P.length+1)*29);for(let i=0;i<P.length;i++){Q.copyWithin((i+1)*29,i*29,(i+1)*29);const p=(i+1)*29+P[i];Q[p]=(Q[p]+1)%29}return Q}
 function checker(D){const E=equations(D),B=new Uint8Array(29*30),present=new Uint8Array(29),row=new Uint8Array(30),direct=new Int8Array(29),F=new Int8Array(29),R=new Int8Array(29);const zero=D.indexOf(0);
  return (P,Q,start)=>{direct.fill(-1);present.fill(0);let k=0,rank=0;
   for(;k<E.length&&E[k][1]-E[k][0]===1;k++){const l=E[k][0]+start,p=P[l],rhs=m(P[l+1]-p);if(direct[p]>=0&&direct[p]!==rhs)return {status:0,stage:"gap1",rank};if(direct[p]<0){direct[p]=rhs;rank++}}
   for(let p=0;p<29;p++)if(direct[p]>=0){present[p]=1;const base=30*p;B.fill(0,base,base+30);B[base+p]=1;B[base+29]=direct[p]}
   for(;k<E.length;k++){const l=E[k][0]+start,h=E[k][1]+start;for(let p=0;p<29;p++)row[p]=SUB[29*Q[29*h+p]+Q[29*l+p]];row[29]=m(P[h]-P[l]);let p=0;
    for(;p<29;p++){const v=row[p];if(!v)continue;if(!present[p]){const base=p*30,iv=inv[v];for(let j=p;j<=29;j++)B[base+j]=MUL[29*iv+row[j]];B.fill(0,base,base+p);present[p]=1;rank++;break}
     const base=p*30,off=29*v;for(let j=p+1;j<=29;j++)row[j]=SUB[29*row[j]+MUL[off+B[base+j]]];row[p]=0;
    }
    if(p===29&&row[29])return {status:0,stage:"linear",rank}
   }
   // All equations consistent. Obtain one particular solution with free variables zero.
   const w=new Uint8Array(29);for(let p=28;p>=0;p--)if(present[p]){let v=B[30*p+29];for(let j=p+1;j<29;j++)v=SUB[29*v+MUL[29*B[30*p+j]+w[j]]];w[p]=v}
   let s0=0;if(zero>=0){let s=0;for(let t=0;t<zero;t++)s=(s+w[P[start+t]])%29;s0=m(P[start+zero]-s)}
   let s=s0;F.fill(-1);R.fill(-1);F[0]=0;R[0]=0;let ok=true;
   for(let t=0;t<D.length;t++){const p=P[start+t],x=m(p-s),d=D[t];if(F[x]>=0&&F[x]!==d||R[d]>=0&&R[d]!==x){ok=false;break}F[x]=d;R[d]=x;s=(s+w[p])%29}
   if(ok)return {status:2,stage:"witness",rank,w:[...w],s0,F:[...F]};
   // Full rank and an observed zero fix the unique state increment and origin;
   // otherwise this is merely unresolved (not an exclusion).
   return {status:rank===29&&zero>=0?0:1,stage:rank===29&&zero>=0?"bijection":"underdetermined",rank,w:[...w],s0};
  }
 }
 const Qs=refs.map(prefix);
 function scan(D){const check=checker(D);return refs.map((P,k)=>{const Q=Qs[k],windows=Math.max(0,P.length-D.length+1),counts={gap1:0,linear:0,bijection:0,underdetermined:0,witness:0},ranks={},examples=[];for(let start=0;start<windows;start++){const x=check(P,Q,start);counts[x.stage]++;if(x.status!==0){ranks[x.rank]=(ranks[x.rank]??0)+1;if(examples.length<10)examples.push({start,...x})}}return {name:names[k],windows,counts,ranks,examples}})}
 let seed=0x8b3edc;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 function gen(P,w,h,s){return Uint8Array.from(P,p=>{const y=h[m(p-s)];s=(s+w[p])%29;return y})}
 function permutation(){const h=Array.from({length:29},(_,i)=>i);for(let i=28;i>1;i--){const j=1+rnd()%i;[h[i],h[j]]=[h[j],h[i]]}return h}
 let regressions=0;for(let k=0;k<64;k++){const P=Uint8Array.from({length:180},()=>rnd()%29),w=Uint8Array.from({length:29},()=>rnd()%29),h=permutation(),s=rnd()%29,D=gen(P,w,h,s),x=checker(D)(P,prefix(P),0);A(x.status!==0,"valid plant rejected");if(x.status===2&&x.rank===29&&D.includes(0)){A(x.w.join()===w.join()&&x.s0===s,"unique key regression");A(gen(P,x.w,x.F,x.s0).join()===D.join(),"replay")};regressions++}
 // Independent small linear-consistency oracle: enumerate all three used weights.
 for(let k=0;k<48;k++){const P=Uint8Array.from({length:9},()=>rnd()%3),D=Uint8Array.from({length:9},()=>rnd()%4),E=equations(D),x=checker(D)(P,prefix(P),0);let ok=false;outer:for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let c=0;c<29;c++){const w=[a,b,c];if(E.every(([l,h])=>{let q=0;for(let i=l;i<h;i++)q+=w[P[i]];return m(q)===m(P[h]-P[l])})){ok=true;break outer}}A(ok===(x.stage!=="gap1"&&x.stage!=="linear"),"independent linear feasibility");regressions++}
 if(mode==="plant"){const P=refs[0].slice(18000,18728),w=Uint8Array.from({length:29},()=>rnd()%29),h=permutation(),s=9,D=gen(P,w,h,s),rows=scan(D);A(rows[0].examples.some(x=>x.start===18000&&x.status!==0),"blind plant location");return {regressions,mode,plant:{start:18000,w:[...w],h,s,length:P.length,rows}}}
 const source=g.pages.slice(0,56).flatMap(p=>p.indices),cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956],scopes=[{name:"full",lo:0,hi:source.length},...cuts.slice(0,-1).map((lo,i)=>({name:"chapter"+i,lo,hi:cuts[i+1]}))];const results=[];
 for(const o of scopes){if(mode&&mode!==o.name)continue;const C=source.slice(o.lo,o.hi),D=Uint8Array.from(C.slice(1),(c,i)=>m(c-C[i])),E=equations(D);results.push({...o,transitions:D.length,equations:E.length,gap1:E.filter(x=>x[1]-x[0]===1).length,rows:scan(D)})}
 return {regressions,mode,results};
};
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,"utf8")),process.argv[2]),null,2));
