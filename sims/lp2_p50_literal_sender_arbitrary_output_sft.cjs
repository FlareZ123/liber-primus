// Agent 4: exact original sender feasibility under arbitrary 29-of-32 output coding.
function analyzeLiteralSender(corpus,grid,{radix=59,split=0,channel="direct",reverse=false,cap=1000000,control=false}={}){
  const pages=corpus.pages.filter(p=>p.page<=55).map(p=>p.indices);
  const source=pages.flat(), mod=x=>(x+29)%29;
  const convert=x=>channel==="direct"?x:channel==="delta"?x.slice(1).map((v,i)=>mod(v-x[i])):x.slice(1).map((v,i)=>v===x[i]?28:v-(v>x[i]?1:0));
  const X=pages.map(x=>convert(reverse?x.slice().reverse():x));
  const alpha=radix===59?grid.alphabet.replace("f",""):grid.alphabet;
  const bytes=grid.pages.flatMap(p=>p.tokens).map(t=>alpha.indexOf(t[0])*radix+alpha.indexOf(t[1]));
  if(bytes.length!==256||bytes.some(b=>b<0||b>255)||source.length!==12956)throw Error("unexpected source dimensions");
  const L=Array.from({length:32},()=>new Uint8Array(8));
  for(let i=0;i<256;i++){const b=bytes[i],q=split?b>>>3:b&31,s=split?b&7:b>>>5;L[q][i%8]|=1<<s}
  const F=Array.from({length:32},()=>new Uint8Array(256));
  for(let q=0;q<32;q++)for(let m=1;m<256;m++){const b=m&-m;F[q][m]=F[q][m^b]|L[q][31-Math.clz32(b)]}
  const accept=(p,v)=>{let m=255;for(const j of p){m=F[v[j]][m];if(!m)return false}return true};
  const pat=(k,lo,hi)=>{const p=[];for(let n=lo;n<=hi;n++)for(let z=0;z<k**n;z++){const a=Array.from({length:n},(_,i)=>Math.floor(z/k**i)%k);if(new Set(a).size===k)p.push(a)}return p};
  const p2=pat(2,2,7),p3=pat(3,3,4);
  const full=(1<<29)-1,pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const missingCodes=[];for(let a=0;a<32;a++)for(let b=0;b<32;b++)if(!F[b][F[a][255]])missingCodes.push([a,b]);
  function prepare(seqs){
    const obs=Array.from({length:8},()=>new Set());
    for(const x of seqs)for(let i=0;i<x.length;i++){let key=0;for(let j=i;j<Math.min(i+7,x.length);j++){key=29*key+x[j];obs[j-i+1].add(key)}}
    const missing=[];for(let a=0;a<29;a++)for(let b=0;b<29;b++)if(!obs[2].has(29*a+b))missing.push([a,b]);
    const seen=(p,v)=>obs[p.length].has(p.reduce((a,b)=>29*a+v[b],0));
    return {obs,missing,seen};
  }
  const obs=prepare(X);
  function embeddings(edges,target){
    const m=new Map(),used=new Set(),out=[];
    function dfs(i){if(i===edges.length){out.push([...m].sort((a,b)=>a[0]-b[0]));return}
      const [a,b]=edges[i];for(const [x,y] of target){
        if((a===b)!==(x===y))continue;
        if(m.has(a)?m.get(a)!==x:used.has(x))continue;
        if(m.has(b)?m.get(b)!==y:used.has(y))continue;
        const inserted=[];if(!m.has(a)){m.set(a,x);used.add(x);inserted.push(a)}
        if(!m.has(b)){m.set(b,y);used.add(y);inserted.push(b)}
        dfs(i+1);for(const z of inserted){used.delete(m.get(z));m.delete(z)}
      }
    }dfs(0);return out;
  }
  const cases=[];let maxPairs=0,canonicalPairs=0;
  for(let a=0;a<32;a++)for(let b=a+1;b<32;b++)for(let c=b+1;c<32;c++){
    const omit=[a,b,c],edges=missingCodes.filter(([u,v])=>!omit.includes(u)&&!omit.includes(v));
    maxPairs=Math.max(maxPairs,841-edges.length);
    if(a===29&&b===30&&c===31)canonicalPairs=841-edges.length;
    if(edges.length<=obs.missing.length){
      const anchors=embeddings(edges,obs.missing);
      if(anchors.length)cases.push({omit,edges,anchors});
    }
  }
  function buildConstraints(observation){
    const {seen}=observation,words=Math.ceil(p2.length/32);
    const O2=new Uint32Array(841*words);
    for(let x=0;x<29;x++)for(let y=0;y<29;y++)if(x!==y)
      for(let j=0;j<p2.length;j++)if(seen(p2[j],[x,y]))O2[(29*x+y)*words+(j>>>5)]|=1<<(j&31);
    const B=Array.from({length:32},()=>Array.from({length:32},()=>new Int32Array(29).fill(full)));
    for(let a=0;a<32;a++)for(let b=a+1;b<32;b++){
      const bad=new Uint32Array(words);
      for(let j=0;j<p2.length;j++)if(!accept(p2[j],[a,b]))bad[j>>>5]|=1<<(j&31);
      for(let x=0;x<29;x++)for(let y=0;y<29;y++)if(x!==y){
        let hit=false;for(let j=0;j<words;j++)if(bad[j]&O2[(29*x+y)*words+j]){hit=true;break}
        if(hit){B[a][b][x]&=~(1<<y);B[b][a][y]&=~(1<<x)}
      }
    }
    const O3=p3.map(p=>{const m=new Int32Array(841);
      for(let x=0;x<29;x++)for(let y=0;y<29;y++)if(x!==y)
        for(let z=0;z<29;z++)if(z!==x&&z!==y&&seen(p,[x,y,z]))m[x*29+y]|=1<<z;return m
    });
    const Q=Array.from({length:32},()=>Array.from({length:32},()=>[]));
    for(let a=0;a<32;a++)for(let b=a+1;b<32;b++)for(let d=0;d<32;d++)if(d!==a&&d!==b){
      const bad=[];for(let j=0;j<p3.length;j++)if(!accept(p3[j],[a,b,d]))bad.push(j);
      if(bad.length)Q[a][b].push([d,bad]);
    }
    const memo=new Map();
    function triple(a,b,x,y){
      if(a>b){[a,b]=[b,a];[x,y]=[y,x]}
      const key=((a*32+b)*29+x)*29+y;if(memo.has(key))return memo.get(key);
      const D=[];for(const [d,bb] of Q[a][b]){let z=0;for(const j of bb)z|=O3[j][29*x+y];if(z)D.push([d,~z])}
      if(memo.size<100000)memo.set(key,D);return D;
    }
    const unary=new Int32Array(32).fill(full);
    for(let a=0;a<32;a++)for(let x=0;x<29;x++)for(let n=2;n<=7;n++)
      if(seen(Array(n).fill(0),[x])&&!accept(Array(n).fill(0),[a]))unary[a]&=~(1<<x);
    return {B,triple,unary};
  }
  function search(constraints,omit,anchors){
    const {B,triple,unary}=constraints,codes=Array.from({length:32},(_,i)=>i).filter(i=>!omit.includes(i)),active=new Set(codes);
    const A=new Int8Array(32).fill(-1),D=unary.slice();for(const [k,x] of anchors)D[k]&=1<<x;
    let nodes=0,depthmax=0,capped=false,sol=null;
    function dfs(dom,assigned,depth){
      nodes++;depthmax=Math.max(depthmax,depth);if(nodes>cap){capped=true;return false}
      if(depth===29){sol=codes.map(q=>[q,A[q]]);return true}
      let a=-1,min=30;for(const i of codes)if(A[i]<0){const n=pc(dom[i]);if(!n)return false;if(n<min){a=i;min=n;if(n===1)break}}
      let mask=dom[a];while(mask){
        const bit=mask&-mask,x=31-Math.clz32(bit);mask^=bit;const next=dom.slice();let ok=true;
        for(const b of codes)if(b!==a&&A[b]<0){next[b]&=~bit&B[a][b][x];if(!next[b]){ok=false;break}}
        if(!ok)continue;
        for(const b of assigned){
          if(!(B[a][b][x]>>A[b]&1)){ok=false;break}
          for(const [d,m] of triple(a,b,x,A[b]))if(active.has(d)){
            if(A[d]>=0){if(!(m>>A[d]&1)){ok=false;break}}
            else if(d!==a){next[d]&=m;if(!next[d]){ok=false;break}}
          }
          if(!ok)break;
        }
        if(!ok)continue;
        A[a]=x;if(dfs(next,[...assigned,a],depth+1))return true;
        A[a]=-1;if(capped)return false;
      }
      return false;
    }
    dfs(D,[],0);return {anchors,nodes,depthmax,capped,sol};
  }
  const results=[];
  if(cases.length){
    const constraints=buildConstraints(obs);
    for(const z of cases){
      const trials=z.anchors.map(a=>search(constraints,z.omit,a));
      results.push({omit:z.omit,edges:z.edges,trials});
    }
  }
  let plant=null;
  if(control){
    const omit=[29,30,31],codes=Array.from({length:29},(_,i)=>i),perm=codes.slice();
    let seed=0x3301;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
    for(let i=28;i>0;i--){const j=rng(i+1);[perm[i],perm[j]]=[perm[j],perm[i]]}
    let s=3;const y=[],qseq=[];
    for(let i=0;i<2048;i++){const rows=[];for(let r=0;r<32;r++){const b=bytes[r*8+s],q=split?b>>>3:b&31;if(q<29)rows.push(r)}
      if(!rows.length)throw Error("no valid plant row");
      const b=bytes[rows[rng(rows.length)]*8+s],q=split?b>>>3:b&31;s=split?b&7:b>>>5;
      qseq.push(q);y.push(perm[q]);
    }
    const pobs=prepare([y]),con=buildConstraints(pobs);
    const truth=codes.map(q=>[q,perm[q]]),known=search(con,omit,truth),partial=search(con,omit,truth.slice(0,26));
    if(!known.sol||known.capped||!accept(qseq,[...Array(32).keys()]))throw Error("positive control failed");
    const inv=partial.sol?Object.fromEntries(partial.sol.map(([q,x])=>[x,q])):null;
    plant={length:y.length,distinct:new Set(y).size,truth,known,partial,partialPath:inv?accept(y,inv):false};
  }
  return {radix,split,channel,reverse,scope:"within physical pages",observedPairs:841-obs.missing.length,missingObserved:obs.missing,missingCodes,canonicalPairs,maxPairs,subsetCount:4960,candidateSubsets:cases.length,results,plant};
}
module.exports=analyzeLiteralSender;
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const root=path.join(__dirname,"..");const c=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));const g=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-grid-256.json"),"utf8"));const [radix="59",split="0",channel="direct",reverse="false",control="false"]=process.argv.slice(2);console.log(JSON.stringify(analyzeLiteralSender(c,g,{radix:Number(radix),split:Number(split),channel,reverse:reverse==="true",control:control==="true"}),null,2));}
