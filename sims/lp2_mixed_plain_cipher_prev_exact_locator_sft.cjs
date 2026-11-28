'use strict';
/** Exact mixed plaintext/ciphertext predecessor GP29 row chart source locator. Agent49. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/control/latin-vulgate-gp-wholewords.txt"];
const run=function run(raw){
 const check=(x,m)=>{if(!x)throw Error(m)};
 const gp=JSON.parse(raw[0]),pages=gp.pages.filter(p=>p.page<56&&p.indices.length),C=Uint8Array.from(pages.flatMap(p=>p.indices)),N=C.length;
 check(N===12956&&pages.length===55,"original geometry");
 const idx=new Map(gp.runes.map((r,i)=>[r,i])),dollars=[],t=[];for(const c of raw[1]){if(idx.has(c))t.push(idx.get(c));else if(c==="$")dollars.push(t.length);}
 check(C.every((x,i)=>x===t[i]),"transcription mismatch");
 const starts=new Uint8Array(N),chapter=new Uint8Array(N);let n=0,p54;
 for(const p of pages){starts[n]=1;if(p.page===54)p54=n;n+=p.indices.length;}
 const cuts=[0,...dollars.filter(x=>x<N),p54,N];check(cuts.join()==="0,729,1874,3612,5506,6527,7960,9640,12648,12956","cuts");
 for(let k=0;k<9;k++)chapter.fill(k,cuts[k],cuts[k+1]);
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text,latin){const a=[];if(latin){for(const line of text.split(/\r?\n/)){const w=line.trim();if(!w||w.startsWith("#"))continue;for(const ch of w){const i="0123456789ABCDEFGHIJKLMNOPQRS".indexOf(ch);check(i>=0,"Latin encoding");a.push(i);}}}else for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));check(z,"English encoding");a.push(z.i);i+=z.s.length;}}}return Uint8Array.from(a);}
 const refs=raw.slice(2).map((s,i)=>encode(s,i===3));check(refs.map(a=>a.length).join()==="62492,217106,321327,204802","source lengths");
 const names=["Gibran","Shakespeare","Emerson","Latin Vulgate"];
 // Each event: cPrev and current ciphertext are fixed; previous/current plaintext come from candidate donor.
 // Oracle first runes and ciphertext repeats are granted, with both contexts retained.
 function events(cipher,lo,hi,priv,trainEnd=hi){
  const positions=[],rows=[],outputs=[];for(let i=lo+1;i<Math.min(hi,trainEnd);i++){
   if(starts[i]||(priv&&i===cuts[chapter[i]])||cipher[i]===cipher[i-1])continue;
   positions.push(i-lo);rows.push((priv?chapter[i]:0)*24389+cipher[i-1]*841);outputs.push(cipher[i]);
  }return {positions:Int32Array.from(positions),rows:Int32Array.from(rows),outputs:Uint8Array.from(outputs),count:positions.length};
 }
 function solver(e){
  const size=9*24389,fs=new Uint32Array(size),bs=new Uint32Array(size),f=new Uint8Array(size),b=new Uint8Array(size);let stamp=0;
  return function fits(tape,start){
   const id=++stamp;for(let j=0;j<e.count;j++){
    const i=start+e.positions[j],prev=tape[i-1],p=tape[i],c=e.outputs[j],r=e.rows[j]+29*prev,x=r+p,y=r+c;
    if((fs[x]===id&&f[x]!==c)||(bs[y]===id&&b[y]!==p))return j;
    fs[x]=id;f[x]=c;bs[y]=id;b[y]=p;
   }return e.count;
  };
 }
 function scan(e,n,sourceList=refs){
  const fits=solver(e);
  return sourceList.map((tape,k)=>{let hits=0,maxFailure=-1,examples=[],totalEvents=0;const windows=tape.length-n+1;
   for(let start=0;start<windows;start++){const v=fits(tape,start);totalEvents+=v+Number(v<e.count);if(v===e.count){hits++;if(examples.length<8)examples.push(start);}else maxFailure=Math.max(maxFailure,v);}
   return {name:names[k],windows,hits,examples,maxFailure,totalEvents};
  });
 }
 function naive(e,tape,start){const f=new Map,b=new Map;for(let j=0;j<e.count;j++){const i=start+e.positions[j],p=tape[i],c=e.outputs[j],r=e.rows[j]+29*tape[i-1],x=r+p,y=r+c;if(f.has(x)&&f.get(x)!==c||b.has(y)&&b.get(y)!==p)return false;f.set(x,c);b.set(y,p);}return true;}
 function rng(seed){return()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
 let regressions=0;const random=rng(0x49a341);
 for(let trial=0;trial<100;trial++){const c=Uint8Array.from({length:80},()=>random()%29),p=Uint8Array.from({length:100},()=>random()%29),e=events(c,0,80,false),fits=solver(e);for(let s=0;s<20;s++){check((fits(p,s)===e.count)===naive(e,p,s),"oracle mismatch");regressions++;}}
 // Plant a full arbitrary row table, seeded but never supplied to locator.
 // In each row the repeat output is reserved for rare NG, as in #3534 controls.
 function plant(source,start,priv,seed){
  const p=refs[source].slice(start,start+N),c=new Uint8Array(N),rnd=rng(seed),rows=priv?9*841:841;
  const maps=Array.from({length:rows},(_,r)=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rnd()%(i+1);[a[i],a[j]]=[a[j],a[i]];}const j=a.indexOf(Math.floor((r%841)/29));[a[21],a[j]]=[a[j],a[21]];return a;});
  for(let i=0;i<N;i++){if(starts[i]||(priv&&i===cuts[chapter[i]])){c[i]=(p[i]+7)%29;continue;}const row=(priv?chapter[i]*841:0)+c[i-1]*29+p[i-1];c[i]=maps[row][p[i]];check(maps[row].indexOf(c[i])===p[i],"inverse");}
  const e=events(c,0,N,priv,cuts[7]),full=events(c,0,N,priv),fit=solver(full);
  check(fit(refs[source],start)===full.count,"plant rejected");
  const result=scan(e,N);
  check(result[source].hits===1&&result[source].examples[0]===start&&result.reduce((s,x)=>s+x.hits,0)===1,"training failed to identify plant");
  // Oracle training plaintext learns partial inverse. On held text, use actual decoded prior P only;
  // stop at first unobserved inverse entry (no oracle continuation).
  const inv=new Int8Array(9*24389).fill(-1);
  for(let j=0;j<e.count;j++){const i=e.positions[j],key=e.rows[j]+29*p[i-1]+e.outputs[j];inv[key]=p[i];}
  let conditionalKnown=0,conditionalHeld=0,causalRunes=0,heldPages=0;
  for(let i=cuts[7];i<N;i++){if(starts[i]||(priv&&i===cuts[chapter[i]])||c[i]===c[i-1])continue;const key=(priv?chapter[i]*24389:0)+c[i-1]*841+p[i-1]*29+c[i];conditionalHeld++;if(inv[key]>=0){check(inv[key]===p[i],"held prediction");conditionalKnown++;}}
  for(let i=cuts[7];i<N;i++){if(!starts[i])continue;heldPages++;let prev=p[i];for(let j=i+1;j<N&&!starts[j]&&!(priv&&j===cuts[chapter[j]])&&c[j]!==c[j-1];j++){const key=(priv?chapter[j]*24389:0)+c[j-1]*841+prev*29+c[j],decoded=inv[key];if(decoded<0)break;check(decoded===p[j],"causal prediction");prev=decoded;causalRunes++;}}
  return {source:names[source],start,priv,seed,trainingEvents:e.count,fullEvents:full.count,training:result,conditionalKnown,conditionalHeld,causalRunes,heldPages};
 }
 const plants=[plant(0,18000,false,0x49aa1),plant(1,30000,true,0x49aa2)];
 const shared=events(C,0,N,false,cuts[7]),full=events(C,0,N,false),privateTrain=events(C,0,N,true,cuts[7]);
 const sharedResult=scan(shared,N),privateResult=scan(privateTrain,N);
 // Training failure excludes the full tape. If a start survives, explicitly check full compatibility.
 function validate(train,ev){const fit=solver(ev);return train.map((x,j)=>{if(x.hits===0)return{fullHits:0};if(x.hits>x.examples.length)return scan(ev,N)[j];return{fullHits:x.examples.filter(s=>fit(refs[j],s)===ev.count).length};});}
 const chapterResult=cuts.slice(0,-1).map((lo,k)=>{const hi=cuts[k+1],e=events(C,lo,hi,false);return {k,lo,hi,events:e.count,scan:scan(e,hi-lo)};});
 return {regressions,plants,original:{shared:{trainEvents:shared.count,fullEvents:full.count,scan:sharedResult,validation:validate(sharedResult,full)},private:{trainEvents:privateTrain.count,scan:privateResult,validation:validate(privateResult,events(C,0,N,true))},chapters:chapterResult}};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));}
