'use strict';
// Exact original known-label tree reconstruction gate. Node.js CommonJS, read-only.
const fs=require('node:fs');
const path=require('node:path');
const load=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'..','resources','liber-primus',name),'utf8'));
function experiment(g,c){
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const a=g.alphabet.replace("f",""),next=g.pages.flatMap(p=>p.tokens).map(t=>a.indexOf(t[0])*59+a.indexOf(t[1]));
  assert(a.length===59&&next.length===256&&next.every(x=>x>=0&&x<256),"grid");
  const roots=next.map((x,i)=>x===i?i:-1).filter(x=>x>=0);
  assert(roots.length===1&&roots[0]===189,"root");
  const ch=Array.from({length:256},()=>[]);next.forEach((p,i)=>{if(p!==i)ch[p].push(i)});
  const pre=[],post=[],dep=[];
  function visit(i,d){dep[i]=d;pre.push(i);ch[i].forEach(j=>visit(j,d+1));post.push(i)}
  visit(189,0);assert(new Set(pre).size===256,"connected");
  const bfs=[189];for(let i=0;i<bfs.length;i++)bfs.push(...ch[bfs[i]]);
  const isLeaf=i=>ch[i].length===0;
  const orders={address:Array.from({length:256},(_,i)=>i),pre,bfs,post,inward:bfs.slice().reverse()};
  const leaves=Object.fromEntries(["address","pre","bfs"].map(k=>[k,orders[k].filter(isLeaf)]));
  const internal=Object.fromEntries(Object.keys(orders).map(k=>[k,orders[k].filter(i=>!isLeaf(i))]));
  const page=n=>c.pages.find(p=>p.page===n).indices;
  const primes=[];for(let n=2;primes.length<84;n++)if(primes.every(p=>p*p>n||n%p!==0))primes.push(n);
  let j=0;const mod=x=>(x%29+29)%29;
  assert(page(56)[56]===0,"literal F");
  const p56=page(56).map((x,i)=>i===56?0:mod(x-(primes[j++]-1))),p57=page(57);
  assert(j===84&&p56.map(x=>c.translit[x]).join("")==="ANENDWITHINTHEDEEPWEBTHEREEXISTSAPAGETHATHASHESTOITISTHEDUTYOFEUERYPILGRIMTOSEECOUTTHISPAGE","p56");
  assert(p57.length===95&&page(55).length===76&&internal.address.length===161,"sizes");
  const kinds=["ordered","unordered","ordered-depth-parity","ordered-depth"];
  const key=(kind,n,v)=>JSON.stringify([...(kind==="ordered-depth"?[dep[n]]:kind==="ordered-depth-parity"?[dep[n]%2]:[]),kind==="unordered"?ch[n].map(m=>v[m]).sort((a,b)=>a-b):ch[n].map(m=>v[m])]);
  function getCounts(kind,nodes,v){
    const counts=new Map();
    for(const n of nodes){
      const k=key(kind,n,v);if(!counts.has(k))counts.set(k,new Map());
      const m=counts.get(k);m.set(v[n],(m.get(v[n])||0)+1);
    }
    let edits=0;for(const m of counts.values()){const vals=[...m.values()];edits+=vals.reduce((a,b)=>a+b,0)-Math.max(...vals)}
    return {counts,edits};
  }
  const rows=[],survivors=[];let plants=0;
  for(const [ln,lo] of Object.entries(leaves))for(const [inn,io] of Object.entries(internal))for(const rev of [false,true])for(const first of [false,true]){
    const v=Array(256).fill(null),p=rev?p57.slice().reverse():p57;
    lo.forEach((n,i)=>v[n]=p[i]);p56.forEach((x,i)=>v[io[(first?0:76)+i]]=x);
    const obs=io.filter(n=>v[n]!==null&&ch[n].every(m=>v[m]!==null));
    for(const kind of kinds){
      const {counts,edits}=getCounts(kind,obs,v);
      const candidate=v.slice();let inferred=0;
      if(edits===0){
        for(const n of post)if(candidate[n]===null&&ch[n].every(m=>candidate[m]!==null)){
          const m=counts.get(key(kind,n,candidate));if(m){candidate[n]=[...m.keys()][0];inferred++}
        }
        survivors.push({kind,ln,inn,rev,first,obs:obs.length,edits,inferred,v:v.slice(),io:io.slice()});
      }
      rows.push({kind,ln,inn,rev,first,obs:obs.length,edits,inferred});
      // A single deterministic full-tuple function is planted on the original p57 leaves.
      const plant=Array(256).fill(null);lo.forEach((n,i)=>plant[n]=p[i]);
      for(const n of post)if(!isLeaf(n)){
        const k=key(kind,n,plant);
        let h=17;for(let i=0;i<k.length;i++)h=mod(h*11+k.charCodeAt(i));
        plant[n]=h;
      }
      assert(getCounts(kind,obs,plant).edits===0,"plant");
      plants++;
    }
  }
  const summary=Object.fromEntries(kinds.map(k=>{const x=rows.filter(y=>y.kind===k);return [k,{min:Math.min(...x.map(y=>y.edits)),survivors:x.filter(y=>!y.edits),maxInferred:Math.max(...x.map(y=>y.inferred))}]}));
  assert(rows.length===240&&plants===240&&survivors.length===1,"census");
  const s=survivors[0],unknown=s.io.filter(n=>s.v[n]===null);
  assert(unknown.length===76,"unknown");
  let rng=0x33015923;
  const random=n=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n};
  const completions=[];
  for(let attempt=0;attempt<48&&completions.length<16;attempt++){
    const v=s.v.slice();for(const n of unknown)v[n]=random(29);
    const loss=()=>getCounts(s.kind,s.io,v).edits;
    let current=loss();
    for(let it=0;it<12000&&current;it++){
      const n=unknown[random(unknown.length)],old=v[n];v[n]=random(29);const candidate=loss();
      if(candidate<=current||(random(1000)<3)){current=candidate;}else v[n]=old;
    }
    if(current===0){
      // Freeze the full lookup and regenerate the complete 256-node tree from clear leaves alone.
      const {counts,edits}=getCounts(s.kind,s.io,v);assert(edits===0,"full map");
      const regenerate=Array(256).fill(null);
      for(const n of leaves.address)regenerate[n]=v[n];
      for(const n of post)if(!isLeaf(n)){
        const m=counts.get(key(s.kind,n,regenerate));assert(m&&m.size===1,"function");
        regenerate[n]=[...m.keys()][0];
      }
      assert(regenerate.every((x,i)=>x===v[i]),"replay");
      const seq=unknown.map(n=>v[n]);if(!completions.some(x=>x.join(",")===seq.join(",")))completions.push(seq);
    }
  }
  assert(completions.length>=2,"distinct full completions");
  const varied=unknown.filter((n,i)=>new Set(completions.map(x=>x[i])).size>1).length;
  const hamming=completions.slice(1).map(x=>x.filter((v,i)=>v!==completions[0][i]).length);
  return {source:"p50 conditional base59 / p56 genuine prime-totient inverse / p57 clear",knownRange:[Math.min(...rows.map(x=>x.obs)),Math.max(...rows.map(x=>x.obs))],layouts:60,tests:rows.length,plants,summary,completions:completions.length,varied,firstVsOthersHamming:[Math.min(...hamming),Math.max(...hamming)],firstTwoCompletions:completions.slice(0,2),rows};
}
console.log(JSON.stringify(experiment(load('lp2-grid-256.json'),load('lp2-corpus.json')),null,2));
