'use strict';
/** Agent49: exhaustive all-offset plaintext-checksum row-chart quote locator. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
const run=function run(raw,L=128,mode="prime",sourceSpec="all",controls=true){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29;
 const gp=JSON.parse(raw[0]),cipher=Uint8Array.from(gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices));
 check(cipher.length===12956,"original tape");
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const a=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));check(z,"English token");a.push(z.i);i+=z.s.length;}}}return Uint8Array.from(a);}
 const names=["Gibran","Shakespeare","Emerson","Crowley I","Crowley II","Crowley III","Blake"],refs=raw.slice(1).map(encode);
 check(refs.map(a=>a.length).join()==="62492,217106,321327,6958,7059,7484,18355","pinned source lengths");
 const hold=mode==="prime-F",weights=gp.prime.map((q,i)=>mode==="index"?i:hold&&i===0?0:q);
 function state(p){const s=new Uint8Array(p.length+1);for(let i=0;i<p.length;i++)s[i+1]=(s[i]+weights[p[i]])%29;return s;}
 function indexCipher(c,L){const eq=Array.from({length:L},()=>[]),zeros=[];for(let i=0;i<c.length;i++){if(c[i]===0)zeros.push(i);for(let lag=1;lag<L&&i+lag<c.length;lag++)if(c[i]===c[i+lag])eq[lag].push(i);}return {eq,zeros};}
 function locate(c,p,L,ix=indexCipher(c,L),target=null,collectAll=false){
  const cw=Math.max(0,c.length-L+1),pw=Math.max(0,p.length-L+1),st=state(p),next=new Int32Array(p.length),last=new Int32Array(841).fill(p.length);
  for(let i=p.length-1;i>=0;i--){if(hold&&p[i]===0){next[i]=p.length;continue;}const k=29*st[i]+p[i];next[i]=last[k];last[k]=i;}
  const aa=new Int32Array(L),bb=new Int32Array(L),fs=new Int32Array(841),bs=new Int32Array(841),f=new Uint8Array(841),b=new Uint8Array(841);
  let stamp=0,anchorCandidates=0,equalityPasses=0,seedHits=0,maxLength=0,unanchoredWindows=0,exactEvents=0,top=[],targetFound=null,minConstraints=Infinity,maxConstraints=0,sumConstraints=0;const all=collectAll?[]:null;
  function exact(cs,ds){
   const id=++stamp,n=Math.min(c.length-cs,p.length-ds);let j=0;
   for(;j<n;j++){const x=p[ds+j],y=c[cs+j],r=29*st[ds+j];if(hold&&x===0){if(y!==0)break;continue;}
    if(fs[r+x]===id&&f[r+x]!==y||bs[r+y]===id&&b[r+y]!==x)break;fs[r+x]=id;f[r+x]=y;bs[r+y]=id;b[r+y]=x;}
   exactEvents+=j+Number(j<n);return j;
  }
  function keep(cs,ds,n){
   seedHits++;if(n>maxLength)maxLength=n;if(target&&target.cs===cs&&target.ds===ds)targetFound=n;
   if(all)all.push([cs,ds,n]);
   if(top.length<20||n>=top[top.length-1].length){top.push({cipherStart:cs,donorStart:ds,length:n});top.sort((a,b)=>b.length-a.length||a.cipherStart-b.cipherStart||a.donorStart-b.donorStart);if(top.length>20)top.pop();}
  }
  function candidate(cs,ds,k,anchor){
   if(cs<0||cs>=cw)return;anchorCandidates++;
   for(let j=0;j<k;j++){if(j===anchor)continue;const x=c[cs+aa[j]];if(bb[j]<0?x!==0:x!==c[cs+bb[j]])return;}
   equalityPasses++;const n=exact(cs,ds);if(n>=L)keep(cs,ds,n);
  }
  for(let ds=0;ds<pw;ds++){
   let k=0,anchor=-1,best=Infinity,end=ds+L;
   for(let i=ds;i<end;i++){
    if(hold&&p[i]===0){aa[k]=i-ds;bb[k]=-1;if(ix.zeros.length<best){best=ix.zeros.length;anchor=k;}k++;}
    else if(next[i]<end){aa[k]=i-ds;bb[k]=next[i]-ds;const len=ix.eq[next[i]-i].length;if(len<best){best=len;anchor=k;}k++;}
   }
   minConstraints=Math.min(minConstraints,k);maxConstraints=Math.max(maxConstraints,k);sumConstraints+=k;
   if(anchor<0){unanchoredWindows++;for(let cs=0;cs<cw;cs++)candidate(cs,ds,k,-1);}
   else{const list=bb[anchor]<0?ix.zeros:ix.eq[bb[anchor]-aa[anchor]];for(const pos of list)candidate(pos-aa[anchor],ds,k,anchor);}
  }
  return {L,cipherWindows:cw,donorWindows:pw,alignments:cw*pw,anchorCandidates,equalityPasses,seedHits,maxLength,unanchoredWindows,exactEvents,minConstraints:pw?minConstraints:null,maxConstraints,meanConstraints:pw?sumConstraints/pw:null,top,targetFound,...(all?{all}:{})};
 }
 function brute(c,p,L){const st=state(p),out=[];for(let ds=0;ds+L<=p.length;ds++)for(let cs=0;cs+L<=c.length;cs++){const f=new Map,b=new Map,n=Math.min(c.length-cs,p.length-ds);let j=0;for(;j<n;j++){const x=p[ds+j],y=c[cs+j],r=29*st[ds+j];if(hold&&x===0){if(y!==0)break;continue;}if(f.has(r+x)&&f.get(r+x)!==y||b.has(r+y)&&b.get(r+y)!==x)break;f.set(r+x,y);b.set(r+y,x);}if(j>=L)out.push([cs,ds,j]);}return out;}
 function rng(seed){return()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
 const random=rng(0x49dd13);let regressions=0;
 if(controls)for(let j=0;j<40;j++){const c=Uint8Array.from({length:32},()=>random()%29),p=Uint8Array.from({length:41},()=>random()%29),l=5+j%9;
  const z=locate(c,p,l,indexCipher(c,l),null,true),truth=brute(c,p,l);check(JSON.stringify(z.all)===JSON.stringify(truth),"all-offset exact regression "+j);regressions+=z.alignments;}
 function plant(additive,seed){
  const random=rng(seed),quote=refs[1].slice(30000,31000),source=refs[1].slice(29600,31400),prefix=refs[0].slice(18000,18373),suffix=refs[2].slice(40000,41000);
  const p=Uint8Array.from([...prefix,...quote,...suffix]),iv=17,st=state(p),maps=Array.from({length:29},()=>{const a=Array.from({length:29},(_,i)=>i);if(additive){const d=random()%29;return a.map(x=>(x+d)%29);}for(let i=28;i>0;i--){const j=random()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;});
  const c=Uint8Array.from(p,(x,i)=>hold&&x===0?0:maps[(st[i]+iv)%29][x]),q0=prefix.length,d0=400;
  const found=locate(c,source,Math.min(L,128),indexCipher(c,Math.min(L,128)),{cs:q0,ds:d0});
  check(found.targetFound>=quote.length,"embedded quote not found");
  // The search supplies the correct alignment. Use its known plant quote
  // extent for the chart-learning boundary; don't claim blind boundary recovery.
  const ss=state(source),inv=new Int8Array(841).fill(-1),delta=new Int8Array(29).fill(-1);let known=0,compact=true;
  for(let j=0;j<quote.length;j++){const x=source[d0+j],y=c[q0+j],r=ss[d0+j];if(hold&&x===0)continue;if(inv[r*29+y]<0)known++;inv[r*29+y]=x;const d=mod(y-x);if(delta[r]<0)delta[r]=d;else if(delta[r]!==d)compact=false;}
  let causal=0,conditional=0,s=ss[d0+quote.length],gauge=mod(s-st[q0+quote.length]);
  if(!hold){for(let j=q0+quote.length;j<c.length;j++){const r=mod(st[j]+gauge),x=inv[r*29+c[j]];if(x>=0){check(x===p[j],"conditional inverse");conditional++;}}
   for(let j=q0+quote.length;j<c.length;j++){const x=compact&&delta[s]>=0?mod(c[j]-delta[s]):inv[s*29+c[j]];if(x<0)break;check(x===p[j],"causal inverse");causal++;s=(s+weights[x])%29;}}
  return {additive,seed,quoteLength:quote.length,cipherQuoteStart:q0,donorQuoteStart:d0,located:found.targetFound,longest:found.maxLength,top:found.top.slice(0,3),seedHits:found.seedHits,known,compact,conditionalKnown:hold?null:conditional,causal:hold?null:causal,holdLength:suffix.length};
 }
 const plants=controls?[plant(false,0x49dd01),plant(true,0x49dd02)]:[];
 const ix=indexCipher(cipher,L),selected=sourceSpec==="all"?refs.map((_,i)=>i):sourceSpec.split(",").map(Number);
 const original=selected.map(i=>{const r=locate(cipher,refs[i],L,ix);return {source:names[i],...r,top:r.top.map(x=>({...x,plainPreview:[...refs[i].slice(x.donorStart,x.donorStart+Math.min(100,x.length))].map(v=>gp.translit[v]).join(" ")}))};});
 return {L,mode,sourceSpec,weights,regressions,plants,original};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8')),Number(process.argv[2]||128),process.argv[3]||'prime',process.argv[4]||'all',process.argv[5]!=='no-controls'),null,2));}
