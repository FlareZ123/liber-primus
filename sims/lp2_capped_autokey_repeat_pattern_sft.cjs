"use strict";
/** Exact binary repeat-event pattern on the relaxed known suffix, without fitting any rune value. */
const mod=(x,m)=>((x%m)+m)%m;
const ok=(x,s)=>{if(!x)throw Error(s)};
/** @param {number[]} P @param {number} W @param {number} m */
function index(P,W,m=29){
 const N=P.length,stride=W+1,count=new Int32Array(N+1),nf=[],pos=[];
 const nextFF=new Int32Array(N+1);nextFF[N]=N;
 for(let i=0;i<N;i++){
  if(P[i]!==0){nf.push(P[i]);pos.push(i)}count[i+1]=nf.length;
 }
 for(let i=N-1;i>=0;i--)nextFF[i]=i>0&&P[i]===0&&P[i-1]===0?i:nextFF[i+1];
 const ptr=new Uint32Array((N+1)*stride);
 ok(ptr.length<2**32,"pointer overflow");
 for(let i=N-1;i>=0;i--){
  const t=count[i];if(t<W+1)break;
  const p=P[i],beforeF=P[i-1]===0,b=i*stride,a=(i+1)*stride;
  for(let d=1;d<=W;d++){
   const previous=beforeF?0:mod(nf[t-1]+nf[t-1-d],m);
   let after=d,c=0;
   if(p!==0){
    c=mod(p+nf[t-after],m);
    while(c===previous&&after>1){after--;c=mod(p+nf[t-after],m)}
   }
   // Nonzero pointer addresses the state immediately AFTER the repeat event.
   ptr[b+d]=c===previous?a+after:ptr[a+after];
  }
 }
 /**
  * Exact relaxed suffix repeat-pattern match, plus mandatory F-F prefix repeats.
  * @param {number} a donor start
  * @param {number} b donor end (exclusive)
  * @param {number[]} R sorted target repeat offsets within the reset interval
  * @returns {{pass:boolean,width:number,known:number}}
  */
 function query(a,b,R){
  ok(0<=a&&a<b&&b<=N,"interval");
  const j=count[a]+W,i=j>=pos.length||pos[j]>=b?b:pos[j]+1;
  // Even with an unknown seed, F-F necessarily emits a repeat at second F.
  let r=0;
  for(let x=nextFF[a+1];x<i;x=nextFF[x+1]){
   while(r<R.length&&a+R[r]<x)r++;
   if(r===R.length||a+R[r]!==x)return {pass:false,width:0,known:i};
  }
  if(i===b)return {pass:true,width:0,known:i};
  let first=0;while(first<R.length&&a+R[first]<i)first++;
  for(let d=1;d<=W;d++){
   let k=first,p=ptr[i*stride+d],good=true;
   while(p!==0){
    const event=Math.floor(p/stride)-1;
    if(event>=b)break;
    if(k===R.length||a+R[k]!==event){good=false;break}
    k++;p=ptr[p];
   }
   if(good&&k===R.length)return {pass:true,width:d,known:i};
  }
  return {pass:false,width:0,known:i};
 }
 return {query,count,nf,pos,nextFF};
}
const repeatOffsets=C=>C.flatMap((v,i)=>i>0&&v===C[i-1]?[i]:[]);
function check(base){
 let rng=3301,trials=0,knownPass=0,bruteMatches=0,wrongTargets=0;
 const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng};
 for(let trial=0;trial<160;trial++){
  const m=trial%2?5:3,W=1+trial%3,P=Array.from({length:40},()=>rand()%m),x=index(P,W,m);
  for(let a=0;a<5;a++){
   const b=40-a,seed=Array.from({length:1+rand()%W},()=>rand()%m),C=base.encrypt(P.slice(a,b),seed,m),r=repeatOffsets(C);
   ok(x.query(a,b,r).pass,"true seed rejected");knownPass++;
   for(const R of [r,repeatOffsets(Array.from({length:b-a},()=>rand()%m)),[]]){
    const got=x.query(a,b,R),i=got.known;
    let expected=true;
    for(let j=a+1;j<i;j++)if(P[j]===0&&P[j-1]===0&&!R.includes(j-a))expected=false;
    if(expected&&i<b){
     expected=false;const t=x.count[i];
     for(let d=1;d<=W;d++){
      const s=x.nf.slice(t-d,t),prev=P[i-1]===0?0:mod(x.nf[t-1]+x.nf[t-1-d],m);
      const suffix=repeatOffsets([prev,...base.encrypt(P.slice(i,b),s,m,prev)]).map(j=>j+i-a-1);
      if(suffix.join(",")===R.filter(j=>a+j>=i).join(",")){expected=true;break}
     }
    }
    ok(got.pass===expected,"pointer vs independent direct suffix");
    if(!expected)wrongTargets++;bruteMatches++;trials++;
   }
  }
 }
 return{trials,knownPass,bruteMatches,wrongTargets};
}
function run(raw,base){
 const controls=check(base),gp=JSON.parse(raw.gp),pages=gp.pages.filter(p=>p.page<56&&p.indices.length),N=12956;
 const chapters=[[0,2],[3,5],[6,14],[15,22],[23,26],[27,32],[33,39],[40,53],[54,55]];
 const layouts=[{name:"chapter",groups:chapters.map(([a,b])=>({id:a+"-"+b,C:pages.filter(p=>p.page>=a&&p.page<=b).flatMap(p=>p.indices)}))},{name:"page",groups:pages.map(p=>({id:p.page,C:p.indices}))}];
 for(const l of layouts){
  let a=0;l.segments=l.groups.map(s=>{const q={id:s.id,offset:a,len:s.C.length,R:repeatOffsets(s.C)};a+=q.len;return q});
  ok(a===N,"layout");delete l.groups;
 }
 const W=64,results=[],independentP19=[];
 for(const name of ["emerson","gibran","shakespeare"]){
  const P=base.encode(raw[name],gp),d=base.build(P,W),x=index(P,W);
  const p19=pages.find(p=>p.page===19).indices,R19=repeatOffsets(p19);let matches19=0;
  for(let a=0;a+p19.length<=P.length;a++)if(x.query(a,a+p19.length,R19).pass)matches19++;
  independentP19.push({name,windows:P.length-p19.length+1,matches:matches19});
  for(const l of layouts){
   const order=l.segments.slice().sort((a,b)=>b.R.length-a.R.length||b.len-a.len);
   let countCompatible=0,patternCompatible=0,countChecks=0,patternChecks=0;
   const survivors=[],fails={};
   for(let a=0;a+N<=P.length;a++){
    let good=true;
    for(const s of order){countChecks++;if(d.query(a+s.offset,a+s.offset+s.len).lower>s.R.length){good=false;break}}
    if(!good)continue;
    countCompatible++;
    for(const s of order){
     patternChecks++;
     if(!x.query(a+s.offset,a+s.offset+s.len,s.R).pass){good=false;fails[s.id]=(fails[s.id]||0)+1;break}
    }
    if(good){patternCompatible++;if(survivors.length<100)survivors.push(a)}
   }
   results.push({name,W,scope:l.name,windows:P.length-N+1,countCompatible,patternCompatible,countChecks,patternChecks,survivors,fails});
  }
 }
 return {controls,layouts,results,independentP19,scope:"all widths <=64; arbitrary independent seed per reset; equality pattern only on known suffix and F-F prefix necessities. No original rune-value fit."};
}
module.exports={run,index,check};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),emerson:read("resources/control/emerson_essays_2944.txt"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};
 console.log(JSON.stringify(run(raw,require("./lp2_capped_autokey_saturation_allseed_sft.cjs")),null,2));
}
