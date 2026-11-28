'use strict';
/** Periodic permutation monodromy orbit capacity, exact primal/dual bound. */
const inputs=[
  [
    "resources/liber-primus/lp2-corpus.json",
    "054f2a0f780b7d46901acbe3d9bf4f0ac1801165"
  ],
  [
    "resources/control/gibran_prophet_58585.txt",
    "df260a07d56bf5998d40a6360b6132c35c252d10"
  ],
  [
    "resources/control/shakespeare_first300k.txt",
    "94c677ad9dd50771c6670e0c4e4dad9052b46d85"
  ],
  [
    "resources/control/emerson_essays_2944.txt",
    "a92be8ba5b3511a003a22ba31523c14397aaa83a"
  ],
  [
    "resources/external/relikd-solved-gp29-native-v1.json",
    "1b064ef6d85819b7d96adaff31a82d1ec551598f"
  ]
];
function study(data){
 const c=JSON.parse(data[0]),native=JSON.parse(data[4]),A=29,assert=(b,m)=>{if(!b)throw Error(m)};
 const alpha=new Map(c.translit.map((x,i)=>[x,i]));alpha.set("ING",21);const rune=new Map(c.runes.map((x,i)=>[x,i]));
 function donor(s){const start=/\*\*\* START OF (?:THIS|THE) PROJECT GUTENBERG EBOOK[^\r\n]*\*\*\*/i.exec(s);if(start)s=s.slice(start.index+start[0].length);const end=/\*\*\* END OF (?:THIS|THE) PROJECT GUTENBERG EBOOK/i.exec(s);if(end)s=s.slice(0,end.index);let out=[];for(let t of s.match(/[A-Za-z]+/g)||[]){t=t.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");while(t.length){let ok=false;for(let n=Math.min(t.length,3);n>=1;n--){const v=alpha.get(t.slice(0,n));if(v!==undefined){out.push(v);t=t.slice(n);ok=true;break}}assert(ok,"native translation")}}return out}
 // Exact rectangular maximum assignment, with independently checked integral dual.
 function assignment(a){const n=a.length,m=a[0].length,u=new Float64Array(n+1),v=new Float64Array(m+1),p=new Int32Array(m+1),way=new Int32Array(m+1);assert(n<=m,"assignment dimensions");for(let i=1;i<=n;i++){p[0]=i;let j0=0;const minv=new Float64Array(m+1).fill(Infinity),used=new Uint8Array(m+1);do{used[j0]=1;const i0=p[j0];let delta=Infinity,j1=0;for(let j=1;j<=m;j++)if(!used[j]){const cur=-a[i0-1][j-1]-u[i0]-v[j];if(cur<minv[j]){minv[j]=cur;way[j]=j0}if(minv[j]<delta){delta=minv[j];j1=j}}for(let j=0;j<=m;j++)if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta;j0=j1}while(p[j0]);do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0)}
 let val=0;const witness=Array(n);for(let j=1;j<=m;j++)if(p[j]){val+=a[p[j]-1][j-1];witness[p[j]-1]=j-1}
 assert(new Set(witness).size===n&&witness.every(j=>Number.isInteger(j)),"primal injection");
 for(let j=1;j<=m;j++)assert(v[j]<=0&&Number.isInteger(v[j]),"column dual");
 for(let i=1;i<=n;i++){assert(Number.isInteger(u[i]),"row dual");for(let j=1;j<=m;j++)assert(u[i]+v[j]<=-a[i-1][j-1],"dual inequality")}
 assert(u.slice(1).reduce((a,b)=>a+b,0)+v.slice(1).reduce((a,b)=>a+b,0)===-val,"primal-dual equality");
 return val}
 function cap(frames,q){const perPhase=Array.from({length:q},()=>Array(A).fill(0));for(let r=0;r<q;r++)for(let d=1;d<=A;d++){const counts=Array.from({length:d},()=>Array(A).fill(0));for(const x of frames)for(let i=r,t=0;i<x.length;i+=q,t++)counts[t%d][x[i]]++;perPhase[r][d-1]=assignment(counts)}const byD=Array.from({length:A},(_,d)=>perPhase.reduce((z,r)=>z+r[d],0));return {q,left:Math.max(...byD),leftD:byD.indexOf(Math.max(...byD))+1,right:perPhase.reduce((z,r)=>z+Math.max(...r),0),byD,perPhase}}
 function minPeak(x,n){let counts=new Int32Array(A);for(let i=0;i<n;i++)counts[x[i]]++;let best=Infinity,at=0;for(let i=0;i+n<=x.length;i++){if(i){counts[x[i-1]]--;counts[x[i+n-1]]++}const m=Math.max(...counts);if(m<best){best=m;at=i}}const verify=new Int32Array(A);for(const y of x.slice(at,at+n))verify[y]++;assert(Math.max(...verify)===best,"minimum window witness");return {windows:x.length-n+1,best,at}}
 const regions=[[0,56],[0,40],[40,54],[54,56],[0,3],[3,8],[8,15],[15,23],[23,27],[27,33],[33,40]];
 const qs=[1,2,8,13],allQ=Array.from({length:13},(_,i)=>i+1);
 const pages=c.pages.slice(0,56).map(p=>p.indices).filter(p=>p.length),whole=pages.flat();
 assert(whole.length===12956&&pages.length===55&&whole.filter(v=>v===0).length===458,"original length");
 const regional=regions.map(([lo,hi])=>{const x=c.pages.slice(lo,hi).flatMap(p=>p.indices);return {lo,hi,n:x.length,caps:(lo===0&&hi===56?allQ:qs).map(q=>cap([x],q))}});
 const chapters=[[0,3],[3,8],[8,15],[15,23],[23,27],[27,33],[33,40],[40,54],[54,56]].map(([lo,hi])=>c.pages.slice(lo,hi).flatMap(p=>p.indices));
 assert(chapters.flat().join()===whole.join(),"chapter partition");
 const resets=qs.map(q=>({q,chapterShared:cap(chapters,q),pageShared:cap(pages,q),chapterPrivate:regional.slice(2).reduce((z,s)=>z+s.caps.find(a=>a.q===q).right,0)}));
 // Optional transparent F, including consuming zero: allow different hold masks for each residue.
 function oneResidueMax(x,L,y){const dp=new Int32Array(L);let base=0;for(const v of x){const pos=(L-base)%L;if(v!==0){if(v===y)dp[pos]++;base=(base+1)%L}else{const last=dp[L-1];for(let j=L-1;j>=1;j--)dp[j]=Math.max(dp[j],dp[j-1]+(y===0&&j-1===pos?1:0));dp[0]=Math.max(dp[0],last+(y===0&&L-1===pos?1:0))}}return Math.max(...dp)}
 function directDP(x,L,y){let dp=Array(L).fill(0);for(const v of x){const n=Array(L).fill(-Infinity);for(let r=0;r<L;r++){n[(r+1)%L]=Math.max(n[(r+1)%L],dp[r]+(r===0&&v===y?1:0));if(v===0)n[r]=Math.max(n[r],dp[r])}dp=n}return Math.max(...dp)}
 for(let L=1;L<=30;L++)for(let y=0;y<A;y++)assert(oneResidueMax(whole.slice(0,250),L,y)===directDP(whole.slice(0,250),L,y),"optional-hold DP");
 const cache=new Map();function get(L){if(!cache.has(L))cache.set(L,Array.from({length:A},(_,y)=>oneResidueMax(whole,L,y)).sort((a,b)=>b-a));return cache.get(L)}
 const holds=qs.map(q=>{const byD=Array.from({length:A},(_,i)=>q*get(q*(i+1)).slice(0,i+1).reduce((a,b)=>a+b,0));return {q,cap:Math.max(...byD),byD}});
 const donors=data.slice(1,4).map((s,i)=>({name:["Gibran","Shakespeare","Emerson"][i],x:donor(s)}));
 const comparisons=donors.map(({name,x})=>({name,len:x.length,regions:regional.map(({lo,hi,n})=>({lo,hi,...minPeak(x,n)}))}));
 // Build genuinely noncommuting periodic left/right updating alphabet controls.
 let state=3301;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}function perm(){const a=Array.from({length:A},(_,i)=>i);for(let i=A-1;i;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function compose(a,b){return b.map(v=>a[v])}function inv(a){const b=[];a.forEach((v,i)=>{b[v]=i});return b}
 const sections=new Map(native.sections.map(s=>[s.name,Array.from(s.source_text).filter(x=>rune.has(x)).map(x=>rune.get(x))]));
 assert(sections.get("p57_parable").join()===c.pages[57].indices.join(),"authentic p57");
 const p56=sections.get("p56_an_end"),primes=[];for(let n=2;primes.length<85;n++){let prime=true;for(let k=2;k*k<=n;k++)if(n%k===0){prime=false;break}if(prime)primes.push((n-1)%A)}let used=0;assert(p56.map(v=>v===0?0:(v+primes[used++])%A).join()===c.pages[56].indices.join()&&used===84,"authentic p56");
 const plants=[];
 for(const q of qs)for(const side of ["left","right"]){const plain=donors[(q+Number(side==="right"))%3].x.slice(1000,1000+whole.length),step=Array.from({length:q},perm),start=perm();let chart=start;const cipher=plain.map((p,i)=>{const x=chart[p];chart=side==="left"?compose(step[i%q],chart):compose(chart,step[i%q]);return x});chart=start;const decoded=cipher.map((x,i)=>{const p=inv(chart)[x];chart=side==="left"?compose(step[i%q],chart):compose(chart,step[i%q]);return p});assert(decoded.join()===plain.join(),"known chart inverse");const b=cap([cipher],q),peak=Math.max(...Array.from({length:A},(_,v)=>plain.filter(x=>x===v).length));assert(peak<=(side==="left"?b.left:b.right),"plant violates bound");plants.push({q,side,peak,bound:side==="left"?b.left:b.right,exactReplay:plain.length})}
 return {regional,resets,holds,comparisons,plants,authenticP56:"85/85",authenticP57:"95/95",optionalHoldDPChecks:870};
}
if(require.main===module){const fs=require('node:fs'),crypto=require('node:crypto');const data=inputs.map(([path,sha])=>{const b=fs.readFileSync(path);if(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('input changed '+path);return b.toString('utf8')});console.log(JSON.stringify(study(data),null,2));}
module.exports={study,inputs};
