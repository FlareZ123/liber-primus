// Agent15 #3578; fixed native cipher and relaxed edit-cover certificate.
const fs=require('node:fs');
const path=require('node:path');
function experiment(raw){
const g=JSON.parse(raw[0]),I=new Map(g.runes.map((x,i)=>[x,i])),mod=x=>(x%29+29)%29;
const gs=raw[1].slice(raw[1].indexOf("\n\n")+2).split(/\s*\$\s*/u).filter(x=>[...x].some(c=>I.has(c))).map(x=>x.replace(/[\/%\s]+/gu,"").split(/[-.&§]+/u).map(t=>[...t].filter(c=>I.has(c)).map(c=>I.get(c))).filter(w=>w.length));
const orig=gs.slice(7,16).flat(),tape=g.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
if(orig.flat().join()!==tape.join())throw Error("original mismatch");
const tokens=new Map(g.translit.map((t,i)=>[t,i]));tokens.set("ING",21);tokens.set("IO",27);
const normalize=w=>w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");
function adapt(w){w=normalize(w);const p=[];while(w.length){let found=false;for(let n=Math.min(3,w.length);n>0;n--){let x=tokens.get(w.slice(0,n));if(x!==undefined){p.push(x);w=w.slice(n);found=true;break}}if(!found)throw Error(w)}return p}
function variants(w){const out=[];function rec(s,p){if(!s){out.push(p);return}for(const [t,v] of tokens)if(s.startsWith(t))rec(s.slice(t.length),[...p,v])}rec(normalize(w),[]);return [...new Map(out.map(a=>[a.join(),a])).values()]}
function encode(words,pad){let k=0;return words.map(w=>w.map(x=>x===0?0:mod(x+pad(k++))))}
function metrics(words){let n=0,inside=0,seam=0,lag=0,slots=0;for(let i=0;i<words.length;i++){const w=words[i];n+=w.length;if(i&&words[i-1].at(-1)===w[0])seam++;for(let j=1;j<w.length;j++){if(w[j]===w[j-1])inside++;if(j>=5){slots++;if(w[j]===w[j-5])lag++}}}return {n,words:words.length,inside,seam,repeats:inside+seam,lag,slots}}
function capacities(words){return words.map((w,i)=>{let a=0,l=0;for(let j=1;j<w.length;j++){a+=Number(w[j]===w[j-1]);if(j>=5)l+=Number(w[j]!==w[j-5])}return [a,Number(i>0&&words[i-1].at(-1)===w[0]),l]})}
function bound(caps,R,L){R=Math.max(0,R);L=Math.max(0,L);const stride=L+1,sz=(R+1)*stride*2,inf=32767;let old=new Int16Array(sz),next=new Int16Array(sz);old.fill(inf);old[0]=0;for(const [within,seam,lag] of caps){next.fill(inf);for(let r=0;r<=R;r++)for(let l=0;l<=L;l++)for(let prev=0;prev<2;prev++){const v=old[(r*stride+l)*2+prev];if(v===inf)continue;for(let b=0;b<2;b++){const nr=Math.min(R,r+b*within+((b||prev)?seam:0)),nl=Math.min(L,l+b*lag),k=(nr*stride+nl)*2+b;if(v+b<next[k])next[k]=v+b}}[old,next]=[next,old]}return Math.min(old[sz-1],old[sz-2]);}
const tiny=[[1,0,2],[0,1,1],[2,1,0],[1,0,3],[0,1,1]];for(let R=0;R<=7;R++)for(let L=0;L<=7;L++){let best=32767;for(let m=0;m<32;m++){let r=0,l=0,c=0,p=0;for(let i=0;i<5;i++){const b=(m>>i)&1;const [a,s,t]=tiny[i];r+=a*b+((b||p)?s:0);l+=b*t;c+=b;p=b}if(r>=R&&l>=L)best=Math.min(best,c)}if(bound(tiny,R,L)!==best)throw Error("DP check")}
const native=JSON.parse(raw[2]).sections;const welcome=[...native.find(s=>s.name==="0_welcome").source_text].filter(x=>I.has(x)).map(x=>I.get(x));let o=0;const W=gs[1].map(w=>{const a=welcome.slice(o,o+w.length);o+=w.length;return a});
const KW=[23,10,1,10,9,10,16,26];const wp=i=>KW[i%8];const cipher=encode(W,wp);if(cipher.flat().join()!==gs[1].flat().join())throw Error("WELCOME replay");
const koan=gs[3].map(w=>w.map(x=>mod(2-x)));if(koan.map(w=>w.map(x=>mod(2-x))).flat().join()!==gs[3].flat().join())throw Error("KOAN replay");
const p56native=native.find(s=>s.name.includes("an_end"));const primes=[];for(let n=2;primes.length<tape.length;n++){let prime=true;for(const p of primes){if(p*p>n)break;if(n%p===0){prime=false;break}}if(prime)primes.push(n)}
const p56=gs[16].flat();const p56s=native.map(s=>({name:s.name,t:[...s.source_text].filter(x=>I.has(x)).map(x=>I.get(x))})).find(s=>s.t.length===85&&encode([s.t],i=>primes[i]-1).flat().join()===p56.join());if(!p56s)throw Error("p56 replay");
const actual=metrics(cipher);const quote=raw[6].match(/For every thing that lives is Holy\./i)[0];const qwords=quote.match(/[A-Za-z]+/g);const oldWords="FOR ALL THAT LIVES IS HOLY".split(" ").map(adapt);const at=W.findIndex((_,i)=>oldWords.every((w,j)=>W[i+j]?.join()===w.join()));if(at<0)throw Error("quote anchor");const wis=W.findIndex(w=>w.join()===adapt("WIDSOM").join());if(wis<0)throw Error("WIDSOM");
let qs=[[]];for(const w of qwords)qs=qs.flatMap(a=>variants(w).map(b=>[...a,b]));const sums=a=>a.flat().reduce((s,x)=>s+g.prime[x],0);const qResults=qs.map(q=>{const c=encode([...W.slice(0,at),...q,...W.slice(at+6)],wp);return {sum:sums(q),lens:q.map(x=>x.length),greedy:q.flat().join()===qwords.map(adapt).flat().join(),full:metrics(c),local:metrics(c.slice(at,at+q.length))}});
const oldTypo=W.map((w,i)=>i===wis?adapt("WISDOM"):w);const target=metrics(orig);const donors=[["Gibran",raw[3],/\|Almustafa, the\{7\}/i],["Shakespeare",raw[4],/^First Citizen:/],["Emerson",raw[5],/There is one mind common to all individual men/i]];const results=[];
for(const [name,s,re] of donors){const idx=s.search(re);if(idx<0)throw Error(name);const end=s.indexOf("*** END",idx);const words=s.slice(idx,end<0?undefined:end).replace(/\{\d+\}/g,"").match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g).map(w=>adapt(w.replace(/['’]/g,"")));let total=0,left=0,count=0;for(let right=0;right<words.length&&count<3;right++){total+=words[right].length;while(total>target.n&&left<=right)total-=words[left++].length;if(total!==target.n)continue;const C=encode(words.slice(left,right+1),i=>primes[i]-1),m=metrics(C),cap=capacities(C),R=Math.max(0,m.repeats-target.repeats),L=Math.max(0,Math.ceil(target.lag*m.slots/target.slots)-m.lag);results.push({name,range:[left,right+1],metrics:m,repeatRemoval:R,lagGain:L,minRepeatOnly:bound(cap,R,0),minJoint:bound(cap,R,L)});count++;total=0;left=right+1}}
return {target,controls:{welcome:cipher.flat().length,koan:koan.flat().length,p56:p56s.name,p56Runes:85,dpBruteCases:64},historical:{actual,quoteActualLocal:metrics(cipher.slice(at,at+6)),actualSum:sums(oldWords),quoteVariants:qResults,typoCounterfactual:metrics(encode(oldTypo,wp))},results}
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/transcriptions/liber_primus_master.txt",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/historical/cicada2012-song-is-your-own-path.asc"
];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'))),null,2));
