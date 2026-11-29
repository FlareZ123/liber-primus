"use strict";
/** Original seed-independent forced saturation gate. */
const mod=(x,m)=>((x%m)+m)%m;
const ok=(x,s)=>{if(!x)throw Error(s)};
function pop(x){let n=0;while(x){x&=x-1;n++}return n}
/**
 * @param {number} a feedback multiplier
 * @param {number} b feedback offset
 * @param {number} m alphabet size <=29
 */
function model(a,b,m=29){
 const f=s=>mod(a*s+b,m),initial=new Int32Array(m),T=Array.from({length:m},()=>new Int32Array(m));
 for(let c=0;c<m;c++)for(let s=1;s<m;s++){
  const p=mod(c-f(s),m);
  if(p!==0){T[c][s]|=1<<p;if(c!==0)initial[c]|=1<<p}
  if(c===0)T[c][s]|=1<<s;
 }
 function step(mask,c){
  let out=0;
  for(let s=1;s<m;s++)if(mask&(1<<s))out|=T[c][s];
  return out;
 }
 function from(C,r,end=C.length,trace=false){
  ok(r>0&&r<end&&C[r]!==0&&C[r]===C[r-1],"anchor");
  let mask=initial[C[r]],minimum=pop(mask),counts=trace?[minimum]:null;
  for(let i=r+1;i<end;i++){
   mask=step(mask,C[i]);minimum=Math.min(minimum,pop(mask));
   if(trace)counts.push(pop(mask));
   if(!mask)return {r,death:i,minimum,mask,counts};
  }
  return {r,death:null,minimum,mask,counts};
 }
 function all(C,start=0,end=C.length,trace=false){
  for(let r=start+1;r<end;r++)if(C[r]!==0&&C[r]===C[r-1])return from(C,r,end,trace);
  return {r:null,death:null,minimum:null,mask:null,counts:null};
 }
 return{f,initial,T,step,from,all};
}
function encrypt(P,seed,a,b,m=29){
 let q=seed.slice(),prev=null;const C=[],width=[];
 for(const p of P){
  if(p===0){C.push(0);prev=0;width.push(q.length);continue}
  let c=mod(p+a*q[0]+b,m);
  while(c===prev&&q.length>1){q.shift();c=mod(p+a*q[0]+b,m)}
  q.shift();q.push(p);C.push(c);prev=c;width.push(q.length);
 }
 return{C,width};
}
function check(){
 let rng=3301,plants=0,anchors=0,transitions=0,bruteChecks=0;
 const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng};
 for(const m of [3,5,7])for(let a=1;a<m;a++)for(let b=0;b<m;b++){
  const M=model(a,b,m);
  // Exhaust all predecessor states and symbols; compare inverse transitions
  // with the actual width-one sender, independently including literal holds.
  for(let s=1;s<m;s++)for(let c=0;c<m;c++){
   let want=0;
   for(let p=0;p<m;p++){
    const z=encrypt([p],[s],a,b,m);
    if(z.C[0]===c)want|=1<<(p===0?s:p);
   }
   ok(M.T[c][s]===want,"transition");transitions++;
  }
  for(let z=0;z<10;z++){
   const P=Array.from({length:50},()=>rand()%m),w=1+rand()%7,seed=Array.from({length:w},()=>rand()%m),e=encrypt(P,seed,a,b,m);
   for(let i=1;i<P.length;i++)if(e.C[i]!==0&&e.C[i]===e.C[i-1]){
    ok(e.width[i]===1,"nonzero repeat did not saturate");
    ok((M.initial[e.C[i]]&(1<<P[i]))!==0,"true anchor state missing");
    let mask=M.initial[e.C[i]],s=P[i];
    for(let j=i+1;j<P.length;j++){
     mask=M.step(mask,e.C[j]);if(P[j]!==0)s=P[j];
     ok((mask&(1<<s))!==0,"true state lost");
    }
    anchors++;
   }
   plants++;
   // Compare exact support propagation on arbitrary short outputs with
   // independent brute sender from every possible anchor state.
   const C=[1,1,...Array.from({length:7},()=>rand()%m)],r=1;
   let S=new Set();for(let s=1;s<m;s++)if(M.initial[C[r]]&(1<<s))S.add(s);
   let mask=M.initial[C[r]];
   for(let i=r+1;i<C.length;i++){
    const next=new Set();
    for(const s of S)for(let p=0;p<m;p++){
     if(encrypt([p],[s],a,b,m).C[0]===C[i])next.add(p===0?s:p);
    }
    S=next;mask=M.step(mask,C[i]);
    ok(mask===[...S].reduce((x,s)=>x|(1<<s),0),"brute support");bruteChecks++;
   }
  }
 }
 return{plants,anchors,transitions,bruteChecks};
}
/** Greedy exact interval stabbing; allowed reset sites optional. */
function hit(intervals,allowed=null){
 const ordered=intervals.slice().sort((x,y)=>x.death-y.death||x.r-y.r),hits=[];
 let current=-1;
 for(const x of ordered){
  if(current>=x.r&&current<=x.death)continue;
  let p=x.death;
  if(allowed!==null){
   let lo=0,hi=allowed.length;
   while(lo<hi){const m=(lo+hi)>>1;if(allowed[m]<=x.death)lo=m+1;else hi=m}
   p=lo?allowed[lo-1]:-1;
   if(p<x.r)return {possible:false,obstruction:{r:x.r,death:x.death},hits};
  }
  current=p;hits.push(p);
 }
 return{possible:true,hits};
}
function run(raw){
 const controls=check(),gp=JSON.parse(raw),pages=gp.pages.filter(p=>p.page<56&&p.indices.length),C=pages.flatMap(p=>p.indices);
 ok(C.length===12956,"canonical count");
 let at=0;const pg=pages.map(p=>{const o={page:p.page,start:at,end:at+p.indices.length};at=o.end;return o});
 const starts=[0,3,6,15,23,27,33,40,54],chapters=starts.map((p,i)=>({id:p,start:pg.find(x=>x.page===p).start,end:i===starts.length-1?C.length:pg.find(x=>x.page===starts[i+1]).start}));
 const locate=i=>{const p=pg.find(p=>p.start<=i&&i<p.end);return{page:p.page,offset:i-p.start,global:i}};
 const coords=(v)=>({anchor:v.r===null?null:locate(v.r),death:v.death===null?null:locate(v.death),minimum:v.minimum,finalSupport:v.mask===null?null:pop(v.mask)});
 const layouts=[{name:"continuous",segments:[{id:"whole",start:0,end:C.length}]},{name:"nine chapter resets",segments:chapters},{name:"55 physical page resets",segments:pg.map(x=>({...x,id:x.page}))}];
 const allMaps=[],maps=Array.from({length:28},(_,i)=>i+1).flatMap(a=>Array.from({length:29},(_,b)=>[a,b]));
 const perLayout=layouts.map(l=>({name:l.name,sharedSurvivors:[],segments:l.segments.map(s=>({id:s.id,withAnchor:false,survivingMaps:0,firstSurvivor:null,allMapsFail:true}))}));
 for(const [a,b] of maps){
  const M=model(a,b),row={a,b,layouts:[]};
  for(let j=0;j<layouts.length;j++){
   const l=layouts[j],v=perLayout[j],deaths=[];
   for(let i=0;i<l.segments.length;i++){
    const s=l.segments[i],z=M.all(C,s.start,s.end),summary=v.segments[i];
    if(z.r!==null)summary.withAnchor=true;
    if(z.death===null){summary.survivingMaps++;summary.allMapsFail=false;if(summary.firstSurvivor===null)summary.firstSurvivor=[a,b]}
    else deaths.push({id:s.id,...coords(z)});
   }
   if(deaths.length===0)v.sharedSurvivors.push([a,b]);
   row.layouts.push({name:l.name,deaths});
  }
  allMaps.push(row);
 }
 const plus=model(1,0),anchors=[];
 for(let r=1;r<C.length;r++)if(C[r]!==0&&C[r]===C[r-1])anchors.push(plus.from(C,r));
 const dead=anchors.filter(x=>x.death!==null),hits=hit(dead),pageHit=hit(dead,pg.slice(1).map(p=>p.start)),chapterHit=hit(dead,chapters.slice(1).map(p=>p.start));
 const fixed=allMaps.find(x=>x.a===1&&x.b===0);
 return {controls,model:"C=P+a*head+b mod29 for P!=0; F hold; reject equal previous C until width1",originalLength:C.length,nonzeroRepeatAnchors:anchors.length,plus:{...fixed,allAnchorDeaths:dead.map(coords),minimumArbitraryResetCount:hits.hits.length,resetWitness:hits.hits.map(locate),pageBoundaryFeasible:pageHit.possible,pageBoundaryObstruction:pageHit.obstruction?{anchor:locate(pageHit.obstruction.r),death:locate(pageHit.obstruction.death)}:null,chapterBoundaryFeasible:chapterHit.possible,chapterBoundaryObstruction:chapterHit.obstruction?{anchor:locate(chapterHit.obstruction.r),death:locate(chapterHit.obstruction.death)}:null},perLayout,allMaps};
}
module.exports={run,model,encrypt,check,hit};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),p=path.resolve(__dirname,"..","resources/liber-primus/lp2-corpus.json");
 console.log(JSON.stringify(run(fs.readFileSync(p,"utf8")),null,2));
}
