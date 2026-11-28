'use strict';
// Run: node sims/lp2_p50_source_state_identifiability_sft.cjs
const fs=require('node:fs'),path=require('node:path');
function run(c,g){
 const C=c.pages.filter(p=>p.page<56).flatMap(p=>p.indices),T=g.rows.flat(),seams=new Set();let n=0;for(const p of c.pages.filter(p=>p.page<56)){n+=p.indices.length;seams.add(n-1)}
 const check=(x,msg)=>{if(!x)throw Error(msg)},mod=(x,m)=>(x%m+m)%m, dot=(a,b,m)=>mod(a.reduce((s,v,j)=>s+mod(v,m)*b[j],0),m);
 check(C.length===12956&&T.length===256,"source");
 const feature=(a,b)=>[a,c.prime[a],a*(a-1)/2,a*b,Math.abs(a-b),b-a,(b-a+29)%29,c.prime[b]-c.prime[a],Math.abs(c.prime[b]-c.prime[a])];
 const tf=T.map(t=>{const h=g.alphabet.indexOf(t[0]),l=g.alphabet.indexOf(t[1]);return [1,h,l,h*l,h*h,l*l,Number(h===0)+Number(l===0)]});
 function prepare(C,seams){
 const P=[Array(9).fill(0)],Z=[Array(7).fill(0)];for(let i=0;i<C.length-1;i++){P.push(P.at(-1).map((v,j)=>v+feature(C[i],C[i+1])[j]));Z.push(Z.at(-1).map((v,j)=>v+tf[i%256][j]))}
 const events=[],non=[];for(let i=0;i<C.length-1;i++)if(!seams.has(i)&&T[i%256][0]!=="0")(C[i]===C[i+1]?events:non).push(i);
 return {P,Z,events,non};
 }
 function model(data,kind){
 const {P,Z,events,non}=data,V=i=>kind==="free-phase"?[Math.floor(i/256),...P[i]]:kind==="same-token"?[...Z[i],...P[i]]:[...Z[i],...P[i],...tf[i%256].map(x=>-x)],key=i=>kind==="free-phase"?i%256:kind==="same-token"?T[i%256]:"all";
 const grp={};for(const i of events)(grp[key(i)]??=[]).push(i);const diff=(i,j)=>V(j).map((x,k)=>x-V(i)[k]);
 const pairs=Object.values(grp).flatMap(a=>a.slice(1).map(j=>[a[0],j]));const A=pairs.map(([i,j])=>diff(i,j));const F=non.filter(j=>grp[key(j)]).map(j=>({i:grp[key(j)][0],j,v:diff(grp[key(j)][0],j)}));
 return {V,key,grp,pairs,A,F,dim:V(0).length,data};
 }
 function rref(rows,m,n){const A=rows.map(a=>a.map(v=>mod(v,m))),piv=[];let k=0;for(let j=0;j<n;j++){let z=A.findIndex((a,i)=>i>=k&&a[j]!==0);if(z<0)continue;[A[z],A[k]]=[A[k],A[z]];let iv=1;while(A[k][j]*iv%m!==1)iv++;A[k]=A[k].map(v=>v*iv%m);for(let i=0;i<A.length;i++)if(i!==k&&A[i][j]){const v=A[i][j];A[i]=A[i].map((x,l)=>mod(x-v*A[k][l],m))}piv.push(j);k++}return {A:A.slice(0,k),piv}}
 function inspan(v,{A,piv},m){v=v.map(x=>mod(x,m));for(let i=0;i<piv.length;i++){const q=v[piv[i]];if(q)v=v.map((x,j)=>mod(x-q*A[i][j],m));}return v.every(x=>!x)}
 function basis(r,m,n){const free=Array.from({length:n},(_,i)=>i).filter(i=>!r.piv.includes(i));return free.map(j=>{const v=Array(n).fill(0);v[j]=1;r.piv.forEach((p,i)=>v[p]=mod(-r.A[i][j],m));return v})}
 function exactLattice(M){const rows=M.A,m=rows.length,n=M.dim;let A=rows.map((r,i)=>[...r.map(BigInt),...Array.from({length:m},(_,j)=>BigInt(i===j))]);let k=0;
 for(let j=0;j<n;j++){const z=A.findIndex((a,i)=>i>=k&&a[j]!==0n);if(z<0)continue;[A[k],A[z]]=[A[z],A[k]];
 for(let i=k+1;i<m;i++)while(A[i][j]!==0n){const q=A[k][j]/A[i][j];A[k]=A[k].map((v,l)=>v-q*A[i][l]);[A[k],A[i]]=[A[i],A[k]]}
 if(A[k][j]<0n)A[k]=A[k].map(v=>-v);for(let i=0;i<k;i++){let q=A[i][j]/A[k][j];if(A[i][j]%A[k][j]<0n)q--;A[i]=A[i].map((v,l)=>v-q*A[k][l])}k++}
 let forced=0,witness=null;for(const f of M.F){let x=f.v.map(BigInt),coef=Array(m).fill(0n),ok=true;for(const r of A.slice(0,k)){const j=r.slice(0,n).findIndex(v=>v!==0n);if(x[j]%r[j]!==0n){ok=false;break}const q=x[j]/r[j];x=x.map((v,l)=>v-q*r[l]);for(let p=0;p<m;p++)coef[p]+=q*r[n+p]}if(!ok||x.some(v=>v!==0n))continue;forced++;if(!witness){check(f.v.every((v,j)=>BigInt(v)===coef.reduce((s,b,p)=>s+b*BigInt(rows[p][j]),0n)),"certificate");witness={i:f.i,j:f.j,v:f.v,coefficients:coef.map(String)}}}
 return {rank:k,forced,witness,pairs:M.pairs,rows:M.A};}
 const det=M=>{let a=M.map(row=>row.map(BigInt)),sign=1n,d=1n;for(let k=0;k<a.length-1;k++){let z=a.findIndex((row,i)=>i>=k&&row[k]!==0n);if(z<0)return 0n;if(z!==k){[a[z],a[k]]=[a[k],a[z]];sign=-sign}const b=a[k][k];for(let i=k+1;i<a.length;i++){for(let j=k+1;j<a.length;j++){const v=a[i][j]*b-a[i][k]*a[k][j];check(v%d===0n,"bareiss");a[i][j]=v/d}a[i][k]=0n}d=b}return sign*a.at(-1).at(-1)};
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a};
 const data=prepare(C,seams),ms=["free-phase","same-token","linear-target"].map(kind=>model(data,kind)),results=[];
 let seed=0x3301033;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 for(let j=0;j<ms.length;j++){const M=ms[j],rows=[];for(const m of [29,59,127,151,257,1033,3301,65537]){const r=rref(M.A,m,M.dim),bs=basis(r,m,M.dim);check(bs.every(w=>M.A.every(v=>dot(v,w,m)===0)),"kernel");const forced=M.F.filter(x=>inspan(x.v,r,m));let fit=null;
 if(!forced.length&&m>=1033&&j<2){for(let t=0;t<20000;t++){const w=Array(M.dim).fill(0);for(const b of bs){const a=rnd()%m;for(let k=0;k<w.length;k++)w[k]=mod(w[k]+a*b[k],m)}if(M.F.some(f=>dot(f.v,w,m)===0))continue;const target={};for(const [k,e] of Object.entries(M.grp))target[k]=dot(M.V(e[0]),w,m);const seen={};for(const i of data.non){const k=M.key(i);(seen[k]??=new Set()).add(dot(M.V(i),w,m))}let ok=true;for(const [k,set] of Object.entries(seen))if(!(k in target)){let z=0;while(z<m&&set.has(z))z++;if(z===m){ok=false;break}target[k]=z}if(!ok)continue;check(data.events.every(i=>dot(M.V(i),w,m)===target[M.key(i)])&&data.non.every(i=>dot(M.V(i),w,m)!==target[M.key(i)]),"exact event replay");fit={w,target,trials:t+1};break;}}
 rows.push({m,rank:r.piv.length,nullity:bs.length,forced:forced.length,witness:forced.length?[forced[0].i,forced[0].j]:null,fit});
 }
 results.push({kind:["free-phase","same-token","linear-target"][j],dim:M.dim,eventGroups:Object.keys(M.grp).length,eq:M.A.length,nonEventPairs:M.F.length,rows,exact:j===2?exactLattice(M):undefined});
 }
 const M=ms[0],cof=Array.from({length:10},(_,j)=>(j%2?-1n:1n)*det(M.A.map(row=>row.filter((_,k)=>j!==k)))),torsion=cof.reduce(gcd,0n),primitive=cof.map(x=>x/torsion);check(M.A.every(row=>row.reduce((s,v,j)=>s+BigInt(v)*primitive[j],0n)===0n),"primitive");const U=M.F.map(f=>f.v.reduce((s,v,j)=>s+BigInt(v)*primitive[j],0n));
 const primes=[];for(let p=53;p<=3301;p++){let isPrime=true;for(let k=2;k*k<=p;k++)if(p%k===0){isPrime=false;break}if(isPrime)primes.push(p)}
 const feasible=primes.filter(p=>gcd(BigInt(p),torsion)===1n&&U.every(x=>x%BigInt(p)!==0n));
 // Independent actual-stream controls for the source-grounded model.
 const controls=[];for(const m of [1033,3301]){const K=Array.from({length:7},()=>rnd()%m),B=Array.from({length:7},()=>rnd()%m),a=Array.from({length:9},()=>rnd()%m);let s=rnd()%m;const stream=[rnd()%29];for(let i=0;i<C.length-1;i++){const r=i%256,x=stream[i],y=s===dot(tf[r],B,m)?x:(x+1+rnd()%28)%29;stream.push(y);s=mod(s+dot(tf[r],K,m)+dot(feature(x,y),a,m),m)}const q=model(prepare(stream,new Set()),"linear-target"),r=rref(q.A,m,q.dim),truth=[...K,...a,...B];check(q.A.every(v=>dot(v,truth,m)===0),"control eq");const forced=q.F.filter(f=>inspan(f.v,r,m)).length;check(forced===0&&q.data.events.length>=1,"control negative");controls.push({m,events:q.data.events.length,forced})}
 return {source:{events:data.events.length,nonEvents:data.non.length},models:results,torsion:String(torsion),primitive:primitive.map(String),primeScan:{range:[53,3301],n:primes.length,feasible},controls};
}
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
console.log(JSON.stringify(run(...["resources/liber-primus/lp2-corpus.json","resources/liber-primus/base60-grid.json"].map(read)),null,2));
