'use strict';
/**
 * Exact all-position source-quotation locator for cyclic GP29 additive
 * collision-triggered optional one-redraw. Strict mandatory redraw is a subset.
 * No printed boundaries, guessed key, or fitted phase. Each fixed anchor allows
 * 0, 1 or 2 redraw events. Equality signatures are only an exact filter.
 */
const fs=require('node:fs'),path=require('node:path');
const files=[
 "resources/liber-primus/lp2-corpus.json",
 "resources/control/shakespeare_first300k.txt",
 "resources/control/gibran_prophet_58585.txt",
 "resources/control/emerson_essays_2944.txt",
 "resources/external/2013-liber-al-bookcode-I.txt",
 "resources/external/2013-liber-al-bookcode-II.txt",
 "resources/external/2013-liber-al-bookcode-III.txt",
 "resources/control/blake_song_of_liberty_train.txt",
 "resources/control/cicada2012_blake_chorus.txt",
 "resources/external/relikd-solved-gp29-native-v1.json"
];
const run=function run(raw,mode="original"){
 const gp=JSON.parse(raw[0]),native=JSON.parse(raw.at(-1));
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const M=x=>(x+29)%29;
 const tokens=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(s){
  const a=[];
  for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
   for(let j=0;j<w.length;){
    if(w.startsWith("ING",j)){a.push(21);j+=3}
    else if(w.startsWith("IO",j)){a.push(27);j+=2}
    else{const t=tokens.find(x=>w.startsWith(x.s,j));assert(t,w);a.push(t.i);j+=t.s.length}
   }
  }
  return a;
 }
 const byRune=new Map(native.runes.map((r,i)=>[r,i]));
 const S=raw.slice(1,-1).map((s,i)=>({name:files[i+1],p:encode(s)}));
 for(const rec of native.sections)S.push({name:"solved/"+rec.name,p:[...rec.source_text].filter(x=>byRune.has(x)).map(x=>byRune.get(x))});
 assert(S.slice(0,3).map(s=>s.p.length).join()==="217106,62492,321327","source encoding drift");
 const C=gp.pages.filter(x=>x.page<56).flatMap(x=>x.indices);
 assert(C.length===12956,"original geometry");
 let h=2166136261;for(const c of C)h=Math.imul(h^c,16777619)>>>0;
 assert(h===4267951341,"original rune hash");
 // Signature equalities for every repeated key phase. At a redraw, the first
 // consumed key value targets the previous emitted cipher symbol, and the
 // second targets the actual current output. Both constrain the SAME plaintext.
 function pattern(q,L,skips){
  const eq=[],first=new Int32Array(q).fill(-1),edges=[],skip=new Uint8Array(L);
  for(const j of skips)skip[j]=1;
  let phase=0;
  const add=(p,c)=>{
   const e={p,c,k:phase},j=eq.length;
   if(first[phase]>=0){const f=eq[first[phase]];edges.push({p0:f.p,p1:p,c0:f.c,c1:c})}
   else first[phase]=j;
   eq.push(e);phase=(phase+1)%q;
  };
  for(let i=0;i<L;i++){if(skip[i])add(i,i-1);add(i,i)}
  // Choose six linearly independent plaintext difference equations.
  // Independence is a speed choice only; every equation is checked after a hit.
  const parent=Array.from({length:L},(_,i)=>i);
  const root=i=>{while(parent[i]!==i)i=parent[i];return i};
  const sig=[];
  for(const e of edges){const a=root(e.p0),b=root(e.p1);if(a!==b){parent[a]=b;sig.push(e);if(sig.length===6)break}}
  assert(sig.length===6,"signature rank");
  assert(sig.every(e=>e.p1>e.p0&&e.c1>e.c0),"ordered signature");
  return{eq,skip,sig,skips,after:phase};
 }
 function patterns(q,L){const a=[pattern(q,L,[])];for(let i=0;i<L;i++){a.push(pattern(q,L,[i]));for(let j=i+1;j<L;j++)a.push(pattern(q,L,[i,j]))}return a}
 function lagArrays(a,L){const out=[null];for(let k=1;k<=L;k++){const v=new Uint8Array(Math.max(0,a.length-k));for(let i=0;i<v.length;i++)v[i]=M(a[i+k]-a[i]);out.push(v)}return out}
 function extend(c,cs,p,ps,K,pat,L){
  const q=K.length;let mask=1<<pat.after,n=0;
  for(let i=L;cs+i<c.length&&ps+i<p.length;i++){
   let nxt=0;const x=p[ps+i],y=c[cs+i],prev=c[cs+i-1];
   for(let j=0;j<q;j++)if(mask>>j&1){const v=(x+K[j])%29;
    if(v===y)nxt|=1<<((j+1)%q);
    if(v===prev&&(x+K[(j+1)%q])%29===y)nxt|=1<<((j+2)%q);
   }
   if(!nxt)break;mask=nxt;n++;
  }
  // Backward extension with phase at anchor start known to be zero.
  let back=0;mask=1;
  for(let i=-1;cs+i>=0&&ps+i>=0;i--){
   let nxt=0;const x=p[ps+i],y=c[cs+i],prev=cs+i?c[cs+i-1]:-1;
   for(let j=0;j<q;j++){const v=(x+K[j])%29;
    if((mask>>((j+1)%q)&1)&&v===y)nxt|=1<<j;
    if((mask>>((j+2)%q)&1)&&v===prev&&(x+K[(j+1)%q])%29===y)nxt|=1<<j;
   }
   if(!nxt)break;mask=nxt;back++;
  }
  return{forward:n,backward:back};
 }
 function scan(c,sources,q,L){
  const startTime=Date.now(),ps=patterns(q,L),cd=lagArrays(c,L);
  const ds=sources.map(s=>lagArrays(s.p,L)),hits=[],counts={patterns:ps.length,sourceWindows:sources.reduce((z,s)=>z+Math.max(0,s.p.length-L+1),0),cipherWindows:c.length-L+1,exactChecks:0,signatureLookups:0};
  const K=new Int8Array(q);
  for(const pat of ps){
   const map=new Map(),e=pat.sig;
   const C0=cd[e[0].c1-e[0].c0],C1=cd[e[1].c1-e[1].c0],C2=cd[e[2].c1-e[2].c0],C3=cd[e[3].c1-e[3].c0],C4=cd[e[4].c1-e[4].c0],C5=cd[e[5].c1-e[5].c0];
   const a0=e[0].c0,a1=e[1].c0,a2=e[2].c0,a3=e[3].c0,a4=e[4].c0,a5=e[5].c0;
   for(let i=pat.skip[0];i+L<=c.length;i++){
    const k=(((((C0[i+a0]*29+C1[i+a1])*29+C2[i+a2])*29+C3[i+a3])*29+C4[i+a4])*29+C5[i+a5]);
    const old=map.get(k);
    if(old===undefined)map.set(k,i);
    else if(typeof old==="number")map.set(k,[old,i]);
    else old.push(i);
   }
   for(let si=0;si<sources.length;si++){
    const p=sources[si].p,d=ds[si],lim=p.length-L+1;if(lim<=0)continue;
    const P0=d[e[0].p1-e[0].p0],P1=d[e[1].p1-e[1].p0],P2=d[e[2].p1-e[2].p0],P3=d[e[3].p1-e[3].p0],P4=d[e[4].p1-e[4].p0],P5=d[e[5].p1-e[5].p0];
    const b0=e[0].p0,b1=e[1].p0,b2=e[2].p0,b3=e[3].p0,b4=e[4].p0,b5=e[5].p0;
    counts.signatureLookups+=lim;
    for(let j=0;j<lim;j++){
     const k=(((((P0[j+b0]*29+P1[j+b1])*29+P2[j+b2])*29+P3[j+b3])*29+P4[j+b4])*29+P5[j+b5]);
     const z=map.get(k);if(z===undefined)continue;
     const candidates=typeof z==="number"?[z]:z;
     for(const i of candidates){
      counts.exactChecks++;K.fill(-1);let ok=true;
      for(const x of pat.eq){const v=M(c[i+x.c]-p[j+x.p]);if(K[x.k]<0)K[x.k]=v;else if(K[x.k]!==v){ok=false;break}}
      if(!ok)continue;
      assert(K.every(x=>x>=0),"complete key");
      // All anchor equations imply exact optional replay; direct repeats mark
      // the strict subset rather than being silently dropped.
      let strict=true,phase=0;
      for(let t=0;t<L;t++){const prev=i+t?c[i+t-1]:-1,v=(p[j+t]+K[phase])%29;phase=(phase+1)%q;
       if(pat.skip[t]){assert(v===prev,"retry trigger");assert((p[j+t]+K[phase])%29===c[i+t],"retry output");phase=(phase+1)%q}
       else{assert(v===c[i+t],"direct output");if(v===prev)strict=false}
      }
      assert(phase===pat.after,"phase");
      const ext=extend(c,i,p,j,K,pat,L);
      hits.push({source:sources[si].name,sourceStart:j,cipherStart:i,key:[...K],skips:pat.skips,strict,...ext,plaintext:p.slice(j,j+L).map(x=>gp.translit[x]).join("")});
     }
    }
   }
  }
  return{q,L,maxRedraws:2,...counts,hits,milliseconds:Date.now()-startTime};
 }
 function plant(p,key,optional){
  const c=[],redraw=[],q=key.length;let phase=0;
  for(let i=0;i<p.length;i++){
   let x=(p[i]+key[phase])%29;phase=(phase+1)%q;
   if(i&&x===c.at(-1)&&(!optional||i%5)){redraw.push(i);x=(p[i]+key[phase])%29;phase=(phase+1)%q}
   c.push(x);
  }
  return{c,redraw};
 }
 const models=[{q:8,L:18},{q:13,L:22}];
 if(mode==="original")return{sourceLengths:S.map(s=>({name:s.name,n:s.p.length})),models:models.map(({q,L})=>scan(C,S,q,L))};
 const srcs=S.filter(s=>s.name.startsWith("solved/")),controls=[];
 for(const {q,L} of models)for(const optional of [false,true]){
  const s=srcs.find(x=>x.p.length>=360),offset=23;
  const p=s.p.slice(offset,offset+300),key=Array.from({length:q},(_,j)=>(17*j*j+3*j+11)%29);
  const {c,redraw}=plant(p,key,optional),result=scan(c,srcs,q,L);
  const trueHits=result.hits.filter(x=>{
   if(x.source!==s.name||x.sourceStart!==offset+x.cipherStart)return false;
   const i=x.cipherStart,phase=(i+redraw.filter(j=>j<i).length)%q;
   const actual=redraw.filter(j=>j>=i&&j<i+L).map(j=>j-i);
   return x.skips.join()===actual.join()&&x.key.every((v,j)=>v===key[(phase+j)%q]);
  });
  const expected=Array.from({length:c.length-L+1},(_,i)=>i).filter(i=>redraw.filter(j=>j>=i&&j<i+L).length<=2).length;
  assert(new Set(trueHits.map(x=>x.cipherStart)).size===expected,"all true eligible starts with actual redraw pattern and key");
  const best=trueHits.reduce((a,b)=>a.forward+a.backward>b.forward+b.backward?a:b);
  assert(best.forward+best.backward+L===p.length,"full held-out continuation");
  controls.push({q,L,optional,source:s.name,offset,key,redraw,expected,trueStarts:new Set(trueHits.map(x=>x.cipherStart)).size,hitCount:result.hits.length,firstPositionRetryHits:trueHits.filter(x=>x.skips.includes(0)).length,best});
 }
 return{controls};
};
if(require.main===module)console.log(JSON.stringify(run(files.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')),process.argv[2]||"original"),null,2));
module.exports={run,files};
