'use strict';
function experiment(corpusText,nativeText){
 const corpus=JSON.parse(corpusText),native=JSON.parse(nativeText),index=new Map(corpus.runes.map((x,i)=>[x,i]));
 const mod=x=>(x%29+29)%29, assert=(b,s)=>{if(!b)throw Error(s)};
 const getp=n=>corpus.pages.find(x=>x.page===n).indices;
 const byname=name=>native.sections.find(s=>s.name===name).source_text;
 const words=s=>Array.from(s.matchAll(/[\u16A0-\u16FF]+/gu),m=>Array.from(m[0],r=>index.get(r)));
 const p57=words(byname("p57_parable")).filter(w=>w.every(x=>Number.isInteger(x)));
 const tape=p57.flatMap(w=>w.slice(1,-1)),target=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
 assert(p57.length===20&&tape.length===55&&target.length===55,"source shape");
 assert(p57.flat().every((v,i)=>v===getp(57)[i]),"p57 source");
 const limit=250000, sieve=new Uint8Array(limit+1),key=[];
 for(let p=2;p<=limit;p++)if(!sieve[p]){key.push((p-1)%29);if(p*p<=limit)for(let j=p*p;j<=limit;j+=p)sieve[j]=1;}
 const known=words(byname("p56_an_end")).filter(w=>w.every(x=>Number.isInteger(x))).flat();
 function encrypt(P,s,start=0){
  let cursor=start;const C=P.map(p=>p===s?s:mod(p+key[cursor++]));
  return {C,cursor};
 }
 function scan(C,s,starts=[0],returnPaths=false){
  let state=new Map(starts.map(j=>[j,1n])),maxWidth=state.size,firstDead=null;
  let history=returnPaths?[new Map(state)]:null;
  for(let i=0;i<C.length;i++){
   const next=new Map(),add=(j,n)=>next.set(j,(next.get(j)||0n)+n);
   for(const [j,n] of state){
    const p=mod(C[i]-key[j]);
    if(p!==s)add(j+1,n);
    if(C[i]===s)add(j,n);
   }
   state=next;maxWidth=Math.max(maxWidth,state.size);if(history)history.push(new Map(state));
   if(!state.size){firstDead=i;break;}
  }
  return {states:state,firstDead,maxWidth,paths:Array.from(state.values()).reduce((a,b)=>a+b,0n).toString(),history};
 }
 assert(known.length===85&&encrypt(known,0).C.every((v,i)=>v===getp(56)[i]),"known authentic p56 replay");
 function inverseAll(C,s,start){let a=[{j:start,p:[]}];for(const c of C){let b=[];for(const q of a){let p=mod(c-key[q.j]);if(p!==s)b.push({j:q.j+1,p:q.p.concat(p)});if(c===s)b.push({j:q.j,p:q.p.concat(s)});}a=b;}return a;}
 const control=scan(getp(56),0);assert(control.paths==="22","known p56 path count");
 const alternatives=[];
 for(const order of ["printed","body-title"]){
  const sent=order==="printed"?tape:tape.slice(5).concat(tape.slice(0,5));
  const resets=target.map((p,i)=>{
   const s=sent[i],r=scan(p.indices,s);
   return {page:p.page,sentinel:s,length:p.indices.length,dead:r.firstDead,paths:r.paths,width:r.maxWidth};
  });
  let globalState=new Map([[0,1n]]),globalFailure=null,offset=0;
  for(let i=0;i<target.length;i++){
   const p=target[i],s=sent[i];let state=globalState;
   for(let j=0;j<p.indices.length;j++){
    const c=p.indices[j],next=new Map(),add=(t,n)=>next.set(t,(next.get(t)||0n)+n);
    for(const [t,n] of state){const v=mod(c-key[t]);if(v!==s)add(t+1,n);if(c===s)add(t,n);}
    state=next;if(!state.size){globalFailure={page:p.page,local:j,global:offset+j};break;}
   }
   if(globalFailure)break;globalState=state;offset+=p.indices.length;
  }
  alternatives.push({order,resets,resetSurvivors:resets.filter(x=>x.dead===null).map(x=>x.page),globalFailure,globalFinalStates:globalFailure?0:globalState.size});
 }
 // Native source matched length plants, one independent fixed sentinel per page from the actual tape.
 const donor=native.sections.flatMap(s=>words(s.source_text).filter(w=>w.every(x=>Number.isInteger(x))).flat());
 let cursor=0,controls=[];
 for(let i=0;i<target.length;i++){
  const p=target[i],s=tape[i],P=Array.from({length:p.indices.length},(_,j)=>donor[(cursor+j)%donor.length]);
  const enc=encrypt(P,s),r=scan(enc.C,s);
  assert(r.states.has(enc.cursor),"plant reachability");
  let j=0;const recovered=enc.C.map((c,k)=>{const v=P[k]===s?s:mod(c-key[j++]);return v;});
  assert(recovered.every((v,k)=>v===P[k]),"plant inverse");cursor+=P.length;
  controls.push({page:p.page,length:P.length,sentinel:s,paths:r.paths,correct:P.length});
 }
 return {tape,known:{replay:85,paths:control.paths},alternatives,controls,controlTotal:controls.reduce((a,b)=>a+b.correct,0)};
}
const fs=require('node:fs');const path=require('node:path');const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json"];
console.log(JSON.stringify(experiment(...paths.map(x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8'))),null,2));
