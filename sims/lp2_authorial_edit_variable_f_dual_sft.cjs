// Agent15: variable literal-F clock relaxed word-edit lower-bound certificate.
const fs=require('node:fs'),path=require('node:path');
function experiment(raw,windowIndex=0,weights=[[1,1,0],[2,1,0],[3,1,0],[4,1,0],[6,1,0],[8,1,0],[12,1,0],[16,1,0],[24,1,0],[32,1,0],[2,1,1],[4,1,1],[6,1,1],[8,1,1],[12,1,1],[16,1,1]]){
const g=JSON.parse(raw[0]),tok=new Map(g.translit.map((t,i)=>[t,i])),mod=x=>(x%29+29)%29;tok.set("ING",21);tok.set("IO",27);
function encodeWord(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");const a=[];while(w.length){for(let n=Math.min(3,w.length);n>0;n--){const x=tok.get(w.slice(0,n));if(x!==undefined){a.push(x);w=w.slice(n);break}if(n===1)throw Error(w)}}return a}
const original=g.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),N=original.length,Fmax=original.filter(x=>x===0).length,R=86,lagRate=104/2105;
const primes=[];for(let n=2;primes.length<N;n++){let yes=true;for(const p of primes){if(p*p>n)break;if(n%p===0){yes=false;break}}if(yes)primes.push(n)}
const shifts=primes.map(p=>mod(p-1));const enc=(w,i)=>w.map(x=>x===0?0:mod(x+shifts[i++]));
function prepare(words,Fmax){
 let off=0,prev=null;const frames=[];
 for(const w of words){const len=w.length,f=w.filter(x=>x===0).length,slots=Math.max(0,len-5),lim=Math.min(off,Fmax);const inside=new Uint8Array(lim+1),seam=new Uint8Array(lim+1),lag=new Uint8Array(lim+1);
 for(let j=0;j<=lim;j++){const c=enc(w,off-j);for(let k=1;k<c.length;k++){inside[j]+=Number(c[k]===c[k-1]);if(k>=5)lag[j]+=Number(c[k]===c[k-5]);}if(prev&&off-j>=0){const last=prev.at(-1);if(last===0)seam[j]=Number(c[0]===0);else if(off-j>0)seam[j]=Number(c[0]===mod(last+shifts[off-j-1]));}}
 frames.push({len,f,slots,lim,inside,seam,lag});off+=len;prev=w;
 }
 return frames;
}
function solve(frames,Fmax,we,wr,wl){
 const inf=1<<28;let A=new Int32Array(Fmax+1).fill(inf),B=new Int32Array(Fmax+1).fill(inf),C=new Int32Array(Fmax+1),D=new Int32Array(Fmax+1);const m=new Int32Array(Fmax+1),q0=new Int32Array(Fmax+1),q1=new Int32Array(Fmax+1);A[0]=0;
 for(const {len,f,slots,lim,inside,seam,lag} of frames){
 C.fill(inf);D.fill(inf);m.fill(inf);
 for(let j=0;j<=lim;j++){const a=A[j],b=B[j],v=Math.min(a,b);m[j]=v;if(v===inf)continue;if(j+f<=Fmax){const z=Math.min(a===inf?inf:a+wr*seam[j],b)+wr*inside[j]-wl*lag[j];if(z<C[j+f])C[j+f]=z}}
 const h=(len+1)>>1,base=we-wl*slots;let l0=0,r0=0,l1=0,r1=0;
 for(let k=0;k<=Math.min(Fmax,lim+len);k++){
 if(k<=lim&&m[k]!==inf){while(r0>l0&&m[q0[r0-1]]>=m[k])r0--;q0[r0++]=k}
 while(l0<r0&&q0[l0]<k-h)l0++;
 const j=k-h-1;if(j>=0&&j<=lim&&m[j]!==inf){const z=m[j]-2*wr*j;while(r1>l1&&m[q1[r1-1]]-2*wr*q1[r1-1]>=z)r1--;q1[r1++]=j}
 while(l1<r1&&q1[l1]<k-len)l1++;
 let v=inf;if(l0<r0)v=m[q0[l0]]+base;if(l1<r1)v=Math.min(v,m[q1[l1]]+base+wr*(2*(k-q1[l1])-len-1));D[k]=v;
 }
 [A,C]=[C,A];[B,D]=[D,B];
 }
 let min=inf;for(let i=0;i<=Fmax;i++)min=Math.min(min,A[i],B[i]);return min
}
const tiny=[[1,0],[2,2,1],[0,1,2],[1,3]];const ft=prepare(tiny,6);
function brute(frames,Fmax,we,wr,wl){let best=1<<28;function rec(i,j,p,s){if(j>Fmax)return;if(i===frames.length){best=Math.min(best,s);return}const {len,f,slots,inside,seam,lag}=frames[i];rec(i+1,j+f,0,s+wr*(inside[j]+(!p?seam[j]:0))-wl*lag[j]);for(let k=0;k<=len;k++)rec(i+1,j+k,1,s+we+wr*Math.max(0,2*k-len-1)-wl*slots)}rec(0,0,0,0);return best}
let checks=0;for(const we of [1,3,7])for(const wr of [1,2])for(const wl of [0,1,3]){if(solve(ft,6,we,wr,wl)!==brute(ft,6,we,wr,wl))throw Error("brute");checks++}
const donorSpecs=[["Gibran",raw[1],/\|Almustafa, the\{7\}/i],["Shakespeare",raw[2],/^First Citizen:/],["Emerson",raw[3],/There is one mind common to all individual men/i]];
const [name,s,re]=donorSpecs[Math.floor(windowIndex/3)],withinIndex=windowIndex%3;const idx=s.search(re);if(idx<0)throw Error(name);const end=s.indexOf("*** END",idx);const words=s.slice(idx,end<0?undefined:end).replace(/\{\d+\}/g,"").match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g).map(w=>encodeWord(w.replace(/['’]/g,"")));let total=0,left=0,count=0;
for(let right=0;right<words.length&&count<=withinIndex;right++){total+=words[right].length;while(total>N&&left<=right)total-=words[left++].length;if(total!==N)continue;if(count++===withinIndex){const selected=words.slice(left,right+1),frames=prepare(selected,Fmax),slots=frames.reduce((s,f)=>s+f.slots,0),L=Math.ceil(lagRate*slots);let startF=0,baseR=0,baseL=0;for(const f of frames){if(startF>Fmax)break;baseR+=f.inside[startF]+f.seam[startF];baseL+=f.lag[startF];startF+=f.f}
 const trials=[];for(const [we,wr,wl] of weights){const min=solve(frames,Fmax,we,wr,wl);trials.push({we,wr,wl,min,lower:Math.ceil((min-wr*R+wl*L)/we)})}
 const repeat=trials.filter(t=>t.wl===0).sort((a,b)=>b.lower-a.lower)[0],joint=trials.slice().sort((a,b)=>b.lower-a.lower)[0];return {N,Fmax,R,lagRate,checks,windowIndex,name,range:[left,right+1],groups:selected.length,baseF:startF,baseR,baseL,slots,targetLag:L,repeat,joint,trials}}
 left=right+1;total=0}
 throw Error("window")
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
if(require.main===module){const inputs=paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'));console.log(JSON.stringify(experiment(inputs,Number(process.argv[2]||0)),null,2));}
module.exports={experiment,paths};
