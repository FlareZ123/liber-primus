'use strict';
// #3547: all-key multiset substitution with arbitrary word and within-word order.
function experiment(raw,opt={}){
 const [source,corpus,solved,...books]=raw;
 const rune=corpus.runes||"ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ";
 const R=Array.isArray(rune)?rune.join(''):rune;
 let tape='',positions=[],physical=0,offset=0,pageTape={};
 for(const ch of source){if(ch==='%'){physical++;continue}if(ch==='/'||/\s/u.test(ch))continue;tape+=ch;const page=physical+(physical>=50?1:0);positions.push({page,offset});if(R.includes(ch)){(pageTape[page]??=[]).push(R.indexOf(ch));offset++;}}
 for(const p of corpus.pages)if(JSON.stringify(pageTape[p.page]||[])!==JSON.stringify(p.indices))throw Error('page mismatch '+p.page);
 const groups=[...tape.matchAll(new RegExp('['+R+']+','gu'))].map(m=>({w:[...m[0]].map(c=>R.indexOf(c)),...positions[m.index],endPage:positions[m.index+m[0].length-1].page})).filter(g=>g.page<56);
 if(groups.length!==2896||groups.reduce((s,g)=>s+g.w.length,0)!==12956||groups.filter(g=>g.page!==g.endPage).length!==32)throw Error('source registration');
 const ch=groups.filter(g=>g.page>=33&&g.page<=39).map(g=>g.w);
 if(ch.length!==378||ch.reduce((s,w)=>s+w.length,0)!==1680)throw Error('chapter registration');
 const token=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function english(s){return (s.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').match(/[A-Z]+/g)||[]).map(w=>{let a=[];for(let i=0;i<w.length;){if(w.startsWith('ING',i)){a.push(21);i+=3;}else if(w.startsWith('IO',i)){a.push(27);i+=2;}else{const x=token.find(t=>w.startsWith(t.s,i));if(!x)throw Error(w.slice(i));a.push(x.i);i+=x.s.length;}}return a;});}
 const names=['Gibran','Shakespeare','Emerson','Latin'];
 const D=books.map((s,i)=>({name:names[i],words:i<3?english(s):s.split(/\r?\n/).filter(x=>x.trim()&&!x.trim().startsWith('#')).map(w=>[...w.trim()].map(c=>'0123456789ABCDEFGHIJKLMNOPQRS'.indexOf(c)))}));
 if(D.some(d=>d.words.some(w=>w.some(x=>x<0||x>28))))throw Error('donor glyph');
 const A=solved.sections.map(s=>({name:s.name,words:(s.source_text.match(new RegExp('['+R+']+','gu'))||[]).map(w=>[...w].map(x=>R.indexOf(x)))}));
 D.push(...A);
 const encode=a=>a.map(x=>String.fromCharCode(65+x)).join('');
 const key=w=>encode(w.slice().sort((a,b)=>a-b));
 const bag=w=>{const m=new Map();for(const x of w)m.set(x,(m.get(x)||0)+1);return m};
 const shape=w=>[...bag(w).values()].sort((a,b)=>a-b).join(',');
 const sig=m=>JSON.stringify([...m].sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
 const increment=(m,k,d)=>{let n=(m.get(k)||0)+d;if(n<0)throw Error('negative count');if(n)m.set(k,n);else m.delete(k);};
 function profile(words){
  const mult=bag(words.map(key)),sh=bag(words.map(shape)),frequency=Array(29).fill(0),incidence=Array(29).fill(0),types=new Map();
  for(const w of words){for(const a of w)frequency[a]++;for(const a of new Set(w))incidence[a]++;}
  for(const [k,n] of mult){let t=shape([...k]);increment(types,t+':'+n,1);}
  const pair=Array.from({length:29},()=>Array(29).fill(0));
  for(const w of words){const a=[...new Set(w)];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){pair[a[i]][a[j]]++;pair[a[j]][a[i]]++;}}
  const sort=a=>a.slice().sort((a,b)=>a-b).join(',');
  return {mult,sh,types,frequency,incidence,pair,signature:{shape:sig(sh),multiplicity:sig(types),frequency:sort(frequency),incidence:sort(incidence),pair:sort(pair.flat())}};
 }
 const factorial=n=>{let x=1n;for(let i=2n;i<=BigInt(n);i++)x*=i;return x};
 function solver(P,C,limit=10000){
  const pp=profile(P),cp=profile(C);
  if(JSON.stringify(pp.signature)!==JSON.stringify(cp.signature))return {count:0,nodes:0,reason:'invariant'};
  // Joint color refinement of letter-vertex incidence and weighted co-occurrence.
  function initial(words){return Array.from({length:29},(_,a)=>{let m=new Map();for(const w of words){let n=w.filter(x=>x===a).length;if(n)increment(m,shape(w)+':'+n,1);}return sig(m);});}
  let p=initial(P),c=initial(C);
  function colors(x,y){let all=[...new Set(x.concat(y))].sort();const m=new Map(all.map((v,i)=>[v,i]));return [x.map(v=>m.get(v)),y.map(v=>m.get(v))];}
  [p,c]=colors(p,c);
  let rounds=0;
  for(;rounds<29;rounds++){
    let next=(a,m)=>a.map((v,i)=>JSON.stringify([v,Array.from({length:29},(_,j)=>[a[j],m[i][j]]).sort((u,v)=>u[0]-v[0]||u[1]-v[1])]));
    const [x,y]=colors(next(p,pp.pair),next(c,cp.pair));const old=new Set(p.concat(c)).size,now=new Set(x.concat(y)).size;p=x;c=y;if(old===now)break;
  }
  const sort=a=>a.slice().sort((a,b)=>a-b).join(',');
  if(sort(p)!==sort(c))return {count:0,nodes:0,reason:'refinement'};
  const active=pp.frequency.map((n,i)=>n?i:-1).filter(i=>i>=0),target=cp.frequency.map((n,i)=>n?i:-1).filter(i=>i>=0),map=Array(29).fill(-1),used=new Set();
  const options=active.map(a=>({a,choices:target.filter(b=>p[a]===c[b])})).sort((x,y)=>x.choices.length-y.choices.length||pp.frequency[y.a]-pp.frequency[x.a]);
  let nodes=0,count=0,truncated=false,first=null;
  function projection(words,isPlain){
   const m=new Map();
   for(const w of words){const a=isPlain?w.map(x=>map[x]).filter(x=>x>=0):w.filter(x=>used.has(x));increment(m,key(a),1);}
   return sig(m);
  }
  function rec(d){
   if(++nodes>1000000||count>=limit){truncated=true;return;}
   if(d===options.length){count++;if(!first)first=map.slice();return;}
   const {a,choices}=options[d];
   for(const b of choices){if(used.has(b))continue;let compatible=true;for(const x of active){if(map[x]>=0&&pp.pair[a][x]!==cp.pair[b][map[x]]){compatible=false;break;}}if(!compatible)continue;
    map[a]=b;used.add(b);if(projection(P,true)===projection(C,false))rec(d+1);used.delete(b);map[a]=-1;if(truncated)return;
   }
  }
  rec(0);
  return {count,truncated,nodes,rounds,active:active.length,inactive:29-active.length,unusedGauge:factorial(29-active.length).toString(),first,reason:count?'compatible':'exact projection'};
 }
 // A deterministic exact scan of independent, length-filtered donor windows:
 // this grants each word length an independent source offset, so includes all chapter-contiguous matches.
 function scan(C,len,donors=D){
  const want=profile(C),n=C.length;
  return donors.map(d=>{
   const w=d.words.filter(x=>x.length===len),L=w.length,win=Math.max(0,L-n+1);
   let sh=new Map(),mult=new Map(),types=new Map(),freq=Array(29).fill(0),inc=Array(29).fill(0);
   const keys=w.map(key),shapes=w.map(shape),unique=w.map(x=>[...new Set(x)]);
   function change(i,delta){
    let k=keys[i],s=shapes[i],old=mult.get(k)||0;increment(sh,s,delta);if(old)increment(types,s+':'+old,-1);increment(mult,k,delta);if(old+delta)increment(types,s+':'+(old+delta),1);
    for(const a of w[i])freq[a]+=delta;for(const a of unique[i])inc[a]+=delta;
   }
   const sort=a=>a.slice().sort((a,b)=>a-b).join(',');
   let shapeHits=0,multiplicityHits=0,freqHits=0,incHits=0,graphHits=0,exact=0,unresolved=0,examples=[];
   if(win){for(let i=0;i<n;i++)change(i,1);for(let start=0;start<win;start++){
     if(sig(sh)===want.signature.shape){shapeHits++;if(sig(types)===want.signature.multiplicity){multiplicityHits++;if(sort(freq)===want.signature.frequency){freqHits++;if(sort(inc)===want.signature.incidence){incHits++;const p=w.slice(start,start+n);if(profile(p).signature.pair===want.signature.pair){graphHits++;const v=solver(p,C);if(v.count)exact++;if(v.truncated)unresolved++;if(examples.length<20)examples.push({start,...v});}}}}}
     if(start+1<win){change(start,-1);change(start+n,1);}
   }}
   return {name:d.name,words:L,win,shapeHits,multiplicityHits,freqHits,incHits,graphHits,exact,unresolved,examples};
  });
 }
 let seed=0x3547a91;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
 function encrypt(P){const chart=shuffle(Array.from({length:29},(_,i)=>i));const C=shuffle(P.map(w=>shuffle(w.map(x=>chart[x]))));return {chart,C};}
 function control(d,len,off,n){
  const bank=d.words.filter(w=>w.length===len),P=bank.slice(off,off+n);if(P.length!==n)throw Error('control source');const {C,chart}=encrypt(P);
  const result=scan(C,len),v=solver(P,C),active=profile(P).frequency.map((x,i)=>x?i:-1).filter(x=>x>=0);
  if(!v.count||!result.some(x=>x.name===d.name&&x.examples.some(e=>e.start===off&&e.count)))throw Error('plant missed');
  const accuracy=active.filter(x=>v.first[x]===chart[x]).length;
  // Order ambiguity is exact even when donor multiset and chart are known.
  let orders=factorial(n);for(const k of profile(P).mult.values())orders/=factorial(k);
  return {source:d.name,len,off,n,keyAccuracy:[accuracy,active.length],solver:v,wordMultisetOrders:orders.toString(),scan:result};
 }
 // Source-selected cuneiform chapter. Freeze largest length class (3, 96 words)
 // plus independent length-2 and length-4 classes. No original glyph score selects lengths.
 const lengths=[3,2,4];if(lengths.some((l,i)=>ch.filter(w=>w.length===l).length!==[96,62,60][i]))throw Error('length registration');
 if(opt.mode==='controls'){
  const auth=A.find(d=>d.name==='0_koan_1'),n=auth.words.filter(w=>w.length===3).length;
  return {mode:'controls',seed:'3547a91',controls:[control(D[0],3,100,96),control(auth,3,0,n)]};
 }
 return {mode:'original',chapter:[33,39],lengths:lengths.map(len=>{const C=ch.filter(w=>w.length===len);return {len,n:C.length,profile:profile(C).signature,scan:scan(C,len)};})};
}
module.exports={experiment};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
 const files=['resources/transcriptions/lp2-image-corrected.txt','resources/liber-primus/lp2-corpus.json','resources/external/relikd-solved-gp29-native-v1.json','resources/control/gibran_prophet_58585.txt','resources/control/shakespeare_first300k.txt','resources/control/emerson_essays_2944.txt','resources/control/latin-vulgate-gp-wholewords.txt'];
 console.log(JSON.stringify(experiment(files.map((p,i)=>{const s=fs.readFileSync(path.join(root,p),'utf8');return i===1||i===2?JSON.parse(s):s;}),JSON.parse(process.argv[2]||'{}')),null,2));
}
