'use strict';
// Exact first-order all-key inverse for repeat-triggered age charts with
// fixed p50 event-state partitions. Original geometry-matched plants are
// conditional controls; actual reset-sender plants also included.
function blindAge(corpus,grid,texts){
 const gp=corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),table=grid.bytes,N=gp.length;
 if(N!==12956||table.length!==256)throw Error("source shape");
 const mod=x=>((x%29)+29)%29;
 const symbols=corpus.translit.map((v,i)=>[v,i]).sort((a,b)=>b[0].length-a[0].length);
 function toGP(s){const arr=[];for(const word of s.toUpperCase().match(/[A-Z]+/g)||[]){const w=word.replace(/ING/g,"NG").replace(/IO/g,"IA").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let i=0;i<w.length;){const m=symbols.find(([x])=>w.startsWith(x,i));if(!m){i++;continue}arr.push(m[1]);i+=m[0].length}}return arr}
 const donor=texts.map(toGP),train=donor[0].slice(0,30000);
 const uc=Array(29).fill(.5),bc=Array.from({length:29},()=>Array(29).fill(.5));for(let i=0;i<train.length;i++){uc[train[i]]++;if(i)bc[train[i-1]][train[i]]++}
 const lu=uc.map(x=>Math.log(x/uc.reduce((a,b)=>a+b,0))),lb=bc.map(row=>row.map(x=>Math.log(x/row.reduce((a,b)=>a+b,0))));
 const P=29*29,sub=Array.from({length:29},(_,c)=>Array.from({length:29},(_,k)=>mod(c-k)));
 const pair=Array.from({length:P},(_,id)=>{const a=Math.floor(id/29),b=id%29;return Float64Array.from({length:P},(_,k)=>lb[sub[a][Math.floor(k/29)]][sub[b][k%29]])});
 function mode(e,name){if(name==="shared")return 0;if(e<0)return 4;const v=table[e&255],h=+(v<60),l=+(v%60<30);return name==="eventH"?h:name==="eventL"?l:2*h+l}
 function blockify(tape,geom=tape){
   const ev=[];for(let i=0;i<geom.length-1;i++)if(geom[i]===geom[i+1])ev.push(i);
   const starts=[0,...ev.map(e=>e+2),geom.length],out=[];
   for(let i=1;i<starts.length-1;i++)if(starts[i]<starts[i+1])out.push({event:ev[i-1],start:starts[i],cipher:tape.slice(starts[i],starts[i+1])});
   return out
 }
 function fit(blocks,name){
   const groups=new Map();for(const b of blocks){const m=mode(b.event,name);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(b)}
   const keys=new Map();
   for(const [m,bs] of groups){
     const n=Math.max(...bs.map(b=>b.cipher.length));
     let scores=new Float64Array(29),back=Array.from({length:n},()=>new Uint8Array(29));
     const layers=Array.from({length:n},()=>new Float64Array(P));
     for(const b of bs){
       const C=b.cipher;
       for(let k=0;k<29;k++)scores[k]+=lu[sub[C[0]][k]];
       for(let j=1;j<C.length;j++){const vec=pair[C[j-1]*29+C[j]],dest=layers[j];for(let k=0;k<P;k++)dest[k]+=vec[k]}
     }
     for(let j=1;j<n;j++){
       const next=new Float64Array(29).fill(-Infinity),layer=layers[j];
       for(let pk=0;pk<29;pk++)for(let ck=0;ck<29;ck++){const v=scores[pk]+layer[pk*29+ck];if(v>next[ck]){next[ck]=v;back[j][ck]=pk}}
       scores=next;
     }
     let k=0;for(let z=1;z<29;z++)if(scores[z]>scores[k])k=z;
     const key=new Uint8Array(n);key[n-1]=k;for(let j=n-1;j>0;j--)key[j-1]=back[j][key[j]];
     keys.set(m,key);
   }
   return keys
 }
 function evaluate(blocks,name,keys,truth){
   let total=0,covered=0,score=0,trueScore=0,correct=0,first=null;
   for(const b of blocks){
     total+=b.cipher.length;const key=keys.get(mode(b.event,name));if(!key)continue;
     const len=Math.min(b.cipher.length,key.length);let prev=-1,tp=-1,decoded=[];
     for(let i=0;i<len;i++){
       const p=sub[b.cipher[i]][key[i]];if(mod(p+key[i])!==b.cipher[i])throw Error("replay");
       score+=i?lb[prev][p]:lu[p];prev=p;decoded.push(p);covered++;
       if(truth){const t=truth[b.start+i];trueScore+=i?lb[tp][t]:lu[t];tp=t;correct+=p===t;}
     }
     if(!first&&len>=80)first={start:b.start,plain:decoded.slice(0,100).map(i=>corpus.translit[i]).join("-")};
   }
   return {total,covered,score:score/covered,truthScore:truth?trueScore/covered:null,correct:truth?correct:null,first}
 }
 function cross(blocks,name,truth){
   const n=Math.floor(blocks.length/2),a=blocks.slice(0,n),b=blocks.slice(n),k0=fit(a,name),k1=fit(b,name);
   let same=0,compared=0;for(const [m,key] of k0){const z=k1.get(m);if(!z)continue;for(let i=0;i<Math.min(z.length,key.length);i++){compared++;same+=key[i]===z[i]}}
   return {blocks:blocks.length,split:[a.length,b.length],agreement:[same,compared],folds:[evaluate(b,name,k0,truth),evaluate(a,name,k1,truth)]}
 }
 let seed=330129>>>0;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 const originalBlocks=blockify(gp),names=["shared","eventH","eventL","eventHL"];
 if(originalBlocks.length!==86)throw Error("expected 86 post-event blocks");
 const original={},plants={},actual={},independent={};
 for(const name of names){
   original[name]=cross(originalBlocks,name,null);
   plants[name]=[];
   for(const [source,offset] of [[1,30000],[2,100000]]){
     const truth=donor[source].slice(offset,offset+N),tape=truth.slice(),keys=new Map();
     for(const b of originalBlocks){const m=mode(b.event,name);if(!keys.has(m))keys.set(m,[]);const k=keys.get(m);for(let j=0;j<b.cipher.length;j++){if(k[j]===undefined)k[j]=rnd()%29;tape[b.start+j]=mod(truth[b.start+j]+k[j]);}}
     const x=cross(blockify(tape,gp),name,truth);plants[name].push({source,offset,...x});
   }
   if(name==="shared"||name==="eventHL"){
     const truth=donor[2].slice(150000,150000+N),keys=new Map(),tape=[],get=(m,j)=>{if(!keys.has(m))keys.set(m,[]);const k=keys.get(m);if(k[j]===undefined)k[j]=rnd()%29;return k[j]};
     let e=-1,age=0;
     for(let i=0;i<N;i++){const m=mode(e,name),c=mod(truth[i]+get(m,age));tape.push(c);if(i&&c===tape[i-1]){e=i-1;age=0}else age++}
     actual[name]=cross(blockify(tape),name,truth);
     const t2=truth.slice();for(const b of originalBlocks)for(let j=0;j<b.cipher.length;j++)t2[b.start+j]=mod(truth[b.start+j]+rnd()%29);
     independent[name]=cross(blockify(t2,gp),name,truth);
   }
 }
 return {N,postEventRunes:originalBlocks.reduce((s,b)=>s+b.cipher.length,0),training:30000,original,plants,actual,independent};
}
const fs=require('node:fs'),path=require('node:path');
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-grid-256.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"],root=path.resolve(__dirname,'..');
const input=paths.map(p=>fs.readFileSync(path.join(root,p),'utf8'));
console.log(JSON.stringify(blindAge(JSON.parse(input[0]),JSON.parse(input[1]),input.slice(2)),null,2));
