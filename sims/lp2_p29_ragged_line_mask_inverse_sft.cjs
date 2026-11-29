'use strict';
const fs=require('node:fs'),path=require('node:path');
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/external/relikd-solved-gp29-native-v1.json"];
function experiment(raw,target){
 const [ct,tx,lex,nat]=raw,c=JSON.parse(ct),native=JSON.parse(nat),Q=29,mod=x=>(x%Q+Q)%Q;
 const check=(x,msg)=>{if(!x)throw Error(msg)},eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const key=a=>String.fromCharCode(...a);
 const read=s=>(s.replace(/[/\r\n]/g,"").match(/[\u16A0-\u16FF]+/gu)||[]).map(w=>[...w].map(x=>c.runes.indexOf(x)));
 const tokens=c.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function gp(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3}else if(w.startsWith("IO",i)){a.push(27);i+=2}else{const t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w);a.push(t.i);i+=t.s.length}}return a}
 const dict=Array.from({length:30},()=>new Map());const add=a=>{if(a.length<30)dict[a.length].set(key(a),a)};
 for(const l of lex.split(/\r?\n/)){const m=l.match(/^([a-z]+)\s+[1-9]\d*$/i);if(m)add(gp(m[1]))}
 for(const s of native.sections)for(const w of read(s.source_text))add(w);
 const page=tx.split("%")[29],lines=page.split("/").map(s=>[...s].filter(x=>c.runes.includes(x)).map(x=>c.runes.indexOf(x))).filter(x=>x.length),lens=lines.map(a=>a.length),pos=lines.flatMap((l,r)=>l.map((x,j)=>[r,j]));
 check(eq(lens,[22,26,22,23,23,23,23,23,24,22,24,22]),"ragged lines mismatch");
 const original=lines.flat(),src=read(page);
 check(eq(original,c.pages[29].indices)&&eq(original,src.flat()),"p29 input mismatch");
 const N=original.length,R=lens.length,W=Math.max(...lens),E=W-1;
 function spans(words){let t=0;return words.map(w=>{let a=t;t+=w.length;return[a,t]})}
 const srcSpans=spans(src).slice(0,-1);
 const controlKey={u:Array.from({length:R},(_,i)=>(13+7*i+11*i*i)%29),v:Array.from({length:W},(_,i)=>(19*i+7*i*i)%29)};
 let P=null,S=srcSpans;
 if(target==="shape"){let t=199;P=src.flatMap(w=>{const a=[...dict[w.length].values()];t=(Math.imul(1664525,t)+1013904223)>>>0;return a[t%a.length]})}
 if(target==="native"){
  const words=read(native.sections.find(s=>s.name==="0_koan_1").source_text),start=73;
  P=words.flat().slice(start,start+N);S=spans(words).filter(([a,b])=>a>=start&&b<=start+N).map(([a,b])=>[a-start,b-start]);
 }
 const enc=(p,u,v)=>p.map((x,i)=>mod(x+u[pos[i][0]]+v[pos[i][1]]));
 const C=P?enc(P,controlKey.u,controlKey.v):original;
 const log=new Float64Array(Q**2),counts=new Float64Array(Q**2).fill(.3),sums=new Float64Array(Q).fill(8.7);
 for(const s of native.sections.filter(s=>s.name!=="0_koan_1")){const a=read(s.source_text).flat();for(let i=1;i<a.length;i++){counts[a[i-1]*Q+a[i]]++;sums[a[i-1]]++}}
 for(let i=0;i<log.length;i++)log[i]=Math.log(counts[i]/sums[Math.floor(i/Q)]);
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const indices=m=>{const a=[];while(m){const b=m&-m;a.push(31-Math.clz32(b));m^=b}return a};
 const specs=S.map(([a,b],id)=>{
  const edges=[];for(let i=a;i<b-1;i++)if(pos[i][0]===pos[i+1][0])edges.push([pos[i][1],i-a,mod(C[i+1]-C[i])]);
  const mask=edges.reduce((m,[e])=>m|(1<<e),0),unique=new Map();
  for(const w of dict[b-a].values()){const v=Array(E).fill(-1);let ok=true;for(const [e,j,d] of edges){const x=mod(d-w[j+1]+w[j]);if(v[e]>=0&&v[e]!==x){ok=false;break}v[e]=x}if(ok)unique.set(key(indices(mask).map(e=>v[e])),v)}
  return {id,a,b,mask,domain:[...unique.values()],projections:new Map()};
 });
 function proj(g,mask){if(!g.projections.has(mask)){const ix=indices(mask);g.projections.set(mask,new Set(g.domain.map(v=>key(ix.map(e=>v[e])))))}return g.projections.get(mask)}
 const groups=specs.filter(g=>g.mask);
 const conflictSets=[];
 if(target==="original"){
  const eligible=groups.filter(g=>pop(g.mask)>=2);
  // Enumerate common-edge projection conflicts up to arity 4. Any one
  // conflict is a necessary dictionary failure independent of all row keys.
  function visit(chosen,start,mask){
   if(chosen.length>=2){
    const sets=chosen.map(g=>proj(g,mask)).sort((a,b)=>a.size-b.size);
    if(![...sets[0]].some(x=>sets.slice(1).every(s=>s.has(x)))){
     const ids=chosen.map(g=>g.id);
     if(!conflictSets.some(c=>c.every(i=>ids.includes(i))))conflictSets.push(ids);
     return;
    }
   }
   if(chosen.length===4)return;
   for(let j=start;j<eligible.length;j++){const g=eligible[j],m=mask&g.mask;if(pop(m)>=2)visit([...chosen,g],j+1,m)}
  }
  visit([],0,(1<<E)-1);
  conflictSets.sort((a,b)=>a.length-b.length||a.join(",").localeCompare(b.join(",")));
 }
 // Exact disjoint packing search; a certificate of four disjoint conflicts
 // suffices to rule out <=3 OOV in 70 complete source groups.
 let packing=[];
 function pack(start,chosen,used){
  if(chosen.length>packing.length)packing=chosen.slice();
  if(packing.length>=4)return;
  for(let i=start;i<conflictSets.length;i++){
   const g=conflictSets[i];if(g.some(x=>used.has(x)))continue;
   pack(i+1,[...chosen,g],new Set([...used,...g]));
   if(packing.length>=4)return;
  }
 }
 pack(0,[],new Set());
 // Exact no-OOV edge join. Fail closed at explicit memory cap: a cap is
 // not a mathematical contradiction.
 function joinAll(){
  let values=[Array(E).fill(-1)],mask=0,remaining=groups.slice(),steps=[];
  while(remaining.length){
   remaining.sort((a,b)=>{
    const est=g=>Math.log(Math.max(1,g.domain.length))-pop(mask&g.mask)*Math.log(Q);
    return est(a)-est(b)||pop(b.mask)-pop(a.mask);
   });
   // Initial seed: maximize constrained width per candidate.
   if(mask===0)remaining.sort((a,b)=>(Math.log(Math.max(1,a.domain.length))/pop(a.mask))-(Math.log(Math.max(1,b.domain.length))/pop(b.mask)));
   const g=remaining.shift(),common=indices(mask&g.mask),nextMask=mask|g.mask,newIx=indices(g.mask&~mask),allIx=indices(nextMask);
   const by=new Map();for(const v of g.domain){const k=key(common.map(e=>v[e]));if(!by.has(k))by.set(k,[]);by.get(k).push(v)}
   const next=new Map();
   for(const a of values)for(const b of by.get(key(common.map(e=>a[e])))||[]){const v=a.slice();for(const e of newIx)v[e]=b[e];next.set(key(allIx.map(e=>v[e])),v);if(next.size>100000)return{status:"cap",steps,at:g.id}}
   values=[...next.values()];mask=nextMask;steps.push({id:g.id,domain:g.domain.length,shared:common.length,values:values.length});
   if(!values.length)return{status:"infeasible",steps};
  }
  return{status:"feasible",steps,values,mask};
 }
 const joined=joinAll();
 function optimize(v){
  const base=C.map((x,i)=>mod(x-v[pos[i][1]])),unary=Array.from({length:R},()=>new Int16Array(Q)),cross=Array(R-1).fill(null);
  for(const {a,b} of specs){const r=pos[a][0],s=pos[b-1][0];check(s-r<=1,"group spans >2 rows");
   if(r===s){for(let k=0;k<Q;k++)if(!dict[b-a].has(key(base.slice(a,b).map(x=>mod(x-k)))))unary[r][k]++;}
   else {check(cross[r]===null,"two cross groups at same seam");cross[r]=new Uint8Array(Q*Q);const split=pos.findIndex((x,i)=>i>=a&&x[0]===s);for(let u=0;u<Q;u++)for(let w=0;w<Q;w++){const p=base.slice(a,b).map((x,i)=>mod(x-(a+i<split?u:w)));cross[r][u*Q+w]=dict[b-a].has(key(p))?0:1;}}
  }
  const rowScore=Array.from({length:R},()=>new Float64Array(Q));for(let i=1;i<N;i++)if(pos[i][0]===pos[i-1][0]){const r=pos[i][0];for(let k=0;k<Q;k++)rowScore[r][k]+=log[mod(base[i-1]-k)*Q+mod(base[i]-k)]}
  let d=Array.from({length:Q},(_,k)=>({m:unary[0][k],s:rowScore[0][k]})),parents=[];
  const better=(a,b)=>a.m<b.m||(a.m===b.m&&a.s>b.s);
  for(let r=1;r<R;r++){let nd=[],par=[];for(let k=0;k<Q;k++){let best={m:Infinity,s:-Infinity},idx=-1;for(let j=0;j<Q;j++){const z={m:d[j].m+unary[r][k]+(cross[r-1]?.[j*Q+k]||0),s:d[j].s+rowScore[r][k]};if(better(z,best)){best=z;idx=j}}nd.push(best);par.push(idx)}d=nd;parents.push(par)}
  let j=0;for(let k=1;k<Q;k++)if(better(d[k],d[j]))j=k;
  const score=d[j],u=Array(R);u[R-1]=j;for(let r=R-1;r>0;r--)u[r-1]=parents[r-1][u[r]];
  const plain=base.map((x,i)=>mod(x-u[pos[i][0]]));
  check(eq(enc(plain,u,v),C),"full replay");
  check(specs.filter(({a,b})=>!dict[b-a].has(key(plain.slice(a,b)))).length===score.m,"OOV replay");
  return{...score,u,v,plain,text:plain.map(x=>c.translit[x]).join("")};
 }
 let best=null,masks=0,free=[];
 if(joined.status==="feasible"){
  free=indices(((1<<E)-1)&~joined.mask);
  if(free.length<=2&&joined.values.length*Q**free.length<=100000){
   for(const z of joined.values)for(let n=0;n<Q**free.length;n++){const d=z.slice();let x=n;for(const e of free){d[e]=x%Q;x=Math.floor(x/Q)}const v=[0];for(const x of d)v.push(mod(v.at(-1)+x));const got=optimize(v);masks++;if(!best||got.m<best.m||(got.m===best.m&&got.s>best.s))best=got}
  }
 }
 return {target,dictSize:dict.reduce((s,d)=>s+d.size,0),groups:specs.length,lens,conflictCount:conflictSets.length,packing:packing.map(ids=>({ids,groups:ids.map(i=>({start:specs[i].a,length:specs[i].b-specs[i].a})),commonEdges:indices(ids.reduce((m,i)=>m&specs[i].mask,(1<<E)-1))})),joined:{status:joined.status,steps:joined.steps,values:joined.values?.length,free},masks,best,truth:P?{u:controlKey.u,v:controlKey.v,match:best?.plain.filter((x,i)=>x===P[i]).length,keyCorrect:best?eq(best.u,controlKey.u)&&eq(best.v,controlKey.v):false}:null};
}
const raw=paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'));
for(const target of process.argv.slice(2).length?process.argv.slice(2):['shape','native','original'])console.log(JSON.stringify(experiment(raw,target),null,2));
