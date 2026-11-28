"use strict";
// Printed-clock all-affine GP29 soft-discard receiver.
// Exact max-plus path relaxation, endpoint consistency certifies cycle optimum.
const M=29,K=28*29,Q=256;
const mod=x=>(x%M+M)%M;
const inv=x=>{for(let i=1;i<M;i++)if(x*i%M===1)return i;throw Error("inverse");};
function rng(seed){let s=seed>>>0;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};}
function tokenize(s,labels){
 s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 let order=labels.map((x,i)=>[x.toUpperCase(),i]).sort((a,b)=>b[0].length-a[0].length);
 const out=[];for(const w of s.match(/[A-Z]+/g)||[]){let a=[];for(let i=0;i<w.length;){const g=w.startsWith("ING",i)?["ING",21]:w.startsWith("IO",i)?["IO",27]:order.find(([t])=>w.startsWith(t,i));if(!g)throw Error("token "+w.slice(i));a.push(g[1]);i+=g[0].length;}out.push(a);}return out;
}
function fit(donors,exclude){
 const B=Array.from({length:M},()=>new Float64Array(M).fill(.25));
 const U=new Float64Array(M).fill(.25);
 donors.forEach((words,i)=>{if(i===exclude)return;const p=words.slice(0,Math.floor(words.length*.57)).flat();for(let j=0;j<p.length;j++){U[p[j]]++;if(j)B[p[j-1]][p[j]]++;}});
 const total=U.reduce((a,b)=>a+b,0);for(let i=0;i<M;i++)U[i]/=total;
 return B.map(row=>{const n=row.reduce((a,b)=>a+b,0);return Array.from(row,(x,i)=>(x+8*U[i])/(n+8));});
}
function maps(){
 const dec=new Uint8Array(K*M),enc=new Uint8Array(K*M);
 for(let a=1;a<M;a++)for(let b=0;b<M;b++){const k=(a-1)*M+b,ai=inv(a);for(let x=0;x<M;x++){dec[k*M+x]=mod(ai*(x-b));enc[k*M+x]=mod(a*x+b);}}
 return {dec,enc};
}
function logTables(P,rho){
 const T=new Float64Array(M*M*M);
 for(let r=0;r<M;r++)for(let p=0;p<M;p++)for(let b=0;b<M;b++){
 const t=(P[p][b]+rho*P[p][r]*P[r][b]/(1-rho*P[r][r]))*(b===r?1-rho:1);
 T[(r*M+p)*M+b]=Math.log(t);
 }
 for(let r=0;r<M;r++)for(let p=0;p<M;p++){let z=0;for(let b=0;b<M;b++)z+=Math.exp(T[(r*M+p)*M+b]);if(Math.abs(z-1)>1e-10)throw Error("row sum");}
 return T;
}
function data(gp,grid,donorTexts,opt){
 const words=donorTexts.map(t=>tokenize(t,gp.translit));
 const P=fit(words,opt.donor===undefined?-1:opt.donor);
 const open=grid.pages.flatMap(p=>p.tokens).map(t=>opt.gate==="0D"?t[0]==="0"&&grid.alphabet.indexOf(t[1])<10:opt.gate==="leading"?t[0]==="0":false);
 const rho=Array.from({length:Q},(_,j)=>open[j]?0:(opt.rho??.8));
 const {dec,enc}=maps(),rand=rng(opt.seed??0x6f123401);
 let C,truth=null,retained=null,rawCount=0;
 if(opt.donor===undefined)C=gp.pages.slice(0,56).flatMap(p=>p.indices);
 else{
 const w=words[opt.donor],raw=w.slice(Math.floor(w.length*.57)).flat();
 truth=Array.from({length:Q},()=>Math.floor(rand()*K));C=[Math.floor(rand()*M)];retained=[];
 for(let i=0;C.length<12956&&i<raw.length;i++){
 const j=(C.length-1)%Q,p=raw[i],a=C.at(-1),d=enc[truth[j]*M+p],c=opt.mode==="integrated"?(a+d)%M:d;
 rawCount++;if(c===a&&rand()<rho[j])continue;C.push(c);retained.push(p);
 }
 if(C.length!==12956)throw Error("short donor plant");
 }
 const Z=C.slice(1).map((c,i)=>opt.mode==="integrated"?mod(c-C[i]):c);
 const obs=Array.from({length:Q},()=>[]);
 const cut=opt.cut??C.length;
 for(let i=1;i<cut-1;i++){const j=i%Q;obs[j].push([Z[i-1],Z[i],C[i]]);}
 const Tclosed=logTables(P,opt.rho??.8),Topen=logTables(P,0);
 return {C,Z,truth,retained,rawCount,obs,rho,dec,enc,Tclosed,Topen,labels:gp.translit};
}
// Pair potential matrix action over previous/next affine maps.
// If given an allowed subset, omit all other states. Full path is exact.
function step(d,j,dp,domainL=null,domainR=null){
 const o=d.obs[j],n=o.length,R=domainR??Array.from({length:K},(_,x)=>x),T=d.rho[j]===0?d.Topen:d.Tclosed;
 if(domainL)throw Error("domainL not supported");
 const active=Array.from(new Set(o.map(x=>x[0])));
 const order=new Int16Array(K);
 for(let s=1;s<M;s++){const a=inv(s);for(let b=0;b<M;b++)order[(s-1)*M+b]=(a-1)*M+mod(-a*b);}
 const V=new Float64Array(M*2*M),sums=new Float64Array(M);
 const out=new Float64Array(K).fill(-Infinity),back=new Int16Array(K).fill(-1);
 let edgeMax=-Infinity;
 for(const l of R){
 V.fill(0);
 for(let i=0;i<n;i++){
 const [a,b,c]=o[i],r=d.dec[l*M+(d.mode==="integrated"?0:c)],pout=d.dec[l*M+b],base=a*2*M;
 for(let p=0;p<M;p++)V[base+p]+=T[(r*M+p)*M+pout];
 }
 for(const a of active){const base=a*2*M;for(let p=0;p<M;p++)V[base+M+p]=V[base+p];}
 let best=-Infinity,arg=-1;
 for(let s=1;s<M;s++){
 sums.fill(0);
 for(const a of active){const off=a*2*M+s*a%M;for(let b=0;b<M;b++)sums[b]+=V[off+b];}
 for(let b=0;b<M;b++){
 const k=order[(s-1)*M+b],e=sums[b];
 if(e>edgeMax)edgeMax=e;
 const z=dp[k]+e;if(z>best){best=z;arg=k;}
 }
 }
 out[l]=best;back[l]=arg;
 }
 return {out,back,edgeMax};
}
function score(d,key,from=1,to=d.Z.length){
 let s=0;for(let i=from;i<to;i++){
 const j=i%Q,l=key[j],k=key[(j+Q-1)%Q],p=d.dec[k*M+d.Z[i-1]],b=d.dec[l*M+d.Z[i]],r=d.dec[l*M+(d.mode==="integrated"?0:d.C[i])],T=d.rho[j]===0?d.Topen:d.Tclosed;
 s+=T[(r*M+p)*M+b];
 }return s;
}
function chunk(gp,grid,donors,opt,state=null,count=32){
 const d=data(gp,grid,donors,opt);d.mode=opt.mode;
 let dp=state?Float64Array.from(state.dp):new Float64Array(K),back=state?state.back:[],maxima=state?state.maxima:[];
 let start=state?state.next:1;
 for(let h=start;h<=Q&&h<start+count;h++){
 const r=step(d,h%Q,dp);dp=r.out;back.push(Array.from(r.back));maxima.push(r.edgeMax);
 }
 const next=Math.min(Q+1,start+count);
 if(next<=Q)return {next,dp:Array.from(dp),back,maxima};
 let end=0;for(let k=1;k<K;k++)if(dp[k]>dp[end])end=k;
 const path=new Int16Array(Q+1);path[Q]=end;
 for(let h=Q;h>=1;h--)path[h-1]=back[h-1][path[h]];
 const key=Array.from(path.slice(0,Q)),alt=key.slice();alt[0]=end;
 const cut=opt.cut??d.C.length;
 const a=score(d,key,1,cut-1),b=score(d,alt,1,cut-1);
 const chosen=a>=b?key:alt;
 const pred=d.Z.map((z,i)=>d.dec[chosen[i%Q]*M+z]);
 const result={opt,pathUpper:dp[end],cycleLower:Math.max(a,b),endpointMatch:path[0]===path[Q],first:path[0],last:path[Q],independentEdgeUpper:maxima.reduce((a,b)=>a+b,0),trainingScore:score(d,chosen,1,cut-1),heldScore:score(d,chosen,cut-1,d.Z.length),fullScore:score(d,chosen),key:chosen,prediction:pred.slice(0,120).map(p=>d.labels[p]).join(""),rawCount:d.rawCount,repeats:d.C.slice(1).filter((c,i)=>c===d.C[i]).length};
 if(d.truth){result.keyMatches=chosen.filter((x,i)=>x===d.truth[i]).length;result.retainedMatches=pred.filter((x,i)=>x===d.retained[i]).length;result.truthTraining=score(d,d.truth,1,cut-1);result.truthFull=score(d,d.truth);result.truthKey=d.truth;}
 if(result.endpointMatch&&Math.abs(result.pathUpper-result.cycleLower)>1e-7)throw Error("exact closure mismatch");
 if(result.pathUpper+1e-7<result.cycleLower||d.truth&&result.pathUpper+1e-7<result.truthTraining)throw Error("invalid upper");
 return result;
}
function run(gp,grid,donors,opt){return chunk(gp,grid,donors,opt,null,Q);}
if(typeof module!=="undefined")module.exports={run,chunk,data,step,score};
if(typeof require!=="undefined"&&require.main===module){const fs=require("fs");const gp=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));const grid=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-grid-256.json","utf8"));const donors=["gibran_prophet_58585.txt","emerson_essays_2944.txt","shakespeare_first300k.txt"].map(x=>fs.readFileSync("resources/control/"+x,"utf8"));console.log(JSON.stringify(run(gp,grid,donors,JSON.parse(process.argv[2]||'{"mode":"integrated","gate":"0D","cut":12956}')),null,2));}
