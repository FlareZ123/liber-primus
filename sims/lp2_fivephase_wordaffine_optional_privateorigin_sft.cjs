"use strict";
/** Optional-spelling private-origin extension of Agent2 clock CSP 4bc88197d80adf5f833001d887c9ea996d1159dc and Agent23 spelling CSP a5ee0edbc7fe9268f7a9e200c4eb0e593f618ae0. Node.js CJS. */
const fs=require("node:fs");
const path=require("node:path");
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt","resources/liber-primus/lp1-plaintext-reference.txt"];
function experiment(files){
 const gp=JSON.parse(files[0]),lut=new Map(gp.runes.map((x,i)=>[x,i])),src=[];
 const mod=x=>(x%29+29)%29,ALL=(1<<29)-1,inv=Array(29).fill(0),check=(x,m)=>{if(!x)throw Error(m)};
 for(let x=1;x<29;x++)for(let y=1;y<29;y++)if(x*y%29===1){inv[x]=y;break}
 let w=[];function finish(){if(w.length)src.push({i:src.length,c:w});w=[]}
 for(const ch of files[1].split("%").slice(0,55).join("%")){if(lut.has(ch))w.push(lut.get(ch));else if(ch!=="%"&&ch!=="/"&&!/\s/.test(ch))finish()}finish();
 const pages=gp.pages.filter(p=>p.page<=55),tape=pages.flatMap(p=>p.indices),pageByRune=pages.flatMap(p=>p.indices.map(()=>p.page));
 check(src.length===2896&&src.flatMap(x=>x.c).join(",")===tape.join(",")&&tape.length===12956,"source alignment");
 let pos=0;for(const x of src){x.offset=pos;x.page=pageByRune[pos];x.end=pageByRune[pos+x.c.length-1];pos+=x.c.length}
 const tokens=gp.translit.map((v,k)=>[v,k]).sort((a,b)=>b[0].length-a[0].length);
 /** @param {string} word */
 function variants(word,mode="union"){const s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),out=[];function rec(i,p){if(i===s.length){out.push(p);return;}const z=tokens.find(v=>s.startsWith(v[0],i));if(!z)throw Error(s);const special=s.startsWith("ING",i)?[3,21]:s.startsWith("IO",i)?[2,27]:null;if(special&&mode!=="legacy")rec(i+special[0],[...p,special[1]]);if(!special||mode!=="native")rec(i+z[0].length,[...p,z[1]])}rec(0,[]);return out;}
 const fmask=v=>v.reduce((m,x,j)=>x===0?m|(1<<j):m,0),strip=(v,m)=>v.filter((_,j)=>!(m&(1<<j)));
 /** Complete equality pattern at each consuming phase, not only consecutive lag-five pairs. */
 function sig(v){const a=Array.from({length:5},()=>new Map());return v.map((x,j)=>{const m=a[j%5];if(!m.has(x))m.set(x,m.size);return m.get(x)}).join(",")}
 const dict=new Map(),pools=[],seen=new Set();
 for(const list of [files[2].split(/\r?\n/).map(x=>x.split(" ")[0]),...files.slice(3).map(x=>x.match(/[A-Za-z]+/g)||[])]){
  const pool=new Map();pools.push(pool);
  for(const s of list){if(!/^[A-Za-z]+$/.test(s))continue;for(const p of variants(s)){const L=p.length;if(!pool.has(L))pool.set(L,[]);pool.get(L).push(p);const key=p.join(",");if(seen.has(key)||L<10)continue;seen.add(key);for(const hold of [false,true]){const mask=hold?fmask(p):0,k=hold+":"+L+":"+mask+":"+sig(strip(p,mask));if(!dict.has(k))dict.set(k,[]);dict.get(k).push({p,s,mask})}}}
 }
 function domains(source,hold,clock){return source.filter(x=>x.c.length>=10).map(x=>{const options=[],avail=hold?fmask(x.c):0;
  for(let m=avail;;m=(m-1)&avail){const c=strip(x.c,m),k=hold+":"+x.c.length+":"+m+":"+sig(c);for(const d of dict.get(k)||[]){const p=strip(d.p,m);for(const phase of clock==='private'?[0,1,2,3,4]:[phaseFor(x,clock)]){const used=new Set(),u=[],cv=[];for(let j=0;j<p.length;j++){const z=((j+phase)%5)*29+p[j];if(!used.has(z)){used.add(z);u.push(z);cv.push(c[j])}}options.push({...d,u,cv,phase,masks:null})}}if(!m)break}
  return {...x,options}
 }).sort((a,b)=>a.options.length-b.options.length||b.c.length-a.c.length||a.i-b.i)}
 const chapterStarts=[0,3,8,15,23,27,33,40,54].map(p=>({page:p,offset:src.find(x=>x.page===p).offset}));
 function phaseFor(x,clock){if(clock==="continuous")return x.offset%5;if(clock==="chapter")return (x.offset-chapterStarts.findLast(c=>c.page<=x.page).offset)%5;throw Error("clock");}
 const pop=n=>{n-=((n>>>1)&0x55555555);n=(n&0x33333333)+((n>>>2)&0x33333333);return (((n+(n>>>4))&0x0f0f0f0f)*0x01010101)>>>24};
 const rotateRight=(x,k)=>((x>>>k)|(x<<(29-k)))&ALL;
 /** Decode-side word map y=t*C+h, t nonzero. */
 function allowed(A){const used=new Uint32Array(5);for(let u=0;u<145;u++)if(A[u]>=0)used[Math.floor(u/29)]|=1<<A[u];const bits=new Uint32Array(28*5*29);for(let t=1;t<29;t++)for(let p=0;p<5;p++)for(let c=0;c<29;c++)bits[((t-1)*5+p)*29+c]=ALL&~rotateRight(used[p],t*c%29);return {A,used,bits}}
 /** Exact set of inverse affine maps satisfying the partial shared charts. */
 function maps(o,ctx){const {A,bits}=ctx;let first=-1,tFixed=0,hFixed=0;
  for(let j=0;j<o.u.length;j++){const y=A[o.u[j]];if(y<0)continue;if(first<0){first=j;continue}const dx=mod(o.cv[j]-o.cv[first]),dy=mod(y-A[o.u[first]]);
   if(!dx){if(dy)return null;continue}const t=mod(dy*inv[dx]);if(!t)return null;const h=mod(y-t*o.cv[j]);if(tFixed&&(t!==tFixed||h!==hFixed))return null;tFixed=t;hFixed=h
  }
  const result=new Uint32Array(28);let count=0;
  for(let t=tFixed||1;t<=(tFixed||28);t++){let m=o.masks?o.masks[t-1]:ALL;if(!m)continue;
   if(first>=0)m&=1<<mod(A[o.u[first]]-t*o.cv[first]);
   if(tFixed)m&=1<<hFixed;
   for(let j=0;j<o.u.length&&m;j++){const u=o.u[j],c=o.cv[j],y=A[u];m&=y>=0?1<<mod(y-t*c):bits[((t-1)*5+Math.floor(u/29))*29+c]}
   if(m){result[t-1]=m;count+=pop(m)}
  }
  return count?{masks:result,count}:null
 }
 /** @param {any[]} groups @param {number} nodeCap @param {number} checkCap */
 function solve(groups,nodeCap,checkCap,privatePhase=false){const A=new Int16Array(145).fill(-1),chosen=[];let nodes=0,checks=0,deep=0,capped=false,solution=null;
  function assign(g,o,t,h,next){const undo=[];for(let j=0;j<o.u.length;j++){const u=o.u[j],y=mod(t*o.cv[j]+h);if(A[u]<0){A[u]=y;undo.push(u)}else check(A[u]===y,"partial assignment")}
   chosen.push({i:g.i,s:o.s,p:o.p,mask:o.mask,phase:o.phase,t,h});const sat=search(next);chosen.pop();for(const u of undo)A[u]=-1;return sat
  }
  function search(rem){nodes++;deep=Math.max(deep,chosen.length);if(nodes>nodeCap){capped=true;return false}if(!rem.length){solution={chart:Array.from(A),words:chosen.map(x=>({...x}))};return true}
   const ctx=allowed(A),next=rem.slice();let best=-1,bestN=Infinity;
   for(let j=0;j<rem.length;j++){const g=rem[j],options=[];let count=0;for(const o of g.options){if(++checks>checkCap){capped=true;return false}const v=maps(o,ctx);if(v){options.push({...o,masks:v.masks});count+=v.count}}
    if(!count)return false;next[j]={...g,options};if(count<bestN){bestN=count;best=j}if(count===1)break
   }
   const g=next.splice(best,1)[0];for(const o of g.options)for(let t=1;t<29;t++){let bits=o.masks[t-1];while(bits){const bit=bits&-bits;bits^=bit;const h=31-Math.clz32(bit);if(assign(g,o,t,h,next))return true;if(capped)return false}}
   return false
  }
  if(!groups.length)return {status:"SAT",nodes,checks,deep,solution:{chart:Array.from(A),words:[]}};
  // Common global affine output gauge: choose the first word's inverse map as identity.
  const g=groups[0],rest=groups.slice(1);for(const o of g.options){if(privatePhase&&o.phase!==0)continue;if(assign(g,o,1,0,rest))break;if(capped)break}
  return {status:solution?"SAT":capped?"CAP":"UNSAT",nodes,checks,deep,solution}
 }
 let rng=0xaff12905;function rand(n){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n}
 function plant(pool,hold,clock){const charts=Array.from({length:5},()=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}),plain=[];
  const enc=src.map(x=>{const poolL=pool.get(x.c.length);check(poolL?.length,"plant lacks word length");const p=poolL[rand(poolL.length)],a=1+rand(28),b=rand(29);plain.push(p);let start=clock==='private'?rand(5):phaseFor(x,clock),j=start;
   const c=p.map(x=>hold&&x===0?0:mod(a*charts[j++%5][x]+b));j=start;const back=p.map((x,i)=>hold&&x===0?0:charts[j++%5].indexOf(mod((c[i]-b)*inv[a])));check(back.join(",")===p.join(","),"plant replay");return {...x,c,start}
  });return {enc,plain,charts}}
 const compact=({solution,...rest})=>rest;
 /** Evaluate frozen partial charts; masks and private affine maps remain latent per held word. */
 function held(g,A,plain=null){const ctx=allowed(A);let covered=0,unique=0,trueIn=0,uniqueCorrect=0,totalCandidates=0,exactRunes=0;const examples=[];
  for(const x of g){const opts=x.options.filter(o=>maps(o,ctx)),keys=new Map(opts.map(o=>[o.p.join(","),o]));covered+=+(keys.size>0);unique+=+(keys.size===1);totalCandidates+=keys.size;const truth=plain&&keys.has(plain[x.i].join(","));if(truth)trueIn++;if(truth&&keys.size===1){uniqueCorrect++;exactRunes+=x.c.length}if(keys.size===1)examples.push({i:x.i,page:x.page,cipher:x.c,word:[...keys.values()][0].s})}
  return {n:g.length,covered,unique,trueIn:plain?trueIn:null,uniqueCorrect:plain?uniqueCorrect:null,totalCandidates,exactRunes:plain?exactRunes:null,examples:examples.slice(0,20)}
 }
 const D=domains(src,true,"private"),result={status:"Optional spelling, transparent-F, private origins",longTypes:seen.size,rare:D.slice(0,12).map(g=>({i:g.i,page:g.page,n:g.options.length})),prefix:[],controls:[]};
 for(const n of [3,4,5,6,8]){const t=Date.now(),S=solve(D.slice(0,n),120000,25000000,true);result.prefix.push({n,indices:D.slice(0,n).map(x=>x.i),...compact(S),ms:Date.now()-t,...(S.solution?{held:held(D.slice(n),S.solution.chart),fitWords:S.solution.words}:{})});if(S.status!=="SAT")break;}
 for(const d of [2,3]){const pl=plant(pools[d],true,"private"),D=domains(pl.enc,true,"private"),fit=D.filter(x=>x.i<1448),test=D.filter(x=>x.i>=1448),t=Date.now(),S=solve(fit,6000,2500000,true);
 const row={donor:d,...compact(S),ms:Date.now()-t};
 if(S.solution){const A=S.solution.chart,known=A.map((v,u)=>v>=0?u:-1).filter(u=>u>=0);let best=0,offset=null;for(let ph=0;ph<5;ph++){const tr=u=>pl.charts[(Math.floor(u/29)+ph)%5][u%29],u=known[0],v=known.find(x=>tr(x)!==tr(u));if(v===undefined)continue;const a=mod((A[v]-A[u])*inv[mod(tr(v)-tr(u))]),b=mod(A[u]-a*tr(u));const n=known.filter(x=>A[x]===mod(a*tr(x)+b)).length;if(n>best){best=n;offset=[ph,a,b]}}row.known=known.length;row.correct=best;row.gauge=offset;row.held=held(test,A,pl.plain)}
 result.controls.push(row);}
 return result;
}
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
module.exports={experiment,paths};
