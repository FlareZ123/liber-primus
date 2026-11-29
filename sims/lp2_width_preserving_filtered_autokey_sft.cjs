'use strict';
// Exact width-preserving filtered-autokey support. No seed or language fitting.
const assert=require('node:assert/strict');
/** @param {number[]} q @param {number} prev @param {number} p @param {number} m */
function send(q,prev,p,m=29){
  if(p===0)return {c:0,q:q.slice(),rot:0};
  let rot=0;
  if((p+q[0])%m===prev){while(rot<q.length&&q[rot]===q[0])rot++;if(rot===q.length)rot=0;}
  return {c:(p+q[rot])%m,q:q.slice(rot+1).concat(q.slice(0,rot),p),rot};
}
/** @param {number[]} q @param {number} prev @param {number} c @param {number} m */
function inverse(q,prev,c,m=29){
  const a=[(c-q[0]+m)%m];
  const j=q.findIndex(x=>x!==q[0]);
  if(j>0)a.push((c-q[j]+m)%m);
  if(c===0)a.push(0);
  const out=[];
  for(const p of new Set(a)){const s=send(q,prev,p,m);if(s.c===c)out.push({p,q:s.q,rot:s.rot});}
  return out;
}
const enc=q=>String.fromCharCode(...q),dec=s=>Array.from(s,x=>x.charCodeAt(0));
function anchor(c,w,m=29){
  const out=[];
  for(let k=0;k<m;k++){let p=(c-k+m)%m;if(p!==0)out.push(enc(Array(w-1).fill(k).concat(p)));}
  return out;
}
/** Exhaust all state trajectories unless the declared cap is exceeded. */
function support(c,a,b,w,m=29,cap=250000){
  let states=new Set(anchor(c[a],w,m)),max=states.size;
  for(let i=a+1;i<=b;i++){
    const next=new Set();
    for(const s of states){
      for(const t of inverse(dec(s),c[i-1],c[i],m))next.add(enc(t.q));
      if(next.size>cap)return {status:'UNKNOWN',at:i,max:next.size};
    }
    max=Math.max(max,next.size);states=next;
    if(!states.size)return {status:'UNSAT',at:i,max};
  }
  return {status:'SAT',at:b,max,end:states.size,states:[...states].map(dec)};
}
function allq(m,w,fn,q=[]){if(q.length===w){fn(q);return;}for(let x=0;x<m;x++)allq(m,w,fn,q.concat(x));}
function run(j,native){
  let local=0,paths=0,anchors=0;
  // Entire small-alphabet local inverse and anchored-state lemma.
  for(const m of [3,5,7])for(const w of [2,3,4])allq(m,w,q=>{
    for(let v=0;v<m;v++)for(let c=0;c<m;c++){
      const brute=[];for(let p=0;p<m;p++){const t=send(q,v,p,m);if(t.c===c)brute.push(p);}
      const got=inverse(q,v,c,m).map(t=>t.p).sort((a,b)=>a-b);
      assert.deepEqual(got,brute);local++;
      if(c===v&&c!==0&&got.length){assert(q.every(x=>x===q[0]));anchors++;}
    }
  });
  // Brute all 4-symbol plaintext suffixes from every anchor state.
  for(const m of [3,5])for(const w of [2,3])for(let c0=1;c0<m;c0++){
    const exact=new Map();
    for(const s of anchor(c0,w,m))allq(m,4,p=>{
      let q=dec(s),prev=c0;const cs=[c0];
      for(const x of p){const t=send(q,prev,x,m);q=t.q;prev=t.c;cs.push(prev);}
      const key=enc(cs);
      if(!exact.has(key))exact.set(key,new Set());
      exact.get(key).add(enc(q));
    });
    allq(m,4,cs=>{
      const c=[c0,...cs];const got=support(c,0,4,w,m);
      const truth=exact.get(enc(c))||new Set();
      assert.equal(got.status,truth.size?'SAT':'UNSAT');
      if(truth.size)assert.deepEqual(new Set(got.states.map(enc)),truth);
      paths++;
    });
  }
  const pages=j.pages.filter(p=>p.page<=55&&p.indices.length);
  const pairs=[];
  for(const p of pages){
    const a=[];for(let i=1;i<p.indices.length;i++)if(p.indices[i]!==0&&p.indices[i]===p.indices[i-1])a.push(i);
    for(let i=1;i<a.length;i++)pairs.push({page:p.page,a:a[i-1],b:a[i],gap:a[i]-a[i-1],c:p.indices});
  }
  pairs.sort((a,b)=>a.gap-b.gap||a.page-b.page||a.a-b.a);
  const results={};
  for(const w of [8,13]){
    results[w]=[];
    for(const x of pairs){
      const r=support(x.c,x.a,x.b,w);
      results[w].push({page:x.page,a:x.a,b:x.b,gap:x.gap,...r,states:undefined});
      if(r.status==='UNSAT')break; // A single original within-page contradiction excludes the fixed model.
    }
  }
  // Native plants start from a genuine homogeneous repeat, then consume independent solved prose.
  // The true post-anchor state must survive an exact receiver over the first 24 native runes.
  const control=[];
  for(const w of [8,13])for(let k of [1,7,19]){
    let p0=(k+3)%29;const c0=(p0+k)%29;
    assert(c0!==0);let q=Array(w).fill(k);const t=send(q,c0,p0);q=t.q;
    const c=[c0];const plain=native.slice(k,k+24);
    for(const p of plain){const t=send(q,c[c.length-1],p);c.push(t.c);q=t.q;}
    const s=support(c,0,plain.length,w);
    assert.equal(s.status,'SAT');assert(s.states.some(t=>enc(t)===enc(q)));
    control.push({w,k,length:plain.length,end:s.end,max:s.max});
  }
  // Exact all-width identity-feedback certificate.
  const p27=pages.find(p=>p.page===27).indices;
  assert.deepEqual(p27.slice(83,91),[3,3,5,24,18,26,18,18]);
  const allWidth=[];
  for(let w=1;w<=3;w++){
    const contradictions=[];
    for(const p of pages){
      const a=p.indices.findIndex((x,i)=>i>0&&x!==0&&x===p.indices[i-1]);
      if(a<0)continue;
      const r=support(p.indices,a,p.indices.length-1,w);
      assert(r.status!=='UNKNOWN');
      if(r.status==='UNSAT')contradictions.push({page:p.page,a,at:r.at,max:r.max});
    }
    assert(contradictions.length>0);
    allWidth.push({w,contradictions});
  }
  for(let w=4;w<=8;w++){
    const r=support(p27,84,90,w);
    assert.equal(r.status,'UNSAT');allWidth.push({w,witness:{page:27,a:84,b:90,...r}});
  }
  // Width >=8: initial marked block of 7 original k's (plus any extra copies)
  // survives the six transitions. Rotation moves a whole leading equal run;
  // acceptance removes at most one marked k. Extra copies can never be observed
  // by the choice of first distinct key or the homogeneity test. Compress to w=8.
  return {local,paths,anchors,originalPairCount:pairs.length,results,control,allWidth};
}
module.exports={send,inverse,support,run};
if(require.main===module){
 const fs=require('node:fs');
 const j=JSON.parse(fs.readFileSync('resources/liber-primus/lp2-corpus.json','utf8'));
 console.log(JSON.stringify(run(j,j.pages.find(p=>p.page===57).indices),null,2));
}
