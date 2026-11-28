"use strict";
/**
 * Blind shared-key prefix beam for the strict mod36 silent sender.
 * The single-track factor is exact for a GP29+SPACE bigram plaintext
 * prior and held plaintext across repeat rejections. Beyond a candidate
 * common key prefix, tracks have independent uniform future draws.
 * Beam pruning of KEY prefixes is explicit; no claim of global MAP.
 *
 * node sims/lp2_mod36_shared_prefix_key_sft.cjs [control|original] [scope] [seed] [beam] [steps]
 */
const M=36,V=29,P=30,S=30,MOD=(x)=>(x+36)%36;
const PRE=8,STRIDE=16;
function train(raw,unigram=false){
  const gp=JSON.parse(raw.gp),T=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  function enc(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){
    w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
    for(let j=0;j<w.length;){const t=w.startsWith("ING",j)?{s:"ING",i:21}:w.startsWith("IO",j)?{s:"IO",i:27}:T.find(x=>w.startsWith(x.s,j));if(!t)throw Error(w);out.push(t.i);j+=t.s.length;}out.push(29);
  }return out;}
  const counts=new Float64Array(P),B=new Float64Array((P+1)*P),bc=new Float64Array(P+1),held=[];
  for(const s of [raw.gibran,raw.shakespeare,raw.emerson]){
    const x=enc(s),j=Math.floor(x.length*.57);let prev=S;
    for(let i=0;i<j;i++){const p=x[i];counts[p]++;B[prev*P+p]++;bc[prev]++;prev=p;}held.push(x.slice(j+500));
  }
  const N=counts.reduce((s,x)=>s+x,0),f=Array.from(counts,x=>(x+.5)/(N+.5*P));
  // E[(priorPlain*36 + K)*36 + output] = probability of this proposal.
  const E=new Float64Array((P+1)*M*M),H=new Float64Array((P+1)*M);
  for(let l=0;l<=P;l++)for(let k=0;k<M;k++)for(let c=0;c<M;c++){
    const p=MOD(c-k),z=p<P?(l===S||unigram?f[p]:(B[l*P+p]+16*f[p])/(bc[l]+16)):0;
    E[(l*M+k)*M+c]=z;if(c>=V)H[l*M+k]+=z;
  }
  return {gp,E,H,f,held,counts:Array.from(counts),unigram};
}
function rng(seed){let s=seed>>>0;return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)%n;};}
function sender(P,K,n,iv=-1){
  let last=iv,i=0,j=0;const out=[],all=[];
  while(out.length<n&&i<P.length&&j<K.length){
    const p=P[i],k=K[j],c=(p+k)%M,draw=j++;
    if(c===last)continue;
    last=c;i++;const q={c,p,k,draw,plain:i-1};all.push(q);if(c<V)out.push(q);
  }
  if(out.length!==n)throw Error("plant too short");return {C:out.map(z=>z.c),out,all};
}
function track(input){
  const C=Array.isArray(input)?input:input.C,iv=Array.isArray(input)?36:(input.iv??36);
  const n=C.length,r=new Float64Array(n),prev=new Int8Array(n);
  for(let i=0;i<n;i++){prev[i]=i?C[i-1]:iv;r[i]=prev[i]===36?1:(C[i]===prev[i]?5:35/36);}
  return {C,n,r,prev,iv};
}
function init(tr){const a=new Float64Array(tr.n*STRIDE+1);a[0]=1;return a;}
function add(a,k,v){a[k]+=v;}
/**
 * Score all 36 candidate next keys by one-track conditional likelihood.
 * The state distribution is conditioned on the complete observed prefix
 * under independent uniform future key draws (Doob transform).
 * Last accepted c is either the last printed rune or one of 29..35.
 * Given the preceding key L: if pending, p=c-L is already drawn; else
 * c-L is the last accepted plaintext, hence sufficient for bigram.
 */
