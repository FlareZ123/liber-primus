// Agent 19: DH277 prime-clock experiment, reproducible with Node.js.
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
function experiment(corpus,native){
 const N=277,Q=29,mod=(x,m=Q)=>((x%m)+m)%m;
 const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);const check=(x,msg)=>{if(!x)throw Error(msg)};
 const sections=Object.fromEntries(native.sections.map(s=>[s.name,Array.from(s.source_text).map(c=>native.runes.indexOf(c)).filter(x=>x>=0)]));
 check(eq(corpus.runes,native.runes),"alphabet mismatch");
 const primes=[];for(let x=2;primes.length<N;x++)if(primes.every(p=>p*p>x||x%p))primes.push(x);
 const shifts=primes.map(p=>(p-1)%Q);
 function encode(p,hold){let t=0;return p.map(x=>hold&&x===0?0:mod(x+shifts[t++]));}
 check(eq(encode(sections.p56_an_end,true),corpus.pages[56].indices),"p56 control failed");
 const pow=[];for(let x=1;pow.length<N-1;x=x*5%N)pow.push(x);
 check(new Set(pow).size===N-1,"not full orbit");check(eq(corpus.pages[29].indices.slice(0,3),[2,23,6]),"unexpected p29 start");
 const tri=new Float64Array(Q**3),bi=new Float64Array(Q**2);
 for(const [name,a] of Object.entries(sections)){if(name==="0_koan_1"||name.startsWith("p56")||name.startsWith("p57"))continue;for(let i=2;i<a.length;i++){const b=a[i-2]*Q+a[i-1];bi[b]++;tri[b*Q+a[i]]++;}}
 const logp=Float64Array.from(tri,(v,i)=>Math.log((v+.1)/(bi[Math.floor(i/Q)]+Q*.1)));
 const score=a=>{let s=0;for(let i=2;i<a.length;i++)s+=logp[(a[i-2]*Q+a[i-1])*Q+a[i]];return s/(a.length-2)};
 const orderings=[];for(const d of [1,-1])for(let s=0;s<N-1;s++){const p=[0,...Array.from({length:N-1},(_,t)=>pow[mod(s+d*t,N-1)])];const q=[];p.forEach((v,i)=>q[v]=i);orderings.push({d,s,inverse:false,p},{d,s,inverse:true,p:q});}
 const gather=(a,p)=>p.map(i=>a[i]);const scatter=(a,p)=>{const b=[];p.forEach((j,i)=>b[j]=a[i]);return b};
 function search(c,hold){let legalOrders=0,paths=0;const best=[null,null];for(const o of orderings){const y=gather(c,o.p),z=[];let count=0;
 function accept(){count++;const a=z.slice(),b=scatter(a,o.p);check(eq(scatter(encode(a,hold),o.p),c),"replay");for(const [i,v] of [a,b].entries()){const value=score(v);if(!best[i]||value>best[i].score)best[i]={score:value,d:o.d,s:o.s,inverse:o.inverse,layout:i?"canonical":"traversal",p:v};}}
 function dfs(i,t){if(i===N){accept();return}const v=y[i];if(hold&&v===0){z[i]=0;dfs(i+1,t);}const x=mod(v-shifts[t]);if(!hold||x!==0){z[i]=x;dfs(i+1,t+1);}}
 dfs(0,0);if(count)legalOrders++;paths+=count;}
 return {hold,legalOrders,paths,best:best.map(x=>x&&({...x,text:x.p.map(i=>corpus.translit[i]).join("")}))};
 }
 const original=corpus.pages[29].indices;
 const controls=[];for(const hold of [true,false])for(const layout of ["traversal","canonical"]){const plain=sections["0_koan_1"].slice(layout==="traversal"?73:394,layout==="traversal"?350:671);const o=orderings.find(x=>x.d===-1&&x.s===173&&x.inverse===(layout==="canonical"));const c=scatter(encode(layout==="canonical"?gather(plain,o.p):plain,hold),o.p);const result=search(c,hold);const win=result.best[layout==="canonical"?1:0];controls.push({hold,layout,truthScore:score(plain),legalOrders:result.legalOrders,paths:result.paths,recovered:eq(win.p,plain),bestScore:win.score,bestPhase:win.s,bestDirection:win.d,bestInverse:win.inverse});}
 return {p56:"85/85 replay",distinctOrders:new Set(orderings.map(o=>o.p.join(","))).size,originalZero:original.filter(x=>x===0).length,controls,original:[search(original,true),search(original,false)]};
}
console.log(JSON.stringify(experiment(read('resources/liber-primus/lp2-corpus.json'),read('resources/external/relikd-solved-gp29-native-v1.json')),null,2));
