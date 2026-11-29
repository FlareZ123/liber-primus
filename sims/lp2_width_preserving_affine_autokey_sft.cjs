'use strict';
/** GP29 width-preserving filtered affine plaintext feedback. */
const enc=q=>String.fromCharCode(...q),dec=s=>Array.from(s,x=>x.charCodeAt(0));
function send(q,prev,p,a,b,m=29){
 if(!p)return {c:0,q:q.slice()};
 let rot=0;
 if((p+q[0])%m===prev){
  while(rot<q.length&&q[rot]===q[0])rot++;
  if(rot===q.length)rot=0;
 }
 return {c:(p+q[rot])%m,q:q.slice(rot+1).concat(q.slice(0,rot),(a*p+b)%m)};
}
function inverse(q,prev,c,a,b,m=29){
 const candidates=[(c-q[0]+m)%m],j=q.findIndex(x=>x!==q[0]);
 if(j>0)candidates.push((c-q[j]+m)%m);
 if(c===0)candidates.push(0);
 const out=[];
 for(const p of new Set(candidates)){const t=send(q,prev,p,a,b,m);if(t.c===c)out.push({p,q:t.q});}
 return out;
}
function initial(c,w,a,b,m=29){
 const out=new Set();
 for(let k=0;k<m;k++){const p=(c-k+m)%m;if(p)out.add(enc(Array(w-1).fill(k).concat((a*p+b)%m)));}
 return out;
}
function support(c,i,j,w,a,b,m=29,cap=250000){
 let S=initial(c[i],w,a,b,m),max=S.size;
 for(let t=i+1;t<=j;t++){
  const N=new Set();
  for(const s of S){
   for(const v of inverse(dec(s),c[t-1],c[t],a,b,m))N.add(enc(v.q));
   if(N.size>cap)return {status:'UNKNOWN',at:t,max:N.size};
  }
  S=N;max=Math.max(max,S.size);
  if(!S.size)return {status:'UNSAT',at:t,max};
 }
 return {status:'SAT',end:S.size,max};
}
function pairs(j){
 const out=[];
 for(const p of j.pages.filter(p=>p.page<=55&&p.indices.length)){
  const aa=[];for(let i=1;i<p.indices.length;i++)if(p.indices[i]!==0&&p.indices[i]===p.indices[i-1])aa.push(i);
  for(let i=1;i<aa.length;i++)out.push({page:p.page,i:aa[i-1],j:aa[i],g:aa[i]-aa[i-1],c:p.indices});
 }
 return out.sort((a,b)=>a.g-b.g||a.page-b.page||a.i-b.i);
}
const maps=()=>Array.from({length:812},(_,i)=>[1+Math.floor(i/29),i%29]);
function high(j,maxGap=11,cap=250000){
 let alive=maps(),rows=[],cert=[];
 for(const p of pairs(j).filter(x=>x.g<=maxGap)){
  let next=[],unsat=0,unknown=0;
  for(const [a,b] of alive){
   const w=p.g+2,r=support(p.c,p.i,p.j,w,a,b,29,cap);
   if(r.status==='UNSAT'){cert.push({a,b,w,page:p.page,i:p.i,j:p.j,...r});unsat++;}
   else{next.push([a,b]);if(r.status==='UNKNOWN')unknown++;}
  }
  rows.push({page:p.page,i:p.i,j:p.j,g:p.g,unsat,unknown,remaining:next.length});alive=next;
  if(!alive.length)break;
 }
 return {rows,cert,alive};
}
module.exports={send,inverse,initial,support,pairs,maps,high};
