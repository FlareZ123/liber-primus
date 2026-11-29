'use strict';
// Exact equality-partition source locator for stationary block column permutations.
function experiment(raw){
  const [corpus,...texts]=raw;
  const C=Uint8Array.from(corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices));
  if(C.length!==12956)throw Error("source registration");
  const tokens=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  function native(s){const out=[];for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3;}else if(w.startsWith("IO",i)){out.push(27);i+=2;}else{const t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w.slice(i));out.push(t.i);i+=t.s.length;}}}return Uint8Array.from(out);}
  const banks=texts.map((s,i)=>i!==3?native(s):Uint8Array.from(s.split(/\r?\n/).filter(t=>t.trim()&&!t.trim().startsWith("#")).join("").replace(/\s/g,"").split("").map(c=>"0123456789ABCDEFGHIJKLMNOPQRS".indexOf(c))));
  if(banks.some((d,i)=>d.length!==[62492,217106,321327,204802][i]||d.some(x=>x>28)))throw Error("bank registration");
  const names=["Gibran","Shakespeare","Emerson","Latin"];
  // Canonical equality partition: each symbol replaced by its first occurrence number.
  function fingerprint(d,s,w,n){const seen=new Int8Array(29).fill(-1);let m=0;const p=new Uint8Array(n);for(let k=0;k<n;k++){const x=d[s+w*k];if(seen[x]<0)seen[x]=m++;p[k]=seen[x];}return p;}
  function key(d,s,w,n){return String.fromCharCode(...fingerprint(d,s,w,n));}
  function scan(pattern,w,reverse=true){const out=[];const stamp=new Uint32Array(29),labels=new Uint8Array(29);let run=0;
    for(let bi=0;bi<banks.length;bi++)for(const rev of reverse?[false,true]:[false]){
      const d=rev?banks[bi].slice().reverse():banks[bi],n=pattern.length,lim=Math.max(0,d.length-(n-1)*w);
      let max=0;const matches=[];
      for(let s=0;s<lim;s++){++run;let m=0,k=0;for(;k<n;k++){const x=d[s+k*w];if(stamp[x]!==run){stamp[x]=run;labels[x]=m++;}if(labels[x]!==pattern[k])break;}max=Math.max(max,k);if(k===n)matches.push(s);}
      out.push({book:names[bi],rev,positions:lim,maxPrefix:max,matches});
    }return out;
  }
  const widths=[8,32,256];
  const original=widths.map(w=>{const n=Math.floor(C.length/w)-2,p=fingerprint(C,w,w,n);return {w,n,anchorStart:w,distinct:1+Math.max(...p),prefix:Array.from(p.slice(0,48)),results:scan(p,w)};});
  // Seeded plants, all keying choices independent of original statistics.
  let seed=0x50a1c3d7;
  function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  function perm(n){const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  const controls=widths.map((w,bi)=>{
    const B=banks[bi],N=Math.floor(C.length/w),off=1000+1111*bi,fit=Math.floor(N*0.75),pi=perm(w),S=Array.from({length:w},()=>perm(29));
    const planted=new Uint8Array(N*w);
    for(let row=0;row<N;row++)for(let j=0;j<w;j++)planted[row*w+j]=S[j][B[off+row*w+pi[j]]];
    const p=fingerprint(planted,w,w,fit-1),hits=scan(p,w,false);
    const trueAnchor=off+w+pi[0];
    if(!hits[bi].matches.includes(trueAnchor))throw Error("true anchor rejected");
    const target=Array.from({length:w},(_,j)=>key(planted,j,w,fit)),targetSet=new Set(target);
    if(targetSet.size!==w)throw Error("ambiguous plant target partition");
    let survivors=[];
    for(let b=0;b<hits.length;b++)for(const s of hits[b].matches)for(let q=0;q<w;q++){
      const d=banks[b],start=s-w-q;
      if(start<0||start+N*w>d.length)continue;
      const map=new Map();let valid=true;
      for(let j=0;j<w;j++){const k=key(d,start+j,w,fit);if(!targetSet.has(k)||map.has(k)){valid=false;break;}map.set(k,j);}
      if(!valid)continue;
      const recovered=target.map(k=>map.get(k));
      let heldKnown=0,heldCorrect=0,fitKnown=0,complete=0;
      for(let j=0;j<w;j++){const inverse=new Int8Array(29).fill(-1);for(let r=0;r<fit;r++){const c=planted[r*w+j],x=d[start+r*w+recovered[j]];if(inverse[c]>=0&&inverse[c]!==x)throw Error("injection inconsistent");inverse[c]=x;}fitKnown+=inverse.filter(x=>x>=0).length;
        if(inverse.filter(x=>x<0).length===1){const used=new Set(inverse);inverse[inverse.indexOf(-1)]=Array.from({length:29},(_,i)=>i).find(x=>!used.has(x));}
        for(let r=fit;r<N;r++){const c=planted[r*w+j],x=d[start+r*w+recovered[j]];if(inverse[c]>=0){heldKnown++;heldCorrect+=inverse[c]===x;}}
      }
      survivors.push({book:names[b],start,permutationExact:recovered.every((x,j)=>x===pi[j]),fitKnown,heldKnown,heldCorrect,heldTotal:(N-fit)*w});
    }
    if(survivors.length!==1||survivors[0].book!==names[bi]||survivors[0].start!==off||!survivors[0].permutationExact||survivors[0].heldKnown!==survivors[0].heldCorrect)throw Error("plant recovery");
    return {w,N,fit,off,anchorMatches:hits.map(r=>({book:r.book,n:r.matches.length,maxPrefix:r.maxPrefix})),survivors};
  });
  return {length:C.length,banks:banks.map((b,i)=>({name:names[i],length:b.length})),original,controls};
}
module.exports={experiment};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/control/latin-vulgate-gp-wholewords.txt"];console.log(JSON.stringify(experiment(paths.map((p,i)=>{const s=fs.readFileSync(path.join(root,p),'utf8');return i===0?JSON.parse(s):s;})),null,2));}
