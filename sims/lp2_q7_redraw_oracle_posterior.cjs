"use strict";
// Exact positive-path count and trigram sum-product. No original ciphertext.
function study(native) {
  const R=29,A=30,Q=7,redraw=.8,mod=x=>(x+29)%29;
  const sections=native.sections.map(s=>({name:s.name,p:[...s.source_text].map(x=>native.runes.indexOf(x)).filter(x=>x>=0)}));
  const keys=[[2,11,17,3,24,7,13],[0,28,5,12,2,19,9],[1,6,2,21,15,4,27]];
  const id=(j,a,b)=>(j*A+a)*A+b;
  function lm(parts){
    const uni=new Float64Array(R),bi=new Float64Array(A*R),tri=new Float64Array(A*A*R),bs=new Float64Array(A),ts=new Float64Array(A*A);
    let N=0;
    for(const p of parts){let a=R,b=R;for(const x of p){++N;++uni[x];++bi[b*R+x];++bs[b];++tri[(a*A+b)*R+x];++ts[a*A+b];a=b;b=x}}
    return (a,b,p)=>{const f=(uni[p]+.5)/(N+.5*R);const v=(bi[b*R+p]+20*f)/(bs[b]+20);return (tri[(a*A+b)*R+p]+12*v)/(ts[a*A+b]+12)};
  }
  function plant(p,k,seed,r){
    let s=seed>>>0; const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296};
    const initial=Math.floor(rand()*Q);let j=initial,prev=-1;const c=[],phases=[j],consume=[];
    for(const x of p){let y=0,t=0;if(x){y=mod(x+k[j]);j=(j+1)%Q;t=1;if(y===prev&&rand()<r){y=mod(x+k[j]);j=(j+1)%Q;t=2}}c.push(y);phases.push(j);consume.push(t);prev=y;}
    return {c,initial,phases,consume};
  }
  function choices(j,c,b,k){
    const out=[];
    if(c===0)out.push([j,0,1,0]);
    const p=mod(c-k[j]),j1=(j+1)%Q;
    if(p)out.push([j1,p,c===b?1-redraw:1,1]);
    if(b>=0&&mod(c-b)===mod(k[j1]-k[j])){const x=mod(b-k[j]);if(x)out.push([(j+2)%Q,x,redraw,2]);}
    return out;
  }
  function edges(z,c,b,k,L){
    const j=Math.floor(z/(A*A)),h=Math.floor(z/A)%A,v=z%A;
    return choices(j,c,b,k).map(([n,p,w,t])=>[id(n,v,p),p,w*L(h,v,p),t]);
  }
  function count(c,k,initial){
    let a=Array(Q).fill(initial===null?1n:0n);if(initial!==null)a[initial]=1n;
    for(let i=0;i<c.length;i++){const b=Array(Q).fill(0n);for(let j=0;j<Q;j++)for(const [n] of choices(j,c[i],i?c[i-1]:-1,k))b[n]+=a[j];a=b;}
    return a.reduce((a,b)=>a+b,0n);
  }
  function forward(c,k,L,start,end,initial){
    let cur=new Map(initial.map(([z,m])=>[z,{m,v:Math.log(m),prev:-1,p:-1,t:-1}]));
    const history=[cur],scales=[];
    let logZ=0;
    for(let i=start;i<end;i++){
      const next=new Map();
      for(const [z,node] of cur)for(const [n,p,w,t] of edges(z,c[i],i?c[i-1]:-1,k,L)){
        let e=next.get(n);const v=node.v+Math.log(w);
        if(!e){e={m:0,v:-Infinity,prev:-1,p:-1,t:-1};next.set(n,e);}
        e.m+=node.m*w;
        if(v>e.v){e.v=v;e.prev=z;e.p=p;e.t=t;}
      }
      const scale=[...next.values()].reduce((s,x)=>s+x.m,0);
      if(!(scale>0))return {deadAt:i};
      for(const e of next.values())e.m/=scale;
      logZ+=Math.log(scale);scales.push(scale);history.push(next);cur=next;
    }
    let best=null;for(const [z,e] of cur)if(best===null||e.v>cur.get(best).v)best=z;
    const path=[],consumes=[];let z=best;
    for(let i=end-start;i>0;i--){const e=history[i].get(z);path.push(e.p);consumes.push(e.t);z=e.prev;}
    return {history,scales,logZ,best,path:path.reverse(),consumes:consumes.reverse(),startState:z};
  }
  function posterior(c,k,L,initial,p,fit,plantData){
    const ini=initial===null?Array.from({length:Q},(_,j)=>[id(j,R,R),1/Q]):[[id(initial,R,R),1]];
    const total=count(c,k,initial),f=forward(c,k,L,0,c.length,ini);
    if(!total||f.deadAt!==undefined){if(total!==0n||f.deadAt===undefined)throw Error("count/forward mismatch");return {deadAt:f.deadAt,paths:"0"};}
    let beta=new Map([...f.history.at(-1).keys()].map(z=>[z,1]));
    let expectedLog=initial===null?-Math.log(Q):0,amb=0,coverage=0,conf=0,falseConf=0,hit=0,truthMass=0,margEntropy=0,truthNLL=0;
    const hard=[],support=[],positionEntropy=[];
    for(let i=c.length-1;i>=0;i--){
      const next=new Map(),m=new Float64Array(R);
      for(const [z,a] of f.history[i]){
        let b=0;
        for(const [v,x,w] of edges(z,c[i],i?c[i-1]:-1,k,L)){
          const d=w*(beta.get(v)||0)/f.scales[i];
          b+=d;const post=a.m*d;
          m[x]+=post;expectedLog+=post*Math.log(w);
        }if(b)next.set(z,b);
      }
      beta=next;
      const sum=m.reduce((a,b)=>a+b,0);if(Math.abs(sum-1)>1e-8)throw Error("posterior normalization "+sum);
      const order=Array.from({length:R},(_,x)=>x).sort((a,b)=>m[b]-m[a]||a-b);
      const active=order.filter(x=>m[x]>0);if(active.length>1)amb++;
      const H=-active.reduce((s,x)=>s+m[x]*Math.log2(m[x]),0);margEntropy+=H;
      let mass=0,covered=false;for(const x of active){mass+=m[x];if(x===p[i])covered=true;if(mass>=.95-1e-12)break;}
      coverage+=+covered;hit+=+(order[0]===p[i]);truthMass+=m[p[i]];truthNLL+=m[p[i]]>0?-Math.log2(m[p[i]]):Infinity;
      if(m[order[0]]>=.95-1e-12){conf++;falseConf+=+(order[0]!==p[i]);}
      hard[i]=order[0];support[i]=active.length;positionEntropy[i]=H;
    }
    const H=(f.logZ-expectedLog)/Math.log(2);
    if(H<-1e-8||H>Math.log2(Number(total))+1e-7&&Number.isFinite(Number(total)))throw Error("entropy outside count bound");
    // Given distinct adjacent key values, a plaintext and initial phase
    // identify each branch by its emitted rune. Verify Viterbi trace replay.
    let j=Math.floor(f.startState/(A*A));
    for(let i=0;i<c.length;i++){
      const z=choices(j,c[i],i?c[i-1]:-1,k).find(x=>x[1]===f.path[i]&&x[3]===f.consumes[i]);
      if(!z)throw Error("replay failure");j=z[0];
    }
    const prefix=forward(c,k,L,0,fit,ini);
    const held=forward(c,k,L,fit,c.length,[[prefix.best,1]]);
    const oracleState=id(plantData.phases[fit],fit>=2?p[fit-2]:R,fit>=1?p[fit-1]:R);
    const oracle=forward(c,k,L,fit,c.length,[[oracleState,1]]);
    const hits=(a,b)=>a.reduce((s,x,i)=>s+(x===b[i]),0);
    const phaseCorrect=Math.floor(prefix.best/(A*A))===plantData.phases[fit];
    const trueContext=prefix.best===oracleState;
    const prefixMass=prefix.history.at(-1).get(oracleState)?.m||0;
    return {paths:total.toString(),pathBits:H,ambiguousPositions:amb,marginalBits:margEntropy,mapHits:hit,meanTruthMass:truthMass/p.length,truthNLL:Number.isFinite(truthNLL)?truthNLL:null,coverage95:coverage,conf95:conf,falseConf95:falseConf,vitHits:hits(f.path,p),fitHits:hits(prefix.path,p.slice(0,fit)),heldHits:held.path?hits(held.path,p.slice(fit)):0,heldDeadAt:held.deadAt??null,oracleHeldHits:oracle.path?hits(oracle.path,p.slice(fit)):0,oracleHeldDeadAt:oracle.deadAt??null,phaseCorrect,trueContext,prefixMass,fit,n:p.length};
  }
  // Exhaustive short checks: enumerate all positive paths for a six-rune
  // observation, then compare exact weighted count, entropy and marginals.
  function tiny(){
    const k=keys[0],L=lm(sections.map(s=>s.p)),p=[0,1,0,0,5,1],g=plant(p,k,123456,.8);
    const c=g.c;const initial=g.initial,paths=[];
    function rec(i,z,weight,ps){
      if(i===c.length){paths.push({weight,ps});return}
      for(const [v,x,w] of edges(z,c[i],i?c[i-1]:-1,k,L))rec(i+1,v,weight*w,[...ps,x]);
    }
    rec(0,id(initial,R,R),1,[]);
    const f=posterior(c,k,L,initial,p,3,g),Z=paths.reduce((s,x)=>s+x.weight,0);
    const H=-paths.reduce((s,x)=>{const y=x.weight/Z;return s+y*Math.log2(y)},0);
    if(BigInt(paths.length)!==BigInt(f.paths)||Math.abs(H-f.pathBits)>1e-9)throw Error("brute-force mismatch");
    return {c,initial,paths:paths.length,H};
  }
  const cases=[];
  for(let s=0;s<sections.length;s++){
    const {name,p}=sections[s],L=lm(sections.filter((_,i)=>i!==s).map(s=>s.p)),fit=Math.floor(p.length*1059/1729);
    for(let k=0;k<keys.length;k++)for(const r of [.8,0,.5]){
      const seed=3301+1009*s+65537*k+Math.round(r*100000);
      const g=plant(p,keys[k],seed,r);
      const row={name,k,seed,generatorRedraw:r,initial:g.initial,actualRedraws:g.consume.filter(x=>x===2).length,n:p.length,fit};
      row.known=posterior(g.c,keys[k],L,g.initial,p,fit,g);
      row.unknown=posterior(g.c,keys[k],L,null,p,fit,g);
      cases.push(row);
    }
  }
  // Same 1729/1059 split and native section selection as the existing C++
  // fixture, but a separate seeded generator (no claim of identical MT trace).
  const heldNames=new Set(["0_warning","0_koan_1","0_loss_of_divinity","p57_parable"]);
  const p=sections.filter(s=>heldNames.has(s.name)).flatMap(s=>s.p).slice(0,1729);
  const L=lm(sections.filter(s=>!heldNames.has(s.name)&&s.name!=="p56_an_end").map(s=>s.p));
  for(let k=0;k<keys.length;k++)for(const r of [.8,0,.5]){
    const seed=3301+65537*k+Math.round(r*100000),g=plant(p,keys[k],seed,r),fit=1059;
    cases.push({name:"protocol_concat",k,seed,generatorRedraw:r,initial:g.initial,actualRedraws:g.consume.filter(x=>x===2).length,n:p.length,fit,known:posterior(g.c,keys[k],L,g.initial,p,fit,g),unknown:posterior(g.c,keys[k],L,null,p,fit,g)});
  }
  const agg=[];
  for(const group of ["individual","protocol_concat"])for(const r of [.8,0,.5])for(const mode of ["known","unknown"]){
    const a=cases.filter(x=>(group==="protocol_concat")===(x.name==="protocol_concat")&&x.generatorRedraw===r);
    const n=a.reduce((s,x)=>s+x.n,0),hold=a.reduce((s,x)=>s+x.n-x.fit,0);
    const sum=f=>a.reduce((s,x)=>s+f(x[mode],x),0);
    agg.push({group,r,mode,cases:a.length,n,hold,ambiguousCases:a.filter(x=>BigInt(x[mode].paths)>1n).length,ambiguousPositions:sum(x=>x.ambiguousPositions),pathBits:sum(x=>x.pathBits),maxPathBits:Math.max(...a.map(x=>x[mode].pathBits)),mapHits:sum(x=>x.mapHits),vitHits:sum(x=>x.vitHits),coverage95:sum(x=>x.coverage95),conf95:sum(x=>x.conf95),falseConf95:sum(x=>x.falseConf95),heldHits:sum(x=>x.heldHits),heldDead:a.filter(x=>x[mode].heldDeadAt!==null).length,heldPass:a.filter(x=>x[mode].heldHits>=Math.ceil(.98*(x.n-x.fit))).length,oracleHeldHits:sum(x=>x.oracleHeldHits),oracleHeldDead:a.filter(x=>x[mode].oracleHeldDeadAt!==null).length,phaseWrong:a.filter(x=>!x[mode].phaseCorrect).length,contextWrong:a.filter(x=>!x[mode].trueContext).length});
  }
  return {model:"q7 literal-F hold + at most one collision redraw, receiver probability .8",keys,sections:sections.map(s=>[s.name,s.p.length]),brute:tiny(),cases,agg};
}
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const native=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../resources/external/relikd-solved-gp29-native-v1.json"),"utf8"));const out=study(native);const s=JSON.stringify(out,null,2)+"\n";if(process.argv[2])fs.writeFileSync(process.argv[2],s);else process.stdout.write(s);}
module.exports={study};
