'use strict';
// Depth-indexed ciphertext-child context receiver; exact known-label constraints.
const fs=require('node:fs');const path=require('node:path');const load=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'..','resources','liber-primus',name),'utf8'));
function exp(g,c){
 const check=(x,m)=>{if(!x)throw Error(m)},mod=x=>(x%29+29)%29;
 const a=g.alphabet.replace("f",""),next=g.pages.flatMap(p=>p.tokens).map(t=>a.indexOf(t[0])*59+a.indexOf(t[1]));const ch=Array.from({length:256},()=>[]);next.forEach((p,i)=>{if(i!==p)ch[p].push(i)});
 const pre=[],post=[],depth=[];function visit(n,d){depth[n]=d;pre.push(n);ch[n].forEach(i=>visit(i,d+1));post.push(n)}visit(189,0);check(new Set(pre).size===256&&next[189]===189,"tree");const bfs=[189];for(let i=0;i<bfs.length;i++)bfs.push(...ch[bfs[i]]);
 const orders={address:Array.from({length:256},(_,i)=>i),pre,post,bfs,inward:bfs.slice().reverse()},leaves=Object.fromEntries(["address","pre","bfs"].map(k=>[k,orders[k].filter(n=>!ch[n].length)])),internals=Object.fromEntries(Object.keys(orders).map(k=>[k,orders[k].filter(n=>ch[n].length)]));
 const page=n=>c.pages.find(p=>p.page===n).indices,c55=page(55),c56=page(56),p57=page(57),ps=[];for(let n=2;ps.length<84;n++)if(ps.every(p=>p*p>n||n%p!==0))ps.push(n);let q=0;const p56=c56.map((x,i)=>i===56?0:mod(x-(ps[q++]-1)));check(p56.map(x=>c.translit[x]).join("")==="ANENDWITHINTHEDEEPWEBTHEREEXISTSAPAGETHATHASHESTOITISTHEDUTYOFEUERYPILGRIMTOSEECOUTTHISPAGE","solved p56");
 const rows=[];let plants=0;const fact=(n,k)=>{let out=1n;for(let j=0;j<k;j++)out*=BigInt(n-j);return out};const lg=n=>Math.log2(Number(n));
 function measure(groups,action,bypass){
   let total=1n,forced=0,contradictions=0,knownContexts=0;
   for(const {known,unknown} of groups.values()){
     if(known.length)knownContexts++;
     if(action==="shift"){
       let keys=Array.from({length:29},(_,i)=>i).filter(k=>known.every(([p,z])=>bypass&&p===0?z===0:mod(p+k)===z));
       if(!keys.length){contradictions++;continue}
       // A nonzero ciphertext cannot arise from transparent plaintext F.
       keys=keys.filter(k=>unknown.every(z=>!bypass||z===0||mod(z-k)!==0));
       if(!keys.length){contradictions++;continue}
       const possibilities=unknown.map(z=>new Set(keys.flatMap(k=>{let p=mod(z-k);return bypass&&z===0?[0,...(p!==0?[p]:[])]:[p]})));
       forced+=possibilities.filter(x=>x.size===1).length;
       if(unknown.length){
         if(!bypass)total*=BigInt(keys.length);
         else {
           const m0=unknown.filter(z=>z===0).length;
           const binary=1n<<BigInt(m0);
           if(m0===unknown.length){
             // Distinct nonzero shifts share only the all-F output tape.
             total*=1n+BigInt(keys.filter(k=>k!==0).length)*(binary-1n);
           }else {
             // A nonzero ciphertext position distinguishes every eligible shift.
             total*=keys.reduce((n,k)=>n+(k===0?1n:binary),0n);
           }
         }
       }
       continue;
     }
     const f=new Map(),inv=new Map();let bad=false;
     for(const [p,z] of known){
       if(bypass&&p===0){if(z!==0)bad=true;continue}
       if((f.has(p)&&f.get(p)!==z)||(inv.has(z)&&inv.get(z)!==p))bad=true;
       f.set(p,z);inv.set(z,p);
     }
     if(bad){contradictions++;continue}
     const available=(bypass?28:29)-f.size;
     const unassigned=[...new Set(unknown.filter(z=>(!bypass||z!==0)&&!inv.has(z)))];
     if(unassigned.length>available){contradictions++;continue}
     let local=fact(available,unassigned.length);
     const freeAfter=available-unassigned.length;
     const m0=bypass?unknown.filter(z=>z===0).length:0;
     if(m0){const nonempty=(1n<<BigInt(m0))-1n;local*=inv.has(0)?1n+nonempty:1n+BigInt(freeAfter)*nonempty}
     if(local===0n){contradictions++;continue}
     for(const z of unknown){
       if(bypass&&z===0){if(!inv.has(0)&&freeAfter===0)forced++}
       else if(inv.has(z)||available===1)forced++;
     }
     total*=local;
   }
   return {contradictions,knownContexts,forced,ambiguityBits:!contradictions?lg(total):null};
 }
 for(const [ln,lo] of Object.entries(leaves))for(const [inn,io] of Object.entries(internals))for(const rev of [false,true])for(const first of [false,true]){
   const v=Array(256).fill(null),p=rev?p57.slice().reverse():p57;
   lo.forEach((n,i)=>v[n]=p[i]);const kNodes=io.slice(first?0:76,first?85:161),uNodes=io.slice(first?85:0,first?161:76);kNodes.forEach((n,i)=>v[n]=c56[i]);uNodes.forEach((n,i)=>v[n]=c55[i]);
   const kIndex=new Map(kNodes.map((n,i)=>[n,i])),uIndex=new Map(uNodes.map((n,i)=>[n,i]));
   for(const depthMode of ["parity","exact"])for(const action of ["shift","perm"])for(const bypass of [false,true]){
      const key=(n,values)=>JSON.stringify([depthMode==="parity"?depth[n]%2:depth[n],ch[n].map(i=>values[i])]);
      function groups(values){const groups=new Map();for(const n of io){const k=key(n,values);if(!groups.has(k))groups.set(k,{known:[],unknown:[]});const g=groups.get(k);if(kIndex.has(n)){const i=kIndex.get(n);g.known.push([p56[i],values[n]])}else g.unknown.push(values[n]);}return groups}
      const result=measure(groups(v),action,bypass);rows.push({ln,inn,rev,first,depthMode,action,bypass,...result});
      // Plant a distinct deterministic cyclic permutation for each context (a subset of both families).
      const planted=Array(256).fill(null);lo.forEach((n,i)=>planted[n]=p[i]);const hidden=p57.slice(0,76);
      for(const n of post)if(ch[n].length){const z=kIndex.has(n)?p56[kIndex.get(n)]:hidden[uIndex.get(n)];const k=key(n,planted);let h=7;for(const char of k)h=mod(h*13+char.charCodeAt(0));planted[n]=bypass&&z===0?0:mod(z+h)}
      const ctl=measure(groups(planted),action,bypass);check(ctl.contradictions===0,"planted original-shaped context");plants++;
   }
 }
 const summary={};for(const depthMode of ["parity","exact"])for(const action of ["shift","perm"])for(const bypass of [false,true]){const x=rows.filter(y=>y.depthMode===depthMode&&y.action===action&&y.bypass===bypass),s=x.filter(y=>!y.contradictions);summary[[depthMode,action,bypass].join("/") ]={layouts:x.length,surviving:s.length,minContradictionContexts:Math.min(...x.map(y=>y.contradictions)),forcedRange:s.length?[Math.min(...s.map(y=>y.forced)),Math.max(...s.map(y=>y.forced))]:null,ambiguityBitsRange:s.length?[Math.min(...s.map(y=>y.ambiguityBits)),Math.max(...s.map(y=>y.ambiguityBits))]:null,best:s.sort((a,b)=>b.forced-a.forced)[0]||null}}
 check(rows.length===480&&plants===480,"census");return {summary,plants,rows};
}
console.log(JSON.stringify(exp(load('lp2-grid-256.json'),load('lp2-corpus.json')),null,2));
