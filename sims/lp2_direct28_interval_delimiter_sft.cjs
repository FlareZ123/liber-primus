'use strict';
// #3603 direct base28 exact rational arithmetic interval and explicit equality delimiter.
const fs=require('node:fs');
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
function experiment(raw){
 const A=(v,m)=>{if(!v)throw Error(m)},gp=JSON.parse(raw[0]),native=JSON.parse(raw[1]),I=new Map(gp.runes.map((x,i)=>[x,i]));
 const nativeTape=s=>[...s].filter(x=>I.has(x)).map(x=>I.get(x));
 const ns=native.sections.map(s=>({name:s.name,tape:nativeTape(s.source_text),clauses:s.source_text.split(/[⁘⁜]/u).map(nativeTape).filter(x=>x.length)}));
 const original=gp.pages.slice(0,56).flatMap(p=>p.indices),eq=[];for(let i=1;i<original.length;i++)if(original[i]===original[i-1])eq.push(i);
 const lens=[eq[0]-1,...eq.slice(1).map((p,i)=>p-eq[i]-1),original.length-1-eq.at(-1)];
 A(original.length===12956&&eq.length===86&&lens.reduce((a,b)=>a+b,0)===12869,"original support");
 const model=tapes=>{const f=Array(30).fill(1);for(const t of tapes){for(const x of t)f[x]++;f[29]++;}const cum=[0n];for(const x of f)cum.push(cum.at(-1)+BigInt(x));return {f,cum,T:cum.at(-1)}};
 const ceil=(a,b)=>(a+b-1n)/b;
 function interval(t,M){let L=0n,H=1n,D=1n;for(const x of [...t,29]){const w=H-L,h=L*M.T;L=h+w*M.cum[x];H=h+w*M.cum[x+1];D*=M.T;}return {L,H,D}}
 function canonical(z){const {L,H,D}=z;let b=1n,l=0;while(b*(H-L)<D){b*=28n;l++}for(;;){const q=ceil(L*b,D);if((q+1n)*D<=H*b){let n=q,a=Array(l);for(let i=l-1;i>=0;i--){a[i]=Number(n%28n);n/=28n}A(n===0n,"digit overflow");return a;}b*=28n;l++;}}
 const encode=(t,M)=>canonical(interval(t,M));
 function decode(d,M){let q=0n,b=1n;for(const x of d){if(!Number.isInteger(x)||x<0||x>=28)return null;q=q*28n+BigInt(x);b*=28n;}const mid=2n*q+1n,md=2n*b;let L=0n,H=1n,D=1n,plain=[];
  for(;;){const w=H-L,num=(mid*D-L*md)*M.T,den=w*md;if(num<0n||num>=den*M.T)return null;const c=num/den;let x=0;while(x<30&&c>=M.cum[x+1])x++;if(x===30)return null;
   const h=L*M.T;L=h+w*M.cum[x];H=h+w*M.cum[x+1];D*=M.T;
   if(q*D<L*b||(q+1n)*D>H*b)return null;
   if(x===29)return encode(plain,M).join()===d.join()?plain:null;
   plain.push(x);
  }
 }
 function send(blocks,M,seed=0){let p=seed,out=[p];for(let i=0;i<blocks.length;i++){for(const d of encode(blocks[i],M)){p=d<p?d:d+1;out.push(p)}if(i+1<blocks.length)out.push(p);}return out}
 function receive(C,M){if(!C.length)return null;let p=C[0],d=[],blocks=[];for(const x of C.slice(1)){if(x===p){const t=decode(d,M);if(t===null)return null;blocks.push(t);d=[];}else d.push(x<p?x:x-1);p=x;}const t=decode(d,M);if(t===null)return null;blocks.push(t);return blocks;}
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const all=model(ns.map(s=>s.tape)),ex=[];
 for(let a=-1;a<29;a++){const t=a<0?[]:[a];ex.push(t);if(a>=0)for(let b=0;b<29;b++)ex.push([a,b]);}
 const seen=new Set();for(const t of ex){const d=encode(t,all);A(!seen.has(d.join()),"collision");seen.add(d.join());A(same(decode(d,all),t),"exhaustive decode");A(decode([...d,0],all)===null,"noncanonical extension");}
 const plants=ns.map((s,i)=>{const M=model(ns.filter((_,j)=>i!==j).map(s=>s.tape));A(same(s.clauses.flat(),s.tape),"clause split");const run=blocks=>{const C=send(blocks,M,17),R=receive(C,M);A(same(R,blocks),"plant roundtrip");let eq=0;for(let i=1;i<C.length;i++)eq+=+(C[i]===C[i-1]);A(eq===blocks.length-1,"event grammar");return {runes:C.length,repeat:blocks.length-1,digits:C.length-blocks.length,blockDigits:blocks.map(t=>encode(t,M).length)}};return {name:s.name,plain:s.tape.length,section:run([s.tape]),clauses:run(s.clauses)}});
 // Certified 1/1000 upper bounds on information in base28 digits.
 const S=1000n;
 function upperWeight(f,T){const ft=BigInt(f)**S,tt=T**S;let k=Math.ceil(1000*Math.log(Number(T)/f)/Math.log(28));while(28n**BigInt(k)*ft<tt)k++;while(k>0&&28n**BigInt(k-1)*ft>=tt)k--;A(28n**BigInt(k)*ft>=tt&&(k===0||28n**BigInt(k-1)*ft<tt),"exact quantization");return k}
 const W=all.f.map(f=>upperWeight(f,all.T)),B=lens.length,D=lens.reduce((a,b)=>a+b,0),N=original.length;
 // Each minimal cylinder length is strictly less than information + 2.
 // Consequently sum weights must reach this necessary integer threshold.
 const threshold=(D-2*B)*1000-B*W[29];
 function scan(t){let s=0,max=-1,arg=-1,pass=0,minLen=Infinity,minStart=-1,sw=0,left=0;
  for(let i=0;i<t.length;i++){const v=W[t[i]];s+=v;if(i>=N)s-=W[t[i-N]];if(i>=N-1){if(s>max){max=s;arg=i-N+1}if(s>=threshold)pass++;}
   sw+=v;while(left<=i&&sw>=threshold){if(i-left+1<minLen){minLen=i-left+1;minStart=left}sw-=W[t[left++]];}}
  return {runes:t.length,windows:Math.max(0,t.length-N+1),maxUpperWeight:max,maxWindowStart:arg,passingNecessaryBound:pass,maxDigitsUpper:Math.floor((max+B*W[29])/1000)+2*B,minNecessaryPlainLength:Number.isFinite(minLen)?minLen:null,minStart};
 }
 const starts=[/\|Almustafa, the\{7\}/i,/^First Citizen:/,/There is one mind common to all individual men/i],names=["Gibran","Shakespeare","Emerson"];
 const donors=[];
 for(let i=0;i<3;i++){const s=raw[i+2],start=s.search(starts[i]);A(start>=0,"body start");const end=s.indexOf("*** END",start);const words=s.slice(start,end<0?undefined:end).replace(/\{\d+\}/g,"").match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g).map(w=>w.replace(/['’]/g,"").toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S"));
  for(const style of ["native","chart"]){const m=new Map(gp.translit.map((x,i)=>[x,i]));if(style==="native"){m.set("ING",21);m.set("IO",27)}const cache=new Map(),t=[];for(const w of words){if(!cache.has(w)){const a=[];for(let j=0;j<w.length;){let k=Math.min(3,w.length-j);while(k&&!m.has(w.slice(j,j+k)))k--;A(k>0,"GP spelling");a.push(m.get(w.slice(j,j+k)));j+=k;}cache.set(w,a)}t.push(...cache.get(w));}donors.push({name:names[i],style,...scan(t)});}
 }
 return {original:{n:N,B,D,repeat:eq.length,minBlockDigits:Math.min(...lens),maxBlockDigits:Math.max(...lens),lastBlockDigits:lens.at(-1)},model:{counts:all.f,total:Number(all.T),upperWeightsMilliBase28:W},exhaustiveUnique:ex.length,canonicalExtensionRejects:ex.length,plants,threshold,donors};
}
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,'utf8'))),null,2));
