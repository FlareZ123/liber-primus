"use strict";
/** Exact all-permutation shared position-alphabet evidence at frozen p50 graph addresses.
 * Uses independent native unigram factors, not a sequential language model.
 * Every possible bijection at each slot is integrated, with no key search.
 */
const core=require("./lp2_graph_offset_shared_gp29_exact_sft.cjs");
function check(b,m){if(!b)throw Error(m);}
function rng(seed){let s=seed>>>0;return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)%n;};}
function counts(C,Q){const h=new Uint8Array(Q);for(const c of C)h[c]++;return h;}
/** Sum the weights of all injective assignments of distinct observed labels.
 * Equal-size observed classes share a DP dimension. The factor (m-j)
 * distinguishes the labeled classes, so this is not an unlabeled partition sum.
 * Optional exact posterior via reverse-mode DP.
 */
function assignment(hist,p,posterior=false){
 const Q=p.length,by=new Map();
 for(const n of hist)if(n)by.set(n,(by.get(n)||0)+1);
 const sizes=[...by.keys()].sort((a,b)=>a-b),mult=sizes.map(d=>by.get(d));
 const dims=mult.map(m=>m+1),stride=[];let D=1;
 for(const d of dims){stride.push(D);D*=d;}
 const end=D-1,r=mult.reduce((a,b)=>a+b,0);
 const edges=Array.from({length:D},(_,s)=>sizes.flatMap((d,j)=>{const n=Math.floor(s/stride[j])%dims[j];return n<mult[j]?[{j,next:s+stride[j],n:mult[j]-n}]:[];}));
 let f=new Float64Array(D);f[0]=1;const F=posterior?[f]:null;
 const pow=p.map(x=>sizes.map(d=>x**d));
 for(let x=0;x<Q;x++){
  const g=f.slice();for(let s=0;s<D;s++)if(f[s])for(const e of edges[s])g[e.next]+=f[s]*e.n*pow[x][e.j];
  f=g;if(posterior)F.push(f);
 }
 const Z=f[end];check(Z>0&&Number.isFinite(Z),"assignment mass");
 let falling=0;for(let j=0;j<r;j++)falling+=Math.log(Q-j);
 const out={logP:Math.log(Z)-falling,distinct:r,states:D};
 if(!posterior)return out;
 let b=new Float64Array(D);b[end]=1;
 const group=sizes.map(()=>new Float64Array(Q)),unused=new Float64Array(Q);
 for(let x=Q-1;x>=0;x--){
  const v=b.slice(),a=F[x];let u=0;
  for(let s=0;s<D;s++){
   u+=a[s]*b[s];
   for(const e of edges[s]){
    const w=e.n*pow[x][e.j]*b[e.next];v[s]+=w;
    group[e.j][x]+=a[s]*w/(Z*mult[e.j]);
   }
  }
  unused[x]=u/Z;b=v;
 }
 check(Math.abs(b[0]/Z-1)<1e-10,"forward/reverse disagreement");
 for(const g of group)check(Math.abs(g.reduce((a,b)=>a+b,0)-1)<1e-9,"class marginal mass");
 check(Math.abs(unused.reduce((a,b)=>a+b,0)-(Q-r))<1e-9,"unassigned mass");
 for(let x=0;x<Q;x++)check(Math.abs(unused[x]+group.reduce((a,g,j)=>a+g[x]*mult[j],0)-1)<1e-9,"symbol assignment mass");
 const post=Array.from(hist,n=>n?Array.from(group[sizes.indexOf(n)]):Array.from(unused,x=>x/(Q-r)));
 const cs=Array.from({length:Q},(_,i)=>i).sort((a,b)=>hist[b]-hist[a]||a-b);
 const ps=Array.from({length:Q},(_,i)=>i).sort((a,b)=>p[b]-p[a]||a-b);
 const map=Array(Q);cs.forEach((c,j)=>map[c]=ps[j]);
 return {...out,post,map};
}
function brute(){
 const p=[.41,.27,.19,.09,.04],h=[2,1,0,2,0],q=p.length,a=assignment(h,p,true);
 let Z=0,max=-Infinity,n=0;const post=Array.from({length:q},()=>new Float64Array(q));
 function rec(k,left){
  if(k.length===q){const w=k.reduce((s,x,j)=>s*p[x]**h[j],1);Z+=w;n++;max=Math.max(max,Math.log(w));k.forEach((x,j)=>post[j][x]+=w);return;}
  for(const x of left)rec([...k,x],left.filter(y=>y!==x));
 }
 rec([],Array.from({length:q},(_,i)=>i));
 const e=Math.abs(a.logP-Math.log(Z/n)),m=Math.max(...post.flatMap((r,i)=>Array.from(r,(v,j)=>Math.abs(v/Z-a.post[i][j])))),mapErr=Math.abs(max-a.map.reduce((s,x,j)=>s+h[j]*Math.log(p[x]),0));
 check(e<1e-12&&m<1e-12&&mapErr<1e-12,"brute mismatch");
 const uniform=assignment(h,Array(q).fill(1/q),true),u=Math.abs(uniform.logP+h.reduce((a,b)=>a+b,0)*Math.log(q));
 check(u<1e-12,"uniform null");
 return {permutations:n,evidenceError:e,posteriorError:m,mapError:mapErr,uniformError:u};
}
function perm(Q,R){const a=Array.from({length:Q},(_,i)=>i);for(let i=Q-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function experiment(raw,opts){
 const Q=29,z=core.prepare(raw,{mode:opts.mode==="original"?"original":"control",sign:1,donor:opts.donor,seed:opts.seed});
 const {rows,order,m}=z,p=m.u.map(Math.exp),R=rng(opts.seed+19),N=z.N;
 if(opts.mode!=="original"){
  const key=Array.from({length:N},()=>perm(Q,R));
  for(const r of rows)r.C=r.P.map((x,i)=>opts.mode==="independent"?R(Q):key[r.o+i][x]);
  if(opts.mode==="wrongMap"){const old=rows.map(r=>r.o);rows.forEach((r,j)=>r.o=old[(j+1)%rows.length]);}
 }
 const n=Math.max(...rows.map(r=>r.o+r.C.length)),fit=rows.filter(r=>r.p<40),hold=rows.filter(r=>r.p>=40);
 const active=(rs,t)=>rs.flatMap(r=>t>=r.o&&t<r.o+r.C.length?[{p:r.p,c:r.C[t-r.o],truth:r.P?.[t-r.o]}]:[]);
 let fitGain=0,heldGain=0,fitN=0,heldN=0,fitPairs=0,fitEquals=0,crossPairs=0,crossEquals=0,heldPairs=0,heldEquals=0,maxStates=0;
 let supported=0,correct=0,posteriorCorrect=0,high=0,highCorrect=0,trueLog=0;
 const slots=[];
 for(let t=0;t<n;t++){
  const A=active(fit,t),B=active(hold,t),a=counts(A.map(r=>r.c),Q),b=counts(B.map(r=>r.c),Q),ab=Uint8Array.from(a,(v,j)=>v+b[j]);
  const f=assignment(a,p,true),j=assignment(ab,p),fg=f.logP+A.length*Math.log(Q),hg=j.logP-f.logP+B.length*Math.log(Q);
  fitGain+=fg;heldGain+=hg;fitN+=A.length;heldN+=B.length;
  fitPairs+=A.length*(A.length-1)/2;heldPairs+=B.length*(B.length-1)/2;crossPairs+=A.length*B.length;
  for(let c=0;c<Q;c++){fitEquals+=a[c]*(a[c]-1)/2;heldEquals+=b[c]*(b[c]-1)/2;crossEquals+=a[c]*b[c];}
  maxStates=Math.max(maxStates,f.states,j.states);
  const pred=[];
  if(A.length>=10)for(const x of B){
   supported++;const probs=f.post[x.c],map=f.map[x.c],mp=probs.indexOf(Math.max(...probs)),conf=probs[mp];if(conf>=.5)high++;
   if(opts.mode!=="original"){correct+=+(map===x.truth);posteriorCorrect+=+(mp===x.truth);highCorrect+=+(conf>=.5&&mp===x.truth);trueLog+=Math.log(probs[x.truth]);}
   pred.push({page:x.p,c:x.c,map,mp,conf});
  }
  check(new Set(f.map).size===Q,"MAP is bijective");
  slots.push({t,fit:A.length,hold:B.length,fitDistinct:f.distinct,jointDistinct:j.distinct,fitGain:fg,heldGain:hg,map:f.map,pred});
 }
 check(fitN===9640&&heldN===3316,"source lengths");
 const native=opts.mode!=="original";
 return {opts,order,n,start:z.start,fitN,heldN,fitGain,heldGain,fitPairs,fitEquals,heldPairs,heldEquals,crossPairs,crossEquals,maxStates,supported,correct:native?correct:null,posteriorCorrect:native?posteriorCorrect:null,high,highCorrect:native?highCorrect:null,trueLog:native?trueLog:null,slots};
}
function run(raw){
 const specs=[{mode:"control",donor:0,seed:3301151},{mode:"control",donor:1,seed:3301152},{mode:"control",donor:2,seed:3301153},{mode:"independent",donor:0,seed:3301154},{mode:"independent",donor:1,seed:3301155},{mode:"independent",donor:2,seed:3301156},{mode:"wrongMap",donor:1,seed:3301152},{mode:"original",donor:0,seed:3301157}];
 return {brute:brute(),runs:specs.map(opts=>experiment(raw,opts))};
}
module.exports={assignment,brute,experiment,run};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),read=p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"),raw={gp:read("resources/liber-primus/lp2-corpus.json"),grid:read("resources/liber-primus/lp2-grid-256.json"),gold:read("resources/external/relikd-solved-gp29-native-v1.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};console.log(JSON.stringify(run(raw),null,2));}
