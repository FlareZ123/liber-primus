'use strict';
// Exact cumulative-state differential locator, Director #3608.
function experiment(raw, mode="base"){
  const [corpus,...texts]=raw,mod=x=>(x%29+29)%29;
  const tokens=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  function native(s){const out=[];for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w.slice(i));out.push(t.i);i+=t.s.length;}}}return Uint8Array.from(out);}
  const solved=native(texts[4].split(/\r?\n/).filter(l=>!l.startsWith("#")&&!l.startsWith("[")&&!l.startsWith("(")&&!(/^[\da-f]{30,}$/i.test(l))&&!/continued/i.test(l)).join("\n"));
  const banks=[...texts.slice(0,3).map(native),Uint8Array.from(texts[3].split(/\r?\n/).filter(t=>t.trim()&&!t.trim().startsWith("#")).join("").replace(/\s/g,"").split("").map(c=>"0123456789ABCDEFGHIJKLMNOPQRS".indexOf(c))),solved,...(mode==="extension"?texts.slice(5).map(native):[])];
  const names=["Gibran","Shakespeare","Emerson","Latin","solved-editorial","Crowley I","Crowley II","Crowley III","Blake"];
  if(banks.slice(0,4).some((d,i)=>d.length!==[62492,217106,321327,204802][i]||d.some(x=>x>28)))throw Error("bank registration");
  const delta=C=>Uint8Array.from(C.slice(1),(x,i)=>mod(x-C[i]));
  const edges=d=>Uint16Array.from(d.slice(1),(x,i)=>d[i]*29+x);
  // Weighted union-find: potential[x] - potential[parent[x]] = weight[x].
  function chart(D,E,start){
    const parent=Int8Array.from({length:58},(_,i)=>i),weight=new Int8Array(58),size=new Uint8Array(58).fill(1);
    function find(x){if(parent[x]===x)return x;const p=parent[x],r=find(p);weight[x]=mod(weight[x]+weight[p]);parent[x]=r;return r;}
    for(let i=0;i<D.length;i++){
      const e=E[start+i],u=Math.floor(e/29),v=29+e%29,ru=find(u),rv=find(v),w=mod(D[i]-weight[u]+weight[v]);
      if(ru===rv){if(w)return {ok:false,fail:i};}
      else if(size[ru]<size[rv]){parent[ru]=rv;weight[ru]=w;size[rv]+=size[ru];}
      else{parent[rv]=ru;weight[rv]=mod(-w);size[ru]+=size[rv];}
    }
    const roots=Array.from({length:58},(_,i)=>find(i));const vals=Array.from(weight);return {ok:true,roots,vals};
  }
  // All-different exact-cover test over component shifts. Singleton right vertices can fill remaining slots.
  function permutationFit(ch){
    const {roots,vals}=ch,groups=new Map();
    for(let r=0;r<29;r++){const root=roots[r+29],x=mod(-vals[r+29]);if(!groups.has(root))groups.set(root,[]);groups.get(root).push([r,x]);}
    const g=[...groups.values()].sort((a,b)=>b.length-a.length);
    if(g.some(v=>new Set(v.map(e=>e[1])).size!==v.length))return null;
    const multi=g.filter(v=>v.length>1),single=g.filter(v=>v.length===1),f=new Int8Array(29).fill(-1),shifts=new Map();
    function search(i,used){
      if(i===multi.length){let free=Array.from({length:29},(_,j)=>j).filter(j=>!(used&(1<<j)));for(const [[r,x]] of single){f[r]=free.shift();shifts.set(roots[r+29],mod(f[r]-x));}return true;}
      const v=multi[i];
      for(let shift=0;shift<(i===0?1:29);shift++){let m=0;for(const [,x] of v)m|=1<<mod(x+shift);if(m&used)continue;for(const [r,x] of v)f[r]=mod(x+shift);shifts.set(roots[v[0][0]+29],shift);if(search(i+1,used|m))return true;}return false;
    }
    if(!search(0,0))return null;
    // A right-component shift +t changes a(left) by -t; h=a+f.
    const h=Array.from({length:29},(_,i)=>mod(vals[i]-(shifts.get(roots[i])??0)+f[i]));
    return {f:Array.from(f),h,rootCount:new Set(roots).size};
  }
  function encrypt(P,f,h,s){return Uint8Array.from(P,p=>{const c=mod(f[p]+s);s=mod(s+h[p]);return c;});}
  function scan(C,bidirs,only=null){
    const D=delta(C),gate=Math.min(96,D.length),out=[],stamp=new Uint32Array(841),seen=new Uint8Array(841);let tick=0;
    for(let bi=0;bi<banks.length;bi++)if(only===null||only.includes(bi))for(const rev of bidirs?[false,true]:[false]){
      const d=rev?banks[bi].slice().reverse():banks[bi],E=edges(d),lim=Math.max(0,d.length-C.length+1);let pairPass=0,cyclePass=0,allDiffPass=0,maxGatePrefix=0,maxCyclePrefix=0;const hits=[];
      for(let start=0;start<lim;start++){
        ++tick;let k=0;
        for(;k<gate;k++){const e=E[start+k];if(stamp[e]===tick&&seen[e]!==D[k])break;stamp[e]=tick;seen[e]=D[k];}
        maxGatePrefix=Math.max(k,maxGatePrefix);if(k!==gate)continue;pairPass++;
        const ch=chart(D,E,start);if(!ch.ok){maxCyclePrefix=Math.max(maxCyclePrefix,ch.fail);continue;}cyclePass++;maxCyclePrefix=D.length;
        const fit=permutationFit(ch);if(!fit)continue;allDiffPass++;
        const P=d.slice(start,start+C.length),s=mod(C[0]-fit.f[P[0]]),replay=encrypt(P,fit.f,fit.h,s);
        if(!replay.every((x,i)=>x===C[i]))throw Error("invariant");
        hits.push({start,rootCount:fit.rootCount});
      }
      out.push({book:names[bi],rev,positions:lim,pairPass,cyclePass,allDiffPass,maxGatePrefix,maxCyclePrefix,hits});
    }return out;
  }
  let seed=0x50c03608;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  function perm(){const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  // Held prediction uses only a common anchored component: never fill unknown f/h from held donor.
  function predict(C,P,cut,ch){
    const {roots,vals}=ch,r=roots[P[0]+29],f=new Int8Array(29).fill(-1),h=new Int8Array(29).fill(-1);
    for(let x=0;x<29;x++)if(roots[x+29]===r){f[x]=mod(-vals[x+29]);if(roots[x]===r)h[x]=mod(vals[x]+f[x]);}
    let s=mod(C[0]-f[P[0]]),pred=[];
    for(let i=0;i<C.length;i++){const p=f.indexOf(mod(C[i]-s));if(p<0)break;pred.push(p);if(h[p]<0)break;s=mod(s+h[p]);}
    const n=Math.max(0,pred.length-cut),correct=pred.slice(cut).filter((x,i)=>x===P[cut+i]).length;
    return {knownEmission:f.filter(x=>x>=0).length,knownIncrement:h.filter(x=>x>=0).length,heldTotal:C.length-cut,heldPredicted:n,heldCorrect:correct};
  }
  if(mode==="extension"){
    if(banks.slice(5).map(b=>b.length).join()!=="6958,7059,7484,18355")throw Error("historical bank registration");
    const tape=Uint8Array.from(corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices)),cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];
    if(tape.length!==12956)throw Error("cipher registration");
    const ranges=cuts.slice(0,-1).map((lo,i)=>({name:"chapter"+i,lo,hi:cuts[i+1],only:i===0?[5,6,7,8]:null}));
    ranges.push({name:"full",lo:0,hi:tape.length,only:null});
    return {banks:banks.map((b,i)=>({name:names[i],length:b.length})),original:ranges.map(({name,lo,hi,only})=>({name,lo,hi,n:hi-lo,results:scan(tape.slice(lo,hi),true,only)}))};
  }
  const controls=[];
  for(const [bi,off,n] of [[4,37,700],[4,1300,700],[0,1234,729],[1,4371,2407]]){
    const P=banks[bi].slice(off,off+n),f=perm(),h=Array.from({length:29},()=>rand(29)),s=rand(29),C=encrypt(P,f,h,s),cut=Math.floor(n*.75);
    if(P.length!==n)throw Error("short plant");
    const fitHits=scan(C.slice(0,cut),false),hits=fitHits.flatMap(row=>row.hits.map(x=>({book:row.book,...x})));
    if(hits.length!==1||hits[0].book!==names[bi]||hits[0].start!==off)throw Error("plant locator");
    const ch=chart(delta(C.slice(0,cut)),edges(P),0),held=predict(C,P,cut,ch);
    if(held.heldPredicted!==held.heldCorrect)throw Error("held prediction");
    // Independent nonseparable per-transition chart: repeated edges agree, but alternating-cycle constraints need not.
    const arbitrary=Array.from({length:841},()=>rand(29)),rival=new Uint8Array(n);rival[0]=rand(29);const E=edges(P);for(let i=1;i<n;i++)rival[i]=mod(rival[i-1]+arbitrary[E[i-1]]);
    const bad=chart(delta(rival),E,0);if(bad.ok)throw Error("nonseparable rival");
    controls.push({book:names[bi],off,n,cut,hits,held,rivalCycleFailsAt:bad.fail});
  }
  const original=[[0,2],[16,22],[40,48]].map(([lo,hi])=>{const C=Uint8Array.from(corpus.pages.filter(p=>p.page>=lo&&p.page<=hi).flatMap(p=>p.indices));return {lo,hi,n:C.length,results:scan(C,true)};});
  return {banks:banks.map((b,i)=>({name:names[i],length:b.length})),controls,original};
}
module.exports={experiment};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/control/latin-vulgate-gp-wholewords.txt","resources/liber-primus/lp1-plaintext-reference.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];console.log(JSON.stringify(experiment(paths.map((p,i)=>{const s=fs.readFileSync(path.join(root,p),'utf8');return i===0?JSON.parse(s):s;}),process.argv[2]||"base"),null,2));}
