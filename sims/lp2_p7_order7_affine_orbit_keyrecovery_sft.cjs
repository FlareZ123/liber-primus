"use strict";

const fs = require("node:fs");
const path = require("node:path");

function experiment(corpus, native, literature) {
  const mod=x=>(x%29+29)%29, id=(x,y)=>29*x+y, xy=i=>[Math.floor(i/29),i%29];
  const rot=i=>{const [x,y]=xy(i);return id(mod(18*x+5*y),mod(24*x+18*y));};
  const orbit=Array.from({length:841},(_,i)=>{let p=i,a=[];for(let j=0;j<7;j++){a.push(p);p=rot(p);}if(p!==i)throw Error("order");return a;});
  const cls=orbit.map(a=>Math.min(...a)),size=orbit.map(a=>new Set(a).size);
  if(new Set(cls).size!==121||size.filter(x=>x===1).length!==1)throw Error("orbit census");
  const plus=(a,b)=>id(mod(Math.floor(a/29)+Math.floor(b/29)),mod(a%29+b%29));
  const minus=(a,b)=>id(mod(Math.floor(a/29)-Math.floor(b/29)),mod(a%29-b%29));
  // Quotient classes and independent-pair log likelihood for every affine center.
  const g=new Map(corpus.runes.map((x,i)=>[x,i]));
  const sections=native.sections.map(s=>({name:s.name,p:[...s.source_text].filter(x=>g.has(x)).map(x=>g.get(x))}));
  const code=corpus.translit.map(x=>x.toUpperCase());
  const lex=code.map((x,i)=>[x,i]).sort((a,b)=>b[0].length-a[0].length);
  const donor=[];
  for(const word of literature.toUpperCase().replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
    let pos=0;while(pos<word.length){const r=lex.find(([t])=>word.startsWith(t,pos));if(!r)throw Error("latin "+word);donor.push(r[1]);pos+=r[0].length;}
  }
  function model(parts){
    const U=Array(29).fill(0), B=Array.from({length:30},()=>Array(29).fill(0)), T=Array.from({length:900},()=>Array(29).fill(0));
    for(const p of parts){let a=29,b=29;for(const x of p){U[x]++;B[b][x]++;T[30*a+b][x]++;a=b;b=x;}}
    const n=U.reduce((a,b)=>a+b,0), f=U.map(x=>(x+.5)/(n+14.5));
    const bi=B.map(row=>{const n=row.reduce((a,b)=>a+b,0);return row.map((x,i)=>(x+20*f[i])/(n+20));});
    const lm=T.map((row,j)=>{const n=row.reduce((a,b)=>a+b,0);return row.map((x,i)=>Math.log((x+12*bi[j%30][i])/(n+12)));});
    return {lm,pair:Array.from({length:841},(_,i)=>f[Math.floor(i/29)]*bi[Math.floor(i/29)][i%29])};
  }
  function tables(pair){
    const probs=[],classes=[];
    for(let m=0;m<841;m++){
      const Q=new Uint16Array(841),L=new Float64Array(841);
      for(let c=0;c<841;c++){const d=minus(c,m);Q[c]=cls[d];L[c]=Math.log(orbit[d].reduce((s,p)=>s+pair[plus(p,m)],0)/7);}
      classes.push(Q);probs.push(L);
    }
    return {probs,classes};
  }
  const pairs=p=>Array.from({length:Math.floor(p.length/2)},(_,i)=>id(p[2*i],p[2*i+1]));
  function fit(c,probs){
    const h=new Uint16Array(841);for(const p of pairs(c))h[p]++;
    const active=[];for(let i=0;i<841;i++)if(h[i])active.push(i);
    const scores=probs.map((a,m)=>({m,s:active.reduce((s,i)=>s+h[i]*a[i],0)/c.length+Math.log(29)}));
    scores.sort((a,b)=>b.s-a.s||a.m-b.m);return scores;
  }
  const logsum=a=>{const m=Math.max(...a);return m+Math.log(a.reduce((s,x)=>s+Math.exp(x-m),0));};
  function decode(c,lm,m){
    let states=[{pair:[29,29],v:0,f:0}],hist=[];
    for(const v of pairs(c)){
      const d=minus(v,m), choices=[...new Set(orbit[d])].map(p=>xy(plus(p,m))),w=-Math.log(choices.length);
      const next=choices.map(pair=>{
        const [x,y]=pair;
        const sc=states.map(s=>lm[30*s.pair[0]+s.pair[1]][x]+lm[30*s.pair[1]+x][y]+w);
        const vs=sc.map((s,j)=>s+states[j].v),fs=sc.map((s,j)=>s+states[j].f),j=vs.indexOf(Math.max(...vs));
        return {pair,v:vs[j],f:logsum(fs),back:j};
      });
      hist.push(next);states=next;
    }
    let j=states.map(s=>s.v).indexOf(Math.max(...states.map(s=>s.v)));
    const best=states[j].v,marginal=logsum(states.map(s=>s.f)), p=[];
    for(let i=hist.length-1;i>=0;i--){const s=hist[i][j];p.unshift(...s.pair);j=s.back;}
    const keys=[],cp=pairs(c),pp=pairs(p);
    for(let i=0;i<cp.length;i++){
      const d=minus(pp[i],m),j=orbit[d].findIndex(x=>plus(x,m)===cp[i]);if(j<0)throw Error("replay");
      keys.push(size[d]===1?-1:j);
    }
    return {p,keys,marginalLR:marginal/c.length+Math.log(29),bestLR:best/c.length+Math.log(29),mapPosterior:Math.exp(best-marginal)};
  }
  function rng(seed){let x=seed>>>0;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
  function plant(p,m,rand){const c=[],k=[];for(const a of pairs(p)){const j=rand(7);k.push(j);c.push(...xy(plus(orbit[minus(a,m)][j],m)));}return {c,k};}
  const metric=(x,truth,key)=>({length:x.p.length,marginalLR:x.marginalLR,bestLR:x.bestLR,mapPosterior:x.mapPosterior,accuracy:truth?x.p.filter((p,i)=>p===truth[i]).length/truth.length:null,keyAccuracy:key?x.keys.filter((k,i)=>k===-1||k===key[i]).length/key.length:null});
  // Verify exact class and inverse for every center, plaintext and exponent.
  const fixed=model(sections.map(s=>s.p)),{probs,classes}=tables(fixed.pair);
  for(let m=0;m<841;m++)for(let p=0;p<841;p++)for(const r of orbit[minus(p,m)])if(classes[m][p]!==classes[m][plus(r,m)])throw Error("invariant");
  // Exact quotient forward sum sanity check: brute force all paths for two pair emissions.
  const tiny=[5,7,9,11],tm=id(3,4),t=decode(tiny,fixed.lm,tm);
  const [d0,d1]=pairs(tiny).map(v=>minus(v,tm));
  let brute=0;for(const a of new Set(orbit[d0]))for(const b of new Set(orbit[d1])){
    const [x,y]=xy(plus(a,tm)),[z,w]=xy(plus(b,tm));
    brute+=Math.exp(fixed.lm[899][x]+fixed.lm[870+x][y]+fixed.lm[30*x+y][z]+fixed.lm[30*y+z][w])/size[d0]/size[d1];
  }
  if(Math.abs(Math.log(brute)/4+Math.log(29)-t.marginalLR)>1e-12)throw Error("forward");
  const nativeControls=[];
  for(let n=0;n<sections.length;n++){
    const s=sections[n],p=s.p.slice(0,s.p.length-s.p.length%2);if(!p.length)continue;
    const {lm}=model(sections.filter((_,j)=>j!==n).map(x=>x.p));
    const {c,k}=plant(p,0,rng(3301+n));
    const rand=rng(7301+n);
    nativeControls.push({name:s.name,plant:metric(decode(c,lm,0),p,k),uniform:metric(decode(Array.from({length:p.length},()=>rand(29)),lm,0))});
  }
  const long=[];
  for(let i=0;i<24;i++){
    const p=donor.slice(i*1728,(i+1)*1728);if(p.length!==1728)throw Error("donor length");
    const rr=rng(11000+i),m=i===0?0:rr(841),{c,k}=plant(p,m,rr);
    const r=rng(22000+i),random=Array.from({length:1728},()=>r(29));
    const fitPlant=fit(c.slice(0,1320),probs),fitNull=fit(random.slice(0,1320),probs);
    const chosen=fitPlant[0].m,chosenNull=fitNull[0].m;
    const held=decode(c.slice(1320),fixed.lm,chosen),oracle=decode(c.slice(1320),fixed.lm,m),nullHeld=decode(random.slice(1320),fixed.lm,chosenNull);
    long.push({i,trueCenter:xy(m),selectedCenter:xy(chosen),trueRank:fitPlant.findIndex(x=>x.m===m)+1,plantFit:fitPlant[0].s,
      plant:metric(held,p.slice(1320),k.slice(660)),oracle:metric(oracle,p.slice(1320),k.slice(660)),uniform:metric(nullHeld),nullFit:fitNull[0].s});
  }
  const chapter=corpus.pages.filter(x=>x.page>=8&&x.page<=14).flatMap(x=>x.indices);
  if(chapter.length!==1729)throw Error("chapter");
  const original=[];
  for(const start of [0,1,12,13]){
    const c=chapter.slice(start,start+Math.floor((chapter.length-start)/2)*2),cut=Math.floor((1320-start)/2)*2;
    const fits=fit(c.slice(0,cut),probs),m=fits[0].m;
    const full=decode(c,fixed.lm,m);
    original.push({start,cut,selectedCenter:xy(m),fitLR:fits[0].s,hold:metric(decode(c.slice(cut),fixed.lm,m)),
      sourceCenters:[[0,0],[3,4],[4,3],[8,15],[15,8]].map(([x,y])=>({center:[x,y],held:metric(decode(c.slice(cut),fixed.lm,id(x,y))),fitRank:fits.findIndex(t=>t.m===id(x,y))+1})),
      full:metric(full),compact:full.p.map(x=>x.toString(29)).join(""),exponents:full.keys.map(x=>x<0?"?":x).join(""),preview:full.p.map(v=>code[v]).join("").slice(0,180)});
  }
  // Exact finite source search, independent of language scoring, with every possible center.
  // For each difference d=c-p and each nonidentity exponent j, solve (I-R^j)t=d,
  // where t=m-p, once by enumerating the 841 t values.
  const solves=Array.from({length:7},()=>new Int16Array(841).fill(-1));
  for(let t=0;t<841;t++)for(let j=1;j<7;j++){const d=minus(t,orbit[t][j]);if(solves[j][d]!==-1)throw Error("singular I-R^j");solves[j][d]=t;}
  const exact=[];
  for(const start of [0,1,12,13]){
    const c=pairs(chapter.slice(start,start+Math.floor((chapter.length-start)/2)*2));
    let maxPrefix=0,firstCandidates=0,eligibleWindows=0,fullHits=[];
    for(const {name,p} of [...sections,{name:"Gibran",p:donor}]){
      for(let off=0;off+2*c.length<=p.length;off++){
        eligibleWindows++;
        const a=id(p[off],p[off+1]),d=minus(c[0],a);
        const ms=d===0?Array.from({length:841},(_,i)=>i):[...new Set(Array.from({length:6},(_,j)=>plus(a,solves[j+1][d])))];
        firstCandidates+=ms.length;
        for(const m of ms){
          let k=1;while(k<c.length&&classes[m][c[k]]===classes[m][id(p[off+2*k],p[off+2*k+1])])k++;
          maxPrefix=Math.max(maxPrefix,k);
          if(k===c.length)fullHits.push({name,off,center:xy(m)});
        }
      }
    }
    exact.push({start,eligibleWindows,firstCandidates,maxPrefix,fullHits});
  }
  // Positive exact center recovery on an independently planted contiguous donor.
  const probe=donor.slice(1234,1254),pcenter=id(3,4),{c:pc}=plant(probe,pcenter,rng(883301));
  if(!pairs(pc).every((v,i)=>classes[pcenter][v]===classes[pcenter][pairs(probe)[i]]))throw Error("exact plant");
  const range=(rows,key,metric)=>[Math.min(...rows.map(x=>x[key][metric])),Math.max(...rows.map(x=>x[key][metric]))];
  return {orbitClasses:121,donorLength:donor.length,nativeControls,long,original,exact,summary:{
    centerRecovery:long.filter(x=>x.trueRank===1).length,
    centerRankRange:[Math.min(...long.map(x=>x.trueRank)),Math.max(...long.map(x=>x.trueRank))],
    plantHeldLR:range(long,"plant","marginalLR"),oracleHeldLR:range(long,"oracle","marginalLR"),uniformHeldLR:range(long,"uniform","marginalLR"),
    plantHeldAccuracy:range(long,"plant","accuracy"),oracleHeldAccuracy:range(long,"oracle","accuracy"),plantHeldKeyAccuracy:range(long,"plant","keyAccuracy")}};
}

const root=path.join(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const output=experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")),JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json")),read("resources/control/gibran_prophet_58585.txt"));
console.log(JSON.stringify(output,null,2));
