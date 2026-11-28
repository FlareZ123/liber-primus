"use strict";
// Compare authentic p56 F-hold ambiguity against q7 whole-plaintext posterior.
function compareAuthentic(native,corpus,raw){
 const R=29,A=30,Q=7,mod=x=>(x+29)%29;
 const parts=native.sections.map(s=>({name:s.name,p:[...s.source_text].map(x=>native.runes.indexOf(x)).filter(x=>x>=0)}));
 function lm(parts){const u=new Float64Array(R),bi=new Float64Array(A*R),tri=new Float64Array(A*A*R),bs=new Float64Array(A),ts=new Float64Array(A*A);let N=0;
 for(const p of parts){let a=R,b=R;for(const x of p){N++;u[x]++;bi[b*R+x]++;bs[b]++;tri[(a*A+b)*R+x]++;ts[a*A+b]++;a=b;b=x}}
 return(a,b,p)=>{const f=(u[p]+.5)/(N+.5*R),v=(bi[b*R+p]+20*f)/(bs[b]+20);return(tri[(a*A+b)*R+p]+12*v)/(ts[a*A+b]+12)}}
 function logP(p,L){let a=R,b=R,log=0;for(const x of p){log+=Math.log(L(a,b,x));a=b;b=x}return log}
 function normalize(logs){const m=Math.max(...logs),w=logs.map(x=>Math.exp(x-m)),z=w.reduce((a,b)=>a+b,0);return {probs:w.map(x=>x/z),logZ:m+Math.log(z)}}
 const p56=parts.find(x=>x.name==="p56_an_end").p,c56=corpus.pages[56].indices, L56=lm(parts.filter(x=>x.name!=="p56_an_end").map(x=>x.p));const primes=[];for(let n=2;primes.length<c56.length;n++)if(primes.every(p=>n%p!==0))primes.push(n);
 const paths=[];function rec(i,j,p){if(i===c56.length){paths.push({p,j});return}const x=c56[i];if(x===0)rec(i+1,j,[...p,0]);const v=((x-(primes[j]-1))%R+R)%R;if(v)rec(i+1,j+1,[...p,v]);}rec(0,0,[]);
 const truth=paths.findIndex(x=>x.p.every((v,i)=>v===p56[i]));if(paths.length!==22||truth<0||paths[truth].j!==84)throw Error("p56 source reproduction failed");
 function authSummary(paths){const logs=paths.map(x=>logP(x.p,L56)),{probs}=normalize(logs);const order=paths.map((x,i)=>i).sort((a,b)=>logs[b]-logs[a]);let t=paths.findIndex(x=>x.p.every((v,i)=>v===p56[i]));let H=-probs.reduce((s,x)=>s+x*Math.log2(x),0);let hits=paths[order[0]].p.filter((x,i)=>x===p56[i]).length;
 return {paths:paths.length,truthProbability:probs[t],truthRank:order.indexOf(t)+1,pathEntropyBits:H,vitHits:hits,order:order.map(i=>({consumed:paths[i].j,p:paths[i].p,prob:probs[i]}))};}
 const auth={all:authSummary(paths),trueCount:authSummary(paths.filter(x=>x.j===84))};
 const heldNames=new Set(["0_warning","0_koan_1","0_loss_of_divinity","p57_parable"]),concat=parts.filter(x=>heldNames.has(x.name)).flatMap(x=>x.p).slice(0,1729);
 function plant(p,k,seed){let s=seed>>>0;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296};let j=Math.floor(rand()*Q),prev=-1;const c=[],n=[],phase=j;for(const x of p){let y=0,t=0;if(x){y=mod(x+k[j]);j=(j+1)%Q;t=1;if(y===prev&&rand()<.8){y=mod(x+k[j]);j=(j+1)%Q;t=2}}c.push(y);n.push(t);prev=y}return {c,n,phase}}
 const id=(j,a,b)=>(j*A+a)*A+b;
 function choices(j,c,b,k){const out=[];if(!c)out.push([j,0,1]);const p=mod(c-k[j]),j1=(j+1)%Q;if(p)out.push([j1,p,c===b?.2:1]);if(b>=0&&mod(c-b)===mod(k[j1]-k[j])){const x=mod(b-k[j]);if(x)out.push([(j+2)%Q,x,.8])}return out}
 function fwd(c,k,L,phase){let m=new Map([[id(phase,R,R),{s:1,v:0}]]),logZ=0;for(let i=0;i<c.length;i++){const next=new Map();for(const [state,x] of m){const j=Math.floor(state/(A*A)),a=Math.floor(state/A)%A,b=state%A;for(const [j1,p,w] of choices(j,c[i],i?c[i-1]:-1,k)){const z=id(j1,b,p),weight=w*L(a,b,p),v=x.v+Math.log(weight);let e=next.get(z);if(!e){e={s:0,v:-Infinity};next.set(z,e)}e.s+=x.s*weight;e.v=Math.max(e.v,v)}}const scale=[...next.values()].reduce((s,x)=>s+x.s,0);for(const x of next.values())x.s/=scale;logZ+=Math.log(scale);m=next}return{logZ,best:Math.max(...[...m.values()].map(x=>x.v))}}
 const rows=[];
 for(const x of raw.cases.filter(x=>x.generatorRedraw===.8)){
  const p=x.name==="protocol_concat"?concat:parts.find(s=>s.name===x.name).p,L=lm(parts.filter(s=>x.name==="protocol_concat"?!heldNames.has(s.name)&&s.name!=="p56_an_end":s.name!==x.name).map(s=>s.p)),g=plant(p,raw.keys[x.k],x.seed);
  let logTruth=logP(p,L);for(let i=0;i<p.length;i++){if(g.n[i]===2)logTruth+=Math.log(.8);else if(g.n[i]===1&&i&&g.c[i]===g.c[i-1])logTruth+=Math.log(.2);}
  const f=fwd(g.c,raw.keys[x.k],L,g.phase),truthPost=Math.exp(logTruth-f.logZ),bestPost=Math.exp(f.best-f.logZ);
  if(truthPost>bestPost+1e-9||bestPost>1+1e-9)throw Error("bad posterior");
  rows.push({name:x.name,k:x.k,seed:x.seed,n:x.n,truthPost,bestPost,truthNLLBits:-(logTruth-f.logZ)/Math.log(2),trueIsMAP:Math.abs(logTruth-f.best)<1e-8,vitHits:x.known.vitHits});
 }
 return {auth,rows};
}
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const read=p=>JSON.parse(fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"));const out=compareAuthentic(read("resources/external/relikd-solved-gp29-native-v1.json"),read("resources/liber-primus/lp2-corpus.json"),read("im-results/lp2-q7-redraw-oracle-posterior.json"));const s=JSON.stringify(out,null,2)+"\n";if(process.argv[2])fs.writeFileSync(process.argv[2],s);else process.stdout.write(s);}
module.exports={compareAuthentic};
