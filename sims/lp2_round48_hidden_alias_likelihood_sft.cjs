'use strict';
// Exact finite allocation MLE plus analytic infinite-tail bound. Standard Node 22.
function counts(frames,v=29,condition=false){const n=Array(v).fill(0),d=Array(v).fill(0);let T=0;for(const f of frames){for(let i=0;i<f.length;i++){if(i||!condition)n[f[i]]++;if(i){T++;if(f[i]===f[i-1])d[f[i]]++}}}return {n,d,T,D:d.reduce((x,y)=>x+y,0),len:n.reduce((x,y)=>x+y,0)}}

function fitNM(s,N,M){const {n,d,T}=s,v=n.length,k=M-v;let dp=new Float64Array(k+1).fill(-Infinity);dp[0]=0;const back=[];for(let j=0;j<v;j++){const next=new Float64Array(k+1).fill(-Infinity),prev=new Int32Array(k+1).fill(-1);const w=Array.from({length:k+1},(_,u)=>{const m=u+1,z=1-M/(N*m);return d[j]&&z<=0?-Infinity:n[j]*Math.log(m/M)+(d[j]?d[j]*Math.log(z):0)});for(let used=0;used<=k;used++)if(Number.isFinite(dp[used]))for(let u=0;u<=k-used;u++){const x=dp[used]+w[u];if(x>next[used+u]){next[used+u]=x;prev[used+u]=u}}back.push(prev);dp=next}const m=[];let q=k;for(let j=v-1;j>=0;j--){const u=back[j][q];if(u<0)return {L:-Infinity,N,M,m:[]};m.unshift(u+1);q-=u}return {L:dp[k]+T*Math.log(N/(N-1)),N,M,m}}

function fit(s,limit=100){const {n,T,len}=s,v=n.length;const iid=n.reduce((sum,x)=>sum+(x?x*Math.log(x/len):0),0);let alias={L:-Infinity},silent={L:-Infinity},aliasThrough37={L:-Infinity};for(let N=v;N<=limit;N++){const a=fitNM(s,N,v);if(a.L>silent.L)silent=a;for(let M=v+1;M<=N;M++){const x=fitNM(s,N,M);if(x.L>alias.L)alias=x;if(N<=37&&x.L>aliasThrough37.L)aliasThrough37=x}}const tail=iid+T*Math.log((limit+1)/limit);return {T,D:s.D,len,iid,silent,alias,aliasThrough37,gap:silent.L-alias.L,tail,provedTail:tail<Math.min(silent.L,alias.L)}}

function close(a,b,tol=1e-8){if(!(Math.abs(a-b)<tol||a===b))throw Error("mismatch "+a+" vs "+b)}

function direct(frames,N,m,condition=false){const M=m.reduce((a,b)=>a+b,0);let L=0;for(const f of frames){if(!condition)L+=Math.log(m[f[0]]/M);for(let i=1;i<f.length;i++)L+=Math.log((N*m[f[i]]/M-Number(f[i]===f[i-1]))/(N-1))}return L}

function compositions(v,M,p=[]){if(v===1)return [[...p,M]];const out=[];for(let k=1;k<=M-v+1;k++)out.push(...compositions(v-1,M-k,[...p,k]));return out}

function smallTests(){let cases=0;const fs=[[0,1,2,2,1,0,0,1,2],[2,0,1,1,2,0]];for(const condition of [false,true])for(let N=3;N<=9;N++)for(let M=3;M<=N;M++){const s=counts(fs,3,condition);const brute=Math.max(...compositions(3,M).map(m=>direct(fs,N,m,condition)));close(fitNM(s,N,M).L,brute);cases++}let checks=0;for(const m of [[1,1,1],[2,1,1],[2,3,1]])for(let h=0;h<=3;h++){const labels=m.flatMap((c,j)=>Array(c).fill(j)).concat(Array(h).fill(-1)),N=labels.length,M=N-h;for(let a=0;a<M;a++){let p=Array(N).fill(0);p[a]=1;const hit=Array(m.length).fill(0);for(let step=0;step<150;step++){const next=Array(N).fill(0);for(let x=0;x<N;x++)if(p[x])for(let y=0;y<N;y++)if(y!==x){const z=p[x]/(N-1);if(labels[y]<0)next[y]+=z;else hit[labels[y]]+=z}p=next}for(let j=0;j<m.length;j++){close(hit[j],(N*m[j]/M-Number(labels[a]===j))/(N-1));checks++}}}return {allocationCases:cases,absorptionChecks:checks}}

function main(corpus){const pages=corpus.pages.filter(p=>p.page<56&&p.indices.length).map(p=>p.indices);const all=counts([pages.flat()]);if(all.len!==12956||all.D!==86||pages.length!==55)throw Error("canonical corpus mismatch");const scopes=[["global",all],["page-reset",counts(pages)],["condition-page-start",counts(pages,29,true)]];const out={schema:1,smallTests:smallTests(),globalCounts:all,scopes:Object.fromEntries(scopes.map(([name,s])=>[name,fit(s)])),repeatClasses:all.d.filter(x=>x>0).length};for(const x of Object.values(out.scopes)){if(!x.provedTail||x.silent.N!==36||x.alias.N!==58||x.alias.M!==58)throw Error("unexpected fit");}return out}

if(require.main===module){const fs=require('node:fs');const path=require('node:path');const input=process.argv[2]||path.join(__dirname,'../resources/liber-primus/lp2-corpus.json');console.log(JSON.stringify(main(JSON.parse(fs.readFileSync(input,'utf8'))),null,2));}
module.exports={counts,fitNM,fit,main};
