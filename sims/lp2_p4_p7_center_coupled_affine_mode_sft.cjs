'use strict';
const fs=require('node:fs');
const path=require('node:path');
// Exact histogram capacity for the center-coupled reflected GP29 raster.
const Q=29,W=928;
const dirs=[];
for(let b=0;b<Q;b++)for(let c=0;c<Q;c++)dirs.push([1,b,c]);
for(let c=0;c<Q;c++)dirs.push([0,1,c]);
const mod=x=>(x%Q+Q)%Q;
const max=a=>Math.max(...a);
function geometry(t,omit){
  const pairs=[],mid=new Int16Array(Q),pos=[],coords=[];
  for(let r=0;r<32;r++){
    const m=t[r*Q+14];mid[m]++;pos.push(r*Q+14);
    for(let i=0;i<14;i++){
      if(omit&&((r===20&&i>=3)||r===31))continue;
      const l=r*Q+i,h=r*Q+28-i;
      pairs.push([t[l],t[h],m]);pos.push(l,h);coords.push([l,h,r*Q+14]);
    }
  }
  return {pairs,mid,pos,coords};
}
function forms(pairs){
  return dirs.map(([a,b,c],i)=>{
    const f=new Int16Array(Q),h=new Int16Array(Q);
    const x=new Uint8Array(pairs.length),y=new Uint8Array(pairs.length);
    for(let k=0;k<pairs.length;k++){
      const [l,r,m]=pairs[k];
      x[k]=(a*l+b*r+c*m)%Q;y[k]=(a*r+b*l+c*m)%Q;
      f[x[k]]++;h[x[k]]++;if(x[k]!==y[k])h[y[k]]++;
    }
    return {i,base:Math.floor(i/Q),f,h,x,y,fmax:max(f),emax:max(h)};
  });
}
function conflicts(A,B,n){
  const pen=new Int16Array(Q*Q);
  for(let k=0;k<n;k++){
    const a=A.x[k],b=B.x[k],c=A.y[k],d=B.y[k];
    if(a!==c&&b!==d){pen[a*Q+d]++;pen[c*Q+b]++}
  }
  return pen;
}
function primary(pairs,mid,minModal){
  const H=forms(pairs),ordered=[...H].sort((a,b)=>b.emax-a.emax);
  let fixed=0,free=0,fw=null,uw=null,examined=0;
  const candidates=[];
  const threshold=minModal-max(mid);
  for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++){
    const A=H[i],B=H[j];if(A.base===B.base)continue;
    const s=A.fmax+B.fmax;
    if(s>fixed){fixed=s;fw={forms:[dirs[A.i],dirs[B.i]],targets:[A.f.indexOf(A.fmax),B.f.indexOf(B.fmax)]}}
  }
  // Any pair of forms skipped by independent modal maxima cannot beat the
  // current maximum or reach the smallest donor modal threshold.
  for(let i=0;i<ordered.length;i++){
    const A=ordered[i];if(A.emax*2<Math.min(threshold,free||threshold))break;
    for(let j=i+1;j<ordered.length;j++){
      const B=ordered[j];if(A.emax+B.emax<Math.min(threshold,free||threshold))break;
      if(A.base===B.base)continue;
      examined++;
      const pen=conflicts(A,B,pairs.length);
      for(let x=0;x<Q;x++)for(let y=0;y<Q;y++){
        const m=A.h[x]+B.h[y]-pen[x*Q+y];
        if(m>free){free=m;uw={forms:[dirs[A.i],dirs[B.i]],targets:[x,y]}}
        if(m>=threshold)candidates.push({A,B,x,y,m});
      }
    }
  }
  // Independent exact replay of extremizing one-mode witnesses.
  function score(w,flip){
    const [a,b]=w.forms,[x,y]=w.targets;
    const hit=(l,r,m)=>Number(mod(a[0]*l+a[1]*r+a[2]*m)===x)+Number(mod(b[0]*l+b[1]*r+b[2]*m)===y);
    return pairs.reduce((s,[l,r,m])=>s+(flip?Math.max(hit(l,r,m),hit(r,l,m)):hit(l,r,m)),0);
  }
  if(score(fw,false)!==fixed||score(uw,true)!==free)throw Error("primary witness");
  return {fixed:fixed+max(mid),free:free+max(mid),fw,uw,examined,candidates};
}
/** @param {{x:Uint8Array,y:Uint8Array}} A @param {{x:Uint8Array,y:Uint8Array}} B
 * Exact additional-mode capacity under one weighted previous-mode lower bound.
 * A strict alternative orientation costs a positive integer and improves the
 * new mode by 1 or 2. Equal-score orientations have no cost.
 */
