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
/** Test all completions against a second original word. */
function join(b,r,row){
 const tested=new Set(),survivors=[];
 for(const x of r.keys.values()){
  const k=x.K.slice();
  function expand(){
   let i=k.indexOf(-1);
   if(i>=0){for(let v=0;v<29;v++){k[i]=v;expand()}k[i]=-1;return}
   let s=k.join(",");if(tested.has(s))return;tested.add(s);
   const hit=test(b,k,row);if(hit)survivors.push({K:k.slice(),hit});
  }
  expand()
 }
 return {completeTested:tested.size,secondAnchor:row.i,survivors}
}
/** Independent deterministic native-word controls. */
function controls(b){
 const pool=[...b.dict.values()].filter(p=>p.length===13);
 const p=pool.find(p=>p[0]!==0&&p.includes(0)&&p.some((x,i)=>i>=5&&p[i-5]===x));
 if(!p)throw Error("missing control word");
 const cases=[];
 for(const q of [8,13]){
  const key=Array.from({length:q},(_,i)=>i<4?7:(11*i+3)%29);
  const path=p.slice();path.splice(6,0,-1);
  const prev=b.mod(p[0]+key[0]),w=[],stats={retry:0,echo:0,fill:0,F:0};let j=0;
  for(let t=0;t<path.length;t++){
   let x=path[t],pv=t?w[t-1]:prev;
   if(x<0){w.push(b.mod(pv+1));stats.fill++;continue}
   let e=t>=5&&path[t-5]===x?w[t-5]:t>=6&&path[t-6]===x?b.mod(24-2*w[t-6]):-1;
   if(e>=0&&e!==pv){w.push(e);j++;stats.echo++;continue}
   if(x===0){w.push(0);stats.F++;continue}
   let c=b.mod(x+key[j%q]),s=0;
   while(c===pv&&s<4){j++;s++;c=b.mod(x+key[j%q])}
   w.push(c);j++;stats.retry+=s
  }
  const row={i:-1,w,prev},candidate=[...b.dict.values()].filter(p=>p.length===14||p.length===13);
  const target=candidate.findIndex(x=>x.join(",")===p.join(","));
  const shards=q===13?16:1,shard=target%shards,r=recover(b,row,q,5e7,shard,shards);
  const consistent=[...r.keys.values()].some(x=>x.K.every((v,i)=>v<0||v===key[i]));
  if(r.abort||!consistent||!b.inv(w,prev,i=>key[i%q],0,1,true,true,{path,end:j}).hit||stats.retry<4||!stats.echo||!stats.fill||!stats.F)throw Error("control failed "+JSON.stringify({q,stats,consistent,abort:r.abort}));
  cases.push({q,stats,consistent,...summary(r),shard,shards})
 }
 return cases
}

module.exports={recover,test,summary,join,controls};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),{build}=require('./lp2_e56_exact_native_source_key_sft.cjs');
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 const b=build(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/liber-primus/lp2-transcription.txt'),read('resources/control/english_wordfreq_textblob.txt'));
 if(process.argv[2]==='controls'){console.log(JSON.stringify(controls(b),null,2));process.exit(0)}
 const q=Number(process.argv[2]||8),i=Number(process.argv[3]||754),shard=Number(process.argv[4]||0),shards=Number(process.argv[5]||1);
 const r=recover(b,b.rows[i],q,5e7,shard,shards);
 console.log(JSON.stringify({q,i,shard,shards,...summary(r),...join(b,r,b.rows[631])},null,2));
}
