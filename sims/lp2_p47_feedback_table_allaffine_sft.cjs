"use strict";
// GP29 p47 feedback-table support test. No network; Node 22.
const fs=require("node:fs"),path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
function experiment(gp,transcription,dictionary,ink){
 const mod=x=>(x%29+29)%29, check=(b,m)=>{if(!b)throw Error(m)};
 const raw=gp.pages.find(p=>p.page===47).indices.slice(38,212);
 const rows=Array.from({length:29},(_,i)=>raw.slice(6*i,6*i+6));
 const all=rows.map(v=>[...new Set([...v,...[v,v.slice(1,-1),v.slice(2,-2)].flatMap(a=>[a.reduce((x,y)=>mod(x+y),0),a.reduce((x,y)=>mod(x*y),1)])])]);
 const glyph=new Map(gp.runes.map((r,i)=>[r,i]));
 const words=(transcription.split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>glyph.get(x)));
 const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
 check(words.length===2896&&words.flat().length===12956&&words.flat().every((v,i)=>v===tape[i]),"canonical");
 const tokens=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function encode(s){s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){a.push(21);i+=3}else if(s.startsWith("IO",i)){a.push(27);i+=2}else{const t=tokens.find(t=>s.startsWith(t.s,i));check(t,"token");a.push(t.i);i+=t.s.length}}return a}
 const byLen=new Map();for(const line of dictionary.split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+(\d+)$/);if(!m)continue;const p=encode(m[1]),a=byLen.get(p.length)||new Map();a.set(p.join(","),p);byLen.set(p.length,a)}
 for(const [k,a] of byLen)byLen.set(k,[...a.values()]);
 check([...byLen.values()].reduce((s,a)=>s+a.length,0)===29060,"dictionary");
 let cursor=0;const pages=gp.pages.filter(p=>p.page<=55).map(p=>{const st=cursor;cursor+=p.indices.length;return {page:p.page,st,end:cursor}});
 const reds=ink.pages.flatMap(p=>{const s=pages.find(x=>x.page===p.page);return s?(p.red_spans||[]).map(r=>({st:s.st+r.start,end:s.st+r.start+r.length})):[]});
 cursor=0;const groups=words.map((w,i)=>{const st=cursor;cursor+=w.length;return {w,i,pages:pages.filter(p=>p.st<cursor&&p.end>st).map(p=>p.page),red:reds.some(p=>p.st<cursor&&p.end>st)}});
 const body=x=>!x.red&&!x.pages.includes(47);
 const anchors=groups.filter(x=>x.w.length>=13).sort((x,y)=>y.w.length-x.w.length||x.i-y.i);
 check(anchors.every(body),"anchors must be black and not p47");
 const extra=groups.filter(x=>x.w.length===12),held11=groups.filter(x=>x.w.length===11&&body(x));
 const FULL=(1<<29)-1;
 const rot=(mask,s)=>((mask<<s)|(mask>>>(29-s)))&FULL;
 const bank=Array.from({length:28},(_,l)=>all.map(row=>{const m=row.reduce((m,v)=>m|(1<<mod(-(l+1)*v)),0);return Int32Array.from({length:29},(_,d)=>rot(m,d))}));
 function prepare(aa){return aa.map(({w,i})=>({w,i,ps:(byLen.get(w.length)||[]).map(p=>({prev:p.slice(0,-1),diff:p.slice(1).map((x,j)=>mod(w[j+1]-x)),p}))}))}
 function solve(aa,kind,budget=3){
   let survivors=[],hist=Array(aa.length+1).fill(0),best=aa.length;
   const pairs=prepare(aa);
   for(let a=1;a<29;a++)for(let b=0;b<29;b++){
     const chart=Array.from({length:29},(_,i)=>mod(a*i+b));
     const prepared=pairs.map(({w,ps})=>({cRows:w.slice(0,-1).map(x=>chart[x]),ps:ps.map(({prev,diff})=>({pRows:prev.map(x=>chart[x]),diff}))}));
     for(let l=1;l<29;l++){
       const masks=bank[l-1];let live=Array(budget+1).fill(0);live[0]=FULL;let depth=0;
       for(let i=0;i<aa.length;i++){
         let active=live.reduce((s,x)=>s|x,0);if(!active)break;
         const {cRows,ps}=prepared[i];let hits=0;
         for(const {pRows,diff} of ps){
           let m=active&~hits;
           if(kind==="C"){for(let j=0;j<diff.length&&m;j++)m&=masks[cRows[j]][diff[j]]}
           else if(kind==="P"){for(let j=0;j<diff.length&&m;j++)m&=masks[pRows[j]][diff[j]]}
           else{for(let j=0;j<diff.length&&m;j++)m&=masks[cRows[j]][diff[j]]|masks[pRows[j]][diff[j]]}
           hits|=m;if(hits===active)break;
         }
         for(let j=budget;j>0;j--)live[j]=(live[j]&hits)|(live[j-1]&~hits);live[0]&=hits;depth++;
       }
       hist[depth]++;
       if(depth===aa.length)for(let j=0;j<=budget;j++)for(let beta=0;beta<29;beta++)if((live[j]>>beta)&1){survivors.push({a,b,l,beta,misses:j});best=Math.min(best,j)}
     }
   }
   return {kind,budget,hist,count:survivors.length,best:survivors.length?best:null,survivors};
 }
 function support(w,kind,key){
   const {a,b,l,beta}=key;
   return (byLen.get(w.length)||[]).filter(p=>p.slice(1).every((x,j)=>{
     const d=mod(w[j+1]-x),m=bank[l-1],c=m[mod(a*w[j]+b)][d],q=m[mod(a*p[j]+b)][d];return ((kind==="C"?c:kind==="P"?q:c|q)>>beta)&1;
   }));
 }
 function plant(kind,key,seed){
   const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
   const sample=({i,w})=>{
     const p=byLen.get(w.length)[rng(byLen.get(w.length).length)];
     let s=2;const c=[],clock=[],choices=[];
     for(let j=0;j<p.length;j++){const row=mod(key.a*s+key.b),col=rng(6);clock.push(col);const y=mod(p[j]+key.l*rows[row][col]+key.beta);c.push(y);const k=kind==="M"?(rng(7)<3?"C":"P"):kind;choices.push(k);s=k==="C"?y:p[j]}
     s=2;const back=c.map((y,j)=>{const x=mod(y-key.l*rows[mod(key.a*s+key.b)][clock[j]]-key.beta);s=choices[j]==="C"?y:x;return x});
     check(back.every((x,j)=>x===p[j]),"plant inverse");
     return {i,w:c,p}
   };
   const train=anchors.map(sample),held=extra.slice(0,8).map(sample);
   const out=solve(train,kind,0);check(out.survivors.some(x=>x.a===key.a&&x.b===key.b&&x.l===key.l&&x.beta===key.beta),"lost true key");
   const domains=held.map(({w,p,i})=>{const cand=support(w,kind,key);check(cand.some(x=>x.every((v,j)=>v===p[j])),"held truth");return {i,n:cand.length}});
   const survivorsAfterHeld=out.survivors.filter(k=>held.every(x=>support(x.w,kind,k).length>0));
   return {kind,key,recovery:{...out,survivors:out.survivors.slice(0,20)},held:domains,survivorsAfterHeld};
 }
 const base=Object.fromEntries(["C","P","M"].flatMap(kind=>[1,28].map(l=>[`${kind}:${l}`,anchors.map(({w,i})=>({i,n:support(w,kind,{a:1,b:0,l,beta:0}).length}))])));
 const plants=[plant("C",{a:7,b:12,l:19,beta:4},3301),plant("P",{a:11,b:8,l:23,beta:17},3302),plant("M",{a:13,b:9,l:21,beta:10},3303)];
 const original=["C","P","M"].map(kind=>solve(anchors,kind,3));
 check(original[0].count===0&&original[1].count===0&&original[2].count===8126,"reproduce initial result");
 const mixed=original[2].survivors;
 // Exact support test with early exit, same relation as support().
 function hit(pair,key,chart){
   const m=bank[key.l-1],bit=1<<key.beta,cRows=pair.w.slice(0,-1).map(x=>chart[x]);
   for(const {prev,diff} of pair.ps){let j=0;for(;j<diff.length;j++)if(!((m[cRows[j]][diff[j]]|m[chart[prev[j]]][diff[j]])&bit))break;if(j===diff.length)return true}
   return false;
 }
 const extraP=prepare(extra),heldP=prepare(held11),hist={},histBody={},totalHist={},heldHist={},bestCharts=[];
 let best=Infinity,all12Best=null;
 for(const key of mixed){
   const chart=Array.from({length:29},(_,i)=>mod(key.a*i+key.b));
   const misses=extraP.filter(p=>!hit(p,key,chart));
   const n=misses.length,bodyMisses=misses.filter(p=>body(groups[p.i])).length;
   hist[n]=(hist[n]||0)+1;histBody[bodyMisses]=(histBody[bodyMisses]||0)+1;
   const h=heldP.reduce((n,p)=>n+Number(!hit(p,key,chart)),0),total=key.misses+bodyMisses+h;
   heldHist[h]=(heldHist[h]||0)+1;totalHist[total]=(totalHist[total]||0)+1;
   if(n===0){check(!all12Best,"unique zero-miss chart");all12Best={...key,extraMisses:n,bodyExtraMisses:bodyMisses,held11Misses:h}}
   if(total<best){best=total;bestCharts.length=0}if(total===best)bestCharts.push({...key,bodyExtraMisses:bodyMisses,held11Misses:h,total});
 }
 const bestBody=bestCharts.map(key=>{
   const chart=Array.from({length:29},(_,i)=>mod(key.a*i+key.b));
   const route=groups.filter(x=>x.pages.every(p=>[2,7,13].includes(p))&&!x.red);
   const byLength={};for(const p of prepare(groups.filter(body))){const k=p.w.length;const t=byLength[k]||(byLength[k]={slots:0,misses:0});t.slots++;t.misses+=Number(!hit(p,key,chart))}
   return {key,byLength,routeMisses:prepare(route).reduce((n,p)=>n+Number(!hit(p,key,chart)),0),routeSlots:route.length};
 });
 check(hist[0]===1,"reproduce length12 result");
 return {anchors:anchors.map(({i,w,pages})=>({i,length:w.length,dict:byLen.get(w.length).length,pages})),rowSizes:all.map(r=>r.length),base,plants,original:original.map(x=>({...x,survivors:x.survivors.slice(0,20)})),mixedHeld:{slots:extra.length,bodySlots:extra.filter(body).length,missHistogram:hist,bodyMissHistogram:histBody,all12Best,held11Slots:held11.length,held11Ordinals:held11.map(x=>x.i),held11MissHistogram:heldHist,totalBodyLongMissHistogram:totalHist,bestConditionalTotalMisses:best,bestCharts,bestBody}};
}
const p=["resources/liber-primus/lp2-corpus.json","resources/transcriptions/lp2-image-corrected.txt","resources/control/english_wordfreq_textblob.txt","resources/liber-primus/lp2-ink-annotations.json"];
console.log(JSON.stringify(experiment(JSON.parse(read(p[0])),read(p[1]),read(p[2]),JSON.parse(read(p[3]))),null,2));
