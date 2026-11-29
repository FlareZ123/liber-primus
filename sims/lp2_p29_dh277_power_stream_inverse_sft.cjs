// Agent19: exact all-affine power-stream inverse (Node 22, CommonJS)
const fs=require('node:fs'),path=require('node:path');
const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8'));
function solvePowerStream(corpus,native,target){
 const N=277,L=276,Q=29,mod=(x,m=Q)=>((x%m)+m)%m;
 const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);const check=(x,msg)=>{if(!x)throw Error(msg)};
 const sections=Object.fromEntries(native.sections.map(s=>[s.name,Array.from(s.source_text).map(c=>native.runes.indexOf(c)).filter(x=>x>=0)]));
 check(eq(corpus.runes,native.runes),"alphabet mismatch");
 const pow=[];for(let x=1;pow.length<L;x=x*5%N)pow.push(x);
 check(new Set(pow).size===L,"not full orbit");
 check(eq(corpus.pages[29].indices.slice(0,3),[2,23,6]),"unexpected p29 start");
 const tri=new Float64Array(Q**3),bi=new Float64Array(Q**2);
 for(const [name,a] of Object.entries(sections)){if(name==="0_koan_1"||name.startsWith("p56")||name.startsWith("p57"))continue;for(let i=2;i<a.length;i++){const b=a[i-2]*Q+a[i-1];bi[b]++;tri[b*Q+a[i]]++;}}
 const logp=Float64Array.from(tri,(v,i)=>Math.log((v+.1)/(bi[Math.floor(i/Q)]+Q*.1)));
 function encode(p,{a,b,s,d},hold){let t=0;return p.map(x=>hold&&x===0?0:(x+a*pow[mod(s+d*t++,L)]+b)%Q)}
 const score=p=>{let sum=0;for(let i=2;i<N;i++)sum+=logp[(p[i-2]*Q+p[i-1])*Q+p[i]];return sum/(N-2)}
 const truthKey={a:17,b:12,s:173,d:-1};
 const truth=target==="controlOrdinary"?sections["0_koan_1"].slice(73,350):target==="controlF"?sections["0_koan_1"].slice(394,671):null;
 const hold=target.endsWith("F");
 const c=truth?encode(truth,truthKey,hold):corpus.pages[29].indices;
 check(c.length===N,"target length");
 const z=c.filter(x=>x===0).length;
 check(z<=30,"32-bit reachability requires at most 30 literal zero runes");
 const stride=(z+1)*4;
 const memo=new Float64Array((N+1)*stride),stamp=new Uint32Array(memo.length),choice=new Uint8Array(memo.length);
 let generation=0,legal=0,cases=0,best=null;const key=new Uint8Array(2*L+1),plaintext=new Uint8Array(N);
 for(const d of [1,-1])for(let a=1;a<Q;a++)for(let b=0;b<Q;b++){
  for(let t=0;t<key.length;t++)key[t]=(a*pow[mod(d*t,L)]+b)%Q;
  for(let s=0;s<L;s++){cases++;const offset=mod(d*s,L);
   const param={a,b,s,d};
   let total;
   if(!hold){let v=0;for(let i=0;i<N;i++){const x=(c[i]+Q-key[offset+i])%Q;plaintext[i]=x;if(i>=2)v+=logp[(plaintext[i-2]*Q+plaintext[i-1])*Q+x]}total=v;}
   else{
    let reachable=1;
    for(let i=0;i<N&&reachable;i++){
     let bits=reachable,consumed=0;
     while(bits){const bit=bits&-bits,h=31-Math.clz32(bit);if(c[i]!==key[offset+i-h])consumed|=bit;bits^=bit;}
     reachable=consumed|(c[i]===0?(reachable<<1):0);
    }
    if(!reachable)continue;
    generation++;
    function dp(i,h,mask){
     if(i===N)return 0;
     const idx=i*stride+h*4+mask;
     if(stamp[idx]===generation)return memo[idx];
     stamp[idx]=generation;
     const t=i-h,prev=i>=1?((mask&1)?0:(c[i-1]+Q-key[offset+t-1])%Q):0;
     const prev2=i>=2?((mask&2)?0:(c[i-2]+Q-key[offset+t-1-((mask&1)?0:1)])%Q):0;
     const prefix=(prev2*Q+prev)*Q;
     let best=-Infinity,ch=0;
     if(c[i]===0){best=dp(i+1,h+1,((mask<<1)|1)&3)+(i>=2?logp[prefix]:0);ch=1;}
     const x=(c[i]+Q-key[offset+t])%Q;
     if(x){const cand=dp(i+1,h,(mask<<1)&3)+(i>=2?logp[prefix+x]:0);if(cand>best){best=cand;ch=0;}}
     choice[idx]=ch;memo[idx]=best;return best;
    }
    total=dp(0,0,0);check(Number.isFinite(total),"reachability/DP mismatch");
    if(!best||total>best.total){
     let h=0,mask=0;for(let i=0;i<N;i++){const ch=choice[i*stride+h*4+mask];plaintext[i]=ch?0:(c[i]+Q-key[offset+i-h])%Q;h+=ch;mask=((mask<<1)|ch)&3;}
    }
   }
   legal++;
   if(!best||total>best.total){
    const p=Array.from(plaintext);check(eq(encode(p,param,hold),c),"replay");check(Math.abs(score(p)*(N-2)-total)<1e-8,"score mismatch");
    best={...param,total,score:total/(N-2),p,text:p.map(i=>corpus.translit[i]).join("")};
   }
  }
 }
 return {target,hold,cases,legal,zeros:z,best,truth:truth?{key:truthKey,score:score(truth),keyRecovered:["a","b","s","d"].every(k=>best[k]===truthKey[k]),exact:eq(truth,best.p),matches:truth.filter((x,i)=>x===best.p[i]).length}:null};
}
const corpus=read('resources/liber-primus/lp2-corpus.json'),native=read('resources/external/relikd-solved-gp29-native-v1.json');
for(const t of process.argv.slice(2).length?process.argv.slice(2):['controlOrdinary','controlF','originalOrdinary','originalF'])console.log(JSON.stringify(solvePowerStream(corpus,native,t)));
