'use strict';
// Exact GP29 permutation-capacity gate on the original repeat-triggered age clock.
// Agent4, 29 Nov 2026. The reset hypothesis is exploratory; controls hold the
// source geometry fixed and do not claim to generate its repeat statistics.
function ageGate(corpus,grid,donorTexts){
 const gp=corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices), table=grid.bytes;
 const ev=gp.flatMap((v,i)=>i+1<gp.length&&v===gp[i+1]?[i]:[]);
 if(gp.length!==12956||ev.length!==86||table.length!==256)throw Error("source dimensions");
 const n=gp.length,ages=new Int32Array(n),previous=new Int32Array(n).fill(-1);
 let k=0,a=0,b=-1;
 for(let i=0;i<n;i++){if(k<ev.length&&i===ev[k]+2){a=0;b=ev[k++]}ages[i]=a++;previous[i]=b}
 const mod=x=>((x%29)+29)%29;
 const symbols=corpus.translit.map((v,i)=>[v,i]).sort((a,b)=>b[0].length-a[0].length);
 function toGP(s){const arr=[];for(const word of s.toUpperCase().match(/[A-Z]+/g)||[]){const w=word.replace(/ING/g,"NG").replace(/IO/g,"IA").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let i=0;i<w.length;){const m=symbols.find(([x])=>w.startsWith(x,i));if(!m){i++;continue}arr.push(m[1]);i+=m[0].length}}return arr}
 const donors=donorTexts.map(toGP);
 const modes={
   shared:i=>0,
   eventH:i=>previous[i]<0?2:+(table[previous[i]&255]<60),
   eventL:i=>previous[i]<0?2:+(table[previous[i]&255]%60<30),
   eventHL:i=>previous[i]<0?4:2*(table[previous[i]&255]<60)+(table[previous[i]&255]%60<30),
   currentH:i=>+(table[i&255]<60),
   currentHL:i=>2*(table[i&255]<60)+(table[i&255]%60<30),
   eventHighDigit:i=>previous[i]<0?5:Math.floor(table[previous[i]&255]/60),
   eventLowDigit:i=>previous[i]<0?60:table[previous[i]&255]%60
 };
 function analyze(tape,mode){
  const groups=new Map();
  for(let i=0;i<n;i++){const m=mode(i),key=`${ages[i]},${m}`;if(!groups.has(key))groups.set(key,{age:ages[i],mode:m,n:0,hist:Array(29).fill(0)});const g=groups.get(key);g.n++;g.hist[tape[i]]++}
  const arr=[...groups.values()];let rare=0,add=0,top2=0,top4=0,affine=Array(29).fill(0);
  for(const g of arr){const h=g.hist,s=h.slice().sort((a,b)=>a-b);rare+=s[0]+s[1];top2+=s[28]+s[27];top4+=s.slice(-4).reduce((a,b)=>a+b,0);for(let m=1;m<29;m++){let min=Infinity;for(let x=0;x<29;x++)min=Math.min(min,h[x]+h[mod(x+10*m)]);affine[m]+=min;}add+=Math.min(...h.map((v,x)=>v+h[mod(x+10)]))}
  const bad=arr.filter(g=>g.hist.filter(x=>x>0).length>27);
  return {groupCount:arr.length,rareMin:rare,addRareMin:add,globalAffineRareMin:Math.min(...affine.slice(1)),top2,top4,over27:bad.length,full29:bad.filter(g=>g.hist.every(Boolean)).length,firstWitness:bad.slice(0,3).map(g=>({age:g.age,mode:g.mode,n:g.n,unique:g.hist.filter(x=>x>0).length})),affineRareByMultiplier:affine.slice(1)}
 }
 const original=Object.fromEntries(Object.entries(modes).map(([name,mode])=>[name,analyze(gp,mode)]));
 // Every contiguous donor window, not a selected sample. This is an exact
 // length-matched rare-pair register and does not require native word boundaries.
 const native=donors.map((d,i)=>{
   let count=d.slice(0,n).filter(x=>x===12||x===22).length,min=count,max=count,nWindows=d.length-n+1;
   for(let s=1;s<nWindows;s++){count-=(d[s-1]===12||d[s-1]===22);count+=(d[s+n-1]===12||d[s+n-1]===22);min=Math.min(min,count);max=Math.max(max,count)}
   const thresholds=[31,108,103,29,15,8,52,49,4,2],counts=Object.fromEntries(thresholds.map(v=>[v,0]));
   count=d.slice(0,n).filter(x=>x===12||x===22).length;
   for(let s=0;s<nWindows;s++){if(s){count-=(d[s-1]===12||d[s-1]===22);count+=(d[s+n-1]===12||d[s+n-1]===22)}for(const v of thresholds)counts[v]+=count>=v}
   return {i,len:d.length,nWindows,min,max,counts}
 });
 // Geometry-matched controls: keep actual original public block starts
 // fixed, independently encrypt native donor windows under all-key age charts.
 // These controls deliberately do not claim to regenerate the original rare
 // equality process; they validate the exact permutation capacity inequality.
 let seed=330129>>>0;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 const controls=[];
 for(const [name,mode] of Object.entries(modes)){
   const d=donors[1].slice(30000,30000+n),maps=new Map();
   const cipher=d.map((p,i)=>{const key=`${ages[i]},${mode(i)}`;if(!maps.has(key))maps.set(key,rnd()%29);return mod(p+maps.get(key))});
   const back=cipher.map((c,i)=>mod(c-maps.get(`${ages[i]},${mode(i)}`)));
   const truth=d.filter(p=>p===12||p===22).length,stats=analyze(cipher,mode),replay=back.every((v,i)=>v===d[i]);
   if(!replay||stats.rareMin>truth||stats.addRareMin>truth||stats.globalAffineRareMin>truth)throw Error("valid additive plant rejected");
   controls.push({mode:name,truth,rareMin:stats.rareMin,addRareMin:stats.addRareMin,affineMin:stats.globalAffineRareMin,replay})
 }
 return {n,events:ev.length,blocks:ev.length+1,original,native,controls}
}
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-grid-256.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
const input=paths.map(p=>fs.readFileSync(path.join(root,p),'utf8'));
console.log(JSON.stringify(ageGate(JSON.parse(input[0]),JSON.parse(input[1]),input.slice(2)),null,2));
