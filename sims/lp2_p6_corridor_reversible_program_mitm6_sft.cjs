"use strict";
/** Exact <=6-step extension of the frozen p6 reversible program grammar.
 * Uses lossless 70-bit signatures and a compact typed-array hash table.
 * Native Node 22, ~1GB peak. No probabilistic hash-only equality.
 */
const assert=require("node:assert/strict");
const {inputs,primitives,run,signature}=require("./lp2_p6_corridor_reversible_program_mitm_sft.cjs");
const pack=w=>w.reduce((a,b)=>a*29+b,0);
function unpack(n,len){const w=Array(len);for(let j=len-1;j>=0;j--){w[j]=n%29;n=Math.floor(n/29)}return w}
function key(a,b,c,d){
 assert(a<2**15&&b<2**20&&c<2**10&&d<2**25);
 return [(a|((b&131071)<<15))>>>0,((b>>>17)|(c<<3)|((d&524287)<<13))>>>0,(d>>>19)+1];
}
function hash(a,b,c){let h=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca77)^Math.imul(c,0xc2b2ae3d);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;return h>>>0}
/** Prepare per-lane transforms for every distinct state reached in two steps.
 * @param {number[][]} initial @param {object[]} rows @param {object[]} ops
 * @param {boolean} backward
 */
function prepare(initial,rows,ops,backward){
 const n=ops.length,nn=n*n,tables=[],indices=[],counts=[];
 for(let lane=0;lane<4;lane++){
  const row=rows[lane],len=row.len,fn=ops.map(o=>backward?o.g:o.f),idx=new Uint32Array(nn),unique=[],map=new Map();
  for(let a=0;a<n;a++){const w=fn[a](initial[lane],row);for(let b=0;b<n;b++){
   const v=pack(fn[b](w,row));let i=map.get(v);if(i===undefined){i=unique.length;unique.push(v);map.set(v,i)}idx[a*n+b]=i*n;
  }}
  const t=new Uint32Array(unique.length*n);
  for(let i=0;i<unique.length;i++){const w=unpack(unique[i],len);for(let j=0;j<n;j++)t[i*n+j]=pack(fn[j](w,row))}
  tables.push(t);indices.push(idx);counts.push(unique.length);
 }
 return {tables,indices,counts,n};
}
/** Enumerate every exact three-step state, including identity-padding. */
function enumerate(prepared,callback){
 const {tables:t,indices:i,n}=prepared,nn=n*n;
 for(let x=0;x<nn;x++){
  const i0=i[0][x],i1=i[1][x],i2=i[2][x],i3=i[3][x];
  for(let j=0;j<n;j++){
   const a=t[0][i0+j],b=t[1][i1+j],c=t[2][i2+j],d=t[3][i3+j];
   callback((a|((b&131071)<<15))>>>0,((b>>>17)|(c<<3)|((d&524287)<<13))>>>0,(d>>>19)+1,x*n+j);
  }
 }
}
function experimentData(data){
 const ops=primitives(data);ops.push({name:"identity",f:x=>x.slice(),g:x=>x.slice()});
 const n=ops.length;assert.equal(n,259);
 const train=data.rows.slice(0,4),held=data.rows.slice(4),c=train.map(r=>r.c),p=train.map(r=>r.p),hc=held.map(r=>r.c),hp=held.map(r=>r.p);
 assert.deepEqual(train.map(r=>r.len),[3,4,2,5]);
 const cap=2**25,mask=cap-1,ka=new Uint32Array(cap),kb=new Uint32Array(cap),kc=new Uint32Array(cap),freq=new Uint32Array(cap);
 const find=(a,b,c)=>{let i=hash(a,b,c)&mask;while(kc[i]&&!(ka[i]===a&&kb[i]===b&&kc[i]===c))i=(i+1)&mask;return i};
 const ft=prepare(c,train,ops,false);let unique=0;
 enumerate(ft,(a,b,c,id)=>{const i=find(a,b,c);if(!kc[i]){ka[i]=a;kb[i]=b;kc[i]=c;unique++}freq[i]++});
 assert.equal(freq.reduce((a,b)=>a+b,0),n**3);
 const ids=id=>[Math.floor(id/(n*n)),Math.floor(id/n)%n,id%n];
 function probe(target,heldTarget){
  const bt=prepare(target,train,ops,true),hits=new Map();let trainMatches=0,backwardMatches=0;
  enumerate(bt,(a,b,c,id)=>{const i=find(a,b,c);if(!kc[i])return;trainMatches+=freq[i];backwardMatches++;let x=hits.get(i);if(!x){x=[];hits.set(i,x)}x.push(id)});
  let heldMatches=0,recount=0,examples=[],heldExamples=[];
  if(hits.size)enumerate(ft,(a,b,c,id)=>{
   const i=find(a,b,c),bids=hits.get(i);if(!bids)return;
   for(const bid of bids){
    const seq=ids(id).concat(ids(bid).reverse());recount++;
    assert.equal(signature(run(seq,train.map(r=>r.c),train,ops)),signature(target));
    const z=run(seq,hc,held,ops),exact=z.filter((w,i)=>signature([w])===signature([heldTarget[i]])).length;
    const names=seq.map(i=>ops[i].name);
    if(examples.length<20)examples.push({seq:names,exactHeld:exact});
    if(exact===held.length){heldMatches++;if(heldExamples.length<20)heldExamples.push(names)}
   }
  });
  assert.equal(recount,trainMatches);
  return {laneStateCounts:bt.counts,meetingStates:hits.size,backwardMatches,trainMatches,heldMatches,examples,heldExamples};
 }
 // Probe true ciphertext first, then an independent six-step synthetic target.
 const original=probe(p,hp);
 const names=["Qlog true","title H slot -1","integer multiply a","triangular shear 5","Qpair false b 1","integer add table@start -1"];
 const seq=names.map(name=>ops.findIndex(o=>o.name===name));assert(seq.every(i=>i>=0));
 const calibration=probe(run(seq,c,train,ops),run(seq,hc,held,ops));assert(calibration.heldMatches>0);
 return {primitiveCount:n-1,paddedPrimitiveCount:n,statesPerSide:n**3,exactKeyBits:70,forwardLaneStateCounts:ft.counts,forwardUnique:unique,original,calibration,plant:names};
}
function experiment(gp,signedText,grid){return experimentData(inputs(gp,signedText,grid))}
module.exports={experiment,experimentData,prepare,enumerate,key,hash};
if(require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync(p,"utf8");console.log(JSON.stringify(experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),read("resources/historical/cicada2016-4gq25-outguess.asc"),JSON.parse(read("resources/liber-primus/lp2-grid-256.json"))),null,2))}