function nextCaps(A,B,as,bs,weights,required){
  const n=A.x.length,deltas=new Int16Array(n);let gmax=0;
  for(let i=0;i<n;i++){
    let a=0,b=0;
    for(let j=0;j<weights.length;j++){
      a+=weights[j]*(Number(A.x[i]===as[j])+Number(B.x[i]===bs[j]));
      b+=weights[j]*(Number(A.y[i]===as[j])+Number(B.y[i]===bs[j]));
    }
    deltas[i]=a-b;gmax+=Math.max(a,b);
  }
  const slack=gmax-required;
  if(slack<0)return null;
  const ha=new Int16Array(Q),hb=new Int16Array(Q),pen=new Int16Array(Q*Q);
  // If there is excess slack, use the unconditional independent union bound.
  // This is an overestimate and can never reject a valid orientation.
  if(slack>20){
    for(let i=0;i<n;i++){
      const a=A.x[i],b=B.x[i],c=A.y[i],d=B.y[i];
      ha[a]++;hb[b]++;if(a!==c)ha[c]++;if(b!==d)hb[d]++;
    }
    return {gmax,slack,exact:false,cap:(u,v)=>ha[u]+hb[v]};
  }
  const gains=Array.from({length:2*(slack+1)},()=>new Int16Array(Q*Q));
  for(let i=0;i<n;i++){
    let a=A.x[i],b=B.x[i],c=A.y[i],d=B.y[i],cost=deltas[i];
    if(cost===0){
      ha[a]++;hb[b]++;if(a!==c)ha[c]++;if(b!==d)hb[d]++;
      if(a!==c&&b!==d){pen[a*Q+d]++;pen[c*Q+b]++}
      continue;
    }
    if(cost<0){[a,c]=[c,a];[b,d]=[d,b];cost=-cost}
    ha[a]++;hb[b]++;
    if(cost>slack)continue;
    const row=a!==c,col=b!==d;
    if(row){
      for(let v=0;v<Q;v++){
        if(col&&v===b)continue;
        const gain=1+Number(col&&v===d);
        gains[2*cost+gain-1][c*Q+v]++;
      }
    }
    if(col){
      for(let u=0;u<Q;u++){
        if(row&&(u===a||u===c))continue;
        gains[2*cost][u*Q+d]++;
      }
    }
  }
  return {gmax,slack,exact:true,cap(u,v){
    const k=u*Q+v,base=ha[u]+hb[v]-pen[k];
    if(!slack)return base;
    const dp=new Int16Array(slack+1);
    for(let cost=1;cost<=slack;cost++)for(let gain=1;gain<=2;gain++){
      const n=Math.min(gains[2*cost+gain-1][k],Math.floor(slack/cost));
      for(let t=0;t<n;t++)for(let j=slack;j>=cost;j--)dp[j]=Math.max(dp[j],dp[j-cost]+gain);
    }
    return base+dp[slack];
  }};
}
function weightSets(n){
  if(n===1)return [[1]];
  const result=[Array(n).fill(1)];
  for(let i=0;i<n;i++)for(let k of [2,3,4]){
    const w=Array(n).fill(1);w[i]=k;result.push(w);
  }
  return result;
}
const distinct=a=>[...new Set(a)];
function removeOne(a,x){const b=[...a];b.splice(b.indexOf(x),1);return b}
function profiles(native,pos){
  const out=[];
  for(let s=0;s+W<=native.length;s++){
    const h=new Int16Array(Q);for(let p of pos)h[native[s+p]]++;
    out.push({s,counts:[...h].sort((a,b)=>b-a)});
  }
  return out;
}
/** Enumerate all candidate first-mode targets and center preimage counts, then
 * exact second-mode capacities. Center is a single permutation, so the
 * preimage counts for different desired output symbols must be distinct slots.
 */
function secondGate(first,mid,goals){
  const cap=Object.fromEntries(goals.map(x=>[x,-1]));
  const counts=Object.fromEntries(goals.map(x=>[x,0]));
  const witness={};
  for(let {A,B,x,y,m} of first.candidates)for(let c1 of distinct(mid)){
    const rest=removeOne(mid,c1),c2=max(rest);
    for(let M of goals){
      if(m+c1<M)continue;
      const g=nextCaps(A,B,[x],[y],[1],M-c1);
      if(!g)continue;
      counts[M]++;
      for(let u=0;u<Q;u++){
        if(u===x)continue;
        for(let v=0;v<Q;v++){
          if(v===y)continue;
          const b=g.cap(u,v)+c2;
          if(b>cap[M]){
            cap[M]=b;witness[M]={forms:[dirs[A.i],dirs[B.i]],first:[x,y],second:[u,v],centerCounts:[c1,c2],slack:g.slack,exact:g.exact};
          }
        }
      }
    }
  }
  return {cap,counts,witness};
}
/** Test one finite ranked frequency profile through k modes. All remaining
 * states satisfy necessary exact single-weight bounds, but are not asserted
 * to share one simultaneous orientation unless explicitly reconstructed. */
