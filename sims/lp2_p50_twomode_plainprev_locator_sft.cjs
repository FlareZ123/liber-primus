'use strict';
// Agent16: exact plaintext-predecessor partial-injection gate, fixed p50 mask.
function experiment(raw,opt={}){
const [corpus,grid,...books]=raw;
const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
const C=pages.flatMap(p=>p.indices),mask=grid.pages.flatMap(p=>p.tokens.map(t=>+(t[0]==='0')));
if(C.length!==12956||pages.length!==55||mask.length!==256||mask.reduce((a,b)=>a+b,0)!==60)throw Error('source dimensions');
const repeat=C.slice(1).reduce((a,c,i)=>a+(c===C[i]),0),maskHits=C.slice(1).reduce((a,c,i)=>a+(c===C[i]&&mask[i%256]),0);
if(repeat!==86||maskHits!==33)throw Error('mask phase');
const names=['Gibran','Shakespeare','Emerson','Latin'];
const tokens=corpus.translit.map((s,i)=>({s,i})).sort((x,y)=>y.s.length-x.s.length);
function native(s){let out=[];for(const w of s.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith('ING',i)){out.push(21);i+=3;}else if(w.startsWith('IO',i)){out.push(27);i+=2;}else {let t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w.slice(i));out.push(t.i);i+=t.s.length;}}}return Uint8Array.from(out);}
const D=books.map((b,j)=>j!==3?native(b):Uint8Array.from(b.split(/\r?\n/).filter(s=>s.trim()&&!s.trim().startsWith('#')).join('').replace(/\s/g,'').split('').map(c=>'0123456789ABCDEFGHIJKLMNOPQRS'.indexOf(c))));
if(D.some((d,j)=>d.length!==[62492,217106,321327,204802][j]||d.some(x=>x>28)))throw Error('donor registration');
let seed=0x3543a91;
function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const rival=shuffle(mask.slice());

