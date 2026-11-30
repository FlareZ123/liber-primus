"use strict";
const fs=require("node:fs"),path=require("node:path");
function experiment(raw){
 const source=raw[0].trim().split(/\s+/), grid=JSON.parse(raw[1]).pages.flatMap(p=>p.tokens);
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const factorial=n=>{let x=1n;for(let i=2;i<=n;i++)x*=BigInt(i);return x};
 const inventory=a=>{const m=new Map;for(const x of a)m.set(x,(m.get(x)||0)+1);return m};
 const key=a=>JSON.stringify(a);
 const stats=a=>{const m=inventory(a);let n=factorial(a.length);for(const c of m.values())n/=factorial(c);let k=0;for(let i=0;i+1<a.length;i+=2)if(a[i]!==a[i+1])k++;return {n:a.length,distinct:m.size,permutations:n.toString(),orderBitsApprox:Math.log2(Number(n))||null,pairUnequal:k,pairOrientations:(2n**BigInt(k)).toString(),multiplicities:[...m.values()].reduce((h,x)=>(h[x]=(h[x]||0)+1,h),{})}};
 const primes=[];for(let n=2;primes.length<988;n++){if(primes.every(p=>p*p>n||n%p))primes.push(n);}
 const fib=[0,1,2];while(fib.length<16)fib.push(fib.at(-1)+fib.at(-2));
 const labels=fib.map(f=>Math.abs(3301-primes[f]));
 const printed=[3258,3222,3152,3038,3278,3299,3298,2838,3288,3294,3296,2472,4516,1206,708,1820];
 const route=[5,6,10,9,8,4,0,1,2,3,7,11,15,14,13,12];
 assert(key(route.map(i=>printed[i]))===key(labels),"authentic grid");
 const restore=(a,domain)=>{if(a.length!==domain.length||new Set(domain).size!==domain.length||new Set(a).size!==a.length||a.some(x=>!domain.includes(x)))return null;return [...a].sort((x,y)=>domain.indexOf(x)-domain.indexOf(y));};
 let seed=3611;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rng()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
 let pos=0, neg=0;
 for(let i=0;i<1000;i++){const s=shuffle(printed);assert(key(restore(s,labels))===key(labels),"positive");pos++;const bad=[...s];bad[i%16]=5000+i;assert(restore(bad,labels)===null,"negative");neg++;}
 assert(source.length===50&&new Set(source).size===48&&grid.length===256&&new Set(grid).size===161,"source counts");
 const originalPairs=a=>{let out=[];for(let i=0;i<a.length;i+=2)out.push(...a.slice(i,i+2).sort());return out};
 const reversed=a=>{let out=[];for(let i=0;i<a.length;i+=2)out.push(...a.slice(i,i+2).reverse());return out};
 for(const a of [source,grid]){assert(key(originalPairs(a))===key(originalPairs(reversed(a))),"pair collision");assert(key(a)!==key(reversed(a)),"nonidentity");}
 const s=stats(source),g=stats(grid);g.orderBitsApprox=[...g.permutations].length;delete g.orderBitsApprox;const gp=BigInt(g.permutations);g.orderBitsApprox=gp.toString(2).length-1+Math.log2(Number(gp>>BigInt(gp.toString(2).length-53))/2**52);
 return {authenticP15:{domain:labels,rowMajorToOrder:route,shuffledControls:pos,foreignMemberControls:neg,ordinaryNumericSortMatches:key([...labels].sort((a,b)=>a-b))===key(labels)},midiSubmission:s,p49p51Table:g,sourceSelectedUnknownReceiver:false};
}
const paths=["resources/historical/cicada2012-midi-50-entries.txt","resources/liber-primus/lp2-grid-256.json"];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
