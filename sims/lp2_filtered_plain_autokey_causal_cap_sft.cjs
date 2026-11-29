'use strict';
const fs=require('node:fs');
function experiment(corpusText, nativeText, lp1Text) {
  'use strict';
  const assert = (x, msg) => { if (!x) throw Error(msg); };
  const same = (a,b) => String(a) === String(b);
  const mod = (x,m) => ((x % m) + m) % m;
  const key = q => q.join(',');
  const pop = x => { let n=0; for (;x;x&=x-1) n++; return n; };
  // A rejection consumes a queued key, but no new accepted plaintext is available.
  // At queue width one the sender must leak the tentative output to stay causal.
  function step(q, previous, p, m=29, hold=true) {
    assert(q.length>0, 'empty queue');
    if (hold && p===0) return {q:q.slice(), c:0, skips:0, draws:0};
    let r=0,c=mod(p+q[0],m);
    while (previous!==null && c===previous && r+1<q.length) {
      ++r;
      c=mod(p+q[r],m);
    }
    return {q:q.slice(r+1).concat(p),c,skips:r,draws:r+1};
  }
  function encrypt(seed,P,m=29,hold=true,previous=null) {
    let q=seed.slice(),raw=0;
    const C=[], events=[];
    for (const p of P) {
      const before=q.slice(), prev=previous, e=step(q,previous,p,m,hold);
      q=e.q;previous=e.c;raw+=e.draws;C.push(e.c);
      events.push({p,before,prev,...e});
    }
    return {C,q,raw,events};
  }
  // Given a known queue and output, ordinary and first-reject constraints
  // exhaust all possible non-F plaintexts. Literal F is a distinct branch.
  function edges(q,prev,c,m=29,mask=null) {
    const out=[];
    if (mask!==false && c===0) out.push({p:0,...step(q,prev,0,m,true)});
    if (mask===true) return out;
    const pset=new Set([mod(c-q[0],m)]);
    if (prev!==null && q.length>1) pset.add(mod(prev-q[0],m));
    for (const p of pset) {
      if (p===0) continue;
      const e=step(q,prev,p,m,true);
      if (e.c===c) out.push({p,...e});
    }
    return out;
  }
  // Exact known-plaintext seed equations (no seed brute force).
  // Negative queue entries encode an as-yet unbound seed position.
  function inferSeed(P,C,width,m=29) {
    let S=[{q:Array.from({length:width},(_,i)=>-i-1),seed:Array(width).fill(-1),skips:[]}];
    let prev=null;
    for (let i=0;i<P.length;i++) {
      const p=P[i],c=C[i],next=[];
      if (p===0) {
        if (c===0) for (const x of S) next.push({...x,skips:x.skips.concat(0)});
      } else {
        for (const x of S) {
          for (let r=0;r<x.q.length;r++) {
            if (r && prev===null) continue;
            if (prev!==null && c===prev && r!==x.q.length-1) continue;
            const a=x.seed.slice();
            function bind(k,v) {
              if (k>=0) return k===v;
              const j=-k-1;
              if (a[j]>=0) return a[j]===v;
              a[j]=v;
              return true;
            }
            let legal=true;
            for (let j=0;j<r;j++) if (!bind(x.q[j],mod(prev-p,m))) {legal=false;break;}
            if (!legal || !bind(x.q[r],mod(c-p,m))) continue;
            next.push({q:x.q.slice(r+1).concat(p),seed:a,skips:x.skips.concat(r)});
          }
        }
      }
      S=next;prev=c;
    }
    for (const x of S) {
      assert(x.seed.every(v=>v>=0),'fit prefix did not consume seed');
      x.q=x.q.map(k=>k<0?x.seed[-k-1]:k);
      const e=encrypt(x.seed,P,m,true);
      assert(same(e.C,C)&&same(e.q,x.q)&&same(e.events.map(y=>y.skips),x.skips),'seed witness replay');
    }
    const unique=new Set(S.map(x=>key(x.seed)));
    assert(unique.size===S.length,'duplicate deterministic seed path');
    return S;
  }
  // Exact finite-state support and number of (initial-state, plaintext) paths.
  // Multiple distinct seeds may have converged to the same initial queue.
  function decodeSupport(initial,C,previous,m=29,mask=null,finalQueue=null,truth=null) {
    const start=new Map();
    for (const q of initial) {
      const k=key(q),e=start.get(k);
      if (e) e.n+=1n; else start.set(k,{q,n:1n});
    }
    const F=[start];
    let prev=previous;
    for (let i=0;i<C.length;i++) {
      const next=new Map();
      for (const {q,n} of F[i].values()) for (const e of edges(q,prev,C[i],m,mask===null?null:mask[i])) {
        const k=key(e.q),a=next.get(k);
        if (a) a.n+=n; else next.set(k,{q:e.q,n});
      }
      F.push(next);prev=C[i];
    }
    const B=Array(C.length+1);
    B[C.length]=new Set([...F[C.length].keys()].filter(k=>finalQueue===null || k===key(finalQueue)));
    let paths=0n;
    for (const k of B[C.length]) paths+=F[C.length].get(k).n;
    const masks=Array(C.length).fill(0);
    const selectedEdges=Array(C.length);
    for (let i=C.length-1;i>=0;i--) {
      const prev=i?C[i-1]:previous, b=new Set();
      for (const [k,{q}] of F[i]) for (const e of edges(q,prev,C[i],m,mask===null?null:mask[i])) {
        const nk=key(e.q);
        if (!B[i+1].has(nk)) continue;
        b.add(k);masks[i]|=1<<e.p;
        if (truth && e.p!==truth[i] && !selectedEdges[i]) selectedEdges[i]={k,nk,e};
      }
      B[i]=b;
    }
    let alt=null;
    if (truth && paths>0n) {
      assert(truth.every((p,i)=>(masks[i]&(1<<p))!==0),'true held rune outside exact support');
      const at=selectedEdges.findIndex(x=>x!==undefined);
      if (at>=0) {
        const P=Array(C.length),z=selectedEdges[at];
        P[at]=z.e.p;
        let k=z.k;
        for(let i=at-1;i>=0;i--) {
          const prev=i?C[i-1]:previous;
          let found=false;
          for (const [old,{q}] of F[i]) {
            if (!B[i].has(old)) continue;
            const e=edges(q,prev,C[i],m,mask===null?null:mask[i]).find(e=>key(e.q)===k);
            if (e) {P[i]=e.p;k=old;found=true;break;}
          }
          assert(found,'backtrack prefix');
        }
        const q0=F[0].get(k).q;
        k=z.nk;
        for(let i=at+1;i<C.length;i++) {
          const prev=i?C[i-1]:previous;
          const e=edges(F[i].get(k).q,prev,C[i],m,mask===null?null:mask[i]).find(e=>B[i+1].has(key(e.q)));
          assert(e,'backtrack suffix');
          P[i]=e.p;k=key(e.q);
        }
        const e=encrypt(q0,P,m,true,previous);
        assert(same(e.C,C),'alternate replay');
        if(mask!==null)assert(P.every((p,i)=>(p===0)===mask[i]),'alternate F mask');
        if(finalQueue!==null)assert(same(e.q,finalQueue),'alternate final queue');
        alt={firstDifference:at,differences:P.filter((p,i)=>p!==truth[i]).length,startQueue:q0,endQueue:e.q,P,skips:e.events.map(x=>x.skips),raw:e.raw};
      }
    }
    const forced=masks.map(x=>pop(x)===1?31-Math.clz32(x):null);
    return {paths:String(paths),finalStates:B[C.length].size,initialStates:B[0].size,maxLayerStates:Math.max(...F.map(x=>x.size)),forced:forced.filter(x=>x!==null).length,forcedPrefix:forced.findIndex(x=>x===null)<0?forced.length:forced.findIndex(x=>x===null),masks,forcedValues:forced,alt};
  }
  // Universal constructive ambiguity: reduce the remaining queue to two
  // with a common prefix, then delay one rejection by two output positions.
  function collision(seed,m=29) {
    assert(m>=5 && m%2===1 && seed.length>=2,'construction domain');
    let q=seed.slice(),prev=null;
    const prefix=[];
    function add(p,want) {
      const e=step(q,prev,p,m,true);
      assert(e.skips===want,'construction skip count');
      q=e.q;prev=e.c;prefix.push(p);
    }
    while(q.length>2) {
      const L=q.length, fresh=[];
      for(let j=0;j<L;j++) {
        let p=1;
        while(p<m && (mod(p+q[0],m)===prev || p===fresh.at(-1) ||
          (j===L-1 && mod(p+q[0],m)===fresh[0]))) p++;
        assert(p<m,'filler exists');
        fresh.push(p);add(p,0);
      }
      assert(q[0]!==q[1] && q[0]!==prev,'single rejection possible');
      add(mod(prev-q[0],m),1);
    }
    const [s0,s1]=q;
    let r=1;while(r===s1 || mod(r+s0,m)===prev) r++;
    assert(r<m,'r exists');add(r,0);
    let a=1;while(mod(a+s1,m)===prev) a++;
    assert(a<m,'a exists');add(a,0);add(a,0);
    let b=1;while(b===a || b===r || mod(2*b-a,m)===0) b++;
    assert(b<m,'b exists');add(b,0);
    assert(same(q,[a,b]) && prev===mod(a+b,m),'q2 precondition');
    const d=mod(2*b-a,m);
    let t=1;while(t===b || t===d || mod(t+a-b,m)===0) t++;
    assert(t<m,'t exists');
    const v=mod(t+a-b,m),P=prefix.concat(b,t,v),Q=prefix.concat(d,t,v);
    const E=encrypt(seed,P,m,true),G=encrypt(seed,Q,m,true);
    assert(same(E.C,G.C)&&same(E.q,G.q)&&E.raw===G.raw&&E.q.length===1,'collision replay/state/count');
    assert(P.filter((p,i)=>p!==Q[i]).length===1&&P.every(Boolean)&&Q.every(Boolean),'one non-F difference');
    assert(E.C.every((c,i)=>!i||c!==E.C[i-1]),'strictly nonrepeating output');
    assert(E.events[prefix.length].skips===1&&G.events[prefix.length+2].skips===1,'different skip placements');
    const suffix=[1,0,2,3,4,0,1];
    const E2=encrypt(seed,P.concat(suffix),m,true),G2=encrypt(seed,Q.concat(suffix),m,true);
    assert(same(E2.C,G2.C)&&same(E2.q,G2.q)&&E2.raw===G2.raw,'arbitrary common suffix replay');
    return {seed,P,Q,C:E.C,endQueue:E.q,raw:E.raw,firstDifference:prefix.length,skipP:E.events.map(e=>e.skips),skipQ:G.events.map(e=>e.skips)};
  }
  function* tuples(m,n,p=[]) {
    if(n===0){yield p;return;}
    for(let a=0;a<m;a++)yield* tuples(m,n-1,p.concat(a));
  }
  // Independently exhaustive small-alphabet checks against the actual sender.
  let edgeChecks=0, supportChecks=0, seedChecks=0, constructionChecks=0;
  for(const m of [3,5]) for(const w of [1,2,3]) for(const q of tuples(m,w)) {
    for(const prev of [null,...Array.from({length:m},(_,i)=>i)]) for(let c=0;c<m;c++) {
      for(const mask of [null,true,false]) {
        const got=edges(q,prev,c,m,mask).map(e=>e.p).sort((a,b)=>a-b);
        const expect=Array.from({length:m},(_,p)=>p).filter(p=>(mask===null || (p===0)===mask)&&step(q,prev,p,m,true).c===c);
        assert(same(got,expect),'edge enumeration');edgeChecks++;
      }
    }
  }
  for(const seed of [[1,2],[2,2,4]]) for(const giveMask of [false,true]) {
    const m=5,groups=new Map();
    for(const P of tuples(m,4)) {
      const E=encrypt(seed,P,m,true),mask=giveMask?P.map(p=>p===0):null,k=JSON.stringify([E.C,mask]);
      let x=groups.get(k);if(!x){x={C:E.C,mask,n:0,masks:Array(4).fill(0)};groups.set(k,x);}
      x.n++;P.forEach((p,i)=>x.masks[i]|=1<<p);
    }
    for(const x of groups.values()) {
      const got=decodeSupport([seed],x.C,null,m,x.mask);
      assert(got.paths===String(x.n)&&same(got.masks,x.masks),'exact support vs brute');
      supportChecks++;
    }
  }
  for(const P of [[1,2,0,3,4],[1,1,2,2,3]])for(const width of [2,3]) {
    const m=5,groups=new Map();
    for(const seed of tuples(m,width)){
      const E=encrypt(seed,P,m,true),k=key(E.C);
      if(!groups.has(k))groups.set(k,{C:E.C,seeds:[]});
      groups.get(k).seeds.push(key(seed));
    }
    for(const x of groups.values()){
      const got=inferSeed(P,x.C,width,m).map(s=>key(s.seed)).sort();
      assert(same(got,x.seeds.sort()),'seed inference vs exhaustive');seedChecks++;
    }
  }
  for(const m of [5,7,29])for(const seed of tuples(m,2)){collision(seed,m);constructionChecks++;}
  for(const seed of tuples(5,3)){collision(seed,5);constructionChecks++;}
  for(const seed of tuples(5,4)){collision(seed,5);constructionChecks++;}
  // Historical control: Helen Fouche Gaines, 1939, Chapter XVI Fig 116.
  const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',hP=[...'SENDSUPPLIESTOMORLEYSSTATI'].map(x=>A.indexOf(x));
  const hS=[...'COMET'].map(x=>A.indexOf(x)),hK=hS.concat(hP);
  const hC=hP.map((p,i)=>A[mod(p+hK[i],26)]).join('');
  assert(hC==='USZHLMTCOAYHIZUSJESKGJEERA','1939 historical plaintext autokey figure');
  const corpus=JSON.parse(corpusText),native=JSON.parse(nativeText),runes=corpus.runes;
  assert(same(runes,native.runes),'GP alphabets match');
  const parse=s=>[...s].map(c=>runes.indexOf(c)).filter(i=>i>=0);
  const sections=native.sections.map(s=>({name:s.name,P:parse(s.source_text)}));
  const fullSeed=parse('ᛞᛁᚢᛁᚾᛁᛏᚣ'),seed=fullSeed.slice(0,2);
  assert(same(fullSeed,[23,10,1,10,9,10,16,26]),'DIVINITY GP29');
  const welcome=sections.find(s=>s.name==='0_welcome').P,lc=parse(lp1Text.split('$')[1]);
  let k=0;const lc2=welcome.map(p=>p===0?0:mod(p+fullSeed[k++%8],29));
  assert(lc.length===515&&same(lc,lc2),'LP1 515-rune DIVINITY F-hold control');
  const p56=sections.find(s=>s.name==='p56_an_end').P,primes=[];
  for(let n=2;primes.length<85;n++)if(primes.every(p=>n%p!==0))primes.push(n);
  k=0;const pc=p56.map(p=>p===0?0:mod(p+primes[k++]-1,29));
  assert(pc.length===85&&same(pc,corpus.pages[56].indices),'LP2 p56 phi-prime F-hold control');
  const witnesses=[collision(seed),collision(fullSeed),collision(Array.from({length:64},(_,i)=>fullSeed[i%8]))];
  const controls=[];
  const summarize=x=>({paths:x.paths,finalStates:x.finalStates,initialStates:x.initialStates,maxLayerStates:x.maxLayerStates,forced:x.forced,forcedPrefix:x.forcedPrefix,alternate:x.alt});
  for(const {name,P} of sections) {
    const E=encrypt(seed,P),cut=16, C=E.C.slice(cut),T=P.slice(cut),fm=T.map(p=>p===0),prev=E.C[cut-1];
    const fit=inferSeed(P.slice(0,cut),E.C.slice(0,cut),seed.length);
    assert(fit.some(x=>same(x.seed,seed)),'true seed inferred');
    const init=fit.map(x=>x.q);
    const blind=decodeSupport(init,C,prev,29,null,null,T);
    const oracleF=decodeSupport(init,C,prev,29,fm,null,T);
    const oracleFEnd=decodeSupport(init,C,prev,29,fm,E.q,T);
    const fullOracle=decodeSupport([seed],E.C,null,29,P.map(p=>p===0),E.q,P);
    assert([blind,oracleF,oracleFEnd,fullOracle].every(x=>BigInt(x.paths)>0n),'native support');
    const full8=encrypt(fullSeed,P);
    const sat=full8.events.findIndex(e=>e.q.length===1);
    let lag1checks=0,lag1equal=0;
    for(let i=2;i<P.length;i++) {
      const e=full8.events[i],pr=full8.events[i-1];
      if(e.before.length!==1||pr.before.length!==1||!P[i]||!P[i-1])continue;
      // Key is last consuming plaintext; compare to previous event's key,
      // which need not be physically adjacent across an F hold.
      assert((e.c===pr.c)===(P[i]===pr.before[0]),'saturated q1 identity');
      lag1checks++;lag1equal+=+(e.c===pr.c);
    }
    controls.push({name,n:P.length,fit:cut,hold:T.length,seedCandidates:fit.map(x=>({seed:x.seed,q:x.q,skips:x.skips.reduce((a,b)=>a+b,0)})),actualSkips:E.events.map((e,i)=>e.skips?i:-1).filter(i=>i>=0),actualRaw:E.raw,actualF:P.filter(p=>p===0).length,
      blind:summarize(blind),oracleF:summarize(oracleF),oracleFEnd:summarize(oracleFEnd),fullOracleFEnd:summarize(fullOracle),
      fullSeed8:{skips:full8.events.reduce((a,e)=>a+e.skips,0),saturationIndex:sat,remainingQueue:full8.q.length,lag1checks,lag1equal,emittedRepeats:full8.C.filter((c,i)=>i&&c===full8.C[i-1]).length}});
  }
  return {model:'plus GP29, accepted-plaintext queue, literal plaintext-F hold, reject while queue width>1, leak at width1',historical:{source:'Helen Fouche Gaines, Elementary Cryptanalysis (1939), Chapter XVI Figure 116',primer:'COMET',cipher:hC},knownControls:{lp1Welcome:{n:lc.length,hold:welcome.filter(p=>p===0).length},p56:{n:pc.length,hold:p56.map((p,i)=>p===0?i:-1).filter(i=>i>=0)}},tests:{edgeChecks,supportChecks,seedChecks,constructionChecks},witnesses,controls};
}
module.exports={experiment};
if(require.main===module){const p=['resources/liber-primus/lp2-corpus.json','resources/external/relikd-solved-gp29-native-v1.json','resources/transcriptions/lp1_wulfic_canonical.txt']; console.log(JSON.stringify(experiment(...p.map(x=>fs.readFileSync(x,'utf8'))),null,2));}
