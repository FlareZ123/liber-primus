'use strict';
// Exact two-prior-plaintext GP29 row chart donor locator. Agent17.
const fs=require('node:fs'),path=require('node:path');
const files=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/latin-vulgate-gp-wholewords.txt"
];
function run(raw){
 const A=29,R=A*A,S=R*A;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const gp=JSON.parse(raw[0]),pages=gp.pages.filter(p=>p.page<56&&p.indices.length),C=Uint8Array.from(pages.flatMap(p=>p.indices)),N=C.length;
 check(N===12956&&pages.length===55,"source geometry");
 const index=new Map(gp.runes.map((r,i)=>[r,i])),dollars=[],t=[];
 for(const c of raw[1]){if(index.has(c))t.push(index.get(c));else if(c==="$")dollars.push(t.length);}
 check(C.every((x,i)=>x===t[i]),"transcription mismatch");
 const spans=[];let offset=0;
 for(const p of pages){spans.push({page:p.page,a:offset,b:offset+p.indices.length});offset+=p.indices.length;}
 const cuts=[0,...dollars.filter(x=>x<N),spans.find(p=>p.page===54).a,N];
 check(cuts.join()==="0,729,1874,3612,5506,6527,7960,9640,12648,12956","chapter cuts");
 const chapter=new Uint8Array(N);
 for(let i=0;i<9;i++)chapter.fill(i,cuts[i],cuts[i+1]);
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text,latin){
  const a=[];
  if(latin){for(const line of text.split(/\r?\n/)){const w=line.trim();if(!w||w.startsWith("#"))continue;for(const ch of w){const i="0123456789ABCDEFGHIJKLMNOPQRS".indexOf(ch);check(i>=0,"Latin GP");a.push(i);}}}
  else for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
   for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));check(z,"English GP");a.push(z.i);i+=z.s.length;}}
  }return Uint8Array.from(a);
 }
 const refs=raw.slice(2).map((s,i)=>encode(s,i===3)),names=["Gibran","Shakespeare","Emerson","Latin Vulgate"];
 check(refs.map(x=>x.length).join()==="62492,217106,321327,204802","donor lengths");
 function events(c,mode,lo=0,hi=N,stop=hi){
  const positions=[],bases=[],out=[];
  for(let f=0;f<spans.length;f++){
   const s=spans[f];for(let i=Math.max(s.a+2,lo+2);i<Math.min(s.b,hi,stop);i++){
    if(mode==="chapter"&&i-cuts[chapter[i]]<2)continue;
    if(c[i]===c[i-1])continue;
    positions.push(i-lo);bases.push((mode==="chapter"?chapter[i]:mode==="page"?f:0)*S);out.push(c[i]);
   }
  }
  return {positions:Int32Array.from(positions),bases:Int32Array.from(bases),out:Uint8Array.from(out),count:positions.length,mode};
 }
 function solver(e){
  const size=(e.mode==="chapter"?9:e.mode==="page"?55:1)*S;
  const fs=new Uint32Array(size),bs=new Uint32Array(size),f=new Uint8Array(size),b=new Uint8Array(size);let stamp=0;
  return (t,start)=>{
   const id=++stamp;
   for(let j=0;j<e.count;j++){
    const i=start+e.positions[j],r=e.bases[j]+A*(A*t[i-2]+t[i-1]),p=t[i],c=e.out[j],x=r+p,y=r+c;
    if((fs[x]===id&&f[x]!==c)||(bs[y]===id&&b[y]!==p))return j;
    fs[x]=id;f[x]=c;bs[y]=id;b[y]=p;
   }return e.count;
  };
 }
 function naive(e,t,start){
  const f=new Map,b=new Map;
  for(let j=0;j<e.count;j++){
   const i=start+e.positions[j],r=e.bases[j]+A*(A*t[i-2]+t[i-1]),p=t[i],c=e.out[j],x=r+p,y=r+c;
   if(f.has(x)&&f.get(x)!==c||b.has(y)&&b.get(y)!==p)return j;
   f.set(x,c);b.set(y,p);
  }return e.count;
 }
 function scan(e,n){
  const fit=solver(e);
  return refs.map((t,k)=>{
   const windows=t.length-n+1;let hits=0,maxEvents=-1,best=null;const examples=[];
   for(let s=0;s<windows;s++){const v=fit(t,s);if(v===e.count){hits++;if(examples.length<8)examples.push(s);}if(v>maxEvents){maxEvents=v;best=s;}}
   return {source:names[k],windows,hits,examples,maxEvents,best};
  });
 }
 function rng(seed){return()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
 const rand=rng(0x1733001);let regressions=0;
 for(let trial=0;trial<64;trial++){
  const c=Uint8Array.from({length:N},()=>rand()%A),p=Uint8Array.from({length:128},()=>rand()%A),e=events(c,"shared",0,100),fit=solver(e);
  for(let s=0;s<28;s++){check(fit(p,s)===naive(e,p,s),"oracle mismatch");regressions++;}
 }
 const original={};
 for(const mode of ["shared","chapter","page"]){const e=events(C,mode);original[mode]={events:e.count,results:scan(e,N)};}
 const p0=events(C,"shared",0,spans[0].b);
 const firstPage={events:p0.count,results:scan(p0,spans[0].b)};
 // Private maps are permitted but not supplied to the locator. No language fit.
 function plant(source,start,mode,seed){
  const p=refs[source].slice(start,start+N),c=new Uint8Array(N),random=rng(seed),maps=new Map;
  function row(i,f){return (mode==="chapter"?chapter[i]:mode==="page"?f:0)*R+A*p[i-2]+p[i-1];}
  function perm(r){if(!maps.has(r)){const a=Array.from({length:A},(_,i)=>i);for(let j=A-1;j>0;j--){const k=random()%(j+1);[a[j],a[k]]=[a[k],a[j]];}maps.set(r,a);}return maps.get(r);}
  for(let f=0;f<spans.length;f++)for(let i=spans[f].a;i<spans[f].b;i++){
   if(i-spans[f].a<2||(mode==="chapter"&&i-cuts[chapter[i]]<2)){c[i]=(p[i]+7)%A;continue;}
   c[i]=perm(row(i,f))[p[i]];check(perm(row(i,f)).indexOf(c[i])===p[i],"exact inversion");
  }
  const train=events(c,mode,0,N,cuts[7]),full=events(c,mode);
  check(solver(full)(refs[source],start)===full.count,"plant full mismatch");
  const result=scan(train,N);
  check(result.reduce((s,x)=>s+x.hits,0)===1&&result[source].examples[0]===start,"plant locator not unique");
  // Freeze training-derived partial inverse and only predict held runes where row is actually known.
  const inv=new Map,forward=new Map;
  for(let j=0;j<train.count;j++){
   const i=train.positions[j],base=train.bases[j]+A*(A*p[i-2]+p[i-1]);inv.set(base+c[i],p[i]);forward.set(base+p[i],c[i]);
  }
  const held=events(c,mode,cuts[7],N),known=[];
  for(let j=0;j<held.count;j++){
   const i=cuts[7]+held.positions[j],base=held.bases[j]+A*(A*p[i-2]+p[i-1]),key=base+c[i];
   if(inv.has(key)){check(inv.get(key)===p[i],"held wrong");known.push(i);}
  }
  let causal=0,available=0;const heldPages=[];
  for(let f=0;f<spans.length;f++){
   const s=spans[f];if(s.a<cuts[7])continue;
   let a=p[s.a],b=p[s.a+1],n=0;available+=s.b-s.a-2;
   for(let i=s.a+2;i<s.b;i++){
    const base=(mode==="chapter"?chapter[i]:mode==="page"?f:0)*S+A*(A*a+b);
    if(c[i]===c[i-1]||!inv.has(base+c[i]))break;
    const q=inv.get(base+c[i]);check(q===p[i],"causal wrong");a=b;b=q;n++;
   }causal+=n;heldPages.push({page:s.page,decoded:n,body:s.b-s.a-2});
  }
  return {source:names[source],start,mode,seed,trainingEvents:train.count,fullEvents:full.count,trainingKnownEntries:inv.size,results:result,heldConditional:{known:known.length,total:held.count},causal:{decoded:causal,available,pages:heldPages}};
 }
 const plants=[plant(0,18000,"shared",0x170701),plant(1,30000,"chapter",0x170702),plant(2,60000,"page",0x170703)];
 return {N,pages:spans.length,cuts,regressions,original,firstPage,plants};
}
if(require.main===module)console.log(JSON.stringify(run(files.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));
module.exports={run,files};
