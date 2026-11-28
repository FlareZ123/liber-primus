'use strict';
/** Exact periodic-key profiles for one printed word, authentic F bypass.
 * Missing coordinates are -1; start phase is normalized to zero.
 * @param {object} b exact E56 source model
 * @param {{w:number[],prev:number,i:number}} row
 * @param {number} q
 * @param {number} cap
 * @param {number} shard
 * @param {number} shards
 */
function recover(b,row,q,cap=5e7,shard=0,shards=1){
 const m=row.w.length, keys=new Map(), K=new Int8Array(q).fill(-1),mod=b.mod;
 let visits=0,leaves=0,paths=0,abort=false;
 const candidate=[...b.dict.values()].filter(p=>p.length===m||p.length===m-1).filter((_,i)=>i%shards===shard);
 const positions=Array.from({length:q},(_,i)=>Array.from({length:6},(_,u)=>(i+u)%q));
 function scan(ev,path,active,prev){
  function visit(t,j){
   if(++visits>cap){abort=true;return}
   if(t===ev.length){leaves++;const str=K.join(",");if(!keys.has(str))keys.set(str,{K:Array.from(K),path,active,prev,end:j});return}
   const e=ev[t];if(e===null){visit(t+1,positions[j][1]);return}
   const [v,r,max]=e,P=positions[j];
   let mask=0;
   for(let s=0;s<=max&&!abort;s++){
    if((s===0||v!==r||s===4)&&(K[P[s]]===v||K[P[s]]<0)){
     let add=K[P[s]]<0;if(add)K[P[s]]=v;
     visit(t+1,P[s+1]);
     if(add)K[P[s]]=-1
    }
    if(s===max)break;
    let k=P[s];if(K[k]<0){K[k]=r;mask|=1<<k}else if(K[k]!==r)break
   }
   for(let k=0;k<q;k++)if(mask>>k&1)K[k]=-1
  }visit(0,0)
 }
 for(const p of candidate)for(let f=p.length===m?-1:0;f<(p.length===m?0:m)&&!abort;f++){
  let path=p.slice();if(f>=0)path.splice(f,0,-1);
  for(const prev of new Set([row.prev,-1]))for(const active of [false,true]){
   let ev=[],valid=true;
   for(let t=0;t<m;t++){
    let c=row.w[t],pv=t?row.w[t-1]:prev,x=path[t];
    if(x<0){if(c===pv){valid=false;break}continue}
    let target=active?(t>=5&&path[t-5]===x?row.w[t-5]:t>=6&&path[t-6]===x?mod(24-2*row.w[t-6]):-1):-1;
    if(target>=0&&target!==pv){if(c!==target){valid=false;break}ev.push(null);continue}
    if(x===0){if(c!==0){valid=false;break}continue}
    ev.push([mod(c-x),mod(pv-x),pv<0?0:4])
   }
   if(valid&&!abort){paths++;scan(ev,path,active,prev)}
  }
 }
 return {keys,visits,leaves,paths,abort,candidates:candidate.length}
}
/** @param {object} b @param {number[]} key @param {object} row */
function test(b,key,row){for(let j=0;j<key.length;j++)for(const p of new Set([row.prev,-1]))for(const a of [false,true]){let r=b.inv(row.w,p,i=>key[i%key.length],j,1,true,a);if(r.hit)return r.hit}return null}
function summary(r){return {keys:r.keys.size,partial:[...r.keys.values()].filter(x=>x.K.includes(-1)).length,visits:r.visits,leaves:r.leaves,paths:r.paths,abort:r.abort,candidates:r.candidates}}
module.exports={recover,test,summary};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),{build}=require('./lp2_e56_exact_native_source_key_sft.cjs');
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 const b=build(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/liber-primus/lp2-transcription.txt'),read('resources/control/english_wordfreq_textblob.txt'));
 const q=Number(process.argv[2]||8),i=Number(process.argv[3]||754),shard=Number(process.argv[4]||0),shards=Number(process.argv[5]||1);
 const r=recover(b,b.rows[i],q,5e7,shard,shards);
 console.log(JSON.stringify({q,i,shard,shards,...summary(r),profiles:[...r.keys.values()]},null,2));
}
