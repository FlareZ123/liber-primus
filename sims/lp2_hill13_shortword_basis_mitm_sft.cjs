'use strict';
function prepare(c,trans,native){
 const parse=s=>s.split(new RegExp("[^"+c.runes.join("")+"]+","u")).filter(Boolean).map(w=>[...w].map(x=>c.runes.indexOf(x)));
 const words=parse(trans.split("%").slice(0,55).join("").replace(/[/\r\n]/g,""));
 const tape=c.pages.filter(x=>x.page<56).flatMap(x=>x.indices);
 if(words.flat().join(",")!==tape.join(","))throw Error("source mismatch");
 const sections=native.sections.map(s=>({name:s.name,words:parse(s.source_text)}));
 const masks=Array.from({length:4},(_,l)=>Array.from({length:l},()=>new Set()));
 for(const {words}of sections)for(const w of words)if(w.length<=3)w.forEach((v,j)=>masks[w.length][j].add(v));
 const all=Array.from({length:29},(_,x)=>x).filter(x=>x!==12&&x!==22);
 return{words,tape,sections,masks:masks.map(x=>x.map(s=>[...s].sort((a,b)=>a-b))),all};
}

function makeObservations(words,tape,width,masks,all,start=0,end=Math.floor(tape.length/width)){
 const pos=words.flatMap(w=>w.map((_,j)=>masks[w.length]?.[j]||all));
 return Array.from({length:width},(_,lane)=>Array.from({length:end-start},(_,i)=>({x:[...tape.slice((i+start)*width,(i+start+1)*width),1],allowed:pos[(i+start)*width+lane],block:i+start})));
}

function inverseMatrix(A){
 const d=A.length,mod=x=>((x%29)+29)%29,inv=Array.from({length:29},(_,x)=>{for(let y=1;y<29;y++)if(x*y%29===1)return y;return 0});
 let M=A.map((r,i)=>[...r,...Array.from({length:d},(_,j)=>+(i===j))]);
 for(let j=0;j<d;j++){let k=M.findIndex((r,i)=>i>=j&&r[j]);if(k<0)return null;[M[j],M[k]]=[M[k],M[j]];let f=inv[M[j][j]];M[j]=M[j].map(x=>x*f%29);for(let i=0;i<d;i++)if(i!==j){let q=M[i][j];if(q)M[i]=M[i].map((x,k)=>mod(x-q*M[j][k]));}}
 return M.map(r=>r.slice(d));
}

function basis(observations){
 const d=observations[0].x.length,piv=[],chosen=[],checks=[],inv=Array.from({length:29},(_,x)=>{for(let y=1;y<29;y++)if(x*y%29===1)return y;return 0}),mod=x=>((x%29)+29)%29;
 for(const o of [...observations].sort((a,b)=>a.allowed.length-b.allowed.length||a.block-b.block)){
  let v=o.x.slice();for(const {j,row} of piv){let q=v[j];if(q)for(let k=0;k<d;k++)v[k]=mod(v[k]-q*row[k]);}
  const j=v.findIndex(x=>x);if(j<0){checks.push(o);continue;}
  v=v.map(x=>x*inv[v[j]]%29);piv.push({j,row:v});piv.sort((a,b)=>a.j-b.j);chosen.push(o);
 }
 if(chosen.length!==d)throw Error("rank deficient");
 const inverse=inverseMatrix(chosen.map(o=>o.x));if(!inverse)throw Error("inverse");
 const mul=(x,m)=>Array.from({length:m[0].length},(_,j)=>x.reduce((s,v,i)=>s+v*m[i][j],0)%29);
 return{chosen,checks:checks.map(o=>({...o,a:mul(o.x,inverse)})),inverse,product:chosen.reduce((s,o)=>s*o.allowed.length,1)};
}

