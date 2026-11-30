"use strict";
const fs=require("node:fs"),path=require("node:path");
function experiment(raw){
 const [g,solved,info,...batches]=raw.map(JSON.parse),q=29,mod=x=>(x%q+q)%q;
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const I=new Map(g.runes.map((r,i)=>[r,i])),trainNames=info.training.map(x=>x[0]),heldNames=info.held.map(x=>x[0]);
 const sections=solved.sections.map(s=>({name:s.name,P:[...s.source_text].filter(r=>I.has(r)).map(r=>I.get(r))}));
 const training=sections.filter(s=>trainNames.includes(s.name)),held=sections.filter(s=>heldNames.includes(s.name));
 const counts=new Float64Array(q).fill(.5),tc=new Float64Array(q*q);
 for(const {P} of training)for(let i=0;i<P.length;i++){counts[P[i]]++;if(i)tc[P[i-1]*q+P[i]]++;}
 const sum=a=>a.reduce((x,y)=>x+y,0),p=Array.from(counts,x=>x/sum(counts)),T=new Float64Array(q*q);
 for(let u=0;u<q;u++){let n=0;for(let v=0;v<q;v++)n+=tc[u*q+v];for(let v=0;v<q;v++)T[u*q+v]=(tc[u*q+v]+10*p[v])/(n+10);}
 assert(p.every((x,i)=>Math.abs(x-info.p[i])<1e-14),"frozen unigram model");
 assert(Array.from({length:q},(_,u)=>sum(T.slice(u*q,(u+1)*q))).every(x=>Math.abs(x-1)<1e-14),"normalized transitions");
 const tape=g.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),N=tape.length-1,D=tape.slice(1).map((x,i)=>mod(x-tape[i])),hist=new Array(q).fill(0);for(const d of D)hist[d]++;
 assert(JSON.stringify(hist)===JSON.stringify(info.staticHistogram.originalCounts),"frozen original counts");
 const rows=batches.flatMap(x=>x.rows);assert(rows.length===841&&new Set(rows.map(r=>`${r.a},${r.b}`)).size===841,"all coefficient classes");
 const nonstatic=rows.filter(r=>r.a||r.b).sort((a,b)=>b.logBound-a.logBound),E=p.indexOf(Math.max(...p)),cap=Math.max(...hist);
 assert(E===18&&cap===510&&hist[0]===86,"fixed most common training rune and maximum original delta count");
 const L=64,z=.5;
 // Static branch forces a globally fixed bijection between plaintext symbols and deltas.
 // Thus the most common training rune must occur at most cap times, regardless of chart and IV.
 function occupancyBound(n,k){
   let a=new Float64Array(q).fill(1),b=new Float64Array(q);
   for(let step=0;step<L;step++){for(let u=0;u<q;u++){let s=0;for(let v=0;v<q;v++)s+=T[u*q+v]*a[v]*(v===E?z:1);b[u]=s;}[a,b]=[b,a];}
   // For an arbitrary initial rune, drop the first emission (at most one), a conservative bound.
   const norm=Math.max(...a),safe=Math.min(1,norm+1e-11);
   return {norm,logBound:Math.min(0,Math.floor((n-1)/L)*Math.log(safe)-k*Math.log(z))};
 }
 const bound=occupancyBound(N,cap);
 // For static repeat geometry, compute exact log probabilities by renewal after each forced occurrence.
 // Comparison against equal-count randomized masks conditions away count without needing a count normalizer.
 const chosen=info.masks.filter(m=>m.group==="original"||m.group==="Emerson-static"),maxGap=info.maxGap;
 const gaps=(n,R)=>{let prev=-1;const out=[];for(const t of R){out.push(t-prev-1);prev=t;}out.push(n-prev-1);return out;};
 function tables(x,initial){
   let v=Float64Array.from(initial),w=new Float64Array(q),logScale=0;
   const hit=new Float64Array(maxGap+1),surv=new Float64Array(maxGap+1);
   for(let k=0;k<=maxGap;k++){
     hit[k]=logScale+Math.log(v[x]);surv[k]=logScale;
     v[x]=0;const norm=sum(v);logScale+=Math.log(norm);w.fill(0);
     for(let u=0;u<q;u++){const a=v[u]/norm;for(let y=0;y<q;y++)w[y]+=a*T[u*q+y];}[v,w]=[w,v];
   }return {hit,surv};
 }
 const tt=Array.from({length:q},(_,x)=>({first:tables(x,p),later:tables(x,T.slice(x*q,(x+1)*q))}));
 function renewal(m,t){const G=gaps(m.n,m.R),B=m.R.length;if(!B)return t.first.surv[m.n];let l=t.first.hit[G[0]];for(let i=1;i<B;i++)l+=t.later.hit[G[i]];return l+t.later.surv[G[B]];}
 const lse=a=>{let m=Math.max(...a);return m+Math.log(sum(a.map(x=>Math.exp(x-m))));};
 const geometry=chosen.map(m=>{const logs=tt.map(t=>renewal(m,t));return {name:m.name,group:m.group,n:m.n,k:m.k,bestRune:logs.indexOf(Math.max(...logs)),logMixture:lse(logs)-Math.log(q)};});
 function summarize(group){const a=geometry.filter(x=>x.group===group),first=a[0],s=a.slice(1);return {name:group,actual:first.logMixture,bestRune:first.bestRune,shuffles:s.length,shufflesMin:Math.min(...s.map(x=>x.logMixture)),shufflesMax:Math.max(...s.map(x=>x.logMixture)),rankAmongShuffles:1+s.filter(x=>x.logMixture>first.logMixture).length};}
 // Direct forward check of renewal likelihoods with the same normalized model, on 4 small masks.
 function direct(n,R,x){let a=Float64Array.from(p),b=new Float64Array(q),l=0;const r=new Set(R);for(let i=0;i<n;i++){for(let v=0;v<q;v++)if((v===x)!==r.has(i))a[v]=0;const norm=sum(a);l+=Math.log(norm);b.fill(0);for(let u=0;u<q;u++)for(let v=0;v<q;v++)b[v]+=a[u]/norm*T[u*q+v];[a,b]=[b,a];}return l;}
 const tiny=[{n:13,R:[2,3,8]},{n:7,R:[]},{n:6,R:[0,5]},{n:4,R:[0,1,2,3]}];let err=0;for(const m of tiny)for(let x=0;x<q;x++)err=Math.max(err,Math.abs(direct(m.n,m.R,x)-renewal(m,tt[x])));assert(err<1e-10,"renewal/direct controls");
 // Calibrate occupancy against held solved text and fresh model-generated sequences.
 const heldCounts=held.map(({name,P})=>({name,n:P.length,count:P.filter(x=>x===E).length,fraction:P.filter(x=>x===E).length/P.length}));
 let seed=0x3609b822;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;}
 const pick=(v,offset=0)=>{let x=rng();for(let i=0;i<q-1;i++){x-=v[offset+i];if(x<0)return i;}return q-1;};
 const gp=g.prime.map(x=>mod(x-1)),plantStats=[];
 for(const [a,b] of [[22,17],[0,5],[19,4],[0,0]]){
   let min=Infinity,max=0,minE=Infinity,maxE=0,below=0,belowE=0;
   for(let k=0;k<128;k++){let s=Math.floor(rng()*q),x=pick(p),r=0,c=0;for(let i=0;i<N;i++){if(x===s)r++;if(x===E)c++;s=mod(s+a*gp[x]+b);x=pick(T,x*q);}min=Math.min(min,r);max=Math.max(max,r);minE=Math.min(minE,c);maxE=Math.max(maxE,c);below+=r<=86;belowE+=c<=cap;}
   plantStats.push({a,b,n:128,repeatMin:min,repeatMax:max,repeatAtMost86:below,commonRuneCountMin:minE,commonRuneCountMax:maxE,commonRuneAtMost510:belowE});
 }
 return {model:{training:info.training,held:info.held,heldLogLoss:info.heldLogLoss},original:{N,repeatCount:hist[0],deltaHistogram:hist,maximumDeltaCount:cap,mostCommonTrainingRune:{index:E,symbol:g.translit[E],p:p[E]}},nonstatic:{classes:nonstatic.length,conservativeWorst:nonstatic[0]},static:{class:[0,0],repeatCountAloneBound:rows.find(r=>!r.a&&!r.b).logBound,occupancyTilt:z,blockLength:L,occupancyBound:bound,geometry:geometry,geometrySummary:[summarize("original"),summarize("Emerson-static")],directRenewalMaxError:err},calibration:{heldCounts,plantStats},scope:"frozen first-order native GP model, continuous state, arbitrary fixed rank bijection; exact count necessary conditions, not universal proof"};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","im-results/lp2-affine-prime-generative-repeatmask-input.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-0.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-1.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-2.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-3.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-4.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-5.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-6.json","im-results/lp2-affine-prime-generative-repeatmask-markov-bound-7.json"];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
