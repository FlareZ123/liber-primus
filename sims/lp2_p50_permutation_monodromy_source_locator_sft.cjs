'use strict';
/** Blind donor locator for arbitrary shared p50-pass permutation monodromy. */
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
    "resources/liber-primus/lp2-grid-256.json",
    "2550eae357442912220e05dc51147523a61dd75a"
  ]
];
function study(raw) {
 const c=JSON.parse(raw[0]),grid=JSON.parse(raw[4]),A=29,Q=256,N=12956,T=9640;
 const assert=(x,m)=>{if(!x)throw Error(m)},ids=Array.from({length:A},(_,i)=>i);
 const whole=c.pages.slice(0,56).flatMap(p=>p.indices);
 assert(whole.length===N&&c.pages.slice(0,40).flatMap(p=>p.indices).length===T,"split");
 const tok=grid.pages.flatMap(p=>p.tokens),tokenIds=[...new Set(tok)];
 assert(tok.length===Q&&tokenIds.length===161,"grid");
 const tokenGroups=tok.map(t=>tokenIds.indexOf(t)),cellGroups=Array.from({length:Q},(_,i)=>i);
 const alpha=new Map(c.translit.map((x,i)=>[x,i]));alpha.set("ING",21);
 function donor(s){const start=/\*\*\* START OF (?:THIS|THE) PROJECT GUTENBERG EBOOK[^\r\n]*\*\*\*/i.exec(s);if(start)s=s.slice(start.index+start[0].length);const end=/\*\*\* END OF (?:THIS|THE) PROJECT GUTENBERG EBOOK/i.exec(s);if(end)s=s.slice(0,end.index);let out=[];for(let t of s.match(/[A-Za-z]+/g)||[]){t=t.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");while(t.length){let ok=false;for(let n=Math.min(t.length,3);n>=1;n--){const v=alpha.get(t.slice(0,n));if(v!==undefined){out.push(v);t=t.slice(n);ok=true;break}}assert(ok,"native translation")}}return Int8Array.from(out)}
 const donors=raw.slice(1,4).map((s,i)=>({name:["Gibran","Shakespeare","Emerson"][i],p:donor(s)}));
 function perm(rnd){const a=ids.slice();for(let j=A-1;j>0;j--){const k=rnd()%(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
 function rng(s){return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s>>>0}}
 function inverse(a){const b=new Int8Array(A).fill(-1);a.forEach((v,i)=>{if(v>=0)b[v]=i});return b}
 function powers(q,n){const p=[ids.slice()];for(let i=1;i<=n;i++)p.push(p[i-1].map(v=>q[v]));return p}
 function plant(p,side,groups,seed){const rnd=rng(seed),q=perm(rnd),h=Array.from({length:Math.max(...groups)+1},()=>perm(rnd)),pow=powers(q,Math.ceil(N/Q)),cc=Array.from(p,(v,i)=>{const t=Math.floor(i/Q),g=groups[i%Q];return side==="left"?h[g][pow[t][v]]:pow[t][h[g][v]]});return{cc,q,h}}
 function leftPairs(cc,n){const e=[];for(let i=0;i+Q<n;i++)if(cc[i]===cc[i+Q])e.push(i);return e}
 function donorPairs(p){const e=[];for(let i=0;i+Q<p.length;i++)if(p[i]===p[i+Q])e.push(i);return e}
 function gate(cc,donor,side,n){
  const p=donor.p,e=side==="left"?leftPairs(cc,n):donorPairs(p),f=new Int8Array(A),b=new Int8Array(A),survivors=[],hist=new Uint32Array(A+1);
  let ptr=0,maxChecked=0,sumChecked=0,total=p.length-N+1;
  for(let s=0;s<total;s++){
   f.fill(-1);b.fill(-1);let k=0,ok=true,edges=0;
   if(side==="left"){
    for(const i of e){const x=p[s+i+Q],y=p[s+i];edges++;if((f[x]!==-1&&f[x]!==y)||(b[y]!==-1&&b[y]!==x)){ok=false;break}if(f[x]===-1)k++;f[x]=y;b[y]=x}
   }else{
    while(ptr<e.length&&e[ptr]<s)ptr++;
    for(let j=ptr;j<e.length&&e[j]<s+n-Q;j++){const i=e[j]-s,x=cc[i],y=cc[i+Q];edges++;if((f[x]!==-1&&f[x]!==y)||(b[y]!==-1&&b[y]!==x)){ok=false;break}if(f[x]===-1)k++;f[x]=y;b[y]=x}
   }
   sumChecked+=edges;maxChecked=Math.max(maxChecked,edges);
   if(ok){survivors.push({s,f:Array.from(f),k});hist[k]++}
  }
  return {total,survivors,maxChecked,meanChecked:sumChecked/total,hist:Array.from(hist),e:side==="left"?e.length:undefined}
 }
 function fit(cc,p,side,groups,q,n){
  const pow=powers(q,Math.ceil(N/Q)),G=Math.max(...groups)+1;
  const h=Array.from({length:G},()=>new Int8Array(A).fill(-1)),r=Array.from({length:G},()=>new Int8Array(A).fill(-1));
  const pinv=pow.map(inverse);
  for(let i=0;i<n;i++){const g=groups[i%Q],t=Math.floor(i/Q),x=side==="left"?pow[t][p[i]]:p[i],y=side==="left"?cc[i]:pinv[t][cc[i]];if((h[g][x]!==-1&&h[g][x]!==y)||(r[g][y]!==-1&&r[g][y]!==x))return null;h[g][x]=y;r[g][y]=x}
  // An injective partial chart with exactly one missing entry has a forced completion.
  for(let g=0;g<G;g++){const miss=h[g].indexOf(-1);if(miss>=0&&h[g].lastIndexOf(-1)===miss){const y=r[g].indexOf(-1);h[g][miss]=y;r[g][y]=miss}}
  return {h,r,pow,pinv};
 }
 function held(cc,p,side,groups,fit,n){let covered=0,correct=0,forwardCorrect=0,forwardCovered=0;const decoded=[];for(let i=n;i<N;i++){const g=groups[i%Q],t=Math.floor(i/Q),y=side==="left"?cc[i]:fit.pinv[t][cc[i]],x=fit.r[g][y],v=x<0?-1:side==="left"?fit.pinv[t][x]:x;decoded.push(v);if(v>=0){covered++;if(v===p[i])correct++}const k=side==="left"?fit.pow[t][p[i]]:p[i],z=fit.h[g][k];if(z>=0){forwardCovered++;if((side==="left"?z:fit.pow[t][z])===cc[i])forwardCorrect++}}
  return {n:N-n,covered,correct,forwardCovered,forwardCorrect,decoded:decoded.slice(0,60)};
 }
 // Repeated-symbol constraints for every phase, arbitrary block difference.
 function powerConstraints(cc,p,side,groups,n){const G=Math.max(...groups)+1,last=new Int32Array(G*A).fill(-1),set=new Set(),e=[];for(let j=0;j<n;j++){const g=groups[j%Q],v=side==="left"?cc[j]:p[j],k=g*A+v,i=last[k];last[k]=j;if(i<0)continue;const d=Math.floor(j/Q)-Math.floor(i/Q),x=side==="left"?p[j]:cc[i],y=side==="left"?p[i]:cc[j],key=(d*A+x)*A+y;if(!set.has(key)){set.add(key);e.push([d,x,y])}}return e.sort((a,b)=>a[0]-b[0])}
 // Search a partial bijection using exact power-path propagation. A power
 // constraint with one unknown remaining edge fixes that edge. Multi-edge
 // paths supply a deterministic branching heuristic, with no heuristic pruning.
 function solveQ(seed,e,visit,limit=200000){
  let nodes=0,leaves=0,stopped=false;
  function propagate(f,b){let change=true,best=null;
   while(change){change=false;best=null;
    for(const [d,x,y] of e){let a=x,z=y,k=d;
     while(k&&f[a]>=0){a=f[a];k--}
     while(k&&b[z]>=0){z=b[z];k--}
     if(k===0){if(a!==z)return null}
     else if(k===1){if((f[a]>=0&&f[a]!==z)||(b[z]>=0&&b[z]!==a))return null;if(f[a]<0){f[a]=z;b[z]=a;change=true}}
     else if(!best||k<best.k)best={a,z,k}
    }
   }
   return {best};
  }
  function dfs(f,b){if(++nodes>limit){stopped=true;return}const p=propagate(f,b);if(!p)return;
   const x=p.best?p.best.a:f.indexOf(-1);
   if(x<0){leaves++;visit(f.slice());return}
   assert(f[x]===-1,"branch assigned");
   for(const y of ids)if(b[y]<0){const a=f.slice(),z=b.slice();a[x]=y;z[y]=x;dfs(a,z);if(stopped)return}
  }
  dfs(seed.slice(),Array.from(inverse(seed)));return {nodes,leaves,stopped,missing:seed.filter(x=>x<0).length,constraints:e.length}
 }
 function scan(cc,side,groups,bank,truth){
  const out=[];
  for(const donor of bank){
   const g=gate(cc,donor,side,T),fitted=[],unresolved=[],solves=[];
   for(const cand of g.survivors){
    const p=donor.p.subarray(cand.s,cand.s+N),e=powerConstraints(cc,p,side,groups,T);
    const ss=solveQ(cand.f,e,q=>{const f=fit(cc,p,side,groups,q,T);if(f){const h=held(cc,p,side,groups,f,T),all=fit(cc,p,side,groups,q,N);fitted.push({s:cand.s,q,h,wholeCompatible:!!all,correctQ:truth&&donor.name===truth.name&&cand.s===truth.start?q.every((x,i)=>x===truth.q[i]):null})}});
    solves.push({s:cand.s,...ss});if(ss.stopped)unresolved.push({s:cand.s,...ss});
   }
   out.push({name:donor.name,total:g.total,lagSurvivors:g.survivors.length,meanChecked:g.meanChecked,maxChecked:g.maxChecked,lagEdges:g.e,knownCountHistogram:g.hist,fitted,unresolved,solves});
  }
  return out;
 }
 const original=[];
 for(const side of ["left","right"])original.push({side,groups:"cell",result:scan(whole,side,cellGroups,donors,null)});
 const controls=[];
 for(const [z,side,groupName,di,start] of [[0,"left","cell",0,1703],[1,"right","cell",1,45001],[2,"left","token",2,22011],[3,"right","token",0,11007]]){
  const d=donors[di],groups=groupName==="cell"?cellGroups:tokenGroups,p=d.p.subarray(start,start+N),pl=plant(p,side,groups,3301+z);
  const truth={name:d.name,start,q:pl.q};
  // Verify the planted key before running the blind locator.
  const ff=fit(pl.cc,p,side,groups,pl.q,T),all=fit(pl.cc,p,side,groups,pl.q,N);
  assert(ff&&all,"bad plant construction");
  const s=scan(pl.cc,side,groups,donors,truth);
  const matches=s.flatMap(a=>a.fitted.filter(b=>b.wholeCompatible).map(b=>({name:a.name,...b})));
  const success=matches.some(a=>a.name===d.name&&a.s===start&&a.correctQ&&a.h.covered===a.h.correct&&a.h.forwardCovered===a.h.forwardCorrect);
  controls.push({side,groupName,name:d.name,start,truthQ:pl.q,knownKeyHeld:held(pl.cc,p,side,groups,ff,T),scans:s,wholeCompatible:matches,success});
 }
 return {model:"continuous p50 width256, shared arbitrary monodromy, arbitrary fixed phase charts; token-equality charts tested on plants",N,T,tokenCount:tokenIds.length,original,controls};
}
if(require.main===module){const fs=require('node:fs'),crypto=require('node:crypto');const raw=inputs.map(([path,sha])=>{const b=fs.readFileSync(path);if(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('changed input '+path);return b.toString('utf8')});console.log(JSON.stringify(study(raw),null,2));}
module.exports={study,inputs};
