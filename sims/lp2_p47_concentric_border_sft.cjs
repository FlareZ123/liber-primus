"use strict";
// Concentric rectangular shell gate for the conditional p47[38,212) state rectangle.
const mod=x=>(x%29+29)%29, abs=x=>Math.min(mod(x),29-mod(x));
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const check=(v,m)=>{if(!v)throw Error(m)};
const inv=x=>Array.from({length:28},(_,i)=>i+1).find(y=>mod(x*y)===1);
const rings=[[],[],[]];
for(let i=0;i<87;i++){const r=Math.floor(i/6),c=i%6;const d=Math.min(r,28-r,c,5-c);rings[d].push([i,173-i]);}
check(eq(rings.map(x=>x.length),[33,29,25]),"geometry");
/** @param {number[]} tape @param {1|-1} dir */
function decode(tape,dir){
 const out=tape.slice(),a=dir===1?22:20,b=dir===1?25:1;
 for(const [depth,ring] of rings.entries())for(const [i,j] of ring){
 let x=tape[i],y=tape[j];for(let k=0;k<=depth;k++)[x,y]=[mod(a*x+b*y),mod(b*x+a*y)];out[i]=x;out[j]=y;}
 return out;
}
function encode(s,translit){
 const alpha=translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),out=[];
 for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
 for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const t=alpha.find(x=>w.startsWith(x.s,i));check(t,"unrecognized word "+w);out.push(t.i);i+=t.s.length;}}}
 return out;
}
const perms=Array.from({length:14},(_,i)=>Array.from({length:15},(_,j)=>abs((i+1)*j)));
function hist(t,off,ring,h){h.fill(0);for(const [i,j] of ring)h[abs(t[off+i]-t[off+j])]++;return h;}
function key(h){return Array.from(h).join(",");}
function scaledKeys(h){return new Set(perms.map(p=>{const a=new Uint8Array(15);for(let i=0;i<15;i++)a[p[i]]=h[i];return key(a);}));}
function scan(t,target){
 const H=rings.map(r=>hist(target,0,r,new Uint8Array(15))), keys=H.map(scaledKeys),order=[0,1,2].sort((a,b)=>keys[a].size-keys[b].size);
 const h=new Uint8Array(15),pass=[0,0,0],all=[];
 for(let off=0;off+174<=t.length;off++){
  let ok=true;
  for(const d of order){if(!keys[d].has(key(hist(t,off,rings[d],h)))){ok=false;break;}pass[d]++;}
  if(ok)all.push(off);
 }
 return {windows:Math.max(0,t.length-173),order,pass,all};
}
/** All candidate ring scales, arbitrary pair permutation and independent shifts/flips. */
function witness(p,c){
 const out=Array(174),recovered=Array(174),scales=[];
 for(const ring of rings){
 let found=false;
 for(let k=1;k<=14&&!found;k++){
  const pools=Array.from({length:15},()=>[]);
  for(const [i,j] of ring)pools[abs(k*(p[i]-p[j]))].push([i,j]);
  const pairs=ring.map(([i,j])=>({i,j,src:pools[abs(c[i]-c[j])].pop()}));
  if(pairs.some(o=>!o.src))continue;
  scales.push(k);found=true;
  for(const {i,j,src} of pairs){let [a,b]=src;if(mod(k*(p[a]-p[b]))!==mod(c[i]-c[j]))[a,b]=[b,a];
   const z=mod(c[i]-k*p[a]);out[i]=mod(k*p[a]+z);out[j]=mod(k*p[b]+z);
   recovered[a]=mod(inv(k)*(c[i]-z));recovered[b]=mod(inv(k)*(c[j]-z));}
 }
 if(!found)return null;
 }
 check(eq(out,c)&&eq(recovered,p),"witness replay");return scales;
}
function plant(p,seed){
 const out=Array(174);
 for(const [d,ring] of rings.entries())for(const [n,[i,j]] of ring.entries()){
 let [a,b]=ring[(n+seed+d)%ring.length];if((n+seed)%2)[a,b]=[b,a];
 const k=2+seed+d*3,z=mod(n*7+seed);out[i]=mod(k*p[a]+z);out[j]=mod(k*p[b]+z);}
 return out;
}
function experiment(texts){
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]),ri=new Map(corpus.runes.map((s,i)=>[s,i]));
 const target=corpus.pages.find(x=>x.page===47).indices.slice(38,212);
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((t,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(t,corpus.translit)]).concat(solved);
 const cnt=new Float64Array(841).fill(.5),n=new Float64Array(29).fill(14.5);
 for(const [,d] of solved)for(let i=1;i<d.length;i++){cnt[29*d[i-1]+d[i]]++;n[d[i-1]]++;}
 const log=cnt.map((v,i)=>Math.log(v/n[Math.floor(i/29)]));
 const score=t=>t.slice(1).reduce((s,x,i)=>s+log[29*t[i]+x],0)/(t.length-1);
 const direct=[1,-1].map(dir=>{const p=decode(target,dir);check(eq(decode(p,-dir),target),"direct replay");return {dir,score:score(p),render:p.map(x=>corpus.translit[x]).join(""),plaintext:p};});
 const byDonor=donors.map(([name,t])=>{const s=scan(t,target);for(const off of s.all)check(witness(t.slice(off,off+174),target),"native witness");return {name,...s};});
 const controls=solved.filter(([,d])=>d.length>=174).slice(0,3).map(([name,d],seed)=>{
  const p=d.slice(0,174),c=plant(p,seed),gate=scan(p,c),scales=witness(p,c);check(gate.all.includes(0)&&scales,"plant recovery");
  for(const dir of [1,-1])check(eq(decode(decode(p,dir),-dir),p),"direct plant");
  return {name,scales,score:score(p),exact:true};});
 return {ringSizes:rings.map(x=>x.length),direct,byDonor,controls,windows:byDonor.reduce((s,x)=>s+x.windows,0),matches:byDonor.reduce((s,x)=>s+x.all.length,0)};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
