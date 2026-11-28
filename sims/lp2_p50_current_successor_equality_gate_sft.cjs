'use strict';
// Director #3533: fixed M(i) vs M(P60(i)), no phase or depth search.
const fs=require('node:fs');
const path=require('node:path');
function run(corpus,grid) {
 const tape=corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
 const tokens=grid.pages.flatMap(p=>p.tokens);
 const P=tokens.map(t=>60*grid.alphabet.indexOf(t[0])+grid.alphabet.indexOf(t[1]));
 if(tape.length!==12956||tokens.length!==256||P.some((p,i)=>p!==grid.bytes[i]||p<0||p>255)) throw Error("Unexpected input");
 const M=tokens.map(t=>+(t[0]==="0")),D=P.map(p=>M[p]);
 const zero=()=>Array.from({length:4},()=>[0,0]);
 const rows=zero(),regions=Array.from({length:4},zero),blocks=Array.from({length:Math.ceil((tape.length-1)/256)},zero),A=Array.from({length:256},()=>[0,0]);
 for(let i=0;i<tape.length-1;i++){const j=i%256,k=2*M[j]+D[j],e=+(tape[i]===tape[i+1]);rows[k][e]++;regions[Math.floor(4*i/(tape.length-1))][k][e]++;blocks[Math.floor(i/256)][k][e]++;A[j][e]++}
 if(rows.reduce((s,x)=>s+x[1],0)!==86||rows[2][1]+rows[3][1]!==33)throw Error("Baseline mismatch");
 function conv(a,b){const out=Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)out[i+j]+=a[i]*b[j];return out}
 function subset(values,k){const max=values.reduce((a,b)=>a+b,0),dp=Array.from({length:k+1},()=>Array(max+1).fill(0n));dp[0][0]=1n;for(const v of values)for(let j=k;j>0;j--)for(let s=max;s>=v;s--)dp[j][s]+=dp[j-1][s-v];const total=dp[k].reduce((a,b)=>a+b,0n);return dp[k].map(v=>Number(v)/Number(total))}
 function summary(p,obs){const total=p.reduce((a,b)=>a+b,0);if(Math.abs(total-1)>1e-10)throw Error("PMF normalization");const lower=p.slice(0,obs+1).reduce((a,b)=>a+b,0),upper=p.slice(obs).reduce((a,b)=>a+b,0);return{obs,mean:p.reduce((s,v,i)=>s+i*v,0),lower,upper,twoSided:Math.min(1,2*Math.min(lower,upper))}}
 function hyper(n,k,m){let a=[1];for(let j=0;j<m;j++){let b=Array(a.length+1).fill(0);for(let x=0;x<a.length;x++){if(k-x>=0)b[x+1]+=a[x]*(k-x)/(n-j);if(n-k-j+x>=0)b[x]+=a[x]*(n-k-j+x)/(n-j)}a=b}return a}
 function conditional(strata){let pmf=[1],obs=0,orN=0,orD=0;for(const [u,v] of strata){const n=u[0]+u[1]+v[0]+v[1],k=v[0]+v[1],m=u[1]+v[1];if(!n)continue;pmf=conv(pmf,hyper(n,k,m));obs+=v[1];orN+=v[1]*u[0]/n;orD+=v[0]*u[1]/n}return {...summary(pmf,obs),OR:orN/orD}}
 const a=blocks.map(b=>[b[0],b[1]]),b=blocks.map(b=>[b[2],b[3]]),c0=blocks.map(b=>[b[0],b[2]]),c1=blocks.map(b=>[b[1],b[3]]);
 const add=(u,v)=>[u[0]+v[0],u[1]+v[1]];
 const block={DgivenM0:conditional(a),DgivenM1:conditional(b),DgivenM:conditional([...a,...b]),MgivenD:conditional([...c0,...c1]),M:conditional(blocks.map(b=>[add(b[0],b[1]),add(b[2],b[3])])),D:conditional(blocks.map(b=>[add(b[0],b[2]),add(b[1],b[3])]))};
 let ps=[],os=[];
 for(let m=0;m<2;m++){let p=[1],o=0;for(const exp of [...new Set(A.map(x=>x[0]+x[1]))]){const inds=A.map((_,i)=>i).filter(i=>M[i]===m&&A[i][0]+A[i][1]===exp);const k=inds.filter(i=>D[i]).length;const vals=inds.map(i=>A[i][1]);o+=inds.filter(i=>D[i]).reduce((s,i)=>s+A[i][1],0);p=conv(p,subset(vals,k))}ps.push(p);os.push(o)}
 const common=ps[0].map((p,k)=>p*(ps[1][os[0]+os[1]-k]??0)),norm=common.reduce((a,b)=>a+b,0);
 const address={DgivenM0:summary(ps[0],os[0]),DgivenM1:summary(ps[1],os[1]),DgivenM:summary(conv(...ps),os[0]+os[1]),conditionalInteraction:summary(common.map(p=>p/norm),os[0])};
 const near=(x,y)=>Math.abs(x-y)<1e-12;
 const test1=subset([0,1,2,3],2),test2=hyper(4,2,2);
 if(![0,1/6,1/6,2/6,1/6,1/6,0].every((v,i)=>near(v,test1[i]))||![1/6,4/6,1/6].every((v,i)=>near(v,test2[i])))throw Error("Exact distribution toy controls failed");
 return {tapeLength:tape.length,cellOrder:["M0D0","M0D1","M1D0","M1D1"],countOrder:["unequal","equal"],cellWeights:[0,1,2,3].map(k=>M.filter((m,i)=>2*m+D[i]===k).length),rows,regions,blocks,addressCounts:A,block,address,controls:"Exact enumeration of six 2-of-4 subsets and 4-choose-2 hypergeometric passed"};
}
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'../resources/liber-primus',name),'utf8'));
console.log(JSON.stringify(run(read('lp2-corpus.json'),read('lp2-grid-256.json')),null,2));
