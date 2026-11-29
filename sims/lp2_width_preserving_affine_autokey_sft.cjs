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

function run(j,native){
 const assert=require('node:assert/strict');let local=0;
 // Independent local completeness checks for every feedback affine map at small moduli.
 function allq(m,w,fn,q=[]){if(q.length===w){fn(q);return;}for(let x=0;x<m;x++)allq(m,w,fn,q.concat(x));}
 for(const m of [3,5])for(let a=1;a<m;a++)for(let b=0;b<m;b++)for(const w of [1,2,3]){
  allq(m,w,q=>{for(let prev=0;prev<m;prev++)for(let c=0;c<m;c++){
   const expected=[];for(let p=0;p<m;p++){const t=send(q,prev,p,a,b,m);if(t.c===c)expected.push(p);}
   assert.deepEqual(inverse(q,prev,c,a,b,m).map(x=>x.p).sort((a,b)=>a-b),expected);local++;
  }});
 }
 const h=high(j);assert.equal(h.alive.length,0);assert.equal(h.rows[0].unsat,812);
 const rows=[];
 for(let w=1;w<=7;w++){
  let alive=maps(),rr=[];
  for(const x of pairs(j).filter(x=>x.g<=30)){
   let next=[],unknown=0;
   for(const [a,b]of alive){const r=support(x.c,x.i,x.j,w,a,b);if(r.status!=='UNSAT'){next.push([a,b]);if(r.status==='UNKNOWN')unknown++;}}
   rr.push({page:x.page,i:x.i,j:x.j,g:x.g,eliminated:alive.length-next.length,unknown,left:next.length});alive=next;
   if(!alive.length)break;
  }
  const pageRows=[];
  if(alive.length)for(const p of j.pages.filter(p=>p.page<=55&&p.indices.length)){
   const i=p.indices.findIndex((x,i)=>i>0&&x!==0&&x===p.indices[i-1]);if(i<0)continue;
   const next=[];let unknown=0;
   for(const [a,b]of alive){const r=support(p.indices,i,p.indices.length-1,w,a,b);if(r.status!=='UNSAT'){next.push([a,b]);if(r.status==='UNKNOWN')unknown++;}}
   if(next.length!==alive.length||unknown)pageRows.push({page:p.page,eliminated:alive.length-next.length,left:next.length,unknown});
   alive=next;if(!alive.length)break;
  }
  assert.equal(alive.length,0);rows.push({w,rr,pageRows,alive});
 }
 // Native anchored plants retain at least one legal path under the actual feedback.
 const controls=[];
 for(const w of [2,8,13])for(const [a,b]of [[1,0],[20,10],[28,17]]){
  const k=7,p0=3,c0=(p0+k)%29;let q=send(Array(w).fill(k),c0,p0,a,b).q;
  const c=[c0];for(const p of native.slice(7,31)){
   const t=send(q,c.at(-1),p,a,b);assert(inverse(q,c.at(-1),t.c,a,b).some(x=>x.p===p&&enc(x.q)===enc(t.q)));q=t.q;c.push(t.c);
  }
  const r=support(c,0,c.length-1,w,a,b);assert.equal(r.status,'SAT');controls.push({w,a,b,...r});
 }
 return {local,high:h.rows,rows,controls};
}
module.exports.run=run;
if(require.main===module){
 const fs=require('node:fs');
 const j=JSON.parse(fs.readFileSync('resources/liber-primus/lp2-corpus.json','utf8'));
 console.log(JSON.stringify(run(j,j.pages.find(p=>p.page===57).indices),null,2));
}
