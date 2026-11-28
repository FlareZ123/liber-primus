// Agent8 — p4–p7 mirror-pair graph and modal capacity SFT.
// Run from repository checkout: node sims/lp2_p4_p7_mirror_pair_codebook_sft.cjs
const fs=require("node:fs");
const path=require("node:path");
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/derived/dukotah-r37-lp1-map-runes.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/shakespeare_first300k.txt"
];
function run(input){
  const corpus=JSON.parse(input[0]), native=JSON.parse(input[1]).key, Q=29,W=928;
  const gp=corpus.translit,tokens=[...gp].sort((a,b)=>b.length-a.length);
  function encode(s){let i=s.indexOf("*** START OF");if(i>=0)s=s.slice(s.indexOf("\n",i));i=s.indexOf("*** END OF");if(i>=0)s=s.slice(0,i);let out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/ING/g,"NG").replace(/QU/g,"CW").replace(/Q/g,"C").replace(/K/g,"C").replace(/V/g,"U").replace(/Z/g,"S");for(let j=0;j<w.length;){let t=tokens.find(t=>w.startsWith(t,j));if(!t)throw Error(w);out.push(gp.indexOf(t));j+=t.length;}}return out}
  const original=corpus.pages.slice(4,8).flatMap(p=>p.indices), donors=[native,...input.slice(2).map(encode)];
  if(original.length!==W)throw Error("wrong p4–p7 tape");
  const id=(a,b)=>a<=b?a*Q+b:b*Q+a, ordered=(a,b)=>a*Q+b, diag=u=>u%30===0, rev=u=>u%Q*Q+Math.floor(u/Q), choose=n=>n*(n-1)/2;
  const parts=["global","quarter","distance"];
  /** @param {boolean} omitRed @param {string} part */
  function positions(omitRed,part){let n=part==="global"?1:part==="distance"?14:4,out=[];for(let r=0;r<32;r++)for(let i=0;i<14;i++){if(omitRed&&((r===20&&i>=3)||r===31))continue;out.push([part==="global"?0:part==="distance"?i:Math.floor(r/8),r*Q+i,r*Q+28-i])}return {n,out}}
  function prepare(cipher,omit,part){let {n,out}=positions(omit,part),groups=Array.from({length:n},()=>new Map()),all=[];for(let [g,l,h]of out){let u=id(cipher[l],cipher[h]),m=groups[g];if(!m.has(u))m.set(u,[]);m.get(u).push([l,h]);all.push([g*841,u,l,h])}let constraints=groups.flatMap(m=>Array.from(m.entries()).filter(([u,coords])=>coords.length>(diag(u)?1:2))).sort((a,b)=>b[1].length-a[1].length);return {n,all,constraints}}
  function center(cipher,t,st){let f=new Map(),r=new Map(),matches=0,conflicts=0;for(let i=0;i<32;i++){let j=i*Q+14,a=cipher[j],b=t[st+j];if(a===b)matches++;if((f.has(a)&&f.get(a)!==b)||(r.has(b)&&r.get(b)!==a))conflicts++;else{f.set(a,b);r.set(b,a)}}return{matches,conflicts,permutation:conflicts===0}}
  /** Exact iff graph degree <=1 on diagonal vertices, <=2 otherwise. */
  function scanner(cipher,t,{n,all,constraints}){let a=new Int16Array(n*841),b=new Int16Array(n*841),mark=new Int32Array(n*841);let pass=0,forwardPass=0,centers=0,examples=[];for(let st=0;st+W<=t.length;st++){let ok=true;for(let [u,coords]of constraints){let v1=-1,v2=-1;for(let [l,h]of coords){let v=id(t[st+l],t[st+h]);if(v===v1||v===v2)continue;if(v1<0)v1=v;else if(v2<0&&!diag(u))v2=v;else{ok=false;break}}if(!ok)break}if(!ok)continue;forwardPass++;for(let [g,u,l,h]of all){let v=id(t[st+l],t[st+h]),i=g+v;if(mark[i]!==st+1){mark[i]=st+1;a[i]=u;b[i]=-1}else if(a[i]===u||b[i]===u)continue;else if(b[i]<0&&!diag(v))b[i]=u;else{ok=false;break}}if(ok){pass++;let m=center(cipher,t,st);if(m.permutation)centers++;examples.push({st,...m})}}return{windows:t.length-W+1,forwardPass,pass,centers,examples}}
  /** Construct and actually replay a full bijective pair-codebook witness for any compatible fixed-order pair tape. */
  function witness(cipher,plain,omit,part){
    let {n,out}=positions(omit,part),byGroup=Array.from({length:n},()=>[]);for(let v of out)byGroup[v[0]].push(v);
    let used=[],inputSwaps=0,outputSwaps=0,replayed=0,completionBits=0;
    for(let list of byGroup){let uEdges=new Map(),vEdges=new Map(),edges=new Map(),f=new Int16Array(841).fill(-1),inv=new Int16Array(841).fill(-1);
      const put=(m,k,v)=>{if(!m.has(k))m.set(k,new Set());m.get(k).add(v)};
      for(let [,l,h]of list){let u=id(cipher[l],cipher[h]),v=id(plain[l],plain[h]);put(uEdges,u,v);put(vEdges,v,u)}
      for(let [u,vs]of uEdges){if(vs.size>(diag(u)?1:2))throw Error("forward degree");for(let [i,v]of [...vs].sort((a,b)=>a-b).entries()){let us=[...vEdges.get(v)].sort((a,b)=>a-b);if(us.length>(diag(v)?1:2))throw Error("reverse degree");let x=i===0?u:rev(u),y=us.indexOf(u)===0?v:rev(v);if(f[x]!==-1||inv[y]!==-1)throw Error("nonbijective");f[x]=y;inv[y]=x;edges.set(u*841+v,[x,y])}}
      let rest=[];for(let y=0;y<841;y++)if(inv[y]===-1)rest.push(y);let z=0;for(let x=0;x<841;x++)if(f[x]===-1){let y=rest[z++];f[x]=y;inv[y]=x}if(z!==rest.length)throw Error("completion");
      used.push(edges.size);for(let k=2;k<=841-edges.size;k++)completionBits+=Math.log2(k);
      for(let [,l,h]of list){let c=ordered(cipher[l],cipher[h]),p=ordered(plain[l],plain[h]),[x,y]=edges.get(id(cipher[l],cipher[h])*841+id(plain[l],plain[h]));let s=c!==x,t=p!==y;if((s?rev(c):c)!==x||(t?rev(p):p)!==y||f[x]!==y||inv[y]!==x)throw Error("bad assigned edge");let dec=t?rev(f[s?rev(c):c]):f[s?rev(c):c],enc=s?rev(inv[t?rev(p):p]):inv[t?rev(p):p];if(dec!==p||enc!==c)throw Error("bad replay");inputSwaps+=Number(s);outputSwaps+=Number(t);replayed++}
    }
    return{replayed,inputSwaps,outputSwaps,used,completionBits:Math.round(completionBits*1000)/1000}
  }
  /** Collision range for independent swaps of all occurrences. */
  function pairBounds(t,omit){let h=new Int16Array(841);for(let [,l,r]of positions(omit,"global").out)h[ordered(t[l],t[r])]++;let exact=0,low=0,high=0;for(let a=0;a<Q;a++){let n=h[a*Q+a];exact+=choose(n);low+=choose(n);high+=choose(n);for(let b=a+1;b<Q;b++){let x=h[a*Q+b],y=h[b*Q+a],s=x+y;exact+=choose(x)+choose(y);low+=choose(Math.floor(s/2))+choose(Math.ceil(s/2));high+=choose(s)}}return {exact,low,high}}
  function lp1Bounds(omit){let minExact=Infinity,minLow=Infinity;for(let s=0;s+W<=native.length;s++){let b=pairBounds(native.slice(s,s+W),omit);minExact=Math.min(minExact,b.exact);minLow=Math.min(minLow,b.low)}return{minExact,minLow}}
  /** Sharp maximum modal frequency for two independent linear forms with independent output permutations and one shared center permutation. */
  function modalBounds(omit){
    let pairs=[],mid=new Int16Array(Q);for(let r=0;r<32;r++)mid[original[r*Q+14]]++;for(let [,l,h]of positions(omit,"global").out)pairs.push([original[l],original[h]]);
    let dirs=Array.from({length:Q},(_,m)=>[1,m]).concat([[0,1]]);
    let h=dirs.map(([a,b])=>{let count=new Int16Array(Q),fixed=new Int16Array(Q),v=pairs.map(([x,y])=>[(a*x+b*y)%Q,(a*y+b*x)%Q]);for(let [x,y]of v){fixed[x]++;count[x]++;if(x!==y)count[y]++}return{count,fixed,v}});
    let fixed=0,free=0,witness=null;
    for(let i=0;i<30;i++)for(let j=i+1;j<30;j++){fixed=Math.max(fixed,Math.max(...h[i].fixed)+Math.max(...h[j].fixed));let penalty=new Int16Array(841);for(let k=0;k<pairs.length;k++){let [x,u]=h[i].v[k],[y,v]=h[j].v[k];if(x!==u&&y!==v){penalty[x*Q+v]++;penalty[u*Q+y]++}}for(let x=0;x<Q;x++)for(let y=0;y<Q;y++){let n=h[i].count[x]+h[j].count[y]-penalty[x*Q+y];if(n>free){free=n;witness={i,j,x,y}}}}
    let {i,j,x,y}=witness;let score=pairs.reduce((s,[a,b])=>{let [d,e]=dirs[i],[f,g]=dirs[j],z=(u,v)=>Number((d*u+e*v)%Q===x)+Number((f*u+g*v)%Q===y);return s+Math.max(z(a,b),z(b,a))},0);if(score!==free)throw Error("modal witness");
    let m=Math.max(...mid);return{fixed:fixed+m,free:free+m,centerMax:m,witness}
  }
  function scanModes(t,omit,bounds){let min=Infinity,pass=[0,0];for(let phase=0;phase<Q&&phase+W<=t.length;phase++){let f=new Int16Array(Q);for(let i=0;i<W;i++)f[t[phase+i]]++;for(let st=phase;st+W<=t.length;st+=Q){if(omit){for(let r of [20,31])for(let i=0;i<14;i++)if(r===31||i>=3){f[t[st+Q*r+i]]--;f[t[st+Q*r+28-i]]--}}let m=Math.max(...f);min=Math.min(min,m);if(m<=bounds.fixed)pass[0]++;if(m<=bounds.free)pass[1]++;if(omit){for(let r of [20,31])for(let i=0;i<14;i++)if(r===31||i>=3){f[t[st+Q*r+i]]++;f[t[st+Q*r+28-i]]++}}if(st+W+Q<=t.length)for(let i=0;i<Q;i++){f[t[st+i]]--;f[t[st+W+i]]++}}}return{windows:t.length-W+1,min,pass}}
  let results=[];
  for(let omit of [false,true]){
    let partitions=[];
    for(let part of parts){let g=prepare(original,omit,part),rows=donors.map(t=>scanner(original,t,g));if(part==="distance"){for(let k=0;k<rows.length;k++)for(let ex of rows[k].examples){ex.witness=witness(original,donors[k].slice(ex.st,ex.st+W),omit,part)}}partitions.push({part,sourceConstraints:g.constraints.length,rows})}
    let b=modalBounds(omit);
    results.push({omit,pairs:positions(omit,"global").out.length,collision:pairBounds(original,omit),lp1:lp1Bounds(omit),modal:b,modalDonors:donors.map(t=>scanModes(t,omit,b)),partitions})
  }
  // Native plant, independent invertible 841-state permutation and independent deterministic orientation masks.
  let state=3301;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0};
  const plain=native.slice(400,400+W), cipher=plain.slice(),perm=Array.from({length:841},(_,i)=>i);
  for(let i=840;i>0;i--){let j=rand()%(i+1);[perm[i],perm[j]]=[perm[j],perm[i]]}
  for(let [,l,h]of positions(false,"global").out){let p=ordered(plain[l],plain[h]);if(rand()&1)p=rev(p);let c=perm[p];if(rand()&1)c=rev(c);cipher[l]=Math.floor(c/Q);cipher[h]=c%Q}
  for(let r=0;r<32;r++)cipher[r*Q+14]=(plain[r*Q+14]+7)%Q;
  const planted=scanner(cipher,plain,prepare(cipher,false,"global")),plantWitness=witness(cipher,plain,false,"global");
  if(planted.pass!==1||planted.centers!==1||plantWitness.replayed!==448)throw Error("plant failed");
  return{schema:1,donorLengths:donors.map(a=>a.length),results,plant:{planted,plantWitness}};
}
console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
