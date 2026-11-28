'use strict';
// Exact support of the published E56w+n encoder; source-native whole-word inverse.
function build(gp,printed,lex){
const rm=new Map(gp.runes.map((r,i)=>[r,i])),tok=gp.translit.map((r,i)=>[r,i]).sort((a,b)=>b[0].length-a[0].length);
/** @param {string} w */
function enc(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/K/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");let a=[];while(w.length){let t=tok.find(t=>w.startsWith(t[0]));if(!t)return null;a.push(t[1]);w=w.slice(t[0].length)}return a}
const tr=[{next:new Int32Array(29).fill(-1),end:false}],dict=new Map;
for(const l of lex.split("\n")){const m=l.trim().match(/^([a-z]+)\s+\d+$/u);if(!m)continue;const p=enc(m[1]);if(!p)continue;dict.set(p.join(","),p);let j=0;for(const r of p){let x=tr[j].next[r];if(x<0){x=tr.length;tr[j].next[r]=x;tr.push({next:new Int32Array(29).fill(-1),end:false})}j=x}tr[j].end=true}
const words=printed.split("%").slice(0,55).join("").replace(/\/\s*/gu,"").match(/[\u16A0-\u16FF]+/gu).map(w=>[...w].map(x=>rm.get(x)));if(words.length!==2896||words.flat().join(",")!==gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices).join(","))throw Error("source");
const mod=x=>(x%29+29)%29;
/** Exact existential inverse under the external encoder's support, including all four retries. */
function inv(w,prev,key,start,sign,frule,active,expected=null){let path=[],hit=null,visits=0;
 function search(t,j,node,fill){if(hit)return;visits++;if(t===w.length){if(tr[node].end&&(!expected||(j===expected.end&&path.join(",")===expected.path.join(","))))hit={start,end:j,path:path.slice(),active};return}
 let c=w[t],pv=t?w[t-1]:prev;
 if(!fill&&w.length>=3&&c!==pv){path.push(-1);search(t+1,j,node,true);path.pop()}
 function echo(p){if(!active)return -1;let target=t>=5&&path[t-5]===p?w[t-5]:t>=6&&path[t-6]===p?mod(24-2*w[t-6]):-1;return target===pv?-1:target}
 function push(p,k,ordinary){const n=tr[node].next[p];if(n<0)return;let e=echo(p);if(ordinary?e>=0:e!==c)return;path.push(p);search(t+1,k,n,fill);path.pop()}
 if(active&&t>=5&&path[t-5]>=0&&w[t-5]===c&&c!==pv)push(path[t-5],j+1,false);
 if(active&&t>=6&&path[t-6]>=0&&mod(24-2*w[t-6])===c&&c!==pv&&path[t-5]!==path[t-6])push(path[t-6],j+1,false);
 if(frule&&c===0)push(0,j,true);
 for(let s=0;s<=4;s++){let p=mod(c-sign*key(j+s));if(frule&&p===0)continue;if(s>0&&c===pv&&s!==4)continue;let ok=true;for(let u=0;u<s;u++)if(mod(p+sign*key(j+u))!==pv){ok=false;break}if(ok)push(p,j+s+1,true)}
 }search(0,start,0,false);return {hit,visits}}
let offset=0;const rows=words.map((w,i)=>{let x={w,i,offset,prev:i?words[i-1].at(-1):-1};offset+=w.length;return x});
/** Test all independent allowed starting phases until an exact native lexical witness is found. */
function scan(rows,key,nstarts,sign,frule,reset){let hits=[],visits=0,starts=0;
 for(const x of rows){let found=null;let n=typeof nstarts==="function"?nstarts(x):nstarts;
 for(let j=0;j<n&&!found;j++)for(const prev of reset&&x.prev>=0?[x.prev,-1]:[x.prev])for(const active of [false,true]){let r=inv(x.w,prev,key,j,sign,frule,active);visits+=r.visits;starts++;if(r.hit&&!found)found={i:x.i,len:x.w.length,prev,...r.hit,text:r.hit.path.filter(v=>v>=0).map(v=>gp.translit[v]).join("")}}
 if(found)hits.push(found)}return {n:rows.length,sign,frule,reset,starts,visits,hits}}
function primes(n){let N=Math.ceil(n*(Math.log(n)+Math.log(Math.log(n))+1)),s=new Uint8Array(N+1),r=[];for(let i=2;i<=N;i++)if(!s[i]){r.push((i-1)%29);if(r.length>=n)return r;for(let j=i*i;j<=N;j+=i)s[j]=1}throw Error("prime bound")}
function forward(w,prev,key,start,sign,frule,active,fillPos,retry){const path=w.slice();if(fillPos>=0)path.splice(fillPos,0,-1);let cipher=[],j=start,stats={filler:0,F:0,L5:0,L6:0,skip:0,maxSkip:0};
 for(let t=0;t<path.length;t++){let p=path[t],pv=t?cipher[t-1]:prev,x=-1;
 if(active&&p>=0){if(t>=5&&path[t-5]===p){x=cipher[t-5];if(x!==pv)stats.L5++}else if(t>=6&&path[t-6]===p){x=mod(24-2*cipher[t-6]);if(x!==pv)stats.L6++}if(x>=0&&x!==pv){cipher.push(x);j++;continue}}
 if(p<0){cipher.push(mod(pv+1));stats.filler++;continue}
 if(frule&&p===0){cipher.push(0);stats.F++;continue}
 x=mod(p+sign*key(j));let s=0;
 if(x===pv&&retry)while(s<4&&x===pv){s++;j++;x=mod(p+sign*key(j))}
 stats.skip+=s;stats.maxSkip=Math.max(stats.maxSkip,s);cipher.push(x);j++
 }return {cipher,path,end:j,stats}}
function controls(){let seed=0x10e56a;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n}
 const pool=[...dict.values()].filter(w=>w.length>=8&&w.length<=14);
 const echoPool=pool.filter(w=>w.some((p,i)=>i>=5&&p===w[i-5]||i>=6&&p===w[i-6]));
 const fPool=pool.filter(w=>w.includes(0));
 const pk=primes(1000),wk=enc("DIUINITY"),stats={filler:0,F:0,L5:0,L6:0,skip:0,maxSkip:0};let tested=0;
 function plant(w,pv,k,start,sign,frule,active,fill,retry){const p=forward(w,pv,k,start,sign,frule,active,fill,retry),r=inv(p.cipher,pv,k,start,sign,frule,active,p);if(!r.hit)throw Error("true plant inverse missing: "+JSON.stringify(p));tested++;for(const x in stats)stats[x]=x==="maxSkip"?Math.max(stats[x],p.stats[x]):stats[x]+p.stats[x]}
 for(let i=0;i<256;i++){const pp=i%3===0?echoPool:i%3===1?fPool:pool,w=pp[rand(pp.length)],k=i%2?j=>wk[j%wk.length]:j=>pk[j];plant(w,rand(29),k,rand(100),i%2?1:-1,!!(i%2),true,i%2===0?rand(w.length+1):-1,!!(i%3))}
 // Force four retries, both termination with a different symbol and exhausted repeated emission.
 const w=pool.find(w=>w[0]!==0),pv=7,v=mod(pv-w[0]);
 for(const same of [false,true]){let k=Array.from({length:100},()=>rand(29));for(let i=0;i<4;i++)k[i]=v;k[4]=same?v:mod(v+1);plant(w,pv,j=>k[j],0,1,true,false,-1,true)}
 if(stats.maxSkip!==4||!stats.L5||!stats.L6||!stats.F||!stats.filler)throw Error("missing branch coverage");
 return {tested,stats}
}
function quick(){const out=[];const longs=rows.filter(x=>x.w.length>=9);
 for(const kw of ["DIUINITY","FIRFUMFERENFE"]){const K=enc(kw);for(const sign of [-1,1])for(const frule of [false,true])out.push({kw,...scan(longs,i=>K[i%K.length],K.length,sign,frule,false)})}
 const key=primes(65000);return {dict:dict.size,n:longs.length,controls:controls(),periodic:out,prime5000:scan(longs,i=>key[i],5000,1,true,false),primeFullLongest:scan(longs.filter(x=>x.w.length>=13),i=>key[i],x=>5*x.offset+1,1,true,true)}
}
function shard(i,n){const longs=rows.filter(x=>x.w.length>=9),key=primes(65000);return {shard:i,of:n,...scan(longs.filter((_,j)=>j%n===i),j=>key[j],x=>5*x.offset+1,1,true,true)}}
return {enc,dict,tr,rows,inv,scan,primes,mod,controls,quick,shard}
}
module.exports={build};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');const b=build(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/liber-primus/lp2-transcription.txt'),read('resources/control/english_wordfreq_textblob.txt'));const out=process.argv[2]==='shard'?b.shard(Number(process.argv[3]),Number(process.argv[4])):b.quick();console.log(JSON.stringify(out,null,2))}
