'use strict';
/** Join disjoint unknown-location quotation fragments under one arbitrary row chart. */
const {run:locate,paths}=require('./lp2_plain_cumulative_prime_embedded_locator_sft.cjs');
const join=function join(located,options={}){
 const check=(v,m)=>{if(!v)throw Error(m)},M=0x1fffffff,L=located.fit,H=options.hold??16,hold=located.mode.startsWith("fhold");
 const rot=(x,s)=>((x<<s)|(x>>>(29-s)))&M;
 const C=located.cipher,W=located.weights,states=located.output.map(({tape:p})=>{const s=new Uint8Array(p.length+1);for(let i=0;i<p.length;i++)s[i+1]=(s[i]+W[p[i]])%29;return s;});
 const candidates=[],countBySource=[];
 for(let k=0;k<located.output.length;k++){const o=located.output[k],p=o.tape,s=states[k];check(o.witnesses.length===o.hits,"complete candidate inventory required");let n=0;
  const possible=new Set(o.extensions.filter(x=>x.compatible>=H).map(x=>x.target+","+x.donor));
  for(const [a,b] of o.witnesses){if(a+L+H>C.length||b+L+H>p.length)continue;if(options.requireIndividual&&!possible.has(a+","+b))continue;
   const entries=[],seen=new Uint8Array(841);
   for(let j=0;j<L;j++){const x=p[b+j],y=C[a+j],r=s[b+j];if(hold&&x===0){check(y===0,"F hold");continue;}const id=r*29+x;if(seen[id])continue;seen[id]=1;entries.push([r,x,y]);}
   candidates.push({source:k,a,b,entries,possible:possible.has(a+","+b),oldEligible:a+L+(options.onlyMissingFromHold??0)<=C.length&&b+L+(options.onlyMissingFromHold??0)<=p.length});n++;}
  countBySource.push({source:o.source,total:o.hits,selected:n,individual16:o.extensions.filter(x=>x.compatible>=H).length});
 }
 const N=candidates.length,STRIDE=899,masks=new Uint32Array(N*STRIDE),freqP=new Uint32Array(29),freqC=new Uint32Array(29);
 for(let j=0;j<N;j++){const q=j*STRIDE;for(const [s,x,y] of candidates[j].entries){const bit=1<<((29-s)%29);masks[q+x]|=bit;masks[q+29+y]|=bit;masks[q+58+x*29+y]|=bit;freqP[x]++;freqC[y]++;}}
 // Reorder constraints by expected conflict density, then pack. This is
 // only an ordering heuristic: no compatible rotation can be skipped.
 const offsets=new Uint32Array(N+1),entries=[];for(let j=0;j<N;j++){const e=candidates[j].entries.sort((a,b)=>(freqP[b[1]]+freqC[b[2]])-(freqP[a[1]]+freqC[a[2]]));for(const [s,x,y] of e)entries.push(s*841+x*29+y);offsets[j+1]=entries.length;}
 const packed=Uint16Array.from(entries);
 function rotations(i,j){let bad=0;const q=j*STRIDE;for(let t=offsets[i];t<offsets[i+1];t++){const e=packed[t],s=(e/841)|0,k=e-s*841,x=(k/29)|0,y=k-x*29;const conflict=(masks[q+x]|masks[q+29+y])&~masks[q+58+k];bad|=rot(conflict,s);if(bad===M)break;}return M^bad;}
 function brute(a,b,r){const f=new Int8Array(841).fill(-1),g=new Int8Array(841).fill(-1);for(const [entries,shift] of [[a,0],[b,r]])for(const [s,x,y] of entries){const q=((s+shift)%29)*29;if(f[q+x]>=0&&f[q+x]!==y||g[q+y]>=0&&g[q+y]!==x)return false;f[q+x]=y;g[q+y]=x;}return true;}
 let regressions=0;const step=Math.max(1,Math.floor(N/31));
 for(let i=0;i<N;i+=step)for(let j=0;j<N;j+=step){const bits=rotations(i,j);for(let r=0;r<29;r++){check(Boolean(bits&(1<<r))===brute(candidates[i].entries,candidates[j].entries,r),"rotation index vs oracle");regressions++;}}
 function evaluate(a,b,r){const f=new Int8Array(841).fill(-1),g=new Int8Array(841).fill(-1);let unique=0,overlap=0;
  for(const [q,shift] of [[a,0],[b,r]])for(const [s,x,y] of q.entries){const k=((s+shift)%29)*29;check((f[k+x]<0||f[k+x]===y)&&(g[k+y]<0||g[k+y]===x),"compatible rotation");if(f[k+x]<0)unique++;else overlap++;f[k+x]=y;g[k+y]=x;}
  const outcomes=[];let heldJoint=true;const ef=f.slice(),eg=g.slice();
  for(const [q,shift] of [[a,0],[b,r]]){const p=located.output[q.source].tape,s=states[q.source];let known=0,wrong=0,causal=0;let cur=(s[q.b+L]+shift)%29;
   for(let j=L;j<L+H;j++){const x=p[q.b+j],y=C[q.a+j],k=((s[q.b+j]+shift)%29)*29;
    if(!hold||y!==0){const pred=g[k+y];if(pred>=0){known++;if(pred!==x)wrong++;}}
    if(hold&&x===0){if(y!==0)heldJoint=false;continue;}
    if(ef[k+x]>=0&&ef[k+x]!==y||eg[k+y]>=0&&eg[k+y]!==x)heldJoint=false;
    ef[k+x]=y;eg[k+y]=x;
   }
   for(let j=L;j<L+H;j++){const y=C[q.a+j];if(hold&&y===0)break;const x=g[cur*29+y];if(x<0||x!==p[q.b+j])break;causal++;cur=(cur+W[x])%29;}
   outcomes.push({known,wrong,causal});
  }
  return {unique,overlap,heldJoint,outcomes};
 }
 const lo=options.lo??0,hi=Math.min(N,options.hi??N),limit=options.witnessLimit??30;
 let pairs=0,compatiblePairs=0,compatibleRotations=0,heldPairs=0,heldRotations=0,independentPairs=0,independentRotations=0,independentHeld=0,mostKnown=-1,mostCausal=-1,maxOverlap=-1,example=null,heldExamples=[],plantedExact=null,plantedMatches=0;
 function descriptor(q){return {source:located.output[q.source].source,target:q.a,donor:q.b,assignments:q.entries.length};}
 for(let i=lo;i<hi;i++){const a=candidates[i];for(let j=i+1;j<N;j++){const b=candidates[j];if(Math.abs(a.a-b.a)<L+H)continue;if(options.onlyMissingFromHold&&a.oldEligible&&b.oldEligible&&Math.abs(a.a-b.a)>=L+options.onlyMissingFromHold)continue;pairs++;
   const independent=a.source!==b.source||Math.abs(a.b-b.b)>=L+H;
   let bits=rotations(i,j);if(!bits)continue;compatiblePairs++;if(independent)independentPairs++;let anyHeld=false;
   while(bits){const bit=bits&-bits,r=31-Math.clz32(bit);bits^=bit;compatibleRotations++;if(independent)independentRotations++;
    const e=evaluate(a,b,r),known=e.outcomes.reduce((z,x)=>z+x.known,0),causal=e.outcomes.reduce((z,x)=>z+x.causal,0);
    if(e.overlap>maxOverlap)maxOverlap=e.overlap;
    if(e.heldJoint){heldRotations++;anyHeld=true;if(independent)independentHeld++;if(heldExamples.length<limit)heldExamples.push({a:descriptor(a),b:descriptor(b),rotation:r,...e});}
    if(e.heldJoint&&(known>mostKnown||known===mostKnown&&causal>mostCausal)){mostKnown=known;mostCausal=causal;example={a:descriptor(a),b:descriptor(b),rotation:r,...e};}
    const plant=located.output[0].planted;if(plant?.second){const p=plant.second;const a1=a.a-plant.target,a2=a.a-p.target,b1=b.a-plant.target,b2=b.a-p.target;
     const within=(q,d,z)=>d>=0&&d+L+H<=plant.n&&q.b===z+d;
     if(within(a,a1,plant.donor)&&within(b,b2,p.donor)||within(a,a2,p.donor)&&within(b,b1,plant.donor)){if(e.heldJoint)plantedMatches++;if(a.a===plant.target&&b.a===p.target||b.a===plant.target&&a.a===p.target)plantedExact={a:descriptor(a),b:descriptor(b),rotation:r,...e};}}
   }
   if(anyHeld)heldPairs++;
  }}
 return {mode:located.mode,fit:L,hold:H,requireIndividual:Boolean(options.requireIndividual),onlyMissingFromHold:options.onlyMissingFromHold??null,candidateCount:N,countBySource,lo,hi,regressions,pairs,compatiblePairs,compatibleRotations,heldPairs,heldRotations,independentPairs,independentRotations,independentHeld,maxOverlap,mostKnown,mostCausal,example,heldExamples,plantedMatches,plantedExact};
};
module.exports={join};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const mode=process.argv[2]||'ordinary',ids=(process.argv[3]||'0,1,2,3,4,5,6,7,8,9,10,11,12,13').split(',').map(Number);const raw=paths.map((p,i)=>i<2||i===9&&ids.some(k=>k>=7)||i<9&&ids.includes(i-2)?fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'):null);console.log(JSON.stringify(join(locate(raw,ids,mode,96,Infinity,true),{requireIndividual:process.argv[4]==='held',...(process.argv[4]==='complement'?{hold:0,onlyMissingFromHold:16}:{}),lo:Number(process.argv[5]||0),hi:process.argv[6]?Number(process.argv[6]):undefined}),null,2));}
