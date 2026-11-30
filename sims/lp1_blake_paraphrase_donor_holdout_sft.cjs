"use strict";
// #3614 authentic Blake paraphrase with exact fixed-key F-hold donor matching.
const fs=require("node:fs"),path=require("node:path");
function experiment(raw){
 const check=(x,msg)=>{if(!x)throw Error(msg)},eq=(a,b)=>a.join()===b.join(),mod=x=>(x%29+29)%29;
 const g=JSON.parse(raw[0]),I=new Map(g.runes.map((x,i)=>[x,i])),K=[23,10,1,10,9,10,16,26],P=K.length;
 const groups=raw[1].slice(raw[1].indexOf("\n\n")+2).split(/\s*\$\s*/u).filter(x=>[...x].some(c=>I.has(c))).map(x=>x.replace(/[\/%\s]+/gu,"").split(/[-.&§]+/u).map(t=>[...t].filter(c=>I.has(c)).map(c=>I.get(c))).filter(w=>w.length));
 const tokens=new Map(g.translit.map((t,i)=>[t,i]));tokens.set("ING",21);tokens.set("IO",27);
 function adapt(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S").replace(/['’]/g,"");let a=[];while(w){let found=false;for(let n=Math.min(w.length,3);n;n--){let x=tokens.get(w.slice(0,n));if(x!==undefined){a.push(x);w=w.slice(n);found=true;break}}check(found,"unmapped "+w)}return a}
 const latin=w=>w.map(x=>g.translit[x]).join("");
 const quote=raw[3].match(/For every thing that lives is Holy\./i)[0].match(/[A-Za-z]+/g).map(adapt),pref=quote.slice(0,3),suff=quote.slice(3);
 function enc(w,p){const a=[];for(let x of w){if(x===0)a.push(0);else{a.push(mod(x+K[p]));p=(p+1)%P}}return {a,p}}
 function encAll(words){let p=0;return words.map(w=>{const e=enc(w,p);p=e.p;return e.a})}
 function masks(w){return Array.from({length:P},(_,p)=>{let cur=1<<p;for(let x of w){let v=0;for(let q=0;q<P;q++)if(cur>>q&1){if(x===0)v|=1<<q;if(mod(x-K[q])!==0)v|=1<<((q+1)%P)}cur=v}return cur})}
 function advance(t,mask){let v=0;for(let p=0;p<P;p++)if(mask>>p&1)v|=t[p];return v}
 function context(C){const trans=C.map(masks),fw=[1],bw=Array(C.length+1);bw[C.length]=(1<<P)-1;for(let t of trans)fw.push(advance(t,fw.at(-1)));for(let j=C.length-1;j>=0;j--){let b=0;for(let p=0;p<P;p++)if(trans[j][p]&bw[j+1])b|=1<<p;bw[j]=b}return {C,trans,fw,bw}}
 function match(w,c,p){if(!c||w.length!==c.length)return -1;const e=enc(w,p);return eq(e.a,c)?e.p:-1}
 function exactTail(ctx,W,j,p){for(let w of W){p=match(w,ctx.C[j++],p);if(p<0)return -1}return ctx.bw[j]>>p&1?p:-1}
 function scan(ctx,A,B,budget){
  const m=A.length,cap=m+budget,dim=(cap+1)*P,N=ctx.C.length,out=[],prefix=new Map,suffix=new Set;
  for(let j=0;j<=N-B.length;j++)for(let p=0;p<P;p++)if((ctx.fw[j]>>p&1)&&exactTail(ctx,B,j,p)>=0)suffix.add(j);
  for(let s=0;s<N;s++){
   const dp=new Uint8Array((m+1)*dim);dp.fill(255);const idx=(i,j,p)=>i*dim+j*P+p,put=(i,j,p,c)=>{const k=idx(i,j,p);if(c<dp[k])dp[k]=c};
   for(let p=0;p<P;p++)if((ctx.fw[s]&ctx.bw[s])>>p&1)put(0,0,p,0);
   for(let i=0;i<=m;i++)for(let j=0;j<=cap&&s+j<=N;j++)for(let p=0;p<P;p++){
    const c=dp[idx(i,j,p)];if(c>budget)continue;
    if(i<m&&c<budget)put(i+1,j,p,c+1);
    if(j>=cap||s+j>=N)continue;
    if(i<m){let np=match(A[i],ctx.C[s+j],p);if(np>=0)put(i+1,j+1,np,c)}
    if(c<budget){let z=ctx.trans[s+j][p];for(let q=0;q<P;q++)if(z>>q&1){put(i,j+1,q,c+1);if(i<m)put(i+1,j+1,q,c+1)}}
   }
   for(let j=Math.max(1,m-budget);j<=cap&&s+j<=N;j++){
    let min=255,full=255,phases=[];
    for(let p=0;p<P;p++){let c=dp[idx(m,j,p)];if(c>budget||!(ctx.bw[s+j]>>p&1))continue;min=Math.min(min,c);if(exactTail(ctx,B,s+j,p)>=0){if(c<full){full=c;phases=[]}if(c===full)phases.push(p)}}
    if(min<=budget)prefix.set(s+":"+(s+j),min);
    if(full<=budget)out.push({start:s,prefixEnd:s+j,end:s+j+B.length,cost:full,phases});
   }
  }
  return {prefixIntervals:prefix.size,prefixStarts:new Set([...prefix.keys()].map(x=>x.split(":")[0])).size,suffixStarts:[...suffix],candidates:out};
 }
 const native=JSON.parse(raw[2]).sections,words=s=>s.source_text.split(/[^ᚠ-ᛪ]+/u).map(w=>[...w].filter(x=>I.has(x)).map(x=>I.get(x))).filter(x=>x.length);
 const ref=[...native.find(s=>s.name==="0_welcome").source_text].filter(x=>I.has(x)).map(x=>I.get(x));
 let o=0;const W=groups[1].map(w=>{const a=ref.slice(o,o+w.length);o+=w.length;return a});
 const C=groups[1];check(o===515&&encAll(W).every((w,i)=>eq(w,C[i])),"authentic WELCOME replay");
 const ctx=context(C),actual=scan(ctx,pref,suff,2),exact=scan(ctx,pref,suff,0);
 const target="FOR ALL THAT LIVES IS HOLY".split(" ").map(adapt),truth=W.findIndex((_,i)=>target.every((w,j)=>W[i+j]&&eq(w,W[i+j])));
 check(truth>=0,"authentic adaptation reference");
 function decodeInterval(ctx,s,e){
  let a=[];for(let p=0;p<P;p++)if((ctx.fw[s]&ctx.bw[s])>>p&1)a.push({phase:p,words:[]});
  for(let j=s;j<e;j++){const next=[];for(let st of a){let rows=[{phase:st.phase,w:[]}];for(let x of ctx.C[j]){const z=[];for(let r of rows){if(x===0)z.push({phase:r.phase,w:[...r.w,0]});const v=mod(x-K[r.phase]);if(v!==0)z.push({phase:(r.phase+1)%P,w:[...r.w,v]})}rows=z}for(let r of rows)if(ctx.bw[j+1]>>r.phase&1)next.push({phase:r.phase,words:[...st.words,r.w]})}a=next}
  return a
 }
 function edit(A,B){let prev=Array.from({length:B.length+1},(_,i)=>i);for(let i=1;i<=A.length;i++){let cur=[i];for(let j=1;j<=B.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+Number(!eq(A[i-1],B[j-1])));prev=cur}return prev.at(-1)}
 const minimal=actual.candidates.length?Math.min(...actual.candidates.map(x=>x.cost)):null;
 const best=actual.candidates.filter(x=>x.cost===minimal).map(x=>{const rows=decodeInterval(ctx,x.start,x.prefixEnd).filter(y=>x.phases.includes(y.phase)&&edit(pref,y.words)===x.cost);return {...x,decodedPrefixes:[...new Set(rows.map(r=>r.words.map(latin).join(" ")))],groundTruth:x.start===truth&&x.end===truth+6}});
 const P57=words(native.find(s=>s.name==="p57_parable"));let planted=[...P57.slice(0,7),...quote,...P57.slice(7)];const plant=scan(context(encAll(planted)),pref,suff,0);check(plant.candidates.length===1&&plant.candidates[0].start===7&&plant.candidates[0].end===14,"verbatim plant recovery");
 let checks=0;for(let p=0;p<P;p++){let table=new Map;for(let a=0;a<29;a++)for(let b=0;b<29;b++){let e=enc([a,b],p);table.set(e.a.join(),(table.get(e.a.join())||0)|(1<<e.p))}for(let a=0;a<29;a++)for(let b=0;b<29;b++){check(masks([a,b])[p]===(table.get([a,b].join())||0),"wildcard exactness");checks++}}
 const controls=[];
 const donors=[["Gibran",raw[4],/\|Almustafa, the\{7\}/i],["Shakespeare",raw[5],/^First Citizen:/],["Emerson",raw[6],/There is one mind common to all individual men/i]];
 for(const [name,s,re] of donors){let start=s.search(re);check(start>=0,name);const body=s.slice(start).replace(/\{\d+\}/g,"");const w=body.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g).slice(0,64*7).map(adapt);check(w.length===448,"donor count");let prefixHit=0,suffixHit=0,fullHit=0,nFull=0,minFull=3;for(let i=0;i<w.length;i+=7){let q=scan(ctx,w.slice(i,i+3),w.slice(i+3,i+7),2);prefixHit+=Number(q.prefixIntervals>0);suffixHit+=Number(q.suffixStarts.length>0);fullHit+=Number(q.candidates.length>0);nFull+=q.candidates.length;for(let c of q.candidates)minFull=Math.min(minFull,c.cost)}controls.push({name,queries:64,prefixHit,suffixHit,fullHit,nFull,minFull:minFull===3?null:minFull})}
 return {key:K,sourceQuote:quote.map(latin),actualNativeReplay:515,targetWords:C.length,truth:{start:truth,end:truth+6,words:target.map(latin)},exactBudgetZero:exact.candidates,actual:{...actual,minimum:minimal,best},plant:{start:7,end:14,candidates:plant.candidates},wildcardExhaustiveChecks:checks,controls};
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/transcriptions/liber_primus_master.txt",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/historical/cicada2012-song-is-your-own-path.asc",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
