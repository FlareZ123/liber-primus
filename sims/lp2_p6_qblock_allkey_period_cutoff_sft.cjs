'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const pages=JSON.parse(fs.readFileSync(path.join(__dirname,'../resources/liber-primus/lp2-corpus.json'),'utf8')).pages;
const rows=[[32,30,3,4],[33,132,4,0],[34,4,2,0],[35,25,5,25],[37,146,4,7],[38,57,6,0],[39,132,5,28],[40,71,4,0]];
function calculate(pages,rows){
 const M=x=>((x%29)+29)%29;
 const rec=rows.map(([page,start,length,sigma])=>({page,start,length,sigma,C:pages[page].indices.slice(start,start+length)}));
 const q3=rec.slice(4), all=rec;
 const sum=(k,i,n)=>{let s=0;for(let j=0;j<n;j++)s+=k[(i+j)%k.length];return M(s)};
 const fits=(k,rs,allowF)=>rs.every(r=>Array.from({length:k.length},(_,i)=>i).some(i=>Array.from({length:1+(allowF?r.C.filter(x=>x===0).length:0)},(_,j)=>j).some(j=>sum(k,i,r.length-j)===r.sigma)));
 // p <= 3 exhaustive; p=4,5 have full-period sum contradictions.
 const small=[];
 for(let d=1;d<=3;d++){
  let n=0, nf=0, alln=0, allnf=0;
  for(let x=0;x<29**d;x++){let y=x;const k=Array.from({length:d},()=>{let v=y%29;y=Math.floor(y/29);return v});if(fits(k,q3,false))n++;if(fits(k,q3,true))nf++;if(fits(k,all,false))alln++;if(fits(k,all,true))allnf++}
  small.push({period:d,q3:n,q3OptionalF:nf,shared:alln,sharedOptionalF:allnf});
 }
 const period4Witness=[rec[4],rec[7]],period5Witness=[rec[3],rec[6]];
 const rotations=k=>Array.from({length:k.length},(_,i)=>k.slice(i).concat(k.slice(0,i)).map(x=>String(x).padStart(2,"0")).join(",")).sort()[0];
 // Every length-6 solution has total=0, and contains 4 and 1,
 // because 5-rune sums must include 25 and 28. Rotate 4 to slot 0.
 const ordinary=new Set(), optional=new Set();
 for(let pos=1;pos<6;pos++){
  const free=[1,2,3,4,5].filter(i=>i!==pos);
  for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let c=0;c<29;c++){
   const k=Array(6).fill(0);k[0]=4;k[pos]=1;[a,b,c,M(-5-a-b-c)].forEach((v,i)=>{k[free[i]]=v});
   if(![0,22].every(s=>k.some((_,i)=>sum(k,i,2)===s)))continue;
   if(fits(k,all,false))ordinary.add(rotations(k));
   if(fits(k,all,true))optional.add(rotations(k));
  }
 }
 const example=[...ordinary].sort()[0].split(",").map(Number);
 return {rec,small,period4Witness,period5Witness,period6:{ordinaryRotationClasses:ordinary.size,optionalFRotationClasses:optional.size,example,examplePhases:rec.map(r=>Array.from({length:6},(_,i)=>i).filter(i=>sum(example,i,r.length)===r.sigma))}};
}
const out=calculate(pages,rows);
assert(out.small.every(x=>!x.q3&&!x.q3OptionalF&&!x.shared&&!x.sharedOptionalF));
assert(out.period4Witness.every(r=>r.length===4&&!r.C.includes(0)));
assert.notEqual(out.period4Witness[0].sigma,out.period4Witness[1].sigma);
assert(out.period5Witness.every(r=>r.length===5&&!r.C.includes(0)));
assert.notEqual(out.period5Witness[0].sigma,out.period5Witness[1].sigma);
assert.equal(out.period6.ordinaryRotationClasses,1140);
assert.equal(out.period6.optionalFRotationClasses,1382);
assert(out.period6.examplePhases.every(x=>x.length));
console.log(JSON.stringify(out,null,2));

function naturalClocks(rec) {
 const M=x=>((x%29)+29)%29, inv=x=>{for(let i=1;i<29;i++)if(M(x*i)===1)return i;throw Error("zero inverse")};
 const modes=["word-restart","word-slot-offset","word-constant","block-continuous","corridor-continuous"];
 function matrix(mode,d,hold){
  let corridor=0,block=0;
  return rec.map((r,i)=>{
   if(i===4)block=0;
   const slot=i%4,n=r.length-(hold?r.C.filter(x=>x===0).length:0),row=Array(d).fill(0);
   for(let j=0;j<n;j++){
    const index=mode==="word-restart"?j:mode==="word-slot-offset"?slot+j:mode==="word-constant"?slot:mode==="block-continuous"?block:corridor;
    row[index%d]++;block++;corridor++;
   }
   return row.concat(r.sigma);
  });
 }
 function solve(A,d){
  const B=A.map(r=>r.slice());let rank=0;const pivot=[];
  for(let c=0;c<d;c++){
   const ix=B.findIndex((r,i)=>i>=rank&&M(r[c])!==0);if(ix<0)continue;
   [B[rank],B[ix]]=[B[ix],B[rank]];const k=inv(M(B[rank][c]));B[rank]=B[rank].map(v=>M(v*k));
   for(let i=0;i<B.length;i++)if(i!==rank){const f=B[i][c];B[i]=B[i].map((v,j)=>M(v-f*B[rank][j]))}
   pivot.push(c);rank++;
  }
  if(B.some(r=>r[d]!==0&&r.slice(0,d).every(x=>x===0)))return null;
  const example=Array(d).fill(0);pivot.forEach((c,i)=>example[c]=B[i][d]);
  if(!A.every(r=>M(r.slice(0,d).reduce((s,x,i)=>s+x*example[i],0))===r[d]))throw Error("Invalid inverse");
  return {rank,count:(29n**BigInt(d-rank)).toString(),example};
 }
 const result=[];
 for(const mode of modes)for(const hold of [false,true]){
  const all=[];for(let d=1;d<=33;d++){const x=solve(matrix(mode,d,hold),d);if(x)all.push({d,...x})}
  result.push({mode,hold,first:all[0]??null});
 }
 // Explicit unwrapped left-null certificates prove all-period reset rejection.
 const certs=[
  ["word-restart",false,[0,0,0,0,1,0,0,-1]],
  ["word-restart",true,[0,0,0,0,1,0,0,-1]],
  ["word-slot-offset",false,[1,0,1,0,-1,0,-1,1]],
  ["word-slot-offset",true,[-1,0,-1,0,1,0,0,0]],
  ["word-constant",false,[0,5,-2,0,0,0,0,0]], // replaced below with same-slot relation
  ["word-constant",true,[0,5,-2,0,0,0,0,0]]
 ];
 certs[4][2]=[0,0,5,0,0,0,-2,0];certs[5][2]=certs[4][2].slice();
 const witnesses=certs.map(([mode,hold,w])=>{
  const A=matrix(mode,33,hold),comb=Array.from({length:34},(_,j)=>M(A.reduce((s,r,i)=>s+w[i]*r[j],0)));
  if(comb.slice(0,33).some(Boolean)||!comb[33])throw Error("Invalid all-period certificate");
  return {mode,hold,w,rhs:comb[33]};
 });
 return {result,witnesses};
}
const natural=naturalClocks(out.rec);
assert.deepEqual(natural.result.map(x=>x.first?.d??null),[null,null,null,null,null,null,12,10,13,12]);
console.log(JSON.stringify(natural,null,2));