function scores(tr,a,L,lm){
  const {C,n,r,prev}=tr,{E,H}=lm;
  const out=new Float64Array(M).fill(a[n*STRIDE]),A=new Float64Array((M+1)*M),
    R=new Float64Array(M+1),Z=new Float64Array(M+1);
  let mass=out[0];
  for(let i=0;i<n;i++){
    const x=C[i],v=prev[i],base=i*STRIDE;
    for(let s=0;s<PRE;s++){
      const c=s===0?v:28+s,h=s===0?r[i]:1,j=base+2*s,w=a[j],u=a[j+1];
      if(w){
        mass+=w;
        // For visible prev, reject retains its visible status; for hidden
        // prev, all hidden outcomes have equal suffix ratio, incl reject.
        if(c<V)R[c]+=w;
        Z[c]+=w*h;
        if(x!==c)A[c*M+x]+=w*h*V;
      }
      if(u){
        mass+=u;const p=MOD(c-L);if(p>=P||c===M)throw Error("invalid pending");
        out[L]+=u; // only same previous key can reject fixed plaintext
        for(let y=V;y<M;y++)if(y!==c)out[MOD(y-p)]+=u*h;
        if(x!==c)out[MOD(x-p)]+=u*h*V;
      }
    }
  }
  for(let c=0;c<=M;c++){
    let l=c===M||L===-1?S:MOD(c-L);
    if(l>=P&&c!==M&&L!==-1){if(R[c]||Z[c]||A.subarray(c*M,(c+1)*M).some(x=>x))throw Error("invalid previous plaintext");continue;}
    const rr=R[c],zz=Z[c],off=l*M*M;
    if(rr||zz)for(let k=0;k<M;k++)out[k]+=zz*H[l*M+k]+(rr?rr*E[off+k*M+c]:0);
    for(let x=0;x<V;x++){
      const w=A[c*M+x];if(!w)continue;
      for(let k=0;k<M;k++)out[k]+=w*E[off+k*M+x];
    }
  }
  const mean=out.reduce((s,x)=>s+x,0)/M;
  if(Math.abs(mean-mass)>1e-8||Math.abs(mass-1)>1e-8)throw Error("uniform future invariant "+[mean,mass]);
  return out;
}
function advance(tr,a,L,k,lm,likelihood){
  const {C,n,r,prev}=tr,{E}=lm,b=new Float64Array(a.length),end=n*STRIDE;b[end]=a[end];
  for(let i=0;i<n;i++){
    const x=C[i],v=prev[i],base=i*STRIDE,visible=(i+1)*STRIDE;
    for(let s=0;s<PRE;s++){
      const c=s===0?v:28+s,h=s===0?r[i]:1,j=base+2*s,w=a[j],u=a[j+1];
      if(w){
        const l=c===M||L===-1?S:MOD(c-L),e=(l*M+k)*M;
        if(c!==M)add(b,j+1,w*E[e+c]);
        for(let y=V;y<M;y++)if(y!==c)add(b,base+2*(y-28),w*h*E[e+y]);
        if(x!==c)add(b,visible,w*h*V*E[e+x]);
      }
      if(u){
        const p=MOD(c-L),y=(p+k)%M;
        if(y===c)add(b,j+1,u);
        else if(y>=V)add(b,base+2*(y-28),u*h);
        else if(y===x)add(b,visible,u*h*V);
      }
    }
  }
  const total=b.reduce((s,x)=>s+x,0);
  if(Math.abs(total-likelihood)>1e-8*Math.max(1,total)||!(total>0))throw Error("advance mass "+[total,likelihood]);
  for(let j=0;j<b.length;j++)b[j]/=total;
  return b;
}
function beamSearch(C,lm,steps,beam){
  const tr=C.map(track);
  let states=[{K:[],score:0,A:tr.map(init)}],trace=[];
  for(let t=0;t<steps;t++){
    const candidates=[];
    for(let h=0;h<states.length;h++){
      const z=states[h],L=z.K.at(-1)??-1,rs=tr.map((p,j)=>scores(p,z.A[j],L,lm));
      for(let k=0;k<M;k++){
        let score=z.score;
        for(let j=0;j<tr.length;j++){score+=Math.log(rs[j][k]);if(score===-Infinity)break;}
        if(Number.isFinite(score))candidates.push({h,k,score,rs});
      }
    }
    candidates.sort((a,b)=>b.score-a.score||a.h-b.h||a.k-b.k);
    states=candidates.slice(0,beam).map(({h,k,score,rs})=>{
      const z=states[h],L=z.K.at(-1)??-1;
      return {K:[...z.K,k],score,A:tr.map((p,j)=>advance(p,z.A[j],L,k,lm,rs[j][k]))};
    });
    if(!states.length)throw Error("beam extinct");
    trace.push({t:t+1,best:states[0].K,score:states[0].score,runnerUp:states[1]?.score??null});
  }
  return {K:states[0].K,score:states[0].score,trace,final:states.map(({K,score})=>({K,score}))};
}
function likelihood(C,K,lm){
  const tr=track(C);let a=init(tr),L=-1,s=0,curve=[];
  for(const k of K){const r=scores(tr,a,L,lm)[k];if(r<=0)return {score:-Infinity,curve};a=advance(tr,a,L,k,lm,r);L=k;s+=Math.log(r);curve.push(s);}
  // Posterior expected observed prefix consumed during the known key.
  let count=a[tr.n*STRIDE]*tr.n;
  for(let i=0;i<tr.n;i++)for(let j=0;j<STRIDE;j++)count+=i*a[i*STRIDE+j];
  return {score:s,curve,count,completed:a[tr.n*STRIDE]};
}
function scopePages(gp,scope){
  if(scope==="all")return gp.pages.filter(x=>x.page<56&&x.indices.length);
  if(scope==="floral")return gp.pages.filter(x=>x.page>=40&&x.page<=48);
  if(scope==="floral16")return gp.pages.filter(x=>x.page>=40&&x.page<=55&&x.indices.length);
  if(scope==="tree")return gp.pages.filter(x=>x.page>=8&&x.page<=14);
  throw Error("scope");
}
function experiment(raw,options={}){
  const mode=options.mode||"control",scope=options.scope||"all",seed=options.seed??3319,beam=options.beam??8,steps=options.steps??64,cap=options.cap??100,lm=train(raw,!!options.unigram),
    pages=scopePages(lm.gp,scope),lengths=pages.map(x=>Math.min(cap,x.indices.length)),r=rng(seed);
  const K=Array.from({length:6*cap+steps},()=>r(M)),control=[],orig=pages.map(x=>x.indices.slice(0,cap));
  // All controls retain source-like page lengths and fixed page origin.
  for(let j=0;j<pages.length;j++){
    const T=lm.held[j%3],n=lengths[j],a=r(T.length-n*3-100);
    const P=T.slice(a,a+n*3),key=options.independent?Array.from({length:K.length},()=>r(M)):K;
    control.push(sender(P,key,n));
  }
  const data=mode==="original"?orig:control.map(x=>x.C),fit=[],hold=[],heldIdx=[],fitIdx=[];
  for(let j=0;j<data.length;j++){if(j%5===0){hold.push(data[j]);heldIdx.push(j);}else{fit.push(data[j]);fitIdx.push(j);}}
  const t=Date.now(),result=beamSearch(fit,lm,steps,beam),key=result.K;
  function pred(key){
    const rows=hold.map(C=>likelihood(C,key,lm));
    const curve=Array.from({length:steps},(_,i)=>rows.reduce((s,x)=>s+(x.curve[i]??-Infinity),0));
    return {score:rows.reduce((s,x)=>s+x.score,0),curve,expectedObserved:rows.reduce((s,x)=>s+(x.count??0),0),pages:rows.map((x,j)=>({page:pages[heldIdx[j]].page,...x}))};
  }
  const held=pred(key),oracle=mode==="control"&&!options.independent?pred(K.slice(0,steps)):null;
  const truth=mode==="control"&&!options.independent?K.slice(0,steps):null;
  const acc=truth?key.filter((x,i)=>x===truth[i]).length/steps:null;
  const exactPrefix=truth?key.findIndex((x,i)=>x!==truth[i]):-1;
  return {mode,scope,seed,beam,steps,cap,unigram:!!options.unigram,independent:!!options.independent,fitPages:fitIdx.map(j=>pages[j].page),heldPages:heldIdx.map(j=>pages[j].page),fitScore:result.score,key,truth,acc,exactPrefix:truth?(exactPrefix===-1?steps:exactPrefix):null,
    held,oracle,trace:result.trace.map(x=>({...x,accuracy:truth?x.best.filter((v,i)=>v===truth[i]).length/x.t:null})),final:result.final,timeMs:Date.now()-t};
}
if(typeof module!=="undefined")module.exports={train,track,init,scores,advance,beamSearch,likelihood,experiment,sender,scopePages,rng};
if(typeof require!=="undefined"&&typeof module!=="undefined"&&require.main===module){
  const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
  const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt"),emerson:read("resources/control/emerson_essays_2944.txt")};
  console.log(JSON.stringify(experiment(raw,{mode:process.argv[2]||"control",scope:process.argv[3]||"all",seed:Number(process.argv[4]||3319),beam:Number(process.argv[5]||8),steps:Number(process.argv[6]||64),cap:Number(process.argv[7]||100),independent:process.argv.includes("--independent"),unigram:process.argv.includes("--unigram")}),null,2));
}
