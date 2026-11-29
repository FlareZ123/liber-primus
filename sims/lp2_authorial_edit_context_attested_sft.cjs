// Agent15: real, context-attested, length-preserving word substitutions under actual p56 F-hold cipher.
const fs=require('node:fs'),path=require('node:path');
function experiment(raw,windowIndex=0,separate=true,weights=[100000,1,1],witness=false){
const [wr,wl,we,wz=0]=weights,g=JSON.parse(raw[0]),tok=new Map(g.translit.map((t,i)=>[t,i]));tok.set("ING",21);tok.set("IO",27);const mod=x=>(x%29+29)%29;const orig=g.pages.filter(p=>p.page<=55).flatMap(p=>p.indices),N=orig.length,Fmax=orig.filter(x=>x===0).length;
function enc(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");const a=[];while(w){for(let n=Math.min(3,w.length);n>0;n--){const x=tok.get(w.slice(0,n));if(x!==undefined){a.push(x);w=w.slice(n);break}if(n===1)throw Error(w)}}return a}
const starts=[/\|Almustafa, the\{7\}/i,/^First Citizen:/,/There is one mind common to all individual men/i];
function words(s,re){let i=re?s.search(re):0;if(i<0)throw Error("start");const e=s.indexOf("*** END",i);s=s.slice(i,e<0?undefined:e).replace(/\{\d+\}/g,"");let last=0;return Array.from(s.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g),m=>{const x=m[0].replace(/['’]/g,"").toUpperCase();const sep=s.slice(last,m.index);last=m.index+m[0].length;const gp=enc(x);return {word:x,gp,f:gp.filter(x=>x===0).length,br:/[.!?;:]|\n\s*\n/.test(sep)}})}
const all=raw.slice(1).map((s,i)=>words(s,starts[i]));const contextKey=(a,i)=>i>0&&i<a.length-1&&!a[i].br&&!a[i+1].br?a[i-1].word+"|"+a[i+1].word:null;
const d=Math.floor(windowIndex/3),map=new Map();for(let k=0;k<all.length;k++){if(k===d)continue;const a=all[k];for(let i=1;i<a.length-1;i++){const key=contextKey(a,i);if(!key)continue;if(!map.has(key))map.set(key,new Map());const w=a[i];map.get(key).set(w.gp.join(),w)}}let left=0,right=0,sum=0,count=0;const a=all[d];for(;right<a.length;right++){sum+=a[right].gp.length;while(sum>N)sum-=a[left++].gp.length;if(sum===N){if(count++===windowIndex%3)break;sum=0;left=right+1}}
if(sum!==N)throw Error("window");const chosen=a.slice(left,right+1);
const primes=[];for(let n=2;primes.length<N;n++){let yes=true;for(const p of primes){if(p*p>n)break;if(n%p===0){yes=false;break}}if(yes)primes.push(n)}
const shift=primes.map(p=>mod(p-1));
function stat(w,phase){const p=w.gp,c=new Int8Array(p.length);let r=0,l=0,z=0;for(let i=0;i<p.length;i++){const x=p[i]===0?0:mod(p[i]+shift[phase++]);c[i]=x;z+=Number(x===0);if(i&&x===c[i-1])r++;if(i>=5&&x===c[i-5])l++}return {first:c[0],last:c.at(-1),r,l,z}}
const frames=chosen.map((w,j)=>{const key=contextKey(a,left+j);return {len:w.gp.length,candidates:[w,...Array.from((map.get(key)||new Map()).values()).filter(v=>v.gp.length===w.gp.length&&v.gp.join()!==w.gp.join())]}});
const Q=30,D=separate?3:1,S=(Fmax+1)*Q*D,INF=1e15;
function idx(f,c,cd){return (f*D+cd)*Q+c}
function init(){const z=new Float64Array(S);z.fill(INF);z[idx(0,29,0)]=0;return z}
function step(old,frame,off,back){
 const next=new Float64Array(S);next.fill(INF);const hi=Math.min(off,Fmax),{len,candidates}=frame;
 for(let f=0;f<=hi;f++){
 const best=new Float64Array(D).fill(INF),second=new Float64Array(D).fill(INF),bc=new Int8Array(D),sc=new Int8Array(D);
 for(let cd=0;cd<D;cd++){const st=idx(f,0,cd);for(let x=0;x<Q;x++){const v=old[st+x];if(v<best[cd]){second[cd]=best[cd];sc[cd]=bc[cd];best[cd]=v;bc[cd]=x}else if(v<second[cd]){second[cd]=v;sc[cd]=x}}}
 if(best.every(v=>v===INF))continue;
 for(let j=0;j<candidates.length;j++){const w=candidates[j],nf=f+w.f;if(nf>Fmax)continue;const isEdit=j!==0;const {first,last,r,l,z}=stat(w,off-f),cost=wr*r-wl*l+(isEdit?we:0)+wz*z;
 for(let cd=0;cd<D;cd++){if(best[cd]===INF||(isEdit&&separate&&cd!==0))continue;const nc=isEdit&&separate?2:Math.max(0,cd-1),out=idx(nf,last,nc);
 let v=best[cd],prevC=bc[cd];if(prevC===first){if(v+wr<=second[cd])v+=wr;else{v=second[cd];prevC=sc[cd]}}
 if(v===INF)continue;v+=cost;if(v<next[out]){next[out]=v;if(back)back[out]=idx(f,prevC,cd)*(1<<16)+j+1}
 }
 }
 }
 return next;
}
let off=0,dp=init();const block=64,checkpoints=[],offsets=[];for(let i=0;i<frames.length;i++){if(witness&&i%block===0){checkpoints.push(dp);offsets.push(off)}dp=step(dp,frames[i],off,null);off+=frames[i].len}
let best=INF,end=-1;for(let i=0;i<S;i++)if(dp[i]<best){best=dp[i];end=i}if(end<0)throw Error("no witness");
let selected=null,actual=null;if(witness){const choices=new Int32Array(frames.length);for(let b=checkpoints.length-1;b>=0;b--){let o=offsets[b],z=checkpoints[b];const local=[];const endi=Math.min(frames.length,(b+1)*block);for(let i=b*block;i<endi;i++){const ptr=new Float64Array(S);z=step(z,frames[i],o,ptr);local.push(ptr);o+=frames[i].len}
 for(let i=endi-1;i>=b*block;i--){const ptr=local[i-b*block][end];if(!ptr)throw Error("missing backpointer");choices[i]=(ptr%(1<<16))-1;end=Math.floor(ptr/(1<<16))}}
 const edits=[];let phase=0,r=0,l=0,f=0,prev=-1,czeros=0;for(let i=0;i<frames.length;i++){const j=choices[i],w=frames[i].candidates[j];if(j)edits.push({i,original:chosen[i].word,replacement:w.word,context:[a[left+i-1]?.word,a[left+i+1]?.word]});const s=stat(w,phase);r+=s.r+Number(prev===s.first);l+=s.l;f+=w.f;for(const x of w.gp){const c=x===0?0:mod(x+shift[phase++]);if(c===0)czeros++}prev=s.last}
 if(r*wr-l*wl+edits.length*we+czeros*wz!==best)throw Error("objective replay");if(f>Fmax)throw Error("F budget");if(separate&&edits.some((e,i)=>i&&e.i-edits[i-1].i<3))throw Error("separation");actual={r,l,f,czeros,edits:edits.length,first20:edits.slice(0,20)};selected=Array.from(choices);
}
const slots=frames.reduce((s,f)=>s+Math.max(0,f.len-5),0),targetLag=Math.ceil(104*slots/2105);
return {windowIndex,range:[left,right+1],groups:frames.length,sourceAlternatives:frames.reduce((s,f)=>s+f.candidates.length-1,0),modifiable:frames.filter(f=>f.candidates.length>1).length,Fmax,separate,weights,best,slots,targetLag,minRepeat:wr>wl*slots+we*frames.length+wz*N?Math.ceil((best-we*frames.length-wz*N)/wr):null,minZeros:wz>wr*N+wl*slots+we*frames.length?Math.ceil((best-wr*N-we*frames.length)/wz):null,actual,selected}
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/external/2013-book-of-law-I.txt",
  "resources/external/2013-book-of-law-II.txt",
  "resources/external/2013-book-of-law-III.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt",
  "resources/external/kybalion-gitenberg-14209.txt"
];
if(require.main===module){const raw=paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'));console.log(JSON.stringify(experiment(raw,Number(process.argv[2]||0),process.argv[3]!=='relax',process.argv[5]==='zeros'?[1,0,0,100000]:[100000,1,1],process.argv[4]==='witness'),null,2));}
module.exports={experiment,paths};
