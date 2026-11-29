'use strict';
// Printed-clock, repeat-triggered state reset with an exact geometric
// soft-discard first-hit kernel and arbitrary nonperiodic age keys.
// First transition of each reset block is conditioned on (factor omitted).
function softReset(corpus,grid,donorTexts){
 const gp=corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),table=grid.bytes,N=gp.length;
 if(N!==12956||table.length!==256)throw Error("source shape");
 const mod=x=>((x%29)+29)%29;
 const symbols=corpus.translit.map((v,i)=>[v,i]).sort((a,b)=>b[0].length-a[0].length);
 function toGP(s){const arr=[];for(const word of s.toUpperCase().match(/[A-Z]+/g)||[]){const w=word.replace(/ING/g,"NG").replace(/IO/g,"IA").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let i=0;i<w.length;){const m=symbols.find(([x])=>w.startsWith(x,i));if(!m){i++;continue}arr.push(m[1]);i+=m[0].length}}return arr}
 const donors=donorTexts.map(toGP),train=donors[0].slice(0,30000),counts=Array.from({length:29},()=>Array(29).fill(.5));
 for(let i=1;i<train.length;i++)counts[train[i-1]][train[i]]++;
 const P=counts.map(row=>row.map(x=>x/row.reduce((a,b)=>a+b,0)));
 const rhos=[5/6,2/3]; // descriptive fixed high-zero two-level suppression, not an authentic rule
 const kernels=rhos.map(rho=>Array.from({length:29},(_,repeat)=>Array.from({length:29},(_,p)=>{
   const row=Array.from({length:29},(_,b)=>(P[p][b]+rho*P[p][repeat]*P[repeat][b]/(1-rho*P[repeat][repeat]))*(b===repeat?1-rho:1));
   if(Math.abs(row.reduce((a,b)=>a+b,0)-1)>1e-12)throw Error("non-normalized first-hit kernel");
   return row.map(Math.log)
 })));
 const sub=Array.from({length:29},(_,x)=>Array.from({length:29},(_,k)=>mod(x-k)));
 function mode(event,name){if(name==="shared")return 0;if(event<0)return 4;const v=table[event&255],h=+(v<60),l=+(v%60<30);return name==="eventH"?h:name==="eventL"?l:2*h+l}
 function blocks(tape){
   const ev=[];for(let i=0;i<tape.length-1;i++)if(tape[i]===tape[i+1])ev.push(i);
   const out=[];for(let j=0;j<ev.length;j++){const lo=ev[j]+1,hi=j+1<ev.length?ev[j+1]+1:tape.length-1;if(lo<hi)out.push({event:ev[j],lo,hi});}
   return {ev,out}
 }
 const cache=new Map();
 function potential(tape,left,kind){
   const a=tape[left],old=kind==="integrated"?mod(a-tape[left-1]):a,now=kind==="integrated"?mod(tape[left+1]-a):tape[left+1],r0=kind==="integrated"?0:a,gate=+(table[left&255]<60);
   const id=(((old*29+now)*29+r0)*2+gate);
   if(cache.has(id))return cache.get(id);
   const out=new Float64Array(841);
   for(let l=0;l<29;l++){const r=sub[r0][l],b=sub[now][l],ker=kernels[gate][r];for(let k=0;k<29;k++)out[k*29+l]=ker[sub[old][k]][b]}
   cache.set(id,out);return out
 }
 function fit(tape,bs,name,kind){
   const groups=new Map();for(const b of bs){const m=mode(b.event,name);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(b)}
   const keys=new Map();let optimal=0;
   for(const [m,rows] of groups){
     const n=Math.max(...rows.map(b=>b.hi-b.lo)),layers=Array.from({length:n},()=>new Float64Array(841));
     for(const b of rows)for(let j=1;j<b.hi-b.lo;j++){const src=potential(tape,b.lo+j,kind),dst=layers[j];for(let x=0;x<841;x++)dst[x]+=src[x]}
     let dp=new Float64Array(29);const back=Array.from({length:n},()=>new Uint8Array(29));
     for(let j=1;j<n;j++){
       const next=new Float64Array(29).fill(-Infinity),layer=layers[j];
       for(let k=0;k<29;k++)for(let l=0;l<29;l++){const s=dp[k]+layer[k*29+l];if(s>next[l]){next[l]=s;back[j][l]=k}}
       dp=next;
     }
     let k=0;for(let z=1;z<29;z++)if(dp[z]>dp[k])k=z;optimal+=dp[k];const key=new Uint8Array(n);key[n-1]=k;
     for(let j=n-1;j>0;j--)key[j-1]=back[j][key[j]];
     keys.set(m,key);
   }
   return {keys,optimal}
 }
 function score(tape,bs,name,kind,keys,truth){
   let total=0,covered=0,ll=0,truthLL=0,correct=0,retained=0,first=null;
   for(const b of bs){
     total+=Math.max(0,b.hi-b.lo-1);const key=keys.get(mode(b.event,name));if(!key)continue;
     const len=Math.min(key.length,b.hi-b.lo),plain=[];
     for(let j=0;j<len;j++){
       const left=b.lo+j,a=tape[left],v=kind==="integrated"?mod(tape[left+1]-a):tape[left+1],p=sub[v][key[j]];
       if(mod((kind==="integrated"?a:0)+p+key[j])!==tape[left+1])throw Error("retained replay");
       plain.push(p);retained++;if(truth)correct+=p===truth[left+1];
       if(j){ll+=potential(tape,left,kind)[key[j-1]*29+key[j]];covered++;
        if(truth){const rep=kind==="integrated"?mod(-key[j]):mod(a-key[j]); // actual repeat token depends on true key, not fitted key
          const trueRepeat=kind==="integrated"?mod(truth[left+1]-(tape[left+1]-a)):mod(truth[left+1]-(tape[left+1]-a));
          truthLL+=kernels[+(table[left&255]<60)][trueRepeat][truth[left]][truth[left+1]];
        }
       }
     }
     if(!first&&plain.length>=80)first={start:b.lo+1,plaintext:plain.slice(0,100).map(i=>corpus.translit[i]).join("-")};
   }
   return {total,covered,retained,logLikelihood:ll,perFactor:ll/covered,truePerFactor:truth?truthLL/covered:null,correct:truth?correct:null,first}
 }
 function cross(tape,name,kind,truth){
   cache.clear();const {ev,out}=blocks(tape),split=Math.floor(out.length/2),a=out.slice(0,split),b=out.slice(split),k0=fit(tape,a,name,kind),k1=fit(tape,b,name,kind),all=fit(tape,out,name,kind);
   let same=0,comp=0;for(const [m,key] of k0.keys){const k=k1.keys.get(m);if(!k)continue;for(let i=0;i<Math.min(k.length,key.length);i++){comp++;same+=key[i]===k[i]}}
   const full=score(tape,out,name,kind,all.keys,truth);
   if(Math.abs(full.logLikelihood-all.optimal)>1e-7)throw Error("DP optimum replay mismatch");
   return {events:ev.length,blocks:out.length,agreement:[same,comp],full,folds:[score(tape,b,name,kind,k0.keys,truth),score(tape,a,name,kind,k1.keys,truth)]}
 }
 let seed=330130>>>0;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 function plant(name,kind,source,offset){
   const raw=donors[source].slice(offset,offset+20000),tape=[rng()%29],retained=[null],keys=new Map();
   const get=(m,j)=>{if(!keys.has(m))keys.set(m,[]);const k=keys.get(m);if(k[j]===undefined)k[j]=rng()%29;return k[j]};
   let event=-1,age=0,consumed=0;
   while(tape.length<N){
     if(consumed===raw.length)throw Error("raw exhausted");
     const p=raw[consumed++],left=tape.length-1,a=tape[left],k=get(mode(event,name),age),c=mod((kind==="integrated"?a:0)+p+k);
     if(c===a&&rng()/4294967296<rhos[+(table[left&255]<60)])continue;
     tape.push(c);retained.push(p);if(c===a){event=left;age=0}else age++;
   }
   return {tape,retained,consumed,discarded:consumed-(N-1)}
 }
 const result={N,rhos,original:{},controls:{}};
 for(const kind of ["integrated","direct"])for(const name of ["shared","eventL","eventHL"]){
   const label=kind+"_"+name;result.original[label]=cross(gp,name,kind,null);result.controls[label]=[];
   for(const [source,offset] of [[1,30000],[2,100000]]){
     const x=plant(name,kind,source,offset);result.controls[label].push({source,offset,consumed:x.consumed,discarded:x.discarded,...cross(x.tape,name,kind,x.retained)});
   }
 }
 return result
}
const fs=require('node:fs'),path=require('node:path');
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-grid-256.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"],root=path.resolve(__dirname,'..');
const input=paths.map(p=>fs.readFileSync(path.join(root,p),'utf8'));
console.log(JSON.stringify(softReset(JSON.parse(input[0]),JSON.parse(input[1]),input.slice(2)),null,2));
