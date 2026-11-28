'use strict';
// Agent17: conditional p6 anchored periodic key recovery, no authenticated LP2 plaintext.
const fs=require('node:fs'),path=require('node:path');
function calc(raw){
  const [c,anchor,...donors]=[JSON.parse(raw[0]),JSON.parse(raw[1]),...raw.slice(2)];
  const m=x=>(x%29+29)%29,check=(b,msg)=>{if(!b)throw Error(msg);};
  const rows=anchor.rows.map(r=>({...r,K:r.C.map((v,j)=>m(v-r.P[j]))}));
  const pp=new Map();let C=[],pg=[];for(const p of c.pages.filter(x=>x.page<56)){pp.set(p.page,C.length);C.push(...p.indices);pg.push(...p.indices.map(()=>p.page));}
  check(C.length===12956,"source length");
  const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956],split=pp.get(43);
  const omissions=new Set([pp.get(36)+171,pp.get(41)+181,pp.get(42)+212]);
  const known=rows.flatMap(r=>r.K.map((k,i)=>{const deleted=({36:2,41:3,42:1})[r.p],j=i+(deleted!==undefined&&i>=deleted?1:0);return {p:r.p,g:pp.get(r.p)+r.s+j,k,P:r.P[i]};}));
  check(known.length===57&&known.every(x=>m(C[x.g]-x.P)===x.k),"known");
  /** Exact shortest circular superstring via maximum Hamiltonian-cycle overlap. */
  function shortest(rs){
    let s=rs.map(r=>({p:r.p,k:r.K.map(v=>String.fromCharCode(65+v)).join("")}));s=s.filter((a,i)=>!s.some((b,j)=>i!==j&&(b.k.length>a.k.length||b.k.length===a.k.length&&j<i)&&b.k.includes(a.k)));
    const n=s.length,max=Math.max(...s.map(x=>x.k.length)),small=Array.from({length:max-1},(_,i)=>i+1).filter(q=>s.every(x=>[...x.k].every((a,i)=>i<q||a===x.k[i-q])));check(!small.length,"shorter repeated word not excluded");
    const O=s.map(a=>s.map(b=>{for(let k=Math.min(a.k.length,b.k.length);k>=0;k--)if(a.k.slice(a.k.length-k)===b.k.slice(0,k))return k;}));
    const N=1<<n,d=new Int16Array(N*n).fill(-32768),prev=new Int8Array(N*n).fill(-1);d[n]=0;
    for(let mask=1;mask<N;mask+=2)for(let i=0;i<n;i++){let v=d[mask*n+i];if(v<0)continue;for(let j=1;j<n;j++)if(!(mask&(1<<j))){let k=(mask|1<<j)*n+j,t=v+O[i][j];if(t>d[k]){d[k]=t;prev[k]=i;}}}
    let best=-1,end=-1;for(let j=1;j<n;j++){let v=d[(N-1)*n+j]+O[j][0];if(v>best){best=v;end=j;}}
    const order=[];for(let mask=N-1,j=end;j>=0;){order.push(j);let p=prev[mask*n+j];mask^=1<<j;j=p;}order.reverse();
    let cyc="";for(let i=0;i<order.length;i++){let a=order[i],b=order[(i+1)%n];cyc+=s[a].k.slice(0,s[a].k.length-O[a][b]);}
    const repeat=cyc.repeat(2+Math.ceil(max/cyc.length));check(rs.every(r=>repeat.includes(r.K.map(v=>String.fromCharCode(65+v)).join(""))),"bad cycle");check(cyc.length===s.reduce((z,r)=>z+r.k.length,0)-best,"length");
    return {pages:rs.map(r=>r.p),retained:s.map(r=>r.p),sum:s.reduce((z,r)=>z+r.k.length,0),overlap:best,length:cyc.length,order:order.map(i=>s[i].p),witness:[...cyc].map(x=>x.charCodeAt(0)-65)};
  }
  const cycles=[shortest(rows.filter(r=>r.p>=32&&r.p<=35)),shortest(rows.filter(r=>r.p>=37&&r.p<=40)),shortest(rows.filter(r=>r.p>=32&&r.p<=40&&r.p!==36)),shortest(rows)];
  function clock(name,skip){let x=0,last=-1,ph=new Int32Array(C.length).fill(-1);for(let i=0;i<C.length;i++){let frame=name==="global"?0:name==="page"?pg[i]:cuts.findIndex((a,j)=>j<cuts.length-1&&i>=a&&i<cuts[j+1]);if(frame!==last){x=0;last=frame;}if(skip&&omissions.has(i))continue;ph[i]=x++;}return ph;}
  const candidates=[],scans=[];
  for(const mode of ["global","page","chapter"])for(const skip of [false,true]){const ph=clock(mode,skip),pass=[];for(let q=1;q<=256;q++){const key=new Int8Array(q).fill(-1);let good=true;for(const r of known){const j=ph[r.g]%q;if(key[j]>=0&&key[j]!==r.k){good=false;break;}key[j]=r.k;}if(good){const row={mode,skip,q,fixed:key.filter(x=>x>=0).length};pass.push(row);candidates.push({...row,ph,key:Array.from(key)});}}scans.push({mode,skip,pass});}
  const toks=c.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
  function gp(text){const out=[];for(let w of text.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let j=0;j<w.length;){const z=w.startsWith("ING",j)?{t:"ING",i:21}:w.startsWith("IO",j)?{t:"IO",i:27}:toks.find(x=>w.startsWith(x.t,j));check(z,"gp");out.push(z.i);j+=z.t.length;}}return out;}
  const tapes=donors.map(gp),train=tapes.map(a=>a.slice(0,Math.floor(a.length*.57)));
  const N=29,L=new Float64Array(N*N).fill(.5),U=new Float64Array(N).fill(.5);for(const v of train)for(let i=0;i<v.length;i++){U[v[i]]++;if(i)L[v[i-1]*N+v[i]]++;}
  for(let a=0;a<N;a++){let s=0;for(let b=0;b<N;b++)s+=L[a*N+b];for(let b=0;b<N;b++)L[a*N+b]=Math.log(L[a*N+b]/s);}
  const us=U.reduce((a,b)=>a+b,0);for(let i=0;i<N;i++)U[i]=Math.log(U[i]/us);
  const modtab=Array.from({length:N},(_,c)=>Int8Array.from({length:N},(_,k)=>m(c-k)));
  /** Exact MAP for a cycle of key variables. At least one phase is fixed by a crib. */
  function fit(cipher,ph,q,knownKey,cut){
    const edges=Array.from({length:q},()=>new Float64Array(N*N)),unary=Array.from({length:q},()=>new Float64Array(N));
    let last=-1,trans=0,starts=0;
    for(let i=0;i<cut;i++){if(ph[i]<0)continue;let b=ph[i]%q;if(last>=0&&ph[i]===ph[last]+1){const e=edges[b],aC=modtab[cipher[last]],bC=modtab[cipher[i]];for(let a=0;a<N;a++)for(let k=0;k<N;k++)e[a*N+k]+=L[aC[a]*N+bC[k]];trans++;}else{for(let k=0;k<N;k++)unary[b][k]+=U[modtab[cipher[i]][k]];starts++;}last=i;}
    const dom=knownKey.map(v=>v<0?Array.from({length:N},(_,k)=>k):[v]),origin=knownKey.findIndex(x=>x>=0);check(origin>=0,"no fixed origin");const begin=knownKey[origin];let dp=new Float64Array(N).fill(-Infinity);dp[begin]=unary[origin][begin];const back=Array.from({length:q},()=>new Int8Array(N).fill(-1));
    for(let j=1;j<q;j++){let i=(origin+j)%q,pr=(i+q-1)%q,nd=new Float64Array(N).fill(-Infinity);for(let k of dom[i]){let best=-Infinity,aBest=-1;for(let a of dom[pr]){let v=dp[a]+edges[i][a*N+k];if(v>best){best=v;aBest=a;}}nd[k]=best+unary[i][k];back[i][k]=aBest;}dp=nd;}
    let lastPhase=(origin+q-1)%q,end=-1,best=-Infinity;for(let k of dom[lastPhase]){let v=dp[k]+edges[origin][k*N+begin];if(v>best){best=v;end=k;}}
    const key=Array(q);let v=end;for(let j=q-1;j>=1;j--){let i=(origin+j)%q;key[i]=v;v=back[i][v];}key[origin]=v;check(v===begin&&knownKey.every((x,i)=>x<0||x===key[i]),"dp replay");return {key,best,trans,starts};
  }
  function grade(cipher,ph,key,lo,hi){let last=-1,ll=0,n=0,out=[];for(let i=lo;i<hi;i++){if(ph[i]<0)continue;let p=m(cipher[i]-key[ph[i]%key.length]);check(m(p+key[ph[i]%key.length])===cipher[i],"inverse");if(last>=0&&ph[i]===ph[last]+1){ll+=L[out.at(-1)*N+p];n++;}out.push(p);last=i;}return {mean:ll/n,n,out};}
  function jointGrade(cipher,ph,key,cut){let g=grade(cipher,ph,key,0,cut),s=g.mean*g.n,last=-1;for(let i=0;i<cut;i++){if(ph[i]<0)continue;if(last<0||ph[i]!==ph[last]+1)s+=U[m(cipher[i]-key[ph[i]%key.length])];last=i;}return s;}
  const plainSource=tapes.slice(0,2).map(a=>a.slice(Math.floor(a.length*.57)+1000,Math.floor(a.length*.57)+1000+C.length));check(plainSource.every(p=>p.length===C.length),"control length");
  let seed=0x17c01228;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
  const predictions=[];
  for(const r of candidates){const {mode,skip,q,ph,key}=r;let f=fit(C,ph,q,key,split);check(Math.abs(jointGrade(C,ph,f.key,split)-f.best)<1e-7,"MAP objective");
    let hold=grade(C,ph,f.key,split,C.length),trainGrade=grade(C,ph,f.key,0,split),raw=grade(C,ph,Array(q).fill(0),split,C.length);check(known.every(a=>m(C[a.g]-f.key[ph[a.g]%q])===a.P),"all 57 anchors");
    const plants=plainSource.map((P,d)=>{const trueKey=Array.from({length:q},()=>rand()%29),cipher=P.map((v,i)=>ph[i]<0?v:m(v+trueKey[ph[i]%q])),k=key.map((v,i)=>v<0?-1:trueKey[i]);const F=fit(cipher,ph,q,k,split),G=grade(cipher,ph,F.key,split,C.length),T=grade(cipher,ph,trueKey,split,C.length);check(Math.abs(jointGrade(cipher,ph,F.key,split)-F.best)<1e-7,"plant objective");return {donor:d,keyMatches:F.key.filter((v,i)=>v===trueKey[i]).length,q,heldMatches:G.out.filter((v,i)=>v===T.out[i]).length,heldN:T.out.length,heldMean:G.mean,trueMean:T.mean};});
    predictions.push({mode,skip,q,fixed:r.fixed,key:f.key,trainMean:trainGrade.mean,holdMean:hold.mean,rawHoldMean:raw.mean,heldN:hold.n,plants,holdPreview:hold.out.slice(0,120).map(x=>c.translit[x]).join(""),heldOutput:hold.out});
  }
  return {cycles,scans,transparentFContradictions:known.filter(r=>r.P===0&&C[r.g]!==0),split,omitted:[...omissions].map(i=>[i,C[i]]),predictions};
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "im-results/lp2-p6-corridor-allsecret-filter-affine-output.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
if(require.main===module)console.log(JSON.stringify(calc(paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'))),null,2));
module.exports={calc,paths};