function solveRow(B,screenCount=20,sideLimit=250000){
 const d=B.chosen.length, sides=[[],[]],sizes=[1,1],t0=Date.now();
 for(const i of Array.from({length:d},(_,i)=>i).sort((i,j)=>B.chosen[j].allowed.length-B.chosen[i].allowed.length)){
  const z=+(sizes[0]>sizes[1]);sides[z].push(i);sizes[z]*=B.chosen[i].allowed.length;
 }
 if(Math.max(...sizes)>sideLimit)return{complete:false,sizes,product:B.product,reason:"side cap"};
 const [I,J]=sides,[np,ns]=sizes,nw=Math.ceil(ns/32);
 function assignments(ids,n){const a=new Uint8Array(n*ids.length);for(let i=0;i<n;i++){let q=i;for(let k=0;k<ids.length;k++){const v=B.chosen[ids[k]].allowed;a[i*ids.length+k]=v[q%v.length];q=Math.floor(q/v.length);}}return a;}
 const p=assignments(I,np),s=assignments(J,ns),K=B.checks.slice(0,screenCount);
 const tab=[],prefix=[];
 for(const o of K){
  const raw=new Uint32Array(29*nw);
  for(let j=0;j<ns;j++){let z=0;for(let k=0;k<J.length;k++)z+=s[j*J.length+k]*o.a[J[k]];z%=29;raw[z*nw+(j>>>5)]|=1<<(j&31);}
  const t=new Uint32Array(29*nw);
  for(let z=0;z<29;z++)for(const a of o.allowed){const q=(a-z+29)%29;for(let w=0;w<nw;w++)t[z*nw+w]|=raw[q*nw+w];}
  tab.push(t);
  const q=new Uint8Array(np);
  for(let j=0;j<np;j++){let z=0;for(let k=0;k<I.length;k++)z+=p[j*I.length+k]*o.a[I[k]];q[j]=z%29;}
  prefix.push(q);
 }
 const rows=[],offset=new Int32Array(K.length);let screenHits=0,nonconstantHits=0;
 for(let i=0;i<np;i++){
  for(let k=0;k<K.length;k++)offset[k]=prefix[k][i]*nw;
  for(let w=0;w<nw;w++){
   let bits=tab[0][offset[0]+w];
   for(let k=1;bits&&k<K.length;k++)bits&=tab[k][offset[k]+w];
   while(bits){
    const l=31-Math.clz32(bits&-bits),j=(w<<5)+l;bits=(bits&(bits-1))>>>0;if(j>=ns)throw Error("tail");
    screenHits++;
    const y=Array(d);for(let k=0;k<I.length;k++)y[I[k]]=p[i*I.length+k];for(let k=0;k<J.length;k++)y[J[k]]=s[j*J.length+k];
    let pass=true;
    for(let k=K.length;k<B.checks.length;k++){const o=B.checks[k];let z=0;for(let h=0;h<d;h++)z+=y[h]*o.a[h];if(!o.allowed.includes(z%29)){pass=false;break;}}
    if(!pass)continue;
    const r=B.inverse.map(row=>row.reduce((t,a,k)=>t+a*y[k],0)%29);
    if(![...B.chosen,...B.checks].every(o=>o.allowed.includes(o.x.reduce((t,a,k)=>t+a*r[k],0)%29)))throw Error("certificate replay");
    if(r.slice(0,-1).some(Boolean)){nonconstantHits++;rows.push(r);}
   }
  }
 }
 return{complete:true,product:B.product,sizes,screenCount:K.length,screenHits,nonconstantHits,rows,basisBlocks:B.chosen.map(o=>o.block),basisSizes:B.chosen.map(o=>o.allowed.length),ms:Date.now()-t0};
}

function plant(S,width,seed){
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%29};
 let A,inv;do{A=Array.from({length:width},()=>Array.from({length:width},rand));inv=inverseMatrix(A)}while(!inv);
 const b=Array.from({length:width},rand);
 const unit=S.sections.filter(s=>["0_koan_1","jpg107-167"].includes(s.name)).flatMap(s=>s.words);
 const train=Array.from({length:12},()=>unit).flat();
 const hold=S.sections.filter(s=>!["0_koan_1","jpg107-167"].includes(s.name)).flatMap(s=>s.words);
 const words=[...train,...hold],plain=words.flat(),fitBlocks=Math.floor(train.flat().length/width),blocks=Math.floor(plain.length/width),tape=[];
 for(let k=0;k<blocks;k++){const p=plain.slice(k*width,(k+1)*width);for(let j=0;j<width;j++)tape.push((A[j].reduce((s,v,i)=>s+v*p[i],0)+b[j])%29);}
 const key=inv.map(row=>[...row,((-(row.reduce((s,x,i)=>s+x*b[i],0)))%29+29)%29]);
 return{words,plain,tape,fitBlocks,blocks,key};
}

function run(S){
 const width=13,obs=makeObservations(S.words,S.tape,width,S.masks,S.all);
 const bases=obs.map(basis),lane=bases.map((x,i)=>[x.product,i]).sort((a,b)=>a[0]-b[0])[0][1];
 const original={lane,...solveRow(bases[lane])};
 const p=plant(S,width,8721605),o=makeObservations(p.words,p.tape,width,S.masks,S.all,0,p.fitBlocks);
 const controls=o.map((z,i)=>{const a=solveRow(basis(z));return{lane:i,...a,trueRow:p.key[i],contains:a.rows?.some(r=>r.join(",")===p.key[i].join(","))||false}});
 const unique=controls.every(z=>z.complete&&z.rows.length===1&&z.contains);
 let held=0,total=0;
 if(unique)for(let k=p.fitBlocks;k<p.blocks;k++)for(let j=0;j<width;j++){let x=[...p.tape.slice(k*width,(k+1)*width),1],r=controls[j].rows[0];held+=+(x.reduce((s,v,i)=>s+v*r[i],0)%29===p.plain[k*width+j]);total++;}
 return{width,original,plant:{seed:8721605,fitBlocks:p.fitBlocks,blocks:p.blocks,unique,held,total,controls}};
}

const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/external/relikd-solved-gp29-native-v1.json"];
const fs=require('node:fs'),path=require('node:path');
if(require.main===module){const f=paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'));const S=prepare(JSON.parse(f[0]),f[1],JSON.parse(f[2]));console.log(JSON.stringify(run(S),null,2));}
module.exports={prepare,makeObservations,inverseMatrix,basis,solveRow,plant,run};
