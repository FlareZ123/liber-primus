'use strict';
// Agent17: conditional p6 anchored constant-slope affine periodic inverse.
const fs=require('node:fs'),path=require('node:path');
function calc(raw,options={}){
  const [c,anchor,...donors]=[JSON.parse(raw[0]),JSON.parse(raw[1]),...raw.slice(2)];
  const m=x=>(x%29+29)%29,check=(b,msg)=>{if(!b)throw Error(msg);};
  const rows=anchor.rows.map(r=>({...r,K:r.C.map((v,j)=>m(v-r.P[j]))}));
  const pp=new Map();let C=[],pg=[];for(const p of c.pages.filter(x=>x.page<56)){pp.set(p.page,C.length);C.push(...p.indices);pg.push(...p.indices.map(()=>p.page));}
  check(C.length===12956,"source length");
  const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956],split=pp.get(43);
  const omissions=new Set([pp.get(36)+171,pp.get(41)+181,pp.get(42)+212]);
  const known=rows.flatMap(r=>r.K.map((k,i)=>{const deleted=({36:2,41:3,42:1})[r.p],j=i+(deleted!==undefined&&i>=deleted?1:0);return {p:r.p,g:pp.get(r.p)+r.s+j,k,P:r.P[i]};}));
  check(known.length===57&&known.every(x=>m(C[x.g]-x.P)===x.k),"known");
  function clock(name,skip){let x=0,last=-1,ph=new Int32Array(C.length).fill(-1);for(let i=0;i<C.length;i++){let frame=name==="global"?0:name==="page"?pg[i]:cuts.findIndex((a,j)=>j<cuts.length-1&&i>=a&&i<cuts[j+1]);if(frame!==last){x=0;last=frame;}if(skip&&omissions.has(i))continue;ph[i]=x++;}return ph;}
  const candidates=[],scans=[];
  const slopes=Array.from({length:28},(_,i)=>i+1),inv=a=>slopes.find(b=>m(a*b)===1);
  for(const mode of ["global","page","chapter"])for(const skip of [false,true]){
    const ph=clock(mode,skip),pass=[];
    for(let q=1;q<=256;q++)for(const a of slopes){
      const key=new Int8Array(q).fill(-1),ia=inv(a);let good=true;
      for(const r of known){const j=ph[r.g]%q,k=m(ia*C[r.g]-r.P);if(key[j]>=0&&key[j]!==k){good=false;break;}key[j]=k;}
      if(good){const row={mode,skip,q,a,fixed:key.filter(x=>x>=0).length};pass.push(row);candidates.push({...row,ph,key:Array.from(key)});}
    }
    scans.push({mode,skip,pass});
  }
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
  const start=options.start??0,end=options.end??candidates.length;
  const plantCases=new Set([0,28,58,59,60,90,91,128,180,235,236,300,356]);
  for(let idx=start;idx<Math.min(end,candidates.length);idx++){
    const {mode,skip,q,a,ph,key,fixed}=candidates[idx],ia=inv(a),scaled=C.map(x=>m(ia*x));
    let f=fit(scaled,ph,q,key,split);
    check(Math.abs(jointGrade(scaled,ph,f.key,split)-f.best)<1e-7,"MAP objective");
    const hold=grade(scaled,ph,f.key,split,C.length),trainGrade=grade(scaled,ph,f.key,0,split);
    check(known.every(r=>m(ia*C[r.g]-f.key[ph[r.g]%q])===r.P),"all 57 anchors");
    seed=(0x17c01228 ^ Math.imul(idx+1,0x9e3779b1))>>>0;
    const plants=plantCases.has(idx)?plainSource.map((P,d)=>{
      const trueKey=Array.from({length:q},()=>rand()%29);
      const cipher=P.map((v,i)=>ph[i]<0?v:m(a*(v+trueKey[ph[i]%q]))),scale=cipher.map(x=>m(ia*x)),k=key.map((v,i)=>v<0?-1:trueKey[i]);
      const F=fit(scale,ph,q,k,split),G=grade(scale,ph,F.key,split,C.length),T=grade(scale,ph,trueKey,split,C.length);
      check(Math.abs(jointGrade(scale,ph,F.key,split)-F.best)<1e-7,"plant objective");
      return {donor:d,keyMatches:F.key.filter((v,i)=>v===trueKey[i]).length,q,heldMatches:G.out.filter((v,i)=>v===T.out[i]).length,heldN:T.out.length,heldMean:G.mean,trueMean:T.mean};
    }):[];
    predictions.push({idx,mode,skip,q,a,fixed,key:f.key,trainMean:trainGrade.mean,holdMean:hold.mean,heldN:hold.n,plants,holdPreview:hold.out.slice(0,120).map(x=>c.translit[x]).join(""),heldOutput:options.fullOutput?hold.out:undefined});
  }
  return {scans,total:candidates.length,split,start,end,predictions};
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "im-results/lp2-p6-corridor-allsecret-filter-affine-output.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
if(require.main===module)console.log(JSON.stringify(calc(paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')),{start:Number(process.argv[2]??0),end:process.argv[3]===undefined?undefined:Number(process.argv[3])}),null,2));
module.exports={calc,paths};
