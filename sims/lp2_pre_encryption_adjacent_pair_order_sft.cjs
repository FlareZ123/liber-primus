'use strict';
// Director #3606. Exact pre-encryption pair-order capacity.
const fs=require('node:fs');
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/transcriptions/liber_primus_master.txt",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
function experiment(raw){
 const assert=(v,m)=>{if(!v)throw Error(m)}, gp=JSON.parse(raw[0]),nat=JSON.parse(raw[2]),I=new Map(gp.runes.map((x,i)=>[x,i]));
 const parse=s=>s.replace(/[%/\s]/g,"").split(/[-.$&§]+/).map(w=>[...w].filter(g=>I.has(g)).map(g=>I.get(g))).filter(w=>w.length);
 const words=s=>{let a=[],w=[];for(const c of s.replace(/'/g,"")){if(I.has(c))w.push(I.get(c));else if(w.length){a.push(w);w=[]}}if(w.length)a.push(w);return a};
 const key=[23,10,1,10,9,10,16,26],pr=[];for(let p=2;pr.length<16000;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break}if(ok)pr.push((p-1)%29)}
 const pads={divinity:j=>key[j%8],prime:j=>pr[j]};
 function enc(ws,pad,j=0){return {ws:ws.map(w=>w.map(x=>x===0?0:(x+pad(j++))%29)),get j(){return j}}}
 function stats(ws){let n=0,inside=0,seam=0,last=-1;for(const w of ws){n+=w.length;seam+=+(last===w[0]);for(let i=1;i<w.length;i++)inside+=+(w[i-1]===w[i]);last=w.at(-1)}return {n,groups:ws.length,inside,seam,total:inside+seam}}
 const orig=parse(raw[3].split("%").slice(0,55).join("%"));assert(orig.flat().join()===gp.pages.slice(0,56).flatMap(p=>p.indices).join(),"original tape");const target=stats(orig);assert(target.n===12956&&target.groups===2896&&target.inside===63&&target.seam===23,"original geometry");
 const nw=nat.sections.map(s=>words(s.source_text)),master=raw[1].slice(raw[1].indexOf("\n\n")+2).split(/\s*\$\s*/u).filter(s=>[...s].some(g=>I.has(g))).map(parse);
 assert(enc(nw[1],pads.divinity).ws.flat().join()===master[1].flat().join(),"WELCOME replay");assert(enc(nw[7],pads.prime).ws.flat().join()===gp.pages[56].indices.join(),"p56 replay");
 function blocks(ws,pad){let j=0,distinct=0,a=[];for(let i=0;i<ws.length;i+=2){const p=ws.slice(i,i+2),diff=p.length===2&&p[0].join()!==p[1].join();distinct+=+diff;const b=(diff?[p,[p[1],p[0]]]:[p]).map(p=>{const q=enc(p,pad,j),s=stats(q.ws);return {p,ws:q.ws,j:q.j,first:q.ws[0][0],last:q.ws.at(-1).at(-1),inside:s.inside,seam:s.seam}});assert(b.every(x=>x.j===b[0].j),"pair clock");j=b[0].j;a.push(b)}return {a,distinct,j}}
 function cost(a,b,kind){return (kind==="seam"?0:b.inside)+(kind==="inside"?0:b.seam+ +(a.last===b.first))}
 function min(B,kind){let prev=[{last:-1,v:0,n:1n}],hist=[];for(const b of B){const next=b.map(x=>{let v=Infinity,n=0n,from=-1;for(let i=0;i<prev.length;i++){const a=prev[i],z=a.v+cost(a,x,kind);if(z<v){v=z;n=a.n;from=i}else if(z===v)n+=a.n}return {last:x.last,v,n,from}});hist.push(next);prev=next}const v=Math.min(...prev.map(a=>a.v)),n=prev.filter(a=>a.v===v).reduce((s,a)=>s+a.n,0n);let k=prev.findIndex(a=>a.v===v),order=[];for(let i=B.length-1;i>=0;i--){order.push(k);k=hist[i][k].from}return {v,n,order:order.reverse()}}
 function budget(B,ib,sb){const width=sb+1,size=(ib+1)*width;let prev=[{last:-1,dp:Array(size).fill(0n)}];prev[0].dp[0]=1n;for(const b of B){prev=b.map(x=>{const dp=Array(size).fill(0n);for(const a of prev){const di=x.inside,ds=x.seam+ +(a.last===x.first);for(let i=0;i+di<=ib;i++)for(let s=0;s+ds<=sb;s++){const n=a.dp[i*width+s];if(n)dp[(i+di)*width+s+ds]+=n}}return {last:x.last,dp}})}return prev.reduce((s,a)=>s+a.dp.reduce((v,n)=>v+n,0n),0n)}
 const l2=n=>n===0n?null:n.toString(2).length-1;
 function evaluate(ws,pad){const {a:B,distinct,j}=blocks(ws,pad),base=stats(enc(ws,pad).ws),m=min(B,"total"),mi=min(B,"inside"),ms=min(B,"seam"),optimal=stats(B.flatMap((b,i)=>b[m.order[i]].ws));assert(optimal.total===m.v,"optimal replay");let last=-1,strict=0,ties=0,swaps=0,ex=null,chosen=[];for(const b of B){const c=b.map(x=>cost({last},x,"total")),k=b.length===2&&c[1]<c[0]?1:0;if(b.length===2){if(c[0]===c[1])ties++;else{strict++;if(!ex&&b[0].p[0].length!==b[0].p[1].length&&b[0].p.flat().includes(0))ex={startClock:b[0].j-b[0].p.flat().filter(x=>x!==0).length,previous:last,orders:b.map((x,i)=>({plain:x.p,cipher:x.ws,endClock:x.j,cost:c[i]}))}}}swaps+=k;chosen.push(...b[k].ws);last=b[k].last}
 const ib=Math.floor(63*(base.n-base.groups)/10060),sb=Math.floor(23*(base.groups-1)/2895),count=mi.v<=ib&&ms.v<=sb&&m.v<=ib+sb?budget(B,ib,sb):0n;
 return {base,draws:j,distinct,strict,ties,greedy:stats(chosen),greedySwaps:swaps,example:ex,optimal,minInside:mi.v,minSeam:ms.v,log2OptimalCountFloor:l2(m.n),minimumWorstCaseOrderBits:distinct-l2(m.n),budget:{inside:ib,seam:sb,log2CountFloor:l2(count),minimumWorstCaseOrderBits:count===0n?null:distinct-l2(count)},rawBudget:(()=>{const n=mi.v<=63&&ms.v<=23&&m.v<=86?budget(B,63,23):0n;return {log2CountFloor:l2(n),minimumWorstCaseOrderBits:n===0n?null:distinct-l2(n)}})()}}
 let seed=0x33013606;const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n};let checks=0;
 for(let z=0;z<160;z++){const ws=Array.from({length:2+rand(11)},()=>Array.from({length:1+rand(5)},()=>rand(7))),{a:B}=blocks(ws,z%2?pads.prime:pads.divinity),all=[];function walk(i,w){if(i===B.length){all.push(stats(w));return}for(const b of B[i])walk(i+1,w.concat(b.ws))}walk(0,[]);for(const k of ["total","inside","seam"]){const m=min(B,k),v=Math.min(...all.map(s=>s[k]));assert(m.v===v&&m.n===BigInt(all.filter(s=>s[k]===v).length),"min enumeration");checks++}const ib=rand(7),sb=rand(5);assert(budget(B,ib,sb)===BigInt(all.filter(s=>s.inside<=ib&&s.seam<=sb).length),"budget enumeration");checks++}
 const solved=nw.map((w,i)=>({name:nat.sections[i].name,...Object.fromEntries(Object.entries(pads).map(([k,p])=>[k,evaluate(w,p)]))}));
 const tokens=new Map(gp.translit.map((x,i)=>[x,i]));tokens.set("ING",21);tokens.set("IO",27);const cache=new Map();
 function spell(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");if(cache.has(w))return cache.get(w);const a=[];for(let i=0;i<w.length;){let found=false;for(let n=Math.min(3,w.length-i);n;n--){const v=tokens.get(w.slice(i,i+n));if(v!==undefined){a.push(v);i+=n;found=true;break}}assert(found,"chart "+w)}cache.set(w,a);return a}
 const starts=[/\|Almustafa, the\{7\}/i,/^First Citizen:/,/There is one mind common to all individual men/i],donors=[];
 for(let d=0;d<3;d++){const s=raw[d+4],start=s.search(starts[d]);assert(start>=0,"donor anchor");const end=s.indexOf("*** END",start),w=s.slice(start,end<0?undefined:end).replace(/\{\d+\}/g,"").match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g).map(w=>spell(w.replace(/['’]/g,"")));let n=0,lag=0,best=null;for(let i=0;i<w.length;i++){n+=w[i].length;lag+=Math.max(0,w[i].length-5);if(i>=2896){n-=w[i-2896].length;lag-=Math.max(0,w[i-2896].length-5)}if(i<2895)continue;const score=Math.abs(n-12956)*10000+Math.abs(lag-2105);if(!best||score<best.score)best={start:i-2895,end:i+1,n,lag,score}}const c=w.slice(best.start,best.end);donors.push({name:["Gibran","Shakespeare","Emerson"][d],geometry:best,...Object.fromEntries(Object.entries(pads).map(([k,p])=>[k,evaluate(c,p)]))})}
 return {original:target,checks,replays:{welcome:nw[1].flat().length,p56:nw[7].flat().length},solved,donors}
}
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,'utf8'))),null,2));
