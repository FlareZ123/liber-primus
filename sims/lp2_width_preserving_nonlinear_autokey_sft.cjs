'use strict';
/** Exact symbolic support for width-preserving filtered autokey with arbitrary bijective feedback. */
function search(c,w,m=29,opts={}){
 const limit=opts.limit??10000000,solutionCap=opts.solutionCap??1000000,stopFirst=opts.stopFirst??false;
 const f=opts.initial?opts.initial.slice():Array(m).fill(-1),rev=Array(m).fill(-1);
 for(let h=0;h<m;h++)if(f[h]>=0){if(rev[f[h]]>=0)throw Error('not injective');rev[f[h]]=h;}
 let nodes=0,cut=0,aborted=false,solved=0;const solutions=new Map(),P=[];
 function bind(h,v){if(f[h]>=0)return f[h]===v?0:-1;if(rev[v]>=0)return -1;f[h]=v;rev[v]=h;return 1;}
 function undo(h,v,z){if(z===1){f[h]=-1;rev[v]=-1;}}
 function record(q,p,k,s){
  const plaintext=P.concat(p),key=f.join(',')+'|'+plaintext.join(',')+'|'+k;
  solved++;if(!solutions.has(key))solutions.set(key,{f:f.slice(),p:plaintext,k,s,q:q.slice()});
  if(solutions.size>=solutionCap){aborted=true;return true;}
  return stopFirst;
 }
 function dfs(q,t,k,s){
  if(++nodes>limit){aborted=true;return true;}
  const rem=c.length-1-t,cnt=new Int16Array(m);let max=0;
  for(const h of q)max=Math.max(max,++cnt[h]);
  if(max+rem<w){cut++;return false;}
  const cur=c[t],prev=c[t-1],h=q[0],r=q.findIndex(x=>x!==h);
  if(t===c.length-1){
   if(cur!==prev||!cur)throw Error('endpoint must be nonzero repeat');
   if(max!==w)return false;
   for(let v=0;v<m;v++){
    if(v===cur)continue;
    const z=bind(h,v);if(z<0)continue;
    const stop=record(q,(cur-v+m)%m,k,s);undo(h,v,z);if(stop)return true;
   }
   return false;
  }
  if(cur===0){P.push(0);const stop=dfs(q,t+1,k,s);P.pop();if(stop)return true;}
  if(cur!==prev||r===-1){
   const q0=q.slice(1),allowed=f[h]===-1?null:(cur-f[h]+m)%m;
   for(let p=1;p<m;p++){
    if(allowed!==null&&p!==allowed)continue;
    const v=(cur-p+m)%m,z=bind(h,v);if(z<0)continue;
    P.push(p);const stop=dfs(q0.concat(p),t+1,k,s);P.pop();undo(h,v,z);
    if(stop)return true;
   }
  }
  if(r>0&&cur!==prev){
   const d=q[r],q0=q.slice(r+1).concat(q.slice(0,r));
   const allowed=f[h]>=0?(prev-f[h]+m)%m:f[d]>=0?(cur-f[d]+m)%m:null;
   for(let p=1;p<m;p++){
    if(allowed!==null&&p!==allowed)continue;
    const v=(prev-p+m)%m,u=(cur-p+m)%m,z=bind(h,v);if(z<0)continue;
    const z2=bind(d,u);
    if(z2>=0){
     P.push(p);const stop=dfs(q0.concat(p),t+1,k,s);P.pop();undo(d,u,z2);
     if(stop){undo(h,v,z);return true;}
    }
    undo(h,v,z);
   }
  }
  return false;
 }
 for(let k=0;k<m;k++){
  const p0=(c[0]-k+m)%m;if(!p0)continue;
  for(let s=0;s<m;s++){
   const z=bind(s,k);if(z<0)continue;P.push(p0);
   const stop=dfs(Array(w-1).fill(s).concat(p0),1,k,s);
   P.pop();undo(s,k,z);if(stop)return {status:aborted?'UNKNOWN':'SAT',nodes,cut,solved,solutions:[...solutions.values()]};
  }
 }
 return {status:solutions.size?'SAT':'UNSAT',nodes,cut,solved,solutions:[...solutions.values()]};
}
/** Complete a partial feedback permutation without changing any bound pair. */
function complete(f){const a=f.slice(),used=new Set(a.filter(x=>x>=0));let v=0;for(let h=0;h<a.length;h++)if(a[h]<0){while(used.has(v))v++;a[h]=v;used.add(v);}return a;}
function replay(sol,c,w,m=29){
 const f=complete(sol.f);let q=Array(w).fill(sol.k),prev=c[0];const got=[];
 for(const p of sol.p){
  if(p===0){prev=0;got.push(0);continue;}
  let r=0;if((p+q[0])%m===prev){while(r<q.length&&q[r]===q[0])r++;if(r===q.length)r=0;}
  prev=(p+q[r])%m;got.push(prev);q=q.slice(r+1).concat(q.slice(0,r),f[p]);
 }
 return got.every((x,i)=>x===c[i])&&got.length===c.length;
}
module.exports={search,complete,replay};
