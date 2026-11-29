"use strict";
const fs=require("node:fs");
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
const experiment=function experiment(raw,mode){
 const g=JSON.parse(raw[0]),A=(v,m)=>{if(!v)throw Error(m)},m=x=>(x%29+29)%29,inv=Array.from({length:29},(_,a)=>a?Array.from({length:29},(_,b)=>b).find(b=>a*b%29===1):0);
 const tok=g.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const a=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));A(z,"English token");a.push(z.i);i+=z.s.length;}}}return Uint8Array.from(a)}
 const names=["Gibran","Shakespeare","Emerson","Crowley I","Crowley II","Crowley III","Blake"],refs=raw.slice(1,8).map(encode);
 A(refs.map(x=>x.length).join()==="62492,217106,321327,6958,7059,7484,18355","pinned donors");
 const gp=g.prime.map(x=>m(x-1)),prefix=P=>{const q=new Uint8Array(P.length+1);for(let i=0;i<P.length;i++)q[i+1]=(q[i]+gp[P[i]])%29;return q},qs=refs.map(prefix);
 const D=C=>Uint8Array.from(C.slice(1).map((c,i)=>m(c-C[i])));
 function problem(d){const n=d.length,eq=[],ne=[],tt=Uint8Array.from({length:n},(_,t)=>t%29);for(let i=0;i<n;i++)(d[i]===0?eq:ne).push(i);let t0=eq[0]??-1,t1=eq.find(t=>tt[t]!==tt[t0])??-1;
 return {d,n,eq,ne,tt,t0,t1,ivT:t1<0?0:inv[m(t1-t0)]}}
 // Enumerate exactly the affine-state triples satisfying all observed repeats.
 // s is the absolute-prefix origin, not the true IV at the donor fragment start.
 function repeatKeys(P,Q,start,z,accept){const {eq,tt,t0,t1,ivT}=z;
  if(t1<0){for(let a=0;a<29;a++)for(let b=0;b<29;b++){if(t0<0){for(let s=0;s<29;s++)accept(a,b,s)}else{const s=m(P[start+t0]-a*Q[start+t0]-b*tt[t0]);if(eq.every(t=>m(P[start+t]-a*Q[start+t]-b*tt[t])===s))accept(a,b,s)}}return}
  const x0=P[start+t0],q0=Q[start+t0],x1=P[start+t1],q1=Q[start+t1];
  // b=B0+B1*a; s=S0+S1*a.
  const B0=m((x1-x0)*ivT),B1=m(-(q1-q0)*ivT),S0=m(x0-B0*tt[t0]),S1=m(-q0-B1*tt[t0]);
  let fixed=-1;
  for(const t of eq){const coefficient=m(S1+Q[start+t]+B1*tt[t]),target=m(P[start+t]-S0-B0*tt[t]);if(!coefficient){if(target)return;}else{const a=target*inv[coefficient]%29;if(fixed>=0&&a!==fixed)return;fixed=a}}
  if(fixed>=0)accept(fixed,m(B0+B1*fixed),m(S0+S1*fixed));else for(let a=0;a<29;a++)accept(a,m(B0+B1*a),m(S0+S1*a))
 }
 function compatible(P,Q,start,z,a,b,s){for(const t of z.ne)if(m(P[start+t]-a*Q[start+t]-b*z.tt[t]-s)===0)return false;return true}
 function chart(P,Q,start,z,a,b,s){const F=new Int8Array(29).fill(-1),B=new Int8Array(29).fill(-1);F[0]=0;B[0]=0;let entries=1;
  for(let t=0;t<z.n;t++){const x=m(P[start+t]-a*Q[start+t]-b*z.tt[t]-s),y=z.d[t];if(F[x]>=0&&F[x]!==y||B[y]>=0&&B[y]!==x)return null;if(F[x]<0)entries++;F[x]=y;B[y]=x}
  return {entries,F:[...F]}
 }
 function checkAt(P,Q,start,z){let eqTriples=0,maskTriples=0,chartTriples=0,examples=[];repeatKeys(P,Q,start,z,(a,b,s)=>{eqTriples++;if(!compatible(P,Q,start,z,a,b,s))return;maskTriples++;const f=chart(P,Q,start,z,a,b,s);if(!f)return;chartTriples++;if(examples.length<5)examples.push({start,a,b,iv:m(s+a*Q[start]),...f})});return {eqTriples,maskTriples,chartTriples,examples}}
 function scan(d){const z=problem(d);return refs.map((P,k)=>{const Q=qs[k],windows=Math.max(0,P.length-d.length+1);let repeatWindows=0,maskWindows=0,chartWindows=0,eqTriples=0,maskTriples=0,chartTriples=0,examples=[];
  for(let start=0;start<windows;start++){const h=checkAt(P,Q,start,z);if(h.eqTriples)repeatWindows++;if(h.maskTriples)maskWindows++;if(h.chartTriples)chartWindows++;eqTriples+=h.eqTriples;maskTriples+=h.maskTriples;chartTriples+=h.chartTriples;for(const e of h.examples)if(examples.length<10)examples.push(e)}
  return {donor:names[k],windows,repeatWindows,maskWindows,chartWindows,eqTriples,maskTriples,chartTriples,examples}})}
 let seed=0x809d2b;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 let regressions=0;for(let k=0;k<64;k++){const P=Uint8Array.from({length:10},()=>rnd()%29),Q=prefix(P),d=Uint8Array.from({length:8},()=>rnd()%5===0?0:1+rnd()%28),z=problem(d),start=1,got=checkAt(P,Q,start,z);let eq=0,mask=0,charts=0;for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let s=0;s<29;s++){if(!z.eq.every(t=>m(P[start+t]-a*Q[start+t]-b*z.tt[t]-s)===0))continue;eq++;if(!compatible(P,Q,start,z,a,b,s))continue;mask++;if(chart(P,Q,start,z,a,b,s))charts++}A(eq===got.eqTriples&&mask===got.maskTriples&&charts===got.chartTriples,"all-key brute regression");regressions++}
 const source=g.pages.slice(0,56).flatMap(p=>p.indices),cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];A(source.length===12956,"original length");
 const scopes=[{name:"full",lo:0,hi:12956},...cuts.slice(0,-1).map((lo,i)=>({name:"chapter"+i,lo,hi:cuts[i+1]}))];
 const results=[];if(mode==="plant"){let P=refs[0].slice(18000,18728),a=22,b=17,iv=9;const f=Array.from({length:29},(_,i)=>i);for(let i=28;i>1;i--){const j=1+rnd()%i;[f[i],f[j]]=[f[j],f[i]]}let s=iv;const d=Uint8Array.from(P,p=>{const y=f[m(p-s)];s=m(s+a*gp[p]+b);return y});const rows=scan(d);A(rows[0].examples.some(e=>e.start===18000&&e.a===a&&e.b===b&&e.iv===iv),"plant source recovery");return {mode,regressions,plant:{a,b,iv,start:18000,len:P.length,repeats:d.filter(x=>x===0).length,rows}}}
 for(const o of scopes){if(mode&&mode!==o.name)continue;const d=D(source.slice(o.lo,o.hi)),z=problem(d);results.push({...o,length:d.length,repeatCount:z.eq.length,rows:scan(d)})}
 return {mode,regressions,sourceLengths:refs.map((P,i)=>[names[i],P.length]),results};
};
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,"utf8")),process.argv[2]),null,2));