function profileGate(first,mid,goal,k){
  const visits=Array(k).fill(0),survivors=Array(k).fill(0);
  let sample=null;
  function descend(A,B,as,bs,cs,rest){
    const d=as.length;survivors[d-1]++;
    if(d===k){
      if(!sample)sample={forms:[dirs[A.i],dirs[B.i]],a:as,b:bs,center:cs};
      return;
    }
    const constraints=weightSets(d).map(weights=>{
      const required=weights.reduce((s,w,i)=>s+w*(goal[i]-cs[i]),0);
      return nextCaps(A,B,as,bs,weights,required);
    });
    if(constraints.some(x=>!x))return;
    constraints.sort((a,b)=>a.slack-b.slack);
    for(let u=0;u<Q;u++){
      if(as.includes(u))continue;
      for(let v=0;v<Q;v++){
        if(bs.includes(v))continue;
        visits[d]++;
        let cap=Infinity;
        for(let g of constraints){
          cap=Math.min(cap,g.cap(u,v));
          if(cap+max(rest)<goal[d])break;
        }
        if(cap+max(rest)<goal[d])continue;
        for(let c of distinct(rest)){
          if(cap+c<goal[d])continue;
          descend(A,B,[...as,u],[...bs,v],[...cs,c],removeOne(rest,c));
        }
      }
    }
  }
  for(let {A,B,x,y,m} of first.candidates)for(let c of distinct(mid)){
    visits[0]++;
    if(m+c>=goal[0])descend(A,B,[x],[y],[c],removeOne(mid,c));
  }
  return {goal:goal.slice(0,k),visits,survivors,sample};
}
function positiveControl(native){
  const p=native.slice(400,400+W),c=p.slice(),perm=Array.from({length:Q},(_,i)=>(7*i+4)%Q);
  const inv=Array(Q);perm.forEach((v,i)=>inv[v]=i);
  const A=[1,4,25],B=[1,9,20],det=mod(A[0]*B[1]-A[1]*B[0]),di=Array.from({length:Q},(_,i)=>i).find(i=>mod(i*det)===1);
  const masks=[];
  for(let r=0;r<32;r++){
    const m=mod(3*p[r*Q+14]+8);c[r*Q+14]=m;
    for(let i=0;i<14;i++){
      const l=r*Q+i,h=r*Q+28-i,inFlip=(r+i)%3===0,outFlip=(r*2+i)%5===0;
      const a=outFlip?p[h]:p[l],b=outFlip?p[l]:p[h];
      const x=mod(inv[a]-A[2]*m),y=mod(inv[b]-B[2]*m);
      const L=mod(di*(B[1]*x-A[1]*y)),R=mod(di*(A[0]*y-B[0]*x));
      c[l]=inFlip?R:L;c[h]=inFlip?L:R;masks.push([inFlip,outFlip]);
    }
  }
  let re=0,k=0;
  for(let r=0;r<32;r++){
    const m=c[r*Q+14];if(mod(10*(m-8))!==p[r*Q+14])throw Error("center inverse");re++;
    for(let i=0;i<14;i++){
      const l=r*Q+i,h=r*Q+28-i,[inFlip,outFlip]=masks[k++],L=c[inFlip?h:l],R=c[inFlip?l:h];
      const x=perm[mod(A[0]*L+A[1]*R+A[2]*m)],y=perm[mod(B[0]*L+B[1]*R+B[2]*m)];
      if((outFlip?y:x)!==p[l]||(outFlip?x:y)!==p[h])throw Error("pair inverse");re+=2;
    }
  }
  const g=geometry(c,false),H=forms(g.pairs),a=H.find(h=>dirs[h.i].join()===A.join()),b=H.find(h=>dirs[h.i].join()===B.join());
  const counts=Array(Q).fill(0);for(let v of p)counts[v]++;
  const modes=Array.from({length:Q},(_,i)=>i).sort((i,j)=>counts[j]-counts[i]).slice(0,4);
  let as=[],bs=[],cs=[],checked=[];
  for(let d=0;d<modes.length;d++){
    const v=modes[d],u=inv[v],cm=g.mid[mod(3*v+8)];
    for(let w of d===0?[]:weightSets(d)){
      const req=w.reduce((s,t,i)=>s+t*(counts[modes[i]]-cs[i]),0);
      const cap=nextCaps(a,b,as,bs,w,req);
      if(!cap||cap.cap(u,u)+cm<counts[v])throw Error("native planted mode rejected");
      checked.push({depth:d+1,weights:w,exact:cap.exact});
    }
    as.push(u);bs.push(u);cs.push(cm);
  }
  return {replayed:re,forms:[A,B],topCounts:modes.map(v=>counts[v]),weightedChecks:checked.length};
}
function smallBruteControl(){
  // Independently exhaust all 2^8 input masks for a fixed set of arbitrary
  // weighted targets; compare every candidate target pair with sparse DP.
  const x=Uint8Array.from([1,5,9,8,4,7,2,3]),y=Uint8Array.from([2,5,8,9,7,4,3,1]);
  const A={x,y},B={x:Uint8Array.from([5,1,8,4,9,2,3,7]),y:Uint8Array.from([1,2,4,8,7,9,3,5])};
  const as=[1,8],bs=[5,4],w=[2,1];let tests=0;
  for(let req of [4,7,9]){
    const g=nextCaps(A,B,as,bs,w,req);
    if(!g)continue;
    if(!g.exact)throw Error("tiny DP not exact");
    for(let u=0;u<Q;u++)for(let v=0;v<Q;v++){
      let mx=-1;
      for(let mask=0;mask<256;mask++){
        let first=0,next=0;
        for(let i=0;i<8;i++){
          const a=(mask>>i)&1?A.y[i]:A.x[i],b=(mask>>i)&1?B.y[i]:B.x[i];
          first+=w[0]*(Number(a===as[0])+Number(b===bs[0]))+w[1]*(Number(a===as[1])+Number(b===bs[1]));
          next+=Number(a===u)+Number(b===v);
        }
        if(first>=req)mx=Math.max(mx,next);
      }
      if(mx!==g.cap(u,v))throw Error("sparse DP mismatch");
      tests++;
    }
  }
  return {cases:tests};
}
function run(original,native){
  if(original.length!==W)throw Error("wrong raster");
  const result=[];
  for(let omit of [false,true]){
    const g=geometry(original,omit),pro=profiles(native,g.pos),minModal=Math.min(...pro.map(x=>x.counts[0]));
    const first=primary(g.pairs,g.mid,minModal);
    const surviving1=pro.filter(x=>x.counts[0]<=first.free);
    const goals=distinct(surviving1.map(x=>x.counts[0])).sort((a,b)=>a-b);
    const second=secondGate(first,g.mid,goals),surviving2=surviving1.filter(x=>x.counts[1]<=second.cap[x.counts[0]]);
    const byProfile=new Map();
    for(let x of surviving2){
      const key=x.counts.slice(0,5).join();
      if(!byProfile.has(key))byProfile.set(key,profileGate(first,g.mid,x.counts,5));
    }
    const deeper=surviving2.map(x=>({offset:x.s,counts:x.counts.slice(0,5),...byProfile.get(x.counts.slice(0,5).join())}));
    let centerCompatible=0;
    for(let st=0;st+W<=native.length;st++){
      const f=new Map(),r=new Map();let ok=true;
      for(let i=0;i<32;i++){
        const a=original[i*Q+14],b=native[st+i*Q+14];
        if((f.has(a)&&f.get(a)!==b)||(r.has(b)&&r.get(b)!==a)){ok=false;break}
        f.set(a,b);r.set(b,a);
      }
      if(ok)centerCompatible++;
    }
    result.push({omit,nPairs:g.pairs.length,centerMax:max(g.mid),windows:pro.length,minModal,fixedCap:first.fixed,freeCap:first.free,fixedWitness:first.fw,freeWitness:first.uw,primaryCandidates:first.candidates.length,examinedPairs:first.examined,oneMode:surviving1.length,twoMode:surviving2.length,second,threeMode:deeper.filter(x=>x.survivors[2]).length,fourMode:deeper.filter(x=>x.survivors[3]).length,fiveMode:deeper.filter(x=>x.survivors[4]).length,deeper,alignedCenterCompatible:centerCompatible});
  }
  return {schema:1,directions:dirs.length,independentUnorderedFormPairs:dirs.length*(dirs.length-Q)/2,scopes:result,positiveControl:positiveControl(native),tinyExhaustive:smallBruteControl()};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/derived/dukotah-r37-lp1-map-runes.json"];
const [corpus,native]=paths.map(p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8')));
console.log(JSON.stringify(run(corpus.pages.slice(4,8).flatMap(p=>p.indices),native.key),null,2));
