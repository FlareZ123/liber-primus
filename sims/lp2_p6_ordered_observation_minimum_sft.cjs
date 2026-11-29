'use strict';
/** Exact ordered observation certificates for the published p6 checksum fiber. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/historical/cicada2016-4gq25-outguess.asc","im-results/lp2-p6-corridor-allsecret-filter-affine-output.json"];
const run=function run(raw){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29,sum=a=>mod(a.reduce((z,x)=>z+x,0)),pop=x=>{let n=0;for(;x;x&=x-1)n++;return n;};
 const corpus=JSON.parse(raw[0]),native=JSON.parse(raw[1]),rows=JSON.parse(raw[3]).rows,idx=new Map(corpus.runes.map((r,i)=>[r,i]));
 const toks=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function gp(w){const n=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/[^A-Z]/g,"");const a=[];for(let i=0;i<n.length;){if(n.startsWith("ING",i)){a.push(21);i+=3;}else if(n.startsWith("IO",i)){a.push(27);i+=2;}else{const t=toks.find(x=>n.startsWith(x.s,i));check(t,"spelling");a.push(t.i);i+=t.s.length;}}return a;}
 const vocab=new Map();function add(v,label){const k=v.join(",");if(!vocab.has(k))vocab.set(k,{v,labels:[]});const a=vocab.get(k).labels;if(!a.includes(label))a.push(label);}
 for(const sec of native.sections)for(const w of sec.source_text.match(/[\u16A0-\u16FF]+/gu)||[]){const a=[...w].map(x=>idx.get(x));if(a.every(x=>x!==undefined))add(a,a.map(x=>corpus.translit[x]).join(""));}
 check(vocab.size===272,"native types");
 const clear=raw[2].split("-----BEGIN PGP SIGNATURE-----")[0],words=clear.slice(clear.indexOf("Hello.")).split(/[^A-Za-z0-9]+/u).filter(x=>/^[A-Za-z]+$/.test(x));
 check(words.length===43,"signed register");for(const w of words)add(gp(w),w.toUpperCase());check(vocab.size===293,"union types");
 let offset=0;const removed={36:2,41:3,42:1};const D=rows.map((r,i)=>{const positions=Array.from({length:r.n+(r.p in removed?1:0)},(_,j)=>r.s+j).filter((_,j)=>j!==removed[r.p]);
  check(positions.length===r.n&&positions.every((s,j)=>corpus.pages[r.p].indices[s]===r.C[j]),"prepared original coordinate p"+r.p);
  check(r.P.join()===gp(words[30+i]).join()&&sum(r.C.map((x,j)=>mod(x-r.P[j])))===r.sigma,"published target sum");
  const domain=[...vocab.values()].filter(x=>x.v.length===r.n&&sum(x.v)===mod(sum(r.C)-r.sigma)).map(x=>({...x,key:x.v.map((v,j)=>mod(r.C[j]-v))}));
  check(domain.every(x=>sum(x.key)===r.sigma&&x.key.every((v,j)=>mod(v+x.v[j])===r.C[j])),"all replays");
  const target=domain.findIndex(x=>x.v.join()===r.P.join());check(target>=0,"target domain");
  const out={page:r.p,word:r.w,n:r.n,offset,positions,C:r.C,sigma:r.sigma,domain,target};offset+=r.n;return out;});
 const N=offset,product=D.reduce((z,d)=>z*d.domain.length,1);
 check(N===57&&product===98304&&D.map(d=>d.domain.length).join()==="2,4,4,4,1,2,4,1,4,2,3,4,1","Critic fiber");
 const diff=(a,b)=>a.reduce((m,v,i)=>m|(v!==b[i]?1<<i:0),0);
 function obligations(d,targetOnly){const a=[];for(let i=0;i<d.domain.length;i++)for(let j=i+1;j<d.domain.length;j++)if(!targetOnly||i===d.target||j===d.target)a.push(diff(d.domain[i].v,d.domain[j].v));return a;}
 function minimum(d,targetOnly){const req=obligations(d,targetOnly);let min=d.n+1,masks=[];for(let m=0;m<(1<<d.n);m++){if(!req.every(x=>(x&m)!==0))continue;const n=pop(m);if(n<min){min=n;masks=[];}if(n===min)masks.push(m);}
  return {count:min,masks,local:masks.map(m=>Array.from({length:d.n},(_,j)=>j).filter(j=>m&(1<<j))),physical:masks.map(m=>d.positions.filter((_,j)=>m&(1<<j)))};}
 function partition(d,m){const p=new Map();for(let j=0;j<d.domain.length;j++){const v=d.domain[j].v.filter((_,i)=>m&(1<<i)).join(",");if(!p.has(v))p.set(v,[]);p.get(v).push(j);}const a=[...p.values()];return {classes:a.length,max:Math.max(...a.map(x=>x.length)),target:a.find(x=>x.includes(d.target)).length,buckets:a};}
 const single=[];
 for(const d of D){d.minimumAll=minimum(d,false);d.minimumTarget=minimum(d,true);d.single=[];
  for(let j=0;j<d.n;j++){const p=partition(d,1<<j),buckets=p.buckets.map(b=>({plain:d.domain[b[0]].v[j],key:d.domain[b[0]].key[j],words:b.map(i=>d.domain[i].labels),globalCount:b.length*product/d.domain.length}));
   const q={page:d.page,prepared:j,physical:d.positions[j],globalPrepared:d.offset+j,classes:p.classes,largestGlobal:p.max*product/d.domain.length,targetRemaining:p.target*product/d.domain.length,buckets};d.single.push(q);single.push(q);}
  d.wholeWord={classes:d.domain.length,globalBucket:product/d.domain.length};
  const ints=[];for(let a=0;a<d.n;a++)for(let b=a;b<d.n;b++){const m=((1<<(b-a+1))-1)<<a,p=partition(d,m);ints.push({prepared:[a,b],physical:[d.positions[a],d.positions[b]],span:d.positions[b]-d.positions[a]+1,classes:p.classes,target:p.target,max:p.max});}
  const minInt=target=>{const v=ints.filter(x=>target?x.target===1:x.classes===d.domain.length);if(d.domain.length===1)return {span:0,intervals:[]};const span=Math.min(...v.map(x=>x.span));return {span,intervals:v.filter(x=>x.span===span)};};
  d.minPhysicalIntervalAll=minInt(false);d.minPhysicalIntervalTarget=minInt(true);
 }
 function interval(a,b){let classes=1,max=1,target=1;for(const d of D){let m=0;for(let j=0;j<d.n;j++)if(d.offset+j>=a&&d.offset+j<=b)m|=1<<j;const p=partition(d,m);classes*=p.classes;max*=p.max;target*=p.target;}return {a,b,length:b-a+1,classes,max,target};}
 const intervals=[];for(let a=0;a<N;a++)for(let b=a;b<N;b++)intervals.push(interval(a,b));
 function shortest(which){const v=intervals.filter(x=>which?x.target===1:x.classes===product),l=Math.min(...v.map(x=>x.length));return {length:l,intervals:v.filter(x=>x.length===l)};}
 const summaryLengths=Array.from({length:7},(_,i)=>{const v=intervals.filter(x=>x.length===i+1),maxClasses=Math.max(...v.map(x=>x.classes)),minTarget=Math.min(...v.map(x=>x.target)),minMax=Math.min(...v.map(x=>x.max));return {length:i+1,maxClasses,minTarget,minMax,bestClasses:v.filter(x=>x.classes===maxClasses).map(x=>[x.a,x.b]),bestTarget:v.filter(x=>x.target===minTarget).map(x=>[x.a,x.b])};});
 // Exact interval set cover, with BigInt pair-separation obligations.
 function cover(width,targetOnly){const req=[];for(const d of D)for(const m of obligations(d,targetOnly))req.push(BigInt(m)<<BigInt(d.offset));
  const all=(1n<<BigInt(req.length))-1n,ivs=[];for(let a=0;a<=N-width;a++){const m=((1n<<BigInt(width))-1n)<<BigInt(a);let covers=0n;for(let i=0;i<req.length;i++)if(req[i]&m)covers|=1n<<BigInt(i);if(covers)ivs.push({a,b:a+width-1,covers});}
  const choices=req.map((_,i)=>ivs.filter(q=>q.covers&(1n<<BigInt(i))));const memo=new Map();
  function solve(todo){if(todo===0n)return {n:0,seq:[]};if(memo.has(todo))return memo.get(todo);let k=-1,min=Infinity;for(let i=0;i<req.length;i++)if(todo&(1n<<BigInt(i))&&choices[i].length<min){k=i;min=choices[i].length;}
   let best={n:Infinity,seq:[]};for(const q of choices[k]){const rest=solve(todo&~q.covers);if(rest.n+1<best.n)best={n:rest.n+1,seq:[[q.a,q.b],...rest.seq]};}memo.set(todo,best);return best;}
  const b=solve(all);let observed=0n;for(const [a,z] of b.seq)observed|=((1n<<BigInt(z-a+1))-1n)<<BigInt(a);check(req.every(x=>x&observed),"interval certificate");return {width,targetOnly,minIntervals:b.n,intervals:b.seq,states:memo.size};}
 const covers=[];for(const w of [1,2,3,4,5,6,7,8,13])for(const t of [false,true])covers.push(cover(w,t));
 const totalAll=D.reduce((z,d)=>z+d.minimumAll.count,0),totalTarget=D.reduce((z,d)=>z+d.minimumTarget.count,0);
 check(covers[0].minIntervals===totalAll&&covers[1].minIntervals===totalTarget,"factorization crosscheck");
 const wordsAll=D.filter(d=>d.domain.length>1).length,core=D.slice(2);
 // Exhaustively verify that the independent per-word chosen minima
 // actually identify all 98,304 sequences, not just the target.
 const sig=new Set(),targetSig=D.map(d=>d.domain[d.target].v.filter((_,j)=>d.minimumAll.masks[0]&(1<<j)).join(",")).join("|");let targetHits=0;
 function enumWords(i,cur){if(i===D.length){const k=cur.join("|");sig.add(k);if(k===targetSig)targetHits++;return;}const d=D[i];for(const v of d.domain)enumWords(i+1,[...cur,v.v.filter((_,j)=>d.minimumAll.masks[0]&(1<<j)).join(",")]);}
 enumWords(0,[]);check(sig.size===product&&targetHits===1,"global projection exact");
 const r32=D.find(d=>d.page===32),r38=D.find(d=>d.page===38),r41=D.find(d=>d.page===41);
 const critic=[{page:32,a:gp("YOU"),b:gp("ONE")},{page:38,a:gp("BEWARE"),b:gp("VERIFY")},{page:41,a:gp("VERIFY"),b:gp("BEWARE")}].map(q=>{const d=D.find(d=>d.page===q.page),m=diff(q.a,q.b);check(sum(q.a)===sum(q.b)&&d.domain.some(x=>x.v.join()===q.a.join())&&d.domain.some(x=>x.v.join()===q.b.join()),"critic pair");return {...q,distinguishingPrepared:Array.from({length:d.n},(_,i)=>i).filter(i=>m&(1<<i)),distinguishingPhysical:d.positions.filter((_,i)=>m&(1<<i)),keyA:q.a.map((v,i)=>mod(d.C[i]-v)),keyB:q.b.map((v,i)=>mod(d.C[i]-v))};});
 const prefixFixed={product:core.reduce((z,d)=>z*d.domain.length,1),all:core.reduce((z,d)=>z+d.minimumAll.count,0),target:core.reduce((z,d)=>z+d.minimumTarget.count,0),wholeWords:core.filter(d=>d.domain.length>1).length,unrestrictedRank:core.reduce((z,d)=>z+d.n-1,0)};
 return {N,product,totalAll,totalTarget,wordsAll,prefixFixed,unrestricted:{rank:13,dimension:44,minimumCoordinateObservations:44,ways:String(29n**44n),bits:44*Math.log2(29),completeWords:13,eachWordFree:D.map(d=>d.n-1)},critic,shortestAll:shortest(false),shortestTarget:shortest(true),summaryLengths,covers,domains:D,globalProjectionCount:sig.size};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));}
