'use strict';
// Director #3609: normalized finite native-GP affine-prime repeat-mask model.
function experiment(raw,mode="iid",batch=0){
  const [g,solved,...texts]=raw, q=29, mod=x=>(x%q+q)%q, gp=g.prime.map(x=>mod(x-1));
  const trainNames=["0_warning","0_welcome","0_wisdom","0_koan_1","jpg229"],heldNames=["0_loss_of_divinity","jpg107-167","p56_an_end","p57_parable"];
  const I=new Map(g.runes.map((r,i)=>[r,i]));
  const sections=solved.sections.map(s=>({name:s.name,P:Uint8Array.from([...s.source_text].filter(r=>I.has(r)).map(r=>I.get(r)))}));
  const training=sections.filter(s=>trainNames.includes(s.name)),held=sections.filter(s=>heldNames.includes(s.name));
  const cnt=new Float64Array(q).fill(.5),tc=new Float64Array(q*q);
  for(const {P} of training){for(let i=0;i<P.length;i++){cnt[P[i]]++;if(i)tc[P[i-1]*q+P[i]]++;}}
  const sum=a=>a.reduce((s,x)=>s+x,0), p=Array.from(cnt,x=>x/sum(cnt)),T=new Float64Array(q*q);
  // Fixed 10-observation unigram-prior smoothing of each normalized first-order row.
  for(let u=0;u<q;u++){let n=0;for(let v=0;v<q;v++)n+=tc[u*q+v];for(let v=0;v<q;v++)T[u*q+v]=(tc[u*q+v]+10*p[v])/(n+10);}
  const logp=p.map(Math.log), log0=p.map(x=>Math.log1p(-x));
  const tape=Uint8Array.from(g.pages.filter(p=>p.page<=55).flatMap(p=>p.indices)),N=tape.length-1;
  if(N!==12955)throw Error("original registration");
  let seed=0x3609fa71;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  function pick(){let r=rng();for(let i=0;i<q-1;i++){r-=p[i];if(r<0)return i;}return q-1;}
  const tokens=g.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  function native(s){const out=[];for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w.slice(i));out.push(t.i);i+=t.s.length;}}}return Uint8Array.from(out);}
  const banks=texts.map(native);if(banks.map(b=>b.length).join()!=="62492,217106,321327")throw Error("reference registration");
  function mkMask(P,a,b,s){const R=[];for(let t=0;t<P.length;t++){const x=P[t];if(x===s)R.push(t);s=mod(s+a*gp[x]+b);}return R;}
  const R=[];for(let t=0;t<N;t++)if(tape[t]===tape[t+1])R.push(t);
  if(R.length!==86)throw Error("repeat registration");
  const controls=[
    {name:"iid-plant",P:Uint8Array.from({length:N},pick),a:22,b:17,iv:9},
    {name:"Gibran-dynamic",P:banks[0].slice(12000,12000+N),a:11,b:6,iv:13},
    {name:"Shakespeare-periodic",P:banks[1].slice(25000,25000+N),a:0,b:5,iv:7},
    {name:"Emerson-static",P:banks[2].slice(45000,45000+N),a:0,b:0,iv:14},
    {name:"solved-held-dynamic",P:Uint8Array.from(held.flatMap(s=>Array.from(s.P))),a:19,b:4,iv:8}
  ];
  const uniformC=Uint8Array.from({length:N+1},()=>Math.floor(rng()*q)),uniformR=[];for(let i=0;i<N;i++)if(uniformC[i]===uniformC[i+1])uniformR.push(i);
  const actuals=[{name:"original",n:N,R,shuffles:16},...controls.map(c=>({name:c.name,n:c.P.length,R:mkMask(c.P,c.a,c.b,c.iv),shuffles:3,key:[c.a,c.b,c.iv]})),{name:"independent-uniform-cipher",n:N,R:uniformR,shuffles:3}];
  function shuffled(n,k){const s=new Set();for(let j=n-k;j<n;j++){const r=Math.floor(rng()*(j+1));s.add(s.has(r)?j:r);}return [...s].sort((a,b)=>a-b);}
  function gaps(n,R){let prev=-1;const g=[];for(const t of R){g.push(t-prev-1);prev=t;}g.push(n-prev-1);return g;}
  const masks=actuals.flatMap(m=>[{name:m.name,group:m.name,n:m.n,R:m.R},...Array.from({length:m.shuffles},(_,i)=>({name:m.name+"-shuffle-"+(i+1),group:m.name,n:m.n,R:shuffled(m.n,m.R.length)}))]).map(m=>({...m,gaps:gaps(m.n,m.R)}));
  const maxGap=Math.max(...masks.flatMap(m=>m.gaps));
  const info={training:training.map(s=>[s.name,s.P.length]),held:held.map(s=>[s.name,s.P.length]),p,heldLogLoss:held.map(s=>({name:s.name,iid:-s.P.reduce((a,x)=>a+logp[x],0)/s.P.length,markov:-s.P.reduce((a,x,i)=>a+(i?Math.log(T[s.P[i-1]*q+x]):logp[x]),0)/s.P.length})),actuals:actuals.map(({name,n,R,key})=>({name,n,k:R.length,key,R})),masks:masks.map(m=>({name:m.name,group:m.group,n:m.n,k:m.R.length,R:m.R})),maxGap};
  // First-order static mask: exact gap probabilities after conditioning on the repeat symbol.
  function staticMarkov(m,x){
    const B=m.R.length,first=m.gaps[0],last=m.gaps[B];let v=Float64Array.from(p),next=new Float64Array(q),l=0;
    function step(w,filter){next.fill(0);for(let u=0;u<q;u++)if(w[u])for(let y=0;y<q;y++)if(filter(y))next[y]+=w[u]*T[u*q+y];const norm=sum(next);if(!norm)return -Infinity;for(let y=0;y<q;y++)next[y]/=norm;[v,next]=[next,v];return Math.log(norm);}
    const initialRepeat=B>0&&first===0;for(let u=0;u<q;u++)if((u===x)!==initialRepeat)v[u]=0;let z=sum(v);if(!z)return -Infinity;for(let u=0;u<q;u++)v[u]/=z;l+=Math.log(z);
    let ri=initialRepeat?1:0;
    // Exact forward DP on all positions, static branch only, with scaling.
    for(let t=1;t<m.n;t++){const rep=ri<B&&m.R[ri]===t;if(rep)ri++;l+=step(v,y=>(y===x)===rep);}
    return l;
  }
  function lse(a){const max=Math.max(...a);if(max===-Infinity)return max;return max+Math.log(a.reduce((s,x)=>s+Math.exp(x-max),0));}
  function staticHist(){
    const ds=Array.from(tape.slice(1),(c,i)=>mod(c-tape[i])),count=new Uint32Array(q);for(const d of ds)count[d]++;
    const sortedLog=[...logp].sort((a,b)=>b-a),score=P=>{const c=new Uint32Array(q);for(const x of P)c[x]++;return Array.from(c).sort((a,b)=>b-a).reduce((s,x,i)=>s+x*sortedLog[i],0)/P.length;};
    return {originalCounts:Array.from(count),bestStaticChartMeanLogP:score(ds),uniformMeanLogP:-Math.log(q),controlScores:controls.map(c=>({name:c.name,bestMeanLogP:score(c.P)}))};
  }
  if(mode==="prepare")return {...info,staticHistogram:staticHist()};
  // Renewal factorization: condition on the last known repeat symbol.
  // entry[g] = first repeat after g zeros; between[g] = next repeat
  // after g zeros starting from a known repeat; tail[g] = g zeros.
  function staticTables(x){
    function build(initial){
      let v=Float64Array.from(initial),w=new Float64Array(q),l=0;
      const hit=new Float64Array(maxGap+1),surv=new Float64Array(maxGap+1);
      for(let g=0;g<=maxGap;g++){
        hit[g]=l+Math.log(v[x]);surv[g]=l;
        v[x]=0;const norm=sum(v);l+=Math.log(norm);w.fill(0);
        for(let u=0;u<q;u++){const vu=v[u]/norm;for(let y=0;y<q;y++)w[y]+=vu*T[u*q+y];}
        [v,w]=[w,v];
      }
      return {hit,surv};
    }
    return {first:build(p),later:build(T.slice(x*q,(x+1)*q))};
  }
  function renewalLog(m,t){
    const B=m.R.length;if(!B)return t.first.surv[m.n];
    let l=t.first.hit[m.gaps[0]];
    for(let i=1;i<B;i++)l+=t.later.hit[m.gaps[i]];
    return l+t.later.surv[m.gaps[B]];
  }
  if(mode==="static-fast"){
    const ts=Array.from({length:q},(_,x)=>staticTables(x));
    const chosen=masks.filter(m=>m.group==="original"||m.group==="Emerson-static");
    const tiny={n:13,R:[2,3,8],gaps:[2,0,4,4]};
    const error=Math.max(...ts.map((t,x)=>Math.abs(renewalLog(tiny,t)-staticMarkov(tiny,x))));
    if(error>1e-10)throw Error("renewal mismatch "+error);
    return {maxTinyError:error,rows:chosen.map(m=>{const logs=ts.map(t=>renewalLog(m,t));return {name:m.name,group:m.group,n:m.n,k:m.R.length,logMixture:lse(logs)-Math.log(q),bestRune:logs.indexOf(Math.max(...logs)),logByRune:logs};}),staticHistogram:staticHist()};
  }
  if(mode==="static-markov"){
    // This branch is refined beyond the IID family; only original and the static plant plus their matched shuffles.
    const chosen=masks.filter(m=>m.group==="original"||m.group==="Emerson-static");
    return {rows:chosen.map(m=>{const logs=Array.from({length:q},(_,x)=>staticMarkov(m,x));return {name:m.name,group:m.group,n:m.n,k:m.R.length,logMixture:lse(logs)-Math.log(q),bestRune:logs.indexOf(Math.max(...logs)),logByRune:logs};}),staticHistogram:staticHist()};
  }
  // Scaled matrix powers for exact numerical marginalization of IID plaintext, with IV uniform.
  function scaleMat(A){let max=0;for(let i=0;i<q;i++){let s=0;for(let j=0;j<q;j++)s+=A[i*q+j];max=Math.max(max,s);}if(!max)throw Error("zero matrix");for(let i=0;i<A.length;i++)A[i]/=max;return Math.log(max);}
  function mul(A,B){const C=new Float64Array(q*q);for(let i=0;i<q;i++)for(let k=0;k<q;k++){const v=A[i*q+k];if(v)for(let j=0;j<q;j++)C[i*q+j]+=v*B[k*q+j];}return C;}
  function powers(M,n){let A=M,L=scaleMat(A),out=[{A,L}];for(let k=2;k<=n;k*=2){A=mul(A,A);L=2*L+scaleMat(A);out.push({A,L});}return out;}
  function applyPower(v,w,k,P){let l=0,j=0;while(k){if(k&1){w.fill(0);const {A,L}=P[j];for(let i=0;i<q;i++){const x=v[i];if(x)for(let t=0;t<q;t++)w[t]+=x*A[i*q+t];}const s=sum(w);if(!s)return {v,w,l:-Infinity};for(let i=0;i<q;i++)w[i]/=s;[v,w]=[w,v];l+=L+Math.log(s);}k>>>=1;j++;}return {v,w,l};}
  function matrices(a,b,z=0){const M=new Float64Array(q*q),to=new Uint8Array(q);for(let s=0;s<q;s++)for(let x=0;x<q;x++){const t=mod(s+a*gp[x]+b);if(x===s){to[s]=t;M[s*q+t]+=p[x]*z;}else M[s*q+t]+=p[x];}return {M,to};}
  function maskLog(m,P,to){let v=new Float64Array(q).fill(1/q),w=new Float64Array(q),l=0;for(let i=0;i<m.gaps.length;i++){let z=applyPower(v,w,m.gaps[i],P);v=z.v;w=z.w;l+=z.l;if(i===m.gaps.length-1)break;w.fill(0);for(let s=0;s<q;s++)w[to[s]]+=v[s]*p[s];const norm=sum(w);if(!norm)return -Infinity;for(let s=0;s<q;s++)w[s]/=norm;[v,w]=[w,v];l+=Math.log(norm);}return l;}
  function deterministicLog(m,b){const total=Array.from({length:q},(_,i)=>Math.floor((m.n+q-1-i)/q)),rep=new Uint32Array(q);for(const t of m.R)rep[t%q]++;const logs=Array.from({length:q},(_,iv)=>{let l=0;for(let t=0;t<q;t++){const s=mod(iv+b*t);l+=rep[t]*logp[s]+(total[t]-rep[t])*log0[s];}return l;});return lse(logs)-Math.log(q);}
  const z=R.length*(q-1)/(N-R.length); // binomial-optimal tilt; valid for every model, not estimated key.
  function iidChernoff(a,b){if(a===0){const total=Array.from({length:q},(_,i)=>Math.floor((N+q-1-i)/q)),logs=Array.from({length:q},(_,iv)=>total.reduce((l,c,t)=>l+c*Math.log1p((z-1)*p[mod(iv+b*t)]),0));return Math.min(0,lse(logs)-Math.log(q)-R.length*Math.log(z));}
    const P=powers(matrices(a,b,z).M,N),r=applyPower(new Float64Array(q).fill(1/q),new Float64Array(q),N,P);return Math.min(0,r.l-R.length*Math.log(z));}
  function markovBound(a,b,L=64){
    // Backward tilted row-sum norm; valid for every initial (state, previous rune).
    // ||M^N||inf <= ||M^L||inf^floor(N/L), since the remaining row sums are <=1.
    const next=new Uint16Array(q*q),W=new Float64Array(q);for(let s=0;s<q;s++)for(let x=0;x<q;x++)next[s*q+x]=q*mod(s+a*gp[x]+b)+x;
    let v=new Float64Array(q*q).fill(1),w=new Float64Array(q*q);
    for(let k=0;k<L;k++){for(let s=0;s<q;s++){for(let x=0;x<q;x++)W[x]=v[next[s*q+x]]*(x===s?z:1);for(let u=0;u<q;u++){let d=0;const off=u*q;for(let x=0;x<q;x++)d+=T[off+x]*W[x];w[s*q+u]=d;}}[v,w]=[w,v];}
    const max=Math.max(...v),safe=Math.min(1,max+1e-11);
    return {norm:max,logBound:Math.min(0,Math.floor(N/L)*Math.log(safe)-R.length*Math.log(z))};
  }
  if(mode==="markov-bound"){
    const lo=batch*4,hi=Math.min(q,lo+4),rows=[];for(let a=lo;a<hi;a++)for(let b=0;b<q;b++)rows.push({a,b,...markovBound(a,b)});
    return {batch,lo,hi,L:64,z,rows};
  }
  // Exact numerical acceleration: cache each observed no-repeat gap matrix once.
  // All unscaled row sums remain above exp(-maxGap * -log(1-max p)) > 1e-134 here.
  const uniqueGaps=[...new Set(masks.flatMap(m=>m.gaps))].sort((a,b)=>a-b);
  function fastGapMatrices(a,b){
    const {M,to}=matrices(a,b),pow=[M];
    if(maxGap*Math.log1p(-Math.max(...p)) < -650)throw Error("unscaled gap underflow risk");
    for(let k=2;k<=maxGap;k*=2)pow.push(mul(pow.at(-1),pow.at(-1)));
    let A=new Float64Array(q*q);for(let i=0;i<q;i++)A[i*q+i]=1;
    const cache=new Map();let prev=0;
    for(const g of uniqueGaps){let d=g-prev,j=0;while(d){if(d&1)A=mul(A,pow[j]);d>>>=1;j++;}prev=g;
      const B=new Float64Array(q*q),surv=new Float64Array(q);
      for(let i=0;i<q;i++)for(let u=0;u<q;u++){const v=A[i*q+u];surv[i]+=v;B[i*q+to[u]]+=v*p[u];}
      cache.set(g,{B,surv});
    }return cache;
  }
  function maskLogFast(m,cache){
    let v=new Float64Array(q).fill(1/q),w=new Float64Array(q),l=0;
    for(let j=0;j<m.gaps.length;j++){
      const {B,surv}=cache.get(m.gaps[j]);
      if(j===m.gaps.length-1){let norm=0;for(let i=0;i<q;i++)norm+=v[i]*surv[i];return l+Math.log(norm);}
      w.fill(0);for(let i=0;i<q;i++){const x=v[i],off=i*q;if(x)for(let t=0;t<q;t++)w[t]+=x*B[off+t];}
      let norm=0;for(let t=0;t<q;t++)norm+=w[t];if(!norm)return -Infinity;for(let t=0;t<q;t++)w[t]/=norm;[v,w]=[w,v];l+=Math.log(norm);
    }throw Error("empty gaps");
  }
  if(mode==="fast-check"){
    const a=3,b=11,{M,to}=matrices(a,b),P=powers(M,maxGap),cache=fastGapMatrices(a,b);
    const diff=masks.map(m=>Math.abs(maskLog(m,P,to)-maskLogFast(m,cache)));if(Math.max(...diff)>1e-8)throw Error("gap-cache disagreement");
    return {a,b,masks:masks.length,maxAbsLogDifference:Math.max(...diff),uniqueGaps:uniqueGaps.length};
  }
  if(mode==="iid-fast"){
    const lo=batch,hi=Math.min(q,lo+1),rows=[];for(let a=lo;a<hi;a++)for(let b=0;b<q;b++){const cache=a===0?null:fastGapMatrices(a,b);rows.push({a,b,logMask:masks.map(m=>a===0?deterministicLog(m,b):maskLogFast(m,cache)),logCountBound:iidChernoff(a,b)});}
    return {batch,lo,hi,z,maskNames:masks.map(m=>m.name),rows};
  }
  if(mode==="iid"){
    const lo=batch*4,hi=Math.min(q,lo+4),rows=[];for(let a=lo;a<hi;a++)for(let b=0;b<q;b++){const {M,to}=matrices(a,b),P=a===0?null:powers(M,maxGap);rows.push({a,b,logMask:masks.map(m=>a===0?deterministicLog(m,b):maskLog(m,P,to)),logCountBound:iidChernoff(a,b)});}
    return {batch,lo,hi,z,maskNames:masks.map(m=>m.name),rows};
  }
  throw Error("mode");
}
module.exports={experiment};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];console.log(JSON.stringify(experiment(paths.map((p,i)=>{const s=fs.readFileSync(path.join(root,p),'utf8');return i<2?JSON.parse(s):s;}),process.argv[2]||'iid',Number(process.argv[3]||0)),null,2));}
