'use strict';
// Agent12: six-back residual all-key native word test, Node 22 CommonJS.
const fs=require('node:fs');const path=require('node:path');
const files=["resources/liber-primus/lp2-corpus.json","resources/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt"];
function run(corpusText,trans,dict,source1,source2){
  const gp=JSON.parse(corpusText), index=new Map(gp.runes.map((x,i)=>[x,i])), gpIndex=new Map(gp.translit.map((x,i)=>[x,i]));
  const mod=x=>((x%29)+29)%29, T=x=>mod(24-2*x);
  const inv=Array.from({length:29},(_,a)=>a?Array.from({length:28},(_,i)=>i+1).find(x=>mod(a*x)===1):0);
  const words=[];let cur=[];
  for(const g of trans.split("%").slice(0,55).join("%")){if(index.has(g))cur.push(index.get(g));else if("-.$&§0123456789".includes(g)&&cur.length){words.push(cur);cur=[];}}
  if(cur.length)words.push(cur);
  const flat=words.flat();if(words.length!==2896||flat.length!==12956||flat.join(",")!==gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices).join(","))throw Error("source mismatch");
  const eligible=words.map((c,i)=>({c,i})).filter(o=>o.c.length>=10);
  const lengths=[...new Set(eligible.map(o=>o.c.length))].sort((a,b)=>a-b);
  function encode(s,contract){
    s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/K/g,"C").replace(/Z/g,"S");
    if(contract)s=s.replace(/ING/g,"NG").replace(/IO/g,"IA");
    const a=[];for(let i=0;i<s.length;){const x=gpIndex.get(s.slice(i,i+2));if(x!==undefined){a.push(x);i+=2;}else {const x=gpIndex.get(s[i]);if(x===undefined)return null;a.push(x);i++;}}return a;
  }
  const pools=new Map(lengths.map(l=>[l,new Map()]));
  for(const line of dict.split(/\r?\n/)){
    const m=line.match(/^([a-z]+)\s+\d+\s*$/i);if(!m)continue;
    for(const contract of [false,true]){const a=encode(m[1],contract);if(a&&pools.has(a.length)){const k=a.join(",");if(!pools.get(a.length).has(k))pools.get(a.length).set(k,{a,word:m[1]});}}
  }
  const bank=new Map([...pools].map(([l,m])=>[l,[...m.values()]]));
  const keyCount=29**3;
  const keyId=(u,v,w)=>u*841+v*29+w;
  const keyOf=k=>[Math.floor(k/841),Math.floor(k/29)%29,k%29];
  function features(d){
    return new Map([...bank].map(([l,items])=>[l,items.map(({a,word})=>{
      const n=l-6, x=[],y=[];
      for(let i=1;i<n;i++){x.push(mod(a[i+6]-a[6]));y.push(mod(a[i+6-d]-a[6-d]));}
      const p=x.findIndex((v,i)=>v||y[i]);const q=p<0?-1:x.findIndex((v,i)=>mod(x[p]*y[i]-v*y[p])!==0);
      return {a,word,x,y,p,q,z:q<0?0:inv[mod(x[p]*y[q]-x[q]*y[p])]};
    })]));
  }
  function residual(c){return c.slice(6).map((v,i)=>mod(v-T(c[i])));}
  function scan(items,d,feature){
    const train=new Uint16Array(keyCount),hold=new Uint16Array(keyCount),seen=new Int32Array(keyCount).fill(-1);
    let unsupportedTrain=0,unsupportedHold=0,universalMatches=0;
    const bad=[]; 
    for(let ii=0;ii<items.length;ii++){
      const {c,i}=items[ii],R=residual(c),Z=R.slice(1).map(x=>mod(x-R[0]));let count=0;
      const target=i<1448?train:hold;
      for(const f of feature.get(c.length)){
        const {a,x,y,p,q,z}=f;
        function record(u,v){
          if(!u)return;
          for(let j=0;j<Z.length;j++)if(mod(u*x[j]+v*y[j])!==Z[j])return;
          const w=mod(R[0]-u*a[6]-v*a[6-d]),k=keyId(u,v,w);
          if(seen[k]!==ii){seen[k]=ii;target[k]++;count++;}
        }
        if(p<0){
          if(Z.some(v=>v!==0))continue;
          for(let u=1;u<29;u++)for(let v=0;v<29;v++)record(u,v);
        }else if(q<0){
          if(x[p])for(let v=0;v<29;v++)record(mod((Z[p]-v*y[p])*inv[x[p]]),v);
          else{const v=mod(Z[p]*inv[y[p]]);for(let u=1;u<29;u++)record(u,v);}
        }else{
          const u=mod((Z[p]*y[q]-Z[q]*y[p])*z),v=mod((x[p]*Z[q]-x[q]*Z[p])*z);
          record(u,v);
        }
      }
      if(!count){if(i<1448)unsupportedTrain++;else unsupportedHold++;if(bad.length<8)bad.push({i,L:c.length});}
      else universalMatches++;
    }
    let best=-1,bestKey=-1,ties=0,minH=Infinity,maxH=-1;
    for(let k=841;k<keyCount;k++){const v=train[k];if(v>best){best=v;bestKey=k;ties=1;minH=maxH=hold[k];}else if(v===best){ties++;minH=Math.min(minH,hold[k]);maxH=Math.max(maxH,hold[k]);}}
    return {d,key:keyOf(bestKey),train:best,hold:hold[bestKey],ties,holdRange:[minH,maxH],unsupportedTrain,unsupportedHold,universalMatches,bad,trainArray:train,holdArray:hold};
  }
  function sourcePool(s){const m=new Map(lengths.map(l=>[l,[]]));for(const tok of s.match(/[A-Za-z]+/g)||[]){const a=encode(tok,true);if(a&&m.has(a.length))m.get(a.length).push({a,word:tok});}return m;}
  let state=3301;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0;};
  function plant(src,d,key){const m=sourcePool(src),[u,v,w]=key;let fallback=0,lexInTrain=0,lexInHold=0;const truth=[];const items=eligible.map(({c,i})=>{let pool=m.get(c.length);if(!pool.length){pool=bank.get(c.length);fallback++;}if(!pool.length)throw Error("no plant length "+c.length);const p=pool[rand()%pool.length].a;const has=pools.get(c.length).has(p.join(","));if(has){if(i<1448)lexInTrain++;else lexInHold++;}const a=Array.from({length:6},()=>rand()%29);for(let j=6;j<p.length;j++)a.push(mod(T(a[j-6])+u*p[j]+v*p[j-d]+w));const check=p.slice(0,6);for(let j=6;j<p.length;j++)check.push(mod(inv[u]*(a[j]-T(a[j-6])-v*check[j-d]-w)));if(check.join(",")!==p.join(","))throw Error("inverse");truth.push(p);return {c:a,i};});return {items,truth,fallback,lexInTrain,lexInHold,d,key};}
  const plants=[plant(source1,1,[7,19,11]),plant(source2,6,[23,4,17])];
  const original=[];const controls=[];
  for(let d=1;d<=6;d++){
    const f=features(d),res=scan(eligible,d,f);delete res.trainArray;delete res.holdArray;original.push(res);
    for(let pi=0;pi<plants.length;pi++){const p=plants[pi];const s=scan(p.items,d,f);const trueId=keyId(...p.key),ts=s.trainArray[trueId],hs=s.holdArray[trueId];delete s.trainArray;delete s.holdArray;controls.push({pi,correctLag:d===p.d,...s,trueSupport:[ts,hs]});}
  }
  return {words:words.length,runes:flat.length,eligible:eligible.length,train:eligible.filter(o=>o.i<1448).length,hold:eligible.filter(o=>o.i>=1448).length,eligibleLengths:lengths,lexicon:[...bank].map(([l,a])=>[l,a.length]),original,plants:plants.map(({items,truth,...p})=>p),controls};
}
const result=run(...files.map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')));console.log(JSON.stringify(result,null,2));
