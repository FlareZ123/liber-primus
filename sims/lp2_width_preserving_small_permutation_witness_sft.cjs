'use strict';
/** Exact direct original support certificates for nonlinear narrow queues. */
const paths=['resources/liber-primus/lp2-corpus.json'];
const run=function run(raw){
 const corpus=JSON.parse(raw[0]),M=29,mod=x=>(x+M)%M,check=(x,m)=>{if(!x)throw Error(m)};
 const maps=[
  {w:2,f:[3,7,22,20,17,21,0,8,18,25,1,11,28,10,6,19,13,2,5,24,4,23,15,26,9,27,14,12,16],required:40},
  {w:3,f:[12,14,18,3,27,1,10,9,24,17,0,6,5,7,4,13,19,20,23,2,22,8,16,11,21,26,25,28,15],required:6},
  {w:4,f:[13,25,10,23,11,0,6,20,16,2,18,15,22,17,3,24,27,5,4,7,26,1,12,19,21,28,14,9,8],required:5}
 ];
 const pairs=[],suffixes=[];for(const p of corpus.pages.slice(0,56)){const C=p.indices;let last=-1;for(let i=1;i<C.length;i++)if(C[i]&&C[i]===C[i-1]){suffixes.push({page:p.page,a:i,b:C.length-1,c:C.slice(i)});if(last>=0)pairs.push({page:p.page,a:last,b:i,c:C.slice(last,i+1)});last=i;}}
 pairs.sort((a,b)=>a.c.length-b.c.length||a.page-b.page||a.a-b.a);check(pairs.length===40&&suffixes.length===82,'canonical anchor counts');
 function scan(w,f,C,cap=200000,m=29){const powers=Array.from({length:w+1},(_,i)=>m**i),highpow=powers[w-1],sum=(powers[w]-1)/(m-1);let states=Array.from({length:m},(_,k)=>k*sum),prev=C[0],max=states.length;const seen=new Uint32Array(powers[w]);let epoch=0;
  for(let t=0;t<C.length;t++){const c=C[t],next=[];epoch++;const add=q=>{if(seen[q]!==epoch){seen[q]=epoch;next.push(q);}};
   for(const q of states){if(c===0&&t>0)add(q);const a=q%m;let r=1;while(r<w&&Math.floor(q/powers[r])%m===a)r++;const p=(c-a+m)%m;
    if(p&&(c!==prev||r===w))add(Math.floor(q/m)+f[p]*highpow);
    if(r<w&&c!==prev){const h=Math.floor(q/powers[r])%m,p2=(prev-a+m)%m;if(p2&&(p2+h)%m===c){const suffix=Math.floor(q/powers[r+1]),rep=a*(powers[r]-1)/(m-1);add(suffix+rep*powers[w-r-1]+f[p2]*highpow);}}
   }
   states=next;max=Math.max(max,states.length);if(!states.length)return {death:t,max};if(states.length>cap)return {death:null,max};prev=c;
  }return {death:-1,max,end:states.length};}
 // Independent queue-array sender checks, including literal F and nonzero repeated anchors.
 let seed=0x49a1e55;const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
 function brute(w,f,C){const m=f.length;let S=Array.from({length:m},(_,k)=>Array(w).fill(k)),prev=C[0],max=S.length;for(let t=0;t<C.length;t++){const next=new Map();for(const q of S)for(let p=0;p<m;p++){if(p===0&&t===0)continue;let c=0,n=q;if(p){c=(p+q[0])%m;let r=0;if(c===prev){const k=q.findIndex(x=>x!==q[0]);if(k>=0){r=k;c=(p+q[r])%m;}}n=q.slice(r+1).concat(q.slice(0,r),f[p]);}if(c===C[t])next.set(n.join(),n);}S=[...next.values()];max=Math.max(max,S.length);if(!S.length)return {death:t,max};prev=C[t];}return {death:-1,max,end:S.length};}
 let checks=0;for(const m of [3,5,7])for(const w of [2,3,4])for(let i=0;i<240;i++){const f=Array.from({length:m},(_,j)=>j);for(let j=m-1;j>0;j--){const k=rand(j+1);[f[j],f[k]]=[f[k],f[j]];}const c=Array.from({length:2+rand(14)},()=>rand(m));c[0]=1+rand(m-1);check(JSON.stringify(scan(w,f,c,200000,m))===JSON.stringify(brute(w,f,c)),'independent sender mismatch');checks++;}
 const out=maps.map(({w,f,required})=>{check(new Set(f).size===29&&f.every(x=>Number.isInteger(x)&&x>=0&&x<29),'permutation');const a=pairs.map(({c,...p})=>({...p,...scan(w,f,c)})),b=suffixes.map(({c,...p})=>({...p,...scan(w,f,c)}));check(a.slice(0,required).every(x=>x.death===-1),'required exact pair support');const summarize=x=>({total:x.length,survived:x.filter(q=>q.death===-1).length,failed:x.filter(q=>q.death!==null&&q.death>=0).length,unknown:x.filter(q=>q.death===null).length,max:Math.max(...x.map(q=>q.max))});return {width:w,f,required,pairSummary:summarize(a),suffixSummary:summarize(b),pairs:a,suffixes:b};});
 return {checks,maps:out};
};module.exports={run,paths};if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));}
