'use strict';
/** Director #3559, position-conditioned additive increment expectation bound. Read-only CommonJS SFT. */
const fs=require('node:fs');
const path=require('node:path');
const sources=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/external/2013-book-of-law-I.txt",
  "resources/external/2013-book-of-law-II.txt",
  "resources/external/2013-book-of-law-III.txt",
  "resources/external/cicada2012-blake-marriage-gutenberg45315.txt",
  "resources/liber-primus/lp2-ink-annotations.json",
  "resources/liber-primus/lp1-plaintext-reference.txt"
];
function study(files){
 const [corpus,trans,ci,cii,ciii,blake,inkstr,lp1]=files,c=JSON.parse(corpus),ink=JSON.parse(inkstr);
 const rune=new Map(c.runes.map((x,i)=>[x,i])),tokens=c.translit.map((x,i)=>[x,i]).sort((a,b)=>b[0].length-a[0].length);
 const mod=x=>((x%29)+29)%29,sum=a=>a.reduce((s,v)=>s+v,0),zeros=()=>Array.from({length:6},()=>Array(29).fill(0));
 const raw=trans.split("%");raw.splice(50,0,"");const tape=[],offsets=[0],marks=new Set();let pending="";
 for(let p=0;p<58;p++){
  const seq=[];for(const ch of raw[p]){if(rune.has(ch)){const r=rune.get(ch);seq.push(r);tape.push({r,gap:pending,pg:p});pending="";}else if("-.$&§".includes(ch))pending+=ch;}
  if(seq.join(",")!==c.pages[p].indices.join(","))throw Error("Source page mismatch "+p);offsets.push(tape.length);
 }
 for(const p of ink.pages)if(p.page<56)for(const [i,n] of p.large_punctuation||[])if(n===13)marks.add(offsets[p.page]+i);
 function gp(s){const t=[];let gap="";for(const m of s.toUpperCase().replaceAll("V","U").replaceAll("K","C").matchAll(/([A-Z]+)|([^A-Z]+)/g)){if(!m[1]){gap=/[.!?;:]/.test(m[0])?".":"-";continue;}let first=true;for(let i=0;i<m[1].length;){const v=tokens.find(([s])=>m[1].startsWith(s,i));if(v){t.push({r:v[1],gap:first?gap:""});first=false;i+=v[0].length;}else i++;}}return t;}
 // first has priority over final, including 2-rune words. Marks/major punctuation remain excluded from the ordinary strata.
 function hist(t,from=0,to=t.length,markSet=new Set(),carry=false){
  const a=zeros();for(let i=carry?Math.max(1,from):from+1;i<to;i++){
   const s=markSet.has(i)?5:/[.$&§]/.test(t[i].gap)?4:t[i].gap?3:i===1||t[i-1].gap||markSet.has(i-1)?0:i===t.length-1||t[i+1].gap||markSet.has(i+1)?2:1;
   a[s][mod(t[i].r-t[i-1].r)]++;
  }return a;
 }
 const cleanLP=lp1.split(/^### /m).filter(s=>/^(1|3|5|6|9|10|11|12|13|14|15|16|56|57)\n/.test(s)).map(s=>s.split("\n").slice(1).filter(l=>!/^(#|\[|\(|\d)/.test(l)&&!/[0-9]/.test(l)).join("\n")).join("\n");
 const b=blake.slice(blake.indexOf("THE ARGUMENT"),blake.indexOf("*** END OF THIS PROJECT GUTENBERG EBOOK"));
 const known=gp("AN END WITHIN THE DEEP WEB THERE EXISTS A PAGE THAT HASHES TO IT IS THE DUTY OF EUERY PILGRIM TO SEEC OUT THIS PAGE").map(x=>x.r);
 const primes=[];for(let n=2;primes.length<85;n++){let ok=true;for(let j=2;j*j<=n;j++)if(n%j===0){ok=false;break;}if(ok)primes.push((n-1)%29);}
 let used=0;const solved=known.map(x=>x===0?0:mod(x+primes[used++]));if(known.length!==85||solved.join(",")!==c.pages[56].indices.join(","))throw Error("p56 replay");
 const plain56=tape.slice(offsets[56],offsets[57]).map((x,i)=>({...x,r:known[i]}));
 const donors=[["Crowley",gp([ci,cii,ciii].join("\n"))],["Blake",gp(b)],["Editorial LP",gp(cleanLP)],["Authentic p57",tape.slice(offsets[57],offsets[58])],["Authentic p56 plaintext",plain56]];
 const chapterLengths=[729,1145,1729,1903,1021,1433,1680,3008,308];let start=0;const chapters=chapterLengths.map((n,j)=>{const lo=start;start+=n;return [`chapter ${j}`,lo,start];});
 if(start!==12956||offsets[56]!==12956)throw Error("Chapter count");
 const regions=[["train p0–39",0,offsets[40]],["holdout p40–53",offsets[40],offsets[54]],["terminal p54–55",offsets[54],offsets[56]],["all p0–55",0,offsets[56]],...chapters,["solved p56",offsets[56],offsets[57]],["clear p57",offsets[57],offsets[58]]];
 const tests=regions.map(([name,lo,hi])=>{const h=hist(tape,lo,hi,marks);const w=h.slice(0,4).map(sum);return {name,lo,hi,counts:h.map(a=>({n:sum(a),z:a[0]})),w,n:sum(w),z:sum(h.slice(0,4).map(a=>a[0]))};});
 if(tests[3].n!==12781||tests[3].z!==85||sum(tests[3].counts.map(x=>x.z))!==86)throw Error("Original counts");
 // Exact closed-form minimum (one simplex per stratum), as rational histogram counts times region weights.
 function coeff(h){return h.slice(0,4).map(a=>{const n=sum(a);return a.map((_,k)=>n?a[mod(-k)]/n:0);});}
 function evaluate(a,t){
  const independent=a.map((v,s)=>({expected:t.w[s]*Math.min(...v),k:v.indexOf(Math.min(...v))}));
  const common=Array.from({length:29},(_,k)=>sum(t.w.map((w,s)=>w*a[s][k])));
  return {name:t.name,observed:t.z,min:sum(independent.map(x=>x.expected)),independent,commonMin:Math.min(...common),commonK:common.indexOf(Math.min(...common))};
 }
 function pooled(h,t){const w=h[0].map((_,i)=>h[0][i]+h[1][i]+h[2][i]),a=h[3],N=sum(w),M=sum(a),W=sum(t.w.slice(0,3));const costs=Array.from({length:29},(_,k)=>W*w[(29-k)%29]/N+t.w[3]*a[(29-k)%29]/M);return {min:Math.min(...costs),k:costs.indexOf(Math.min(...costs))};}
 const fixed=donors.map(([name,t])=>{const h=hist(t),a=coeff(h);return {name,length:t.length,hist:h,results:tests.map(x=>({...evaluate(a,x),pooled:pooled(h,x)}))};});
 // Simultaneous empirical studentized max band for 4*29 coefficients, reused for every region. No iid tail.
 function rng(seed){let s=seed;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};}
 function boot(t,size,B=3000){
  const chunks=[];for(let i=0;i<t.length;i+=size)chunks.push(hist(t,i,Math.min(i+size,t.length),new Set(),true));
  const point=coeff(hist(t)).flat(),rr=rng(3559+size),draws=[];
  for(let rep=0;rep<B;rep++){const a=zeros();for(let j=0;j<chunks.length;j++){const v=chunks[Math.floor(rr()*chunks.length)];for(let s=0;s<4;s++)for(let d=0;d<29;d++)a[s][d]+=v[s][d];}draws.push(coeff(a).flat());}
  const sd=point.map((v,j)=>Math.sqrt(sum(draws.map(a=>(a[j]-v)**2))/B));
  const max=draws.map(a=>Math.max(...point.map((v,j)=>sd[j]?Math.abs(v-a[j])/sd[j]:0))).sort((a,b)=>a-b);
  const crit=max[Math.ceil(.99*B)-1],lows=point.map((v,j)=>Math.max(0,v-crit*sd[j])),a=Array.from({length:4},(_,s)=>lows.slice(s*29,(s+1)*29));
  return {size,B,chunks:chunks.length,crit,lower:a,results:tests.map(x=>evaluate(a,x))};
 }
 const boots=donors.slice(0,2).map(([name,t])=>({name,results:[128,256,512,1024].map(size=>boot(t,size))}));
 // Construct exact finite-prefix vertex witness with separate deterministic increments per source position; native word separators remain intact.
 const controls=donors.slice(0,2).map(([name,t])=>{
  const p=t.slice(0,12956),h=hist(p),a=coeff(h),ks=a.map(v=>v.indexOf(Math.min(...v)));let key=0;const ciphertext=p.map((x,i)=>{if(i){const s=/[.$&§]/.test(x.gap)?4:x.gap?3:i===1||p[i-1].gap?0:i===p.length-1||p[i+1].gap?2:1;key=mod(key+(ks[s]??0));}return {...x,r:mod(x.r+key),key};});
  if(ciphertext.some((x,i)=>mod(x.r-x.key)!==p[i].r))throw Error("vertex plant inverse");
  const ch=hist(ciphertext),expected=sum(ks.map((k,s)=>h[s][mod(-k)])),actual=sum(ch.slice(0,4).map(a=>a[0]));if(expected!==actual)throw Error("vertex plant equality count");
  return {name,ks,expected,actual,n:sum(ch.slice(0,4).map(sum)),roundTrip:p.length};
 });
 return {strata:["first (priority over final)","interior","final","across ordinary divider","other punctuation","13-dot"],tests,fixed,boots,controls,authenticP56:{runes:85,replay:true}};
}
console.log(JSON.stringify(study(sources.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));
