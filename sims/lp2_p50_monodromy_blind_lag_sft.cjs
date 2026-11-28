'use strict';
const inputs=[["resources/liber-primus/lp2-corpus.json","054f2a0f780b7d46901acbe3d9bf4f0ac1801165"],["resources/control/gibran_prophet_58585.txt","df260a07d56bf5998d40a6360b6132c35c252d10"],["resources/control/shakespeare_first300k.txt","94c677ad9dd50771c6670e0c4e4dad9052b46d85"],["resources/control/emerson_essays_2944.txt","a92be8ba5b3511a003a22ba31523c14397aaa83a"],["resources/liber-primus/lp2-grid-256.json","2550eae357442912220e05dc51147523a61dd75a"]];
function study(data){
const c=JSON.parse(data[0]),g=JSON.parse(data[4]),A=29,N=12956,T=9640,Q=256,D=16,ids=Array.from({length:A},(_,i)=>i),assert=(b,m)=>{if(!b)throw Error(m)};
const alpha=new Map(c.translit.map((x,i)=>[x,i]));alpha.set("ING",21);
function donor(s){const start=/\*\*\* START OF (?:THIS|THE) PROJECT GUTENBERG EBOOK[^\r\n]*\*\*\*/i.exec(s);if(start)s=s.slice(start.index+start[0].length);const end=/\*\*\* END OF (?:THIS|THE) PROJECT GUTENBERG EBOOK/i.exec(s);if(end)s=s.slice(0,end.index);let out=[];for(let t of s.match(/[A-Za-z]+/g)||[]){t=t.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");while(t.length){let ok=false;for(let n=Math.min(t.length,3);n>=1;n--){const v=alpha.get(t.slice(0,n));if(v!==undefined){out.push(v);t=t.slice(n);ok=true;break}}assert(ok,"native translation")}}return out}

function assignment(a){const n=a.length,m=a[0].length,u=new Float64Array(n+1),v=new Float64Array(m+1),p=new Int32Array(m+1),way=new Int32Array(m+1);assert(n<=m,"assignment dimensions");for(let i=1;i<=n;i++){p[0]=i;let j0=0;const minv=new Float64Array(m+1).fill(Infinity),used=new Uint8Array(m+1);do{used[j0]=1;const i0=p[j0];let delta=Infinity,j1=0;for(let j=1;j<=m;j++)if(!used[j]){const cur=-a[i0-1][j-1]-u[i0]-v[j];if(cur<minv[j]){minv[j]=cur;way[j]=j0}if(minv[j]<delta){delta=minv[j];j1=j}}for(let j=0;j<=m;j++)if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta;j0=j1}while(p[j0]);do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0)}
 let val=0;const witness=Array(n);for(let j=1;j<=m;j++)if(p[j]){val+=a[p[j]-1][j-1];witness[p[j]-1]=j-1}
 assert(new Set(witness).size===n&&witness.every(j=>Number.isInteger(j)),"primal injection");
 for(let j=1;j<=m;j++)assert(v[j]<=0&&Number.isInteger(v[j]),"column dual");
 for(let i=1;i<=n;i++){assert(Number.isInteger(u[i]),"row dual");for(let j=1;j<=m;j++)assert(u[i]+v[j]<=-a[i-1][j-1],"dual inequality")}
 assert(u.slice(1).reduce((a,b)=>a+b,0)+v.slice(1).reduce((a,b)=>a+b,0)===-val,"primal-dual equality");
 return {val,witness}}

const donors=data.slice(1,4).map((s,i)=>({name:["Gibran","Shakespeare","Emerson"][i],x:donor(s)}));
const whole=c.pages.slice(0,56).flatMap(p=>p.indices);assert(whole.length===N,"book length");
const tok=g.pages.flatMap(p=>p.tokens),u=[...new Set(tok)];assert(tok.length===Q&&u.length===161,"panel");
const classes={cell:Array.from({length:Q},(_,i)=>i),token:tok.map(x=>u.indexOf(x))};
const mod=x=>(x+A)%A;
function delta(x){return x.slice(1).map((v,i)=>mod(v-x[i]));}
function mats(x,D){return Array.from({length:D},(_,d)=>{const a=Array.from({length:A},()=>new Int32Array(A));let l=Q*(d+1);for(let i=l;i<x.length;i++)a[x[i-l]][x[i]]++;return a})}
function rng(s){return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s>>>0}}
function perm(rnd){const a=ids.slice();for(let j=A-1;j>0;j--){const k=rnd()%(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
function powers(q,n){const p=[ids.slice()];for(let i=1;i<=n;i++)p.push(p[i-1].map(v=>q[v]));return p}
function plant(p,groups,seed,kind){const rnd=rng(seed),q=perm(rnd),h=Array.from({length:Math.max(...groups)+1},()=>perm(rnd)),pw=powers(q,Math.ceil(p.length/Q));const x=p.map((v,i)=>pw[Math.floor(i/Q)][h[groups[i%Q]][v]]);
if(kind==="cumulative"){const cc=[rnd()%A];for(const v of x)cc.push(mod(cc[cc.length-1]+v));assert(delta(cc).join()===x.join(),"integrated plant");return {q,x:delta(cc)}}
return {q,x}}
function score(q,m){let v=0;for(let i=0;i<A;i++){let y=i;for(let d=0;d<m.length;d++){y=q[y];v+=m[d][i][y]}}return v}
function matchCount(q,p){return q.reduce((n,v,i)=>n+ +(v===p[i]),0)}
function recover(m,seed,restarts=20){const rnd=rng(seed),initial=assignment(m[0]).witness,base=score(initial,m);let best=initial.slice(),bestv=base,evals=0;
 for(let z=0;z<restarts;z++){let q=z===0?initial.slice():best.slice(),cur;
 if(z){for(let k=0;k<2+z%7;k++){let a=rnd()%A,b=rnd()%A;[q[a],q[b]]=[q[b],q[a]]}}
 cur=score(q,m);
 while(true){let top=cur,ii=-1,jj=-1;
 for(let i=0;i<A;i++)for(let j=i+1;j<A;j++){[q[i],q[j]]=[q[j],q[i]];const v=score(q,m);evals++;[q[i],q[j]]=[q[j],q[i]];if(v>top){top=v;ii=i;jj=j}}
 if(ii<0)break;[q[ii],q[jj]]=[q[jj],q[ii]];cur=top;
 }
 if(cur>bestv){best=q.slice();bestv=cur}
 }
 return {q:best,score:bestv,initial,initialScore:base,evals}}
function rolling(x,n){const count=new Int32Array(D),mins=Array(D).fill(Infinity),maxs=Array(D).fill(0),argmin=Array(D).fill(-1);
for(let d=1;d<=D;d++)for(let i=Q*d;i<n;i++)count[d-1]+=+(x[i]===x[i-Q*d]);
for(let s=0;s<=x.length-n;s++){let z=0;for(let d=0;d<D;d++){z+=count[d];if(z<mins[d]){mins[d]=z;argmin[d]=s}maxs[d]=Math.max(maxs[d],z);if(s<x.length-n)count[d]+=+(x[s+n]===x[s+n-Q*(d+1)])-+(x[s]===x[s+Q*(d+1)])}}
return {windows:x.length-n+1,mins,maxs,argmin}}
const original=[];
for(const [kind,x] of [["direct",whole],["cumulative",delta(whole)]]){
 const a=mats(x,D),caps=a.map(assignment),sum=caps.map((_,i)=>caps.slice(0,i+1).reduce((z,v)=>z+v.val,0));const references=donors.map(d=>({name:d.name,...rolling(d.x,x.length)}));const t= recover(mats(x.slice(0,T),D),3301,20);const held=mats(x.slice(T),Math.min(12,Math.floor((x.length-T-1)/Q)));original.push({kind,n:x.length,caps:caps.map(x=>x.val),sum,references,fit:t,heldScore:score(t.q,held),heldIdentity:score(ids,held),heldIndependentCap:held.map(assignment).reduce((n,a)=>n+a.val,0),heldPairs:held.reduce((n,a)=>n+a.reduce((s,r)=>s+r.reduce((t,x)=>t+x,0),0),0)})
}
const controls=[];
for(let d=0;d<donors.length;d++)for(const kind of ["direct","cumulative"])for(const group of ["cell","token"]){const p=donors[d].x.slice(1000+d*2000,1000+d*2000+N-(kind==="cumulative"?1:0));const seed=5100+controls.length;const v=plant(p,classes[group],seed,kind),m=mats(v.x.slice(0,T),D),r=recover(m,seed^3301,20),held=mats(v.x.slice(T),Math.min(12,Math.floor((v.x.length-T-1)/Q)));
assert(score(v.q,m)===mats(p.slice(0,T),D).reduce((z,a)=>z+ids.reduce((s,i)=>s+a[i][i],0),0),"train invariant");
assert(score(v.q,held)===mats(p.slice(T),held.length).reduce((z,a)=>z+ids.reduce((s,i)=>s+a[i][i],0),0),"held invariant");
controls.push({kind,group,donor:donors[d].name,seed,truth:v.q,fit:r,firstLagEdges:matchCount(r.initial,v.q),recoveredEdges:matchCount(r.q,v.q),trueScore:score(v.q,m),heldTruth:score(v.q,held),heldRecovered:score(r.q,held),heldIdentity:score(ids,held)})
}
return {N,T,Q,D,original,controls}
}
if(require.main===module){const fs=require('node:fs'),crypto=require('node:crypto');const data=inputs.map(([path,sha])=>{const b=fs.readFileSync(path);if(crypto.createHash('sha1').update('blob '+b.length+'\\0').update(b).digest('hex')!==sha)throw Error('input changed '+path);return b.toString('utf8')});console.log(JSON.stringify(study(data),null,2));}
module.exports={study,inputs};