const M=29,K=58*M,ALL=(1<<29)-1;
function scan(c,m,start,exempt,fit=c.length){
 const N=c.length,fs=new Uint32Array(K),bs=new Uint32Array(K),f=new Uint8Array(K),b=new Uint8Array(K);
 const pos=[];for(let i=1;i<fit;i++)if(!exempt||c[i]!==c[i-1])pos.push(i);
 const mode=pos.map(i=>m[(start+i-1)%256]*29);
 let stamp=0;
 return D.map((d,book)=>{
  let tests=Math.max(0,d.length-N+1),survive=0,maxChecked=0,examples=[];
  for(let off=0;off<tests;off++){
   ++stamp;let j=0;
   for(;j<pos.length;j++){
    const i=pos[j],base=29*(mode[j]+d[off+i-1]),p=d[off+i],y=c[i],a=base+p,z=base+y;
    if((fs[a]===stamp&&f[a]!==y)||(bs[z]===stamp&&b[z]!==p))break;
    fs[a]=bs[z]=stamp;f[a]=y;b[z]=p;
   }
   maxChecked=Math.max(maxChecked,j);
   if(j===pos.length){survive++;if(examples.length<20)examples.push(off);}
  }
  return {book:names[book],tests,survive,maxChecked,examples};
 });
}
// Freeze partial charts on the known prefix. At an unseen row/output, each unused
// input is admissible locally. Propagate exact reachable state domains for the
// relaxed time-varying completion (a superset of stationary completions).
// Singleton domains therefore certify true plaintext, without any held oracle.
function decodeDomains(c,m,fit,p){
 const b=Array.from({length:58},()=>Array(29).fill(-1));
 for(let i=1;i<fit;i++){let r=29*m[(i-1)%256]+p[i-1];b[r][c[i]]=p[i];}
 const used=b.map(row=>row.reduce((v,x)=>x<0?v:v|(1<<x),0));
 let state=1<<p[fit-1],certified=0,correct=0,firstAmbiguous=null,maxAmbiguousRun=0,run=0,domainSum=0;
 const popcount=x=>{let n=0;for(;x;x&=x-1)n++;return n;};
 const domains=[],trueContained=[];
 for(let i=fit;i<c.length;i++){
  let next=0;
  for(let x=0;x<29;x++)if(state&(1<<x)){
   let r=29*m[(i-1)%256]+x,v=b[r][c[i]];
   next|=v>=0?1<<v:ALL^used[r];
  }
  if(!next||!(next&(1<<p[i])))throw Error('true completion lost');
  const n=popcount(next);domainSum+=n;domains.push(n);trueContained.push(1);
  if(n===1){certified++;correct+=next===(1<<p[i]);run=0;}
  else{if(firstAmbiguous===null)firstAmbiguous=i;maxAmbiguousRun=Math.max(maxAmbiguousRun,++run);}
  state=next;
 }
 // Construct independent full stationary completions of the learned charts:
 // every decoded suffix re-encrypts exactly. Differences are actual ambiguity
 // witnesses, not just the domain relaxation.
 const seen=Array.from({length:c.length-fit},()=>0),accuracies=[];
 for(let trial=0;trial<32;trial++){
  const inv=b.map((row,r)=>{
   const missing=shuffle(Array.from({length:29},(_,x)=>x).filter(x=>!(used[r]&(1<<x))));
   let k=0;return row.map(x=>x>=0?x:missing[k++]);
  });
  let prev=p[fit-1],hits=0;
  for(let i=fit;i<c.length;i++){
   const row=inv[29*m[(i-1)%256]+prev],x=row[c[i]];
   if(row.indexOf(x)!==c[i])throw Error('replay');
   seen[i-fit]|=1<<x;hits+=x===p[i];prev=x;
  }
  accuracies.push(hits);
 }
 return {directEntries:b.reduce((s,row)=>s+row.filter(x=>x>=0).length,0),possibleEntries:K,held:c.length-fit,certified,correct,firstAmbiguous,maxAmbiguousRun,meanDomain:domainSum/domains.length,stationaryWitnessAmbiguous:seen.filter(x=>popcount(x)>1).length,completionHits:[Math.min(...accuracies),Math.max(...accuracies)],sampleCompletions:32};
}
function plant(book,off,m){
 const p=D[book].slice(off,off+C.length),S=Array.from({length:58},()=>shuffle(Array.from({length:29},(_,i)=>i)));
 const c=[p[0]];for(let i=1;i<p.length;i++)c.push(S[29*m[(i-1)%256]+p[i-1]][p[i]]);
 const fit=Math.floor(c.length*.75);
 const correctMask=scan(c,m,0,false,fit),wrongMask=scan(c,m===mask?rival:mask,0,false,fit);
 return {book:names[book],off,fit,correctMask,wrongMask,domains:decodeDomains(c,m,fit,p),repeat:c.slice(1).reduce((s,x,i)=>s+(x===c[i]),0)};
}
if(opt.mode==='controls')return {mode:'controls',seed:'3543a91',plants:[plant(0,18000,mask),plant(2,40000,rival)]};
if(opt.mode==='pages'){
 let offset=0,results=[];
 for(const p of pages){if(p.page>=opt.lo&&p.page<opt.hi)results.push({page:p.page,length:p.indices.length,results:scan(p.indices,mask,offset,true)});offset+=p.indices.length;}
 return {mode:'pages',range:[opt.lo,opt.hi],results};
}
return {mode:'original',repeat,maskHits,strict:scan(C,mask,0,false),exempt:scan(C,mask,0,true),rival:scan(C,rival,0,true)};
}
module.exports={experiment};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
 const load=p=>fs.readFileSync(path.join(root,p),'utf8');
 const files=['resources/liber-primus/lp2-corpus.json','resources/liber-primus/lp2-grid-256.json','resources/control/gibran_prophet_58585.txt','resources/control/shakespeare_first300k.txt','resources/control/emerson_essays_2944.txt','resources/control/latin-vulgate-gp-wholewords.txt'];
 console.log(JSON.stringify(experiment(files.map((p,i)=>i<2?JSON.parse(load(p)):load(p)),JSON.parse(process.argv[2]||'{}')),null,2));
}
