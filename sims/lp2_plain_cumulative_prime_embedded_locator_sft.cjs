'use strict';
/** Exact all-offset GP29 cumulative-plaintext row-permutation quote locator. */
const paths=require('./lp2_plain_cumulative_prime_rowchart_locator_sft.cjs').paths;
const run=function run(raw,sourceIDs=[0,1,2,3,4,5,6],mode="ordinary",L=128,witnessLimit=1000,captureTapes=false){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29;
 const gp=JSON.parse(raw[0]),idx=new Map(gp.runes.map((r,i)=>[r,i]));
 const C=Uint8Array.from(gp.pages.filter(p=>p.page<56).flatMap(p=>p.indices)),T=Array.from(raw[1]).filter(ch=>idx.has(ch)).map(ch=>idx.get(ch));
 check(C.length===12956&&T.length>=C.length&&C.every((x,i)=>x===T[i]),"canonical tape");
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(text){const a=[];for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3;}else if(w.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>w.startsWith(x.s,i));check(z,"token");a.push(z.i);i+=z.s.length;}}}return Uint8Array.from(a);}
 const native=raw[9]?JSON.parse(raw[9]).sections:[];
 const nativeTapes=native.map(x=>Uint8Array.from([...x.source_text].filter(ch=>idx.has(ch)).map(ch=>idx.get(ch))));
 const names=["Gibran","Shakespeare","Emerson","Crowley I","Crowley II","Crowley III","Blake",...native.map(x=>x.name)],lengths=[62492,217106,321327,6958,7059,7484,18355,...nativeTapes.map(x=>x.length)],hold=mode.startsWith("fhold"),W=gp.prime.map((q,i)=>hold&&i===0?0:q),H=32;check(Number.isInteger(L)&&L>=3&&L<=256,"fit length");
 const state=p=>{const s=new Uint8Array(p.length+1);for(let i=0;i<p.length;i++)s[i+1]=(s[i]+W[p[i]])%29;return s;};
 function oracle(c,p,s,a,b,l){const f=new Map(),r=new Map();for(let i=0;i<l;i++){const q=s[b+i]*29,x=p[b+i],y=c[a+i];if(hold&&x===0){if(y!==0)return i;continue;}if(f.has(q+x)&&f.get(q+x)!==y||r.has(q+y)&&r.get(q+y)!==x)return i;f.set(q+x,y);r.set(q+y,x);}return l;}
 function scan(c,p,l,stop=1000){
  const s=state(p),cn=c.length-l+1,pn=p.length-l+1;
  if(cn<=0||pn<=0)return {pairs:0,hits:0,diagonals:0,witnesses:[],checks:0,noAnchor:0};
  // For any repeated (state,plaintext) pair, ciphertext MUST repeat.
  // Enumerate all positions of each equality lag once. Only exact
  // necessary constraints are used; no score, sampling or shortlist.
  const eq=Array.from({length:l},(_,d)=>{const a=[];if(d)for(let j=0;j+d<c.length;j++)if(c[j]===c[j+d])a.push(j);return Int32Array.from(a);});
  const last=new Int16Array(841),stamp=new Int32Array(841),fs=new Int32Array(841),bs=new Int32Array(841),f=new Uint8Array(841),b=new Uint8Array(841);
  const A=new Int16Array(8),B=new Int16Array(8),F=new Int16Array(l);
  let epoch=0,checks=0,hits=0,anchors=0,noAnchor=0,anchorCandidates=0,secondarySurvivors=0,maxRun=0,maxWitness=null,bestExact=null;
  const ds=new Map(),witnesses=[];
  function verify(a,z){checks++;const id=++epoch;let i=0;for(;i<l;i++){const q=s[z+i]*29,x=p[z+i],y=c[a+i];if(hold&&x===0){if(y!==0)return;continue;}if(fs[q+x]===id&&f[q+x]!==y||bs[q+y]===id&&b[q+y]!==x)return;fs[q+x]=id;f[q+x]=y;bs[q+y]=id;b[q+y]=x;}
   hits++;const extent=oracle(c,p,s,a,z,Math.min(c.length-a,p.length-z));if(!bestExact||extent>bestExact.length)bestExact={target:a,donor:z,length:extent};const diagonal=z-a,prev=ds.get(diagonal);if(!prev||a>prev.last+1)ds.set(diagonal,{first:a,last:a,length:1});else{prev.last=a;prev.length++;}
   const d=ds.get(diagonal);if(d.length>maxRun){maxRun=d.length;maxWitness={target:d.first,donor:d.first+diagonal,run:d.length,unionLength:l+d.length-1};}
   if(witnesses.length<stop)witnesses.push([a,z]);}
  for(let z=0;z<pn;z++){
   let n=0,nf=0,best=-1,rare=Infinity;const id=z+1;
   for(let j=0;j<l;j++){
    if(hold&&p[z+j]===0){F[nf++]=j;continue;}
    if(n===8)continue;
    const k=s[z+j]*29+p[z+j];
    if(stamp[k]===id){const i=last[k],count=eq[j-i].length;A[n]=i;B[n]=j;if(count<rare){rare=count;best=n;}n++;}
    stamp[k]=id;last[k]=j;
   }
   if(best<0){noAnchor++;for(let a=0;a<cn;a++)verify(a,z);continue;}
   anchors++;const i=A[best],d=B[best]-i,list=eq[d];
   for(let k=0;k<list.length;k++){const a=list[k]-i;if(a<0||a>=cn)continue;anchorCandidates++;let ok=true;for(let t=0;t<nf;t++)if(c[a+F[t]]!==0){ok=false;break;}if(!ok)continue;for(let t=0;t<n;t++)if(t!==best&&c[a+A[t]]!==c[a+B[t]]){ok=false;break;}if(ok){secondarySurvivors++;verify(a,z);}}
  }
  // A sequence of individually compatible overlapping windows need not
  // admit ONE common chart. Verify the union separately.
  let unionCompatible=null;if(maxWitness)unionCompatible=oracle(c,p,s,maxWitness.target,maxWitness.donor,maxWitness.unionLength);
  return {pairs:cn*pn,hits,diagonals:ds.size,anchors,noAnchor,anchorCandidates,secondarySurvivors,checks,maxRun,maxWitness,unionCompatible,bestExact,witnesses};
 }
 function rng(seed){return()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
 const rand=rng(0x49c1ce);let regressions=0;
 for(let t=0;t<160;t++){const c=Uint8Array.from({length:38},()=>rand()%29),p=Uint8Array.from({length:35},()=>rand()%29),s=state(p),l=3+t%21,got=scan(c,p,l,10000);const truth=[];for(let a=0;a+l<=c.length;a++)for(let b=0;b+l<=p.length;b++){if(oracle(c,p,s,a,b,l)===l)truth.push(a+","+b);regressions++;}
 check(got.hits===truth.length&&got.witnesses.map(x=>x.join()).sort().join(";")===truth.sort().join(";"),"exhaustive index comparison");}
 const out=[];let finalCipher=null;
 for(const k of sourceIDs){const p=k<7?encode(raw[2+k]):nativeTapes[k-7];check(p.length===lengths[k],"source length "+names[k]);const c=C.slice();let planted=null;
  if(mode.endsWith("plant")){const target=4011,donor=18000,n=256;check(k===0,"plant Gibran only");const q=p.slice(donor,donor+n),s=state(q),r=rng(0x49c0fe),maps=Array.from({length:29},()=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=r()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;});for(let i=0;i<n;i++)c[target+i]=hold&&q[i]===0?0:maps[s[i]][q[i]];planted={target,donor,n};if(mode.includes("pair-plant")){const target2=8000,donor2=42000,q2=p.slice(donor2,donor2+n),s2=state(q2),rotation=11;for(let i=0;i<n;i++)c[target2+i]=hold&&q2[i]===0?0:maps[(s2[i]+rotation)%29][q2[i]];planted.second={target:target2,donor:donor2,n,rotation};}}
  if(mode.endsWith("shuffle")){const r=rng(0x49d0ce);for(let i=c.length-1;i>0;i--){const j=r()%(i+1);[c[i],c[j]]=[c[j],c[i]];}}
  finalCipher=c;const result=scan(c,p,L,witnessLimit);if(planted){const full=oracle(c,p,state(p),planted.target,planted.donor,planted.n);check(full===planted.n&&result.maxRun>=planted.n-L+1&&result.bestExact.length>=planted.n,"embedded quote control");if(planted.second){const q=planted.second;check(oracle(c,p,state(p),q.target,q.donor,q.n)===q.n,"second quote control");}}
  // Fit only first L symbols of each recorded hit; check next H
  // against unchanged partial chart, distinguishing extension feasibility
  // from actually predicted symbols, and causal inversion from state oracle.
  const s=state(p),extensions=[];for(const [a,b] of result.witnesses){if(a+L+H>c.length||b+L+H>p.length)continue;const inv=new Int8Array(841).fill(-1);for(let j=0;j<L;j++)if(!hold||p[b+j]!==0)inv[s[b+j]*29+c[a+j]]=p[b+j];let conditional=0,wrong=0,causal=0,cur=s[b+L];
   for(let j=L;j<L+H;j++){if(hold&&c[a+j]===0)continue;const x=inv[s[b+j]*29+c[a+j]];if(x>=0){conditional++;if(x!==p[b+j])wrong++;}}
   for(let j=L;j<L+H;j++){if(hold&&c[a+j]===0)break;const x=inv[cur*29+c[a+j]];if(x<0||x!==p[b+j])break;causal++;cur=(cur+W[x])%29;}
   extensions.push({target:a,donor:b,compatible:oracle(c,p,s,a,b,L+H)-L,conditional,wrong,causal});}
  out.push({source:names[k],length:p.length,planted,...result,extensions,...(captureTapes?{tape:p}:{})});
 }
 return {mode,fit:L,hold:H,regressions,output:out,...(captureTapes?{cipher:finalCipher,weights:W}:{})};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const ids=process.argv[2]?process.argv[2].split(',').map(Number):[0,1,2,3,4,5,6];console.log(JSON.stringify(run(paths.map((p,i)=>i<2||i===9&&ids.some(k=>k>=7)||i<9&&ids.includes(i-2)?fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'):null),ids,process.argv[3]||'ordinary',Number(process.argv[4]||128)),null,2));}
