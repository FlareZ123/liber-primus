'use strict';
// Director #3578: exact authorial word-edit gates under the authentic WELCOME clock.
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/external/2013-book-of-law-I.txt",
  "resources/external/2013-book-of-law-II.txt",
  "resources/external/2013-book-of-law-III.txt",
  "resources/external/cicada2012-blake-marriage-gutenberg45315.txt",
  "resources/transcriptions/liber_primus_master.txt"
];
function makeStudy(){
 const mod=x=>(x%29+29)%29, A=(x,msg)=>{if(!x)throw Error(msg)},key=[23,10,1,10,9,10,16,26];
 const flat=ws=>ws.flat().join(",");
 function stats(ws){const p=ws.flat();let R=0,L=0,O=0,WI=0;for(let j=1;j<p.length;j++)R+=p[j]===p[j-1];for(const w of ws){for(let j=1;j<w.length;j++)WI+=w[j]===w[j-1];for(let j=5;j<w.length;j++){O++;L+=w[j]===w[j-5]}}return {N:p.length,W:ws.length,R,WI,L,O,Seam:R-WI}}
 function enc(ws,K,phase=0){return ws.map(w=>w.map(x=>x===0?0:mod(x+K[phase++%K.length])))}
 function metrics(w,K,q){let j=q;const c=w.map(x=>x===0?0:mod(x+K[j++%K.length]));let r=0,l=0;for(let i=1;i<c.length;i++)r+=c[i]===c[i-1];for(let i=5;i<c.length;i++)l+=c[i]===c[i-5];return {q:j%K.length,r,l,first:c[0],last:c.at(-1)}}
 function prepare(raw){
   const gp=JSON.parse(raw[0]),native=JSON.parse(raw[2]),I=new Map(gp.runes.map((g,i)=>[g,i]));
   const rg=s=>s.replace(/[%/\s]/g,"").split(/[-.$&§]+/).map(w=>[...w].filter(g=>I.has(g)).map(g=>I.get(g))).filter(w=>w.length);
   const ng=s=>s.match(new RegExp(`[${gp.runes.join("")}]+`,"gu")).map(w=>[...w].map(g=>I.get(g)));
   const orig=rg(raw[1].split("%").slice(0,55).join("%"));A(flat(orig)===gp.pages.slice(0,56).flatMap(p=>p.indices).join(","),"original source mismatch");
   const master=raw[7].slice(raw[7].indexOf("\n\n")+2).split(/\s*\$\s*/u).filter(s=>[...s].some(g=>I.has(g))).map(rg);
   const nw=native.sections.map(s=>ng(s.source_text)),cipher=enc(nw[1],key);A(flat(cipher)===flat(master[1]),"WELCOME replay");
   const koan1=master[3].map(w=>w.map(x=>mod(2-x)));A(flat(koan1.map(w=>w.map(x=>mod(2-x))))===flat(master[3]),"KOAN1 replay");
   const koanKey=[0,10,4,0,1,19,0,18,4,18,9,0,18];A(flat(enc(nw[5],koanKey))===flat(master[5]),"KOAN2 replay");
   const primes=[];for(let n=2;primes.length<85;n++)if(!primes.some(p=>p*p<=n&&n%p===0))primes.push(n);
   A(flat(enc(nw[7],primes.map(p=>p-1)))===gp.pages[56].indices.join(","),"p56 replay");
   const token=new Map(gp.translit.map((x,i)=>[x,i]));token.set("ING",21);token.set("IO",27);
   function adapt(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");const out=[];while(w.length){let hit=false;for(let n=Math.min(3,w.length);n>0;n--){if(token.has(w.slice(0,n))){out.push(token.get(w.slice(0,n)));w=w.slice(n);hit=true;break}}A(hit,"native conversion");}return out}
   const a=nw[1].findIndex(w=>w.map(x=>gp.translit[x]).join("")==="WIDSOM");A(a===95,"WIDSOM");
   const alt=nw[1].map((w,i)=>i===a?adapt("WISDOM"):w);
   const hist={welcome:{word:a,actual:stats(cipher),corrected:stats(enc(alt,key)),actualWord:cipher[a],alternativeWord:enc(alt,key)[a]},koan1:{actual:stats(master[3]),external:stats(nw[3].map(w=>w.map(x=>mod(2-x))))},koan2:{actual:stats(master[5])},p56:stats(enc(nw[7],primes.map(p=>p-1)))};
   const b=raw[6].slice(raw[6].indexOf("THE ARGUMENT"),raw[6].indexOf("*** END OF THIS PROJECT GUTENBERG EBOOK"));
   function records(s){
     const ms=[...s.matchAll(/[A-Za-z]+/g)],rs=ms.map(m=>({word:adapt(m[0]),latin:m[0],start:m.index,end:m.index+m[0].length}));
     return rs.map((r,i)=>{const prev=rs[i-1],next=rs[i+1],left=prev&&!/[.!?;:]/.test(s.slice(prev.end,r.start))?prev.word.join(","):"START",right=next&&!/[.!?;:]/.test(s.slice(r.end,next.start))?next.word.join(","):"END";return {...r,context:[r.word.length,left,right].join("|")}});
   }
   const donors=[["Crowley",raw.slice(3,6).join("\n")],["Blake",b]].map(([name,s])=>({name,records:records(s)}));
   const os=stats(orig);A(os.N===12956&&os.W===2896&&os.R===86&&os.L===104&&os.O===2105,"original geometry");
   function exactWindow(rs,N){let j=0,n=0;for(let i=0;i<rs.length;i++){while(j<rs.length&&n<N)n+=rs[j++].word.length;if(n===N)return {start:i,end:j,records:rs.slice(i,j)};n-=rs[i].word.length;}throw Error("no exact whole-word window");}
   return {gp,os,hist,native:nw,donors:donors.map(d=>{const w=exactWindow(d.records,os.N),words=w.records.map(r=>r.word),baseline=stats(enc(words,key));return {...d,window:w,words,baseline,normalizedLagTarget:Math.ceil(os.L*baseline.O/os.O)}})};
 }
 // Optimistic universal relaxation: edited words may emit zero repeats, all lag-five
 // equalities, no boundary equalities, and choose any reachable consuming-clock phase.
 function relaxed(words,K,R,T){
   const Q=K.length,S=(R+1)*(T+1),stride=T+1,INF=32767;
   let dp=new Int16Array(2*Q*S),next=new Int16Array(dp.length);dp.fill(INF);
   for(let r=0;r<=R;r++)dp[S+r*stride]=0;
   let prev=null;
   for(const w of words){
     next.fill(INF);const lmax=Math.max(0,w.length-5);
     for(let q=0;q<Q;q++){
       const m=metrics(w,K,q),src0=2*q*S,src1=src0+S,dst=2*m.q*S;
       const prevLast=prev===null?-1:prev.at(-1)===0?0:mod(prev.at(-1)+K[(q+Q-1)%Q]);
       for(let e=0;e<2;e++){
         const extra=m.r+Number(e===0&&prevLast===m.first),src=e?src1:src0;
         for(let r=extra;r<=R;r++){let a=src+(r-extra)*stride,b=dst+r*stride;for(let l=0;l<=T;l++){const v=dp[a+Math.max(0,l-m.l)];if(v<next[b+l])next[b+l]=v}}
       }
       for(let adv=0;adv<=Math.min(w.length,Q-1);adv++){
         const dst=(2*((q+adv)%Q)+1)*S;
         for(let r=0;r<=R;r++){const a=src0+r*stride,b=src1+r*stride,d=dst+r*stride;for(let l=0;l<=T;l++){const h=Math.max(0,l-lmax),v=Math.min(dp[a+h],dp[b+h])+1;if(v<next[d+l])next[d+l]=v}}
       }
     }
     [dp,next]=[next,dp];prev=w;
   }
   return Array.from({length:R+1},(_,r)=>Array.from({length:T+1},(_,l)=>{let z=INF;for(let q=0;q<2*Q;q++)z=Math.min(z,dp[q*S+r*stride+l]);return z===INF?null:z}));
 }
 function bruteRelaxed(words,K,R,T){let best=Infinity;function walk(i,q,last,r,l,e){if(r>R||e>=best)return;if(i===words.length){if(l>=T)best=e;return}const w=words[i],m=metrics(w,K,q);walk(i+1,m.q,m.last,r+m.r+Number(last===m.first),l+m.l,e);for(let k=0;k<=Math.min(w.length,K.length-1);k++)walk(i+1,(q+k)%K.length,-1,r,l+Math.max(0,w.length-5),e+1)}walk(0,0,-1,0,0,0);return Number.isFinite(best)?best:null}
 // Group actual alternative words by all emitted statistics and end state.
 // Two different first glyphs suffice to guarantee an available nonmatching seam.
 function groups(words,K,q){
   const by=new Map();
   for(const w of words){const m=metrics(w,K,q),k=[m.q,m.last,m.r,m.l].join(",");let g=by.get(k);if(!g){g={q:m.q,last:m.last,r:m.r,l:m.l,reps:[]};by.set(k,g)}if(g.reps.length<2&&!g.reps.some(x=>x.first===m.first))g.reps.push({first:m.first,w})}
   const out=[...by.values()];
   return out.filter(g=>!out.some(h=>h!==g&&h.q===g.q&&h.last===g.last&&h.l>=g.l&&(
     h.r+1<=g.r||(h.r<=g.r&&(h.reps.length>1||g.reps.length===1&&h.reps[0].first===g.reps[0].first))
   ))).map(g=>({...g,f:g.reps.length>1?-1:g.reps[0].first}));
 }
 function makeOptions(records,K,context=false){
   const bank=new Map();
   for(const r of records){const k=context?r.context:r.word.length;if(!bank.has(k))bank.set(k,new Map());bank.get(k).set(r.word.join(","),r.word)}
   const cache=new Map();
   function options(r){const k=context?r.context:r.word.length;if(!cache.has(k)){const ws=[...(bank.get(k)?.values()??[])];cache.set(k,Array.from({length:K.length},(_,q)=>groups(ws,K,q)))}return cache.get(k)}
   return {options,bank,types:[...bank.values()].reduce((n,m)=>n+m.size,0)};
 }
 // Exact finite-lexicon optimization of edits first, then negative lag-five count,
 // subject to an at-most repeat budget; actual F-dependent phase and all seams.
 function lexical(words,K,optionsAt,R,witness=true){
   const Q=K.length,B=words.reduce((n,w)=>n+w.length,0)+1,STR=R+1,INF=0x3fffffff,S=Q*30*STR;
   const idx=(q,h,r)=>(q*30+h)*STR+r;
   let dp=new Int32Array(S);dp.fill(INF);for(let r=0;r<=R;r++)dp[idx(0,29,r)]=0;
   function unedited(w,q){const m=metrics(w,K,q);return {...m,f:m.first,reps:[{first:m.first,w}]}}
   function step(old,i){
     const next=new Int32Array(S);next.fill(INF);const w=words[i],opt=optionsAt(i);
     for(let q=0;q<Q;q++){
       const best=new Int32Array(STR),second=new Int32Array(STR),arg=new Int8Array(STR);best.fill(INF);second.fill(INF);arg.fill(-1);
       for(let h=0;h<30;h++){let at=idx(q,h,0);for(let r=0;r<=R;r++){const v=old[at+r];if(v<best[r]){second[r]=best[r];best[r]=v;arg[r]=h}else if(v<second[r])second[r]=v}}
       function push(g,edit){
         const {f,r:ri,l}=g,dst=idx(g.q,g.last,0),same=f<0?-1:idx(q,f,0),cost=edit*B-l;
         for(let r=ri;r<=R;r++){const z=r-ri;let v=f<0||arg[z]!==f?best[z]:second[z];if(f>=0&&z>0)v=Math.min(v,old[same+z-1]);if(v!==INF&&v+cost<next[dst+r])next[dst+r]=v+cost}
       }
       push(unedited(w,q),0);for(const g of opt[q])push(g,1);
     }
     return next;
   }
   const block=96,checkpoints=new Map([[0,dp]]);
   for(let i=0;i<words.length;i++){dp=step(dp,i);if(witness&&(i+1)%block===0)checkpoints.set(i+1,dp)}
   let score=INF,q=-1,h=-1,r=R;
   for(let a=0;a<Q;a++)for(let b=0;b<29;b++){const v=dp[idx(a,b,R)];if(v<score){score=v;q=a;h=b}}
   if(score===INF)return null;
   const E=Math.ceil(score/B),L=E*B-score;
   if(!witness)return {E,L};
   const chosen=words.slice(),edits=[];
   for(let end=words.length;end>0;){
     const start=Math.floor((end-1)/block)*block,seq=[checkpoints.get(start)];
     for(let i=start;i<end;i++)seq.push(step(seq.at(-1),i));
     for(let i=end-1;i>=start;i--){
       const prior=seq[i-start],value=seq[i-start+1][idx(q,h,r)],opt=optionsAt(i);let found=null;
       for(let p=0;p<Q&&!found;p++){
         const candidates=[[unedited(words[i],p),0],...opt[p].map(g=>[g,1])];
         for(const [g,e] of candidates){if(g.q!==q||g.last!==h)continue;for(const rep of g.reps){for(let last=0;last<30;last++){const rr=r-g.r-Number(last===rep.first);if(rr<0)continue;const v=prior[idx(p,last,rr)];if(v!==INF&&v+e*B-g.l===value){found={p,last,rr,e,w:rep.w};break}}if(found)break}if(found)break}
       }
       A(found,"native DP witness backtrack "+i);
       if(found.e){A(found.w.join(",")!==words[i].join(","),"same word counted edit");chosen[i]=found.w;edits.push({i,from:words[i],to:found.w})}
       q=found.p;h=found.last;r=found.rr;
     }
     end=start;
   }
   A(q===0&&h===29,"witness initial state");
   const st=stats(enc(chosen,K));A(edits.length===E&&st.R<=R&&st.L===L,"witness replay");
   return {E,L,stats:st,edits:edits.reverse()};
 }
 // Exact minimum possible repeats under a finite context-matched alternative policy,
 // with no edit budget; lexicographically maximize lag-five among minimum-R paths.
 function minRepeat(words,K,optionsAt){
   const Q=K.length,B=words.reduce((n,w)=>n+w.length,0)+1,INF=0x3fffffff;
   let dp=new Int32Array(Q*30);dp.fill(INF);dp[29]=0;
   for(let i=0;i<words.length;i++){
     const next=new Int32Array(dp.length);next.fill(INF);const opt=optionsAt(i);
     for(let q=0;q<Q;q++){
       let best=INF,second=INF,arg=-1;
       for(let h=0;h<30;h++){const v=dp[q*30+h];if(v<best){second=best;best=v;arg=h}else if(v<second)second=v}
       const m=metrics(words[i],K,q);
       for(const g of [{...m,f:m.first},...opt[q]]){
         const f=g.f;let v=f<0||arg!==f?best:second;if(f>=0&&dp[q*30+f]!==INF)v=Math.min(v,dp[q*30+f]+B);
         if(v!==INF){const a=g.q*30+g.last;next[a]=Math.min(next[a],v+g.r*B-g.l)}
       }
     }dp=next;
   }
   const score=Math.min(...dp),R=Math.ceil(score/B),L=R*B-score;return {R,L};
 }
 function checks(){
   let relaxedChecks=0,nativeChecks=0,minChecks=0;
   for(let i=0;i<24;i++){
     const ws=Array.from({length:4},(_,j)=>Array.from({length:1+(i+j*3)%7},(_,k)=>(i*5+j*7+k*k)%29)),K=[2,9,0],v=relaxed(ws,K,5,5);
     for(let r=0;r<=5;r++)for(let l=0;l<=5;l++){A(v[r][l]===bruteRelaxed(ws,K,r,l),"relaxed DP/brute");relaxedChecks++}
     const alternatives=ws.map((w,j)=>[w.map((x,k)=>(x+j+k+1)%29),w.map((x,k)=>k===0?0:x),w.map(x=>(x+7)%29)]);
     const opts=alternatives.map(a=>Array.from({length:K.length},(_,q)=>groups(a,K,q))),all=[];
     function enumerate(j,chosen,e){if(j===ws.length){all.push({...stats(enc(chosen,K)),e});return}for(const w of [ws[j],...alternatives[j]])enumerate(j+1,[...chosen,w],e+Number(w.join(",")!==ws[j].join(",")))}
     enumerate(0,[],0);
     for(let R=0;R<=5;R++){const a=all.filter(s=>s.R<=R).sort((a,b)=>a.e-b.e||b.L-a.L)[0],b=lexical(ws,K,j=>opts[j],R,false);A(a?b&&a.e===b.E&&a.L===b.L:b===null,"lexical DP/brute");nativeChecks++}
     const a=all.sort((a,b)=>a.R-b.R||b.L-a.L)[0],b=minRepeat(ws,K,j=>opts[j]);A(a.R===b.R&&a.L===b.L,"minimum-repeat DP/brute");minChecks++;
   }
   return {relaxedChecks,nativeChecks,minChecks};
 }
 function runDonor(p,di,mode){
   const d=p.donors[di],other=p.donors[1-di],t={name:d.name,start:d.window.start,end:d.window.end,clear:stats(d.words),cipher:d.baseline,normalizedLagTarget:d.normalizedLagTarget};
   if(mode==="relaxed"){
     const x=relaxed(d.words,key,p.os.R,p.os.L);
     return {...t,minimumRelaxed:{repeatOnly:x[p.os.R][0],jointRate:x[p.os.R][d.normalizedLagTarget],jointRaw:x[p.os.R][p.os.L],zeroRepeats:x[0][0],zeroRepeatsRate:x[0][d.normalizedLagTarget]}};
   }
   const context=mode==="context",bank=makeOptions(other.records,key,context),opts=i=>bank.options(d.window.records[i]);
   if(context){
     let slots=0,alternatives=0;for(const r of d.window.records){const a=[...(bank.bank.get(r.context)?.values()??[])].filter(w=>w.join(",")!==r.word.join(","));slots+=Number(a.length>0);alternatives+=a.length}
     return {...t,bankTypes:bank.types,slots,alternatives,minRepeat:minRepeat(d.words,key,opts)};
   }
   return {...t,bankTypes:bank.types,minimum:lexical(d.words,key,opts,p.os.R,true)};
 }
 return {prepare,checks,runDonor,stats,enc,lexical,makeOptions,key};
}
const study=makeStudy();
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const p=study.prepare(paths.map(f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')));const mode=process.argv[2]||'native';const indices=process.argv[3]===undefined?[0,1]:[Number(process.argv[3])];console.log(JSON.stringify({source:p.os,history:p.hist,checks:study.checks(),mode,donors:indices.map(i=>study.runDonor(p,i,mode))},null,2));}
module.exports={paths,...study};
