'use strict';
/** Agent49: length-selected complete-word partial-key beam recovery of cumulative plaintext-prime additive charts. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt","resources/control/shakespeare_first300k.txt","resources/external/2013-book-of-law-I.txt","resources/external/relikd-solved-gp29-native-v1.json"];
const run=function run(raw,width=10000,mode="word",prior=1,targets="plants",fitFraction=.7,seed=0x49b333,u=1,anchor="longest",permutation=false){
 const check=(v,m)=>{if(!v)throw Error(m)},mod=x=>(x%29+29)%29;
 const gp=JSON.parse(raw[0]),idx=new Map(gp.runes.map((r,i)=>[r,i])),tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 const g=gp.prime.map(x=>x%29),inv=Array.from({length:29},(_,i)=>i).find(x=>x*u%29===1);
 check(inv!==undefined&&width>0&&fitFraction>0&&fitFraction<1,"options");
 const sym=Array.from({length:30},(_,i)=>String.fromCharCode(i)),empty=sym[29].repeat(29);
 function encodeWord(s){s=s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){a.push(21);i+=3;}else if(s.startsWith("IO",i)){a.push(27);i+=2;}else{const z=tok.find(x=>s.startsWith(x.s,i));check(z,"token "+s);a.push(z.i);i+=z.s.length;}}return a;}
 function words(s){return (s.match(/[A-Za-z]+/g)||[]).map(encodeWord);}
 const sources=raw.slice(3,7).map(words),native=JSON.parse(raw[7]).sections.map(s=>(s.source_text.match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>idx.get(x))));
 const original=(raw[1].split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>idx.get(x)));
 const c=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),flat=original.flat();check(c.length===12956&&original.length===2896&&flat.every((x,i)=>x===c[i]),"original tape");
 const cuts=[0,729,1874,3612,5506,6527,7960,9640,12648,12956],chapters=Array.from({length:9},()=>[]);let pos=0,ci=0;
 for(const w of original){while(pos>=cuts[ci+1])ci++;check(pos+w.length<=cuts[ci+1],"chapter boundary splits word");chapters[ci].push(w);pos+=w.length;}
 // Dictionary is a set of native rune words. Include the two nontraining
 // donors as lexical types only, never their ordered sequences or counts.
 const lex=new Map();
 function add(w,f=1){if(!w.length)return;const k=w.join(",");lex.set(k,Math.max(lex.get(k)||0,f));}
 for(const line of raw[2].split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+(\d+)$/);if(m)add(encodeWord(m[1]),+m[2]);}
 for(const seq of [...sources,...native])for(const w of seq)add(w);
 const roots=new Map();
 function node(){return {edge:new Int32Array(29).fill(-1),children:[],freq:0};}
 const nodes=[node()];
 for(const [k,f] of lex){const w=k.split(",").map(Number);if(!roots.has(w.length)){roots.set(w.length,nodes.length);nodes.push(node());}let j=roots.get(w.length);for(const x of w){let z=nodes[j].edge[x];if(z<0){z=nodes.length;nodes[j].edge[x]=z;nodes[j].children.push(x);nodes.push(node());}j=z;}nodes[j].freq=f;}
 const totalLex=[...lex.values()].reduce((a,b)=>a+b,0);
 // 5-gram interpolated rune model, no word order from held-out donors.
 // Train Gibran and Emerson only plus solved native sections.
 const counts=[null,new Uint32Array(29),new Uint32Array(29**2),new Uint32Array(29**3),new Uint32Array(29**4),new Map()];
 const train=[sources[0].flat(),sources[1].flat(),...native.map(x=>x.flat())];
 let ntrain=0;for(const a of train){ntrain+=a.length;for(let i=0;i<a.length;i++){let k=0,m=1;for(let n=1;n<=5&&n<=i+1;n++){k+=a[i-n+1]*m;m*=29;if(n===5)counts[n].set(k,(counts[n].get(k)||0)+1);else counts[n][k]++;}}}
 const prob=[null,new Float64Array(29)];
 for(let p=0;p<29;p++)prob[1][p]=(counts[1][p]+.5)/(ntrain+14.5);
 for(let n=2;n<=4;n++){const size=29**n,pow=29**(n-1),lower=29**(n-2),a=new Float32Array(size);for(let k=0;k<size;k++){const h=Math.floor(k/29),x=k%pow;a[k]=(counts[n][k]+4*prob[n-1][x])/(counts[n-1][h]+4);}prob[n]=a;}
 const logs=[null,...prob.slice(1).map(a=>Float32Array.from(a,Math.log))];
 const pow4=29**4,pow3=29**3,log5=new Map();
 function lp(ctx,p,i){if(i<4){const n=i+1;return logs[n][ctx*29+p];}let a=log5.get(ctx);if(!a){a=new Float32Array(29);const denom=counts[4][ctx]+4;for(let x=0;x<29;x++)a[x]=Math.log(((counts[5].get(ctx*29+x)||0)+4*prob[4][(ctx%pow3)*29+x])/denom);log5.set(ctx,a);}return a[p];}
 function score(a){let ctx=0,s=0;for(let i=0;i<a.length;i++){s+=lp(ctx,a[i],i);ctx=(ctx*29+a[i])%pow4;}return s;}
 function rng(v){return()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return v>>>0;};}
 const rand=rng(seed),all=Array.from({length:29},(_,i)=>i);
 function encrypt(p,k){let s=0;return p.map(x=>{const z=mod(u*x+k[s]);s=mod(s+g[x]);return z;});}
 function decrypt(cipher,k){let s=0;const p=[];for(const z of cipher){const d=k.charCodeAt(s);if(d===29)break;const x=mod(inv*(z-d));p.push(x);s=mod(s+g[x]);}return p;}
 function topHeap(limit){const h=[];return {h,add(rank,make){if(h.length===limit&&rank<=h[0].rank)return;const x=make();if(h.length<limit){let i=h.length;h.push(x);while(i){const p=(i-1)>>1;if(h[p].rank<=x.rank)break;h[i]=h[p];i=p;}h[i]=x;}else{let i=0;while(true){let k=i*2+1;if(k>=h.length)break;if(k+1<h.length&&h[k+1].rank<h[k].rank)k++;if(h[k].rank>=x.rank)break;h[i]=h[k];i=k;}h[i]=x;}}};}
 function solve(fullCipher,fullLens,fullTruth=null,fullKey=null){
  check(mode==="word","complete-word mode");
  let start=0,wi=0,off=0,bestLen=-1;
  for(let j=0;j<fullLens.length;j++){
   if(anchor==="longest"&&off<=Math.floor(fullCipher.length*.25)&&fullLens[j]>bestLen){bestLen=fullLens[j];start=off;wi=j;}
   off+=fullLens[j];
  }
  const cipher=fullCipher.slice(start),lens=fullLens.slice(wi),truth=fullTruth?fullTruth.slice(start):null;
  let key=fullKey;
  if(fullTruth){const shift=fullTruth.slice(0,start).reduce((n,x)=>(n+g[x])%29,0);key=fullKey.map((_,i)=>fullKey[(i+shift)%29]);check(encrypt(truth,key).every((x,i)=>x===cipher[i]),"gauge rotation");}
  const target=Math.floor(cipher.length*fitFraction);
  let fit=0,nwords=0;while(nwords<lens.length&&fit+lens[nwords]<=target)fit+=lens[nwords++];
  check(fit>0&&lens.reduce((n,x)=>n+x,0)===cipher.length,"word alignment");
  let beam=[{key:empty,state:0,ctx:0,log:0,rank:0,known:0}],truthKey=empty,truthState=0,lost=null,trace=[],branches=0,stop=null,processed=0;
  for(let word=0;word<nwords;word++){
   const n=lens[word],root=roots.get(n),heap=topHeap(width);
   if(root===undefined){stop="missing-length";break;}
   function extend(a,node,j){
    if(j===n){
     if(!nodes[node].freq)return;
     const lg=a.log+.25*Math.log(nodes[node].freq/totalLex),rank=lg-prior*a.known*Math.log(29);
     heap.add(rank,()=>({...a,log:lg,rank}));return;
    }
    const v=nodes[node],d=a.key.charCodeAt(a.state),unknown=d===29,ps=unknown?v.children:[mod(inv*(cipher[processed+j]-d))];
    for(const p of ps){const next=v.edge[p];if(next<0)continue;branches++;
     const shift=mod(cipher[processed+j]-u*p);if(unknown&&permutation&&a.key.includes(sym[shift]))continue;
     const knew=a.known+Number(unknown),lg=a.log+lp(a.ctx,p,processed+j);
     extend({key:unknown?a.key.slice(0,a.state)+sym[shift]+a.key.slice(a.state+1):a.key,state:mod(a.state+g[p]),ctx:(a.ctx*29+p)%pow4,log:lg,known:knew},next,j+1);
    }
   }
   for(const a of beam)extend(a,root,0);
   if(!heap.h.length){stop="empty word "+word+" at "+processed;break;}
   beam=heap.h;
   if(truth&&lost===null){for(let j=0;j<n;j++){const x=truth[processed+j],d=key[truthState];truthKey=truthKey.slice(0,truthState)+sym[d]+truthKey.slice(truthState+1);truthState=mod(truthState+g[x]);}if(!beam.some(a=>a.key===truthKey))lost=processed+n-1;}
   processed+=n;
   if(word%5===0||word===nwords-1){const b=beam.reduce((x,y)=>x.rank>y.rank?x:y);trace.push({word,i:processed,beam:beam.length,known:b.known,rank:b.rank,truthAlive:truth?lost===null:null});}
  }
  beam.sort((a,b)=>b.rank-a.rank);const best=beam[0],p=decrypt(cipher,best.key),k=Array.from(best.key,x=>x.charCodeAt(0));
  const replay=encrypt(p,k);check(replay.every((x,i)=>x===cipher[i]),"replay");
  const known=best.known,held=processed===fit?p.slice(fit):[],matches=truth?p.reduce((n,x,i)=>n+Number(x===truth[i]),0):null,heldMatches=truth?held.reduce((n,x,i)=>n+Number(x===truth[fit+i]),0):null;
  return {anchor,start,initialWordLength:lens[0],fit,processed,total:cipher.length,beamWidth:width,mode,prior,branches,stop,truthLostAt:lost,known,key:k,decoded:p.length,matches,held:held.length,heldMatches,truthKeyMatches:key?k.reduce((n,x,i)=>n+Number(x===key[i]),0):null,fitMean:processed?score(p.slice(0,processed))/processed:null,heldMean:held.length?(score(p)-score(p.slice(0,fit)))/held.length:null,truthFitMean:truth?score(truth.slice(0,fit))/fit:null,truthHeldMean:truth?(score(truth)-score(truth.slice(0,fit)))/(truth.length-fit):null,preview:p.slice(0,120).map(x=>gp.translit[x]).join(" "),heldPreview:held.slice(0,120).map(x=>gp.translit[x]).join(" "),trace};
 }
 const plans=[];for(const [i,start] of [[2,1000],[3,200]]){const a=[];let n=0,j=start;while(n<308&&j<sources[i].length){a.push(sources[i][j]);n+=sources[i][j++].length;}const p=a.flat(),key=permutation?all.slice():all.map(()=>rand()%29);if(permutation)for(let j=28;j>0;j--){const i=rand()%(j+1);[key[i],key[j]]=[key[j],key[i]];}plans.push({source:i===2?"Shakespeare":"Crowley I",p,key,cipher:encrypt(p,key),lens:a.map(w=>w.length)});}
 const result={width,mode,prior,u,anchor,permutation,fitFraction,seed,ntrain,lexicon:lex.size,trieNodes:nodes.length,plants:[],original:[]};
 if(targets==="plants"||targets==="all")for(const a of plans){const r=solve(a.cipher,a.lens,a.p,a.key);result.plants.push({source:a.source,...r});}
 if(targets!=="plants"){const cs=targets==="all"?[0,8]:targets.split(",").map(Number);for(const j of cs){const ws=chapters[j],r=solve(ws.flat(),ws.map(w=>w.length));result.original.push({chapter:j,...r});}}
 return result;
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8')),Number(process.argv[2]||10000),process.argv[3]||"word",Number(process.argv[4]||1),process.argv[5]||"plants",Number(process.argv[6]||.7),Number(process.argv[7]||0x49b333),Number(process.argv[8]||1),process.argv[9]||"longest",process.argv[10]==="permutation"),null,2));}
