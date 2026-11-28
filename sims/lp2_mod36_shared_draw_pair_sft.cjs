"use strict";
/**
 * Joint mod36 silent-channel key inference. The exact four-flag receiver
 * marginalizes all alignments and unbounded invisible draws for the fresh
 * plaintext-proposal variant; actual held-plaintext strict retries are a
 * deliberately separate calibration. No source-authenticated LP2 cipher claim.
 * node sims/lp2_mod36_shared_draw_pair_sft.cjs [controls|posterior|original] [start] [count]
 */
const M=36,V=29,P=30,mod=x=>(x+M)%M;
function train(raw){
  const gp=JSON.parse(raw.gp),T=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  function encode(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){
    w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
    for(let j=0;j<w.length;){const t=w.startsWith("ING",j)?{s:"ING",i:21}:w.startsWith("IO",j)?{s:"IO",i:27}:T.find(x=>w.startsWith(x.s,j));if(!t)throw Error(w);out.push(t.i);j+=t.s.length;}out.push(29);
  }return out;}
  const counts=new Float64Array(M),held=[];
  for(const s of [raw.gibran,raw.shakespeare,raw.emerson]){const x=encode(s),j=Math.floor(x.length*.57);for(let i=0;i<j;i++)counts[x[i]]++;held.push(x.slice(j+500));}
  const N=counts.reduce((s,x)=>s+x,0),f=Array.from(counts,x=>x/N);
  return {gp,f,held,counts:Array.from(counts)};
}
function model(f,independent=false){
  const q=Array.from({length:M+1},()=>new Float64Array(M+1)),ah=new Float64Array(M+1),bh=new Float64Array(M+1);
  const keyXY=Array.from({length:M},()=>Array.from({length:M},()=>new Float64Array(M)));
  const keyAH=Array.from({length:M},()=>new Float64Array(M)),keyBH=Array.from({length:M},()=>new Float64Array(M));
  for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let k=0;k<M;k++){
    const z=independent?1/(M*M*M):f[mod(x-k)]*f[mod(y-k)]/M;
    q[x][y]+=z;keyXY[x][y][k]=z;
    if(y>=V){ah[x]+=z;keyAH[x][k]+=z;}if(x>=V){bh[y]+=z;keyBH[y][k]+=z;}
  }
  let hh=0;for(let x=V;x<M;x++)hh+=ah[x];
  for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let k=0;k<M;k++)keyXY[x][y][k]/=q[x][y];
  for(let x=0;x<M;x++)for(let k=0;k<M;k++){keyAH[x][k]/=ah[x];keyBH[x][k]/=bh[x];}
  return {q,ah,bh,hh,keyXY,keyAH,keyBH,f};
}
function tail(C){
  const n=C.length,t=new Float64Array(n+1).fill(1);
  for(let i=n-1;i>=1;i--)t[i]=t[i+1]*(C[i]===C[i-1]?7/35:36/35);
  return t;
}
function solo(C){let l=0;for(let i=1;i<C.length;i++)l+=Math.log(C[i]===C[i-1]?7/35:36/35);return l;}
function rng(seed){let s=seed>>>0;return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)%n;};}
function sender(P,K,n,retry){
  let last=-1,i=0,j=0;const out=[];
  while(out.length<n&&i<P.length&&j<K.length){
    const p=P[i],k=K[j],c=(p+k)%M,draw=j++;
    if(c===last){if(!retry)i++;continue;}
    last=c;i++;if(c<V)out.push({c,p,k,draw,plain:i-1});
  }
  if(out.length!==n)throw Error("plant too short");return out;
}
function forward(A,B,m,posterior=false){
  const n=A.length,z=B.length,W=z+1,idx=(i,j)=>4*(i*W+j);
  const F=new Float64Array(4*(n+1)*W),G=posterior?new Float64Array(F.length):null;
  const ta=tail(A),tb=tail(B);
  const {q,ah,bh,hh}=m;
  F[0]=1;let total=0;
  function boundary(i,j,s){
    if(i===n&&j===z)return 1;
    if(i===n){if(j===0||(s&1))return tb[j+1];return tb[j];}
    if(j===z){if(i===0||(s&2))return ta[i+1];return ta[i];}
    throw Error("not boundary");
  }
  for(let i=0;i<=n;i++)for(let j=0;j<=z;j++){
    const k=idx(i,j);
    if(i===n||j===z){for(let s=0;s<4;s++)total+=F[k+s]*boundary(i,j,s);continue;}
    const a=i?A[i-1]:M,b=j?B[j-1]:M,x=A[i],y=B[j];
    // Null closure is triangular: V,V -> V,H / H,V -> H,H.
    const t0=F[k]/(1-q[a][b]),
      t1=(F[k+1]+t0*ah[a])/(1-ah[a]),
      t2=(F[k+2]+t0*bh[b])/(1-bh[b]),
      t3=(F[k+3]+(t0+t1+t2)*hh)/(1-hh);
    if(G){G[k]=t0;G[k+1]=t1;G[k+2]=t2;G[k+3]=t3;}
    const xa=x!==a,ya=y!==b;
    const am=(xa?t0+t1:0)+t2+t3,bm=(ya?t0+t2:0)+t1+t3,
      dm=(xa&&ya?t0:0)+(xa?t1:0)+(ya?t2:0)+t3;
    let u=idx(i+1,j),v=idx(i,j+1),d=idx(i+1,j+1);
    F[u]+=((xa?t0:0)+t2)*q[x][b]*V;
    F[u+1]+=am*ah[x]*V;
    F[v]+=((ya?t0:0)+t1)*q[a][y]*V;
    F[v+2]+=bm*bh[y]*V;
    F[d]+=dm*q[x][y]*V*V;
  }
  if(!Number.isFinite(total)||total<=0)throw Error("invalid joint likelihood");
  const score=Math.log(total)-solo(A)-solo(B);
  if(!posterior)return {score};
  const R=new Float64Array(F.length),align=new Float64Array(n*z);
  const pa=Array.from({length:n},()=>new Float64Array(P)),pb=Array.from({length:z},()=>new Float64Array(P));
  const da=new Float64Array(n+1),db=new Float64Array(z+1);
  let bmass=0;
  function add(dst,x,prob,weight){if(weight===0)return;for(let p=0;p<P;p++)dst[p]+=weight*prob[mod(x-p)];}
  for(let i=n;i>=0;i--)for(let j=z;j>=0;j--){
    const k=idx(i,j);
    if(i===n||j===z){
      for(let s=0;s<4;s++){
        R[k+s]=boundary(i,j,s);const w=F[k+s]*R[k+s]/total;bmass+=w;
        if(i<n)da[i]+=w;if(j<z)db[j]+=w;
      }
      continue;
    }
    const a=i?A[i-1]:M,b=j?B[j-1]:M,x=A[i],y=B[j],xa=x!==a,ya=y!==b;
    const u=idx(i+1,j),v=idx(i,j+1),d=idx(i+1,j+1);
    const ar=q[x][b]*V*R[u],ahh=ah[x]*V*R[u+1],br=q[a][y]*V*R[v],bhh=bh[y]*V*R[v+2],both=q[x][y]*V*V*R[d];
    // Backward before null closure. Solve in reverse topological order.
    for(let s=3;s>=0;s--){
      const af=(s&2)!==0,bf=(s&1)!==0,okA=af||xa,okB=bf||ya;
      let r=0;
      if(okA)r+=ahh+(!bf?ar:0);
      if(okB)r+=bhh+(!af?br:0);
      if(okA&&okB)r+=both;
      if(s===3)r/=1-hh;
      else if(s===2)r=(r+hh*R[k+3])/(1-bh[b]);
      else if(s===1)r=(r+hh*R[k+3])/(1-ah[a]);
      else r=(r+ah[a]*R[k+1]+bh[b]*R[k+2]+hh*R[k+3])/(1-q[a][b]);
      R[k+s]=r;
    }
    // Posterior of each emitted event, using forward null closure.
    const t0=G[k],t1=G[k+1],t2=G[k+2],t3=G[k+3];
    const am=(xa?t0+t1:0)+t2+t3,bm=(ya?t0+t2:0)+t1+t3,
      dm=(xa&&ya?t0:0)+(xa?t1:0)+(ya?t2:0)+t3;
    const wD=dm*both/total,wAH=am*ahh/total,wBH=bm*bhh/total,
      wAR=((xa?t0:0)+t2)*ar/total,wBR=((ya?t0:0)+t1)*br/total;
    align[i*z+j]=wD;
    add(pa[i],x,m.keyXY[x][y],wD);add(pb[j],y,m.keyXY[x][y],wD);
    add(pa[i],x,m.keyAH[x],wAH);add(pb[j],y,m.keyBH[y],wBH);
    if(b<M)add(pa[i],x,m.keyXY[x][b],wAR);
    if(a<M)add(pb[j],y,m.keyXY[a][y],wBR);
  }
  let aacc=0,bacc=0,err=0;
  for(let i=0;i<n;i++){aacc+=da[i];for(let p=0;p<P;p++)pa[i][p]+=aacc*m.f[p];err=Math.max(err,Math.abs(pa[i].reduce((s,x)=>s+x,0)-1));}
  for(let j=0;j<z;j++){bacc+=db[j];for(let p=0;p<P;p++)pb[j][p]+=bacc*m.f[p];err=Math.max(err,Math.abs(pb[j].reduce((s,x)=>s+x,0)-1));}
  const backwardError=Math.abs(R[0]/total-1);
  if(err>1e-8||backwardError>1e-8||Math.abs(bmass-1)>1e-8)throw Error("posterior conservation "+[err,backwardError,bmass]);
  return {score,align,pa,pb,err,backwardError,bmass};
}
function argmax(a){let k=0;for(let i=1;i<a.length;i++)if(a[i]>a[k])k=i;return k;}
function evaluate(A,B,r,m){
  const aligned=new Map(B.map((b,j)=>[b.draw,j]));let n=0,prob=0,match=0,oracle=0,oracleN=0;
  for(let i=0;i<A.length;i++)if(aligned.has(A[i].draw)){
    const j=aligned.get(A[i].draw),p=r.align[i*B.length+j];prob+=p;match+=argmax(r.align.subarray(i*B.length,(i+1)*B.length))===j;n++;
    const v=m.keyXY[A[i].c][B[j].c];oracle+=argmax(v)===A[i].k;oracleN++;
  }
  let hits=0,base=0,truth=0,post=0;
  for(const [C,Q] of [[A,r.pa],[B,r.pb]])for(let i=0;i<C.length;i++){
    const p=C[i].p;hits+=argmax(Q[i])===p;base+=argmax(m.f)===p;truth++;post+=Q[i][p];
  }
  return {paired:n,meanTruePairPosterior:prob/n,pairedArgmax:match/n,keyEventMAP:hits/truth,priorMAP:base/truth,meanTrueRunePosterior:post/truth,oraclePairKeyMAP:oracle/oracleN,conservation:r.err};
}
function experiment(raw,mode="controls",start=0,count=24){
  const t=train(raw),m=model(t.f),nullm=model(t.f,true),out={mode,start,count,rows:[],counts:t.counts};
  // Factorized independent proposals must give exactly zero log likelihood ratio.
  const test=forward([1,1,5,7,7,8],[1,6,6,2,7],nullm).score;
  if(Math.abs(test)>1e-10)throw Error("independent factorization "+test);
  if(mode==="original"){
    const pair=[{name:"p8/p47 [38,206)",A:t.gp.pages[8].indices.slice(38,206),B:t.gp.pages[47].indices.slice(38,206)},
      {name:"p8[12,235)/p40[8,231)",A:t.gp.pages[8].indices.slice(12,235),B:t.gp.pages[40].indices.slice(8,231)}];
    for(const x of pair){const r=forward(x.A,x.B,m,true),a=r.pa.map(argmax),b=r.pb.map(argmax);out.rows.push({name:x.name,len:x.A.length,score:r.score,conservation:r.err,posteriorMAP:[a,b],translit:[a,b].map(P=>P.map(p=>p===29?" ":t.gp.translit[p]).join("")),alignment:{meanMax:Array.from({length:x.A.length},(_,i)=>Math.max(...r.align.subarray(i*x.B.length,(i+1)*x.B.length))).reduce((s,x)=>s+x,0)/x.A.length}});}
    return out;
  }
  for(const len of [168,223])for(let i=start;i<start+count;i++){
    const r=rng(0x753f21+i*1471+len*391),u=t.held[i%3],v=t.held[(i+1)%3],
      a=r(u.length-3*len),b=r(v.length-3*len),A=u.slice(a,a+3*len),B=v.slice(b,b+3*len),
      K=Array.from({length:6*len},()=>r(M)),L=Array.from({length:6*len},()=>r(M));
    for(const retry of [true,false]){
      const aa=sender(A,K,len,retry),bb=sender(B,K,len,retry),cc=sender(B,L,len,retry);
      const x=forward(aa.map(z=>z.c),bb.map(z=>z.c),m,mode==="posterior"),y=forward(aa.map(z=>z.c),cc.map(z=>z.c),m);
      out.rows.push({len,i,retry,common:x.score,independent:y.score,...(mode==="posterior"?evaluate(aa,bb,x,m):{})});
    }
  }
  return out;
}
if(typeof module!=="undefined")module.exports={train,model,sender,forward,experiment};
if(typeof require!=="undefined"&&typeof module!=="undefined"&&require.main===module){
  const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
  const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
  console.log(JSON.stringify(experiment(raw,process.argv[2]||"controls",Number(process.argv[3]||0),Number(process.argv[4]||24)),null,2));
}
