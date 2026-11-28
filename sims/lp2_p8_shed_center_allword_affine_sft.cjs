'use strict';
const fs=require('node:fs');
const path=require('node:path');
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/lp2-transcription.txt",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt"
];
function run(inputs){
 const assert=(b,msg="assertion failed")=>{if(!b)throw Error(msg)};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),mod=x=>((x%29)+29)%29;
 const gp=JSON.parse(inputs[0]),rm=new Map(gp.runes.map((r,i)=>[r,i]));
 const words=s=>s.split(/[-.&$§]/u).map(w=>[...w].filter(r=>rm.has(r)).map(r=>rm.get(r))).filter(w=>w.length);
 const parts=inputs[1].split('%'),p8=words(parts[8]),p9=words(parts[9]);
 assert(p8.length===51&&p8.at(-1).length===1&&p9[0].length===5);
 const whole=p8.slice(2,-1).concat([p8.at(-1).concat(p9[0])]);
 assert(whole.length===49&&eq(whole.flat(),gp.pages[8].indices.slice(12).concat(gp.pages[9].indices.slice(0,5))));
 const center=w=>w.length%2?[w[(w.length-1)/2]]:[w[w.length/2-1],w[w.length/2]];
 const cs=whole.map(center),flat=cs.flat();
 assert(flat.length===78&&eq(cs.slice(0,8),[[9],[28,14],[4],[21],[10,16],[0],[20,9],[3,19]]));
 const inv=Array.from({length:29},(_,a)=>Array.from({length:29},(_,b)=>b).find(b=>mod(a*b)===1)||0);
 function pairs(c){let k=0;const out=[];for(const w of c){if(w.length===2)out.push([k,mod(w[1]-w[0])]);k+=w.length}return out}
 function scan(tape,c){
  const ps=pairs(c),n=c.flat().length,windows=Math.max(0,tape.length-n+1);
  let affineHits=0,additiveHits=0,best=0,near=null;const hits=[];
  for(let s=0;s<windows;s++){
   const h=new Uint8Array(29);let z=0;
   for(const [k,d] of ps){const v=mod(tape[s+k+1]-tape[s+k]);if(!d){if(!v)z++}else if(v)h[mod(d*inv[v])]++}
   for(let a=1;a<29;a++){const m=h[a]+z;if(m===ps.length){affineHits++;if(a===1)additiveHits++;hits.push({offset:s,a})}if(m>best){best=m;near={offset:s,a}}}
  }
  return {windows,affineHits,additiveHits,best,near,hits};
 }
 const tokens=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 function nativeWords(s){
  const start=/\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*/i.exec(s),end=/\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*/i.exec(s);
  return (s.slice(start?start.index+start[0].length:0,end?end.index:s.length).toUpperCase().match(/[A-Z]+/g)||[]).map(raw=>{
   const w=raw.replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S'),out=[];
   for(let j=0;j<w.length;){const v=w.startsWith('ING',j)?{t:'ING',i:21}:w.startsWith('IO',j)?{t:'IO',i:27}:tokens.find(x=>w.startsWith(x.t,j));assert(v,w);out.push(v.i);j+=v.t.length}return out;
  });
 }
 const native=JSON.parse(inputs[2]).sections.map(s=>({name:s.name,words:(s.source_text.match(/[\u16a0-\u16ff]+/gu)||[]).map(w=>[...w].filter(r=>rm.has(r)).map(r=>rm.get(r))).filter(w=>w.length)}));
 const donors=[...native,...inputs.slice(3).map((s,i)=>({name:["Gibran","Shakespeare","Emerson"][i],words:nativeWords(s)}))];
 const orig=donors.map(d=>({name:d.name,...scan(d.words.flat(),cs)}));
 const vocab=new Map();for(const d of donors)for(const w of d.words){const k=w.join(',');vocab.set(k,w)}
 const counts=new Map();for(const w of vocab.values()){const c=center(w),key=w.length+':'+(c.length===2?mod(c[1]-c[0]):'*');counts.set(key,(counts.get(key)||0)+1)}
 const lex=Array.from({length:28},(_,k)=>{const a=k+1,options=whole.map((w,i)=>counts.get(w.length+':'+(cs[i].length===2?mod((cs[i][1]-cs[i][0])*inv[a]):'*'))||0);return{a,zero:options.flatMap((n,i)=>n?[]:[i]),min:Math.min(...options),log2:options.reduce((t,n)=>t+Math.log2(n||1),0)}});
 const control=[];for(const a of [1,2,28]){
  const tape=donors.at(-1).words.flat().slice(0,512),offset=123,p=tape.slice(offset,offset+78);let j=0;
  const key=cs.map((_,i)=>mod(i*i+3*i+7)),enc=cs.map((c,i)=>c.map(()=>mod(a*p[j++]+key[i])));
  const result=scan(tape,enc);assert(result.hits.some(h=>h.offset===offset&&h.a===a));
  let q=0;const recovered=enc.flatMap((w,i)=>{const b=mod(w[0]-a*p[q]);assert(b===key[i]);q+=w.length;return w.map(x=>mod(inv[a]*(x-b)))});
  assert(eq(recovered,p));control.push({a,offset,matchingHypotheses:result.affineHits,exactRecovered:recovered.length});
 }
 // Smoothed native bigram maximum over every possible offset, with path reconstruction.
 const train=native.map(d=>d.words.flat()),freq=Array(29).fill(.5),bi=Array.from({length:29},()=>Array(29).fill(0)),sum=a=>a.reduce((s,x)=>s+x,0);
 for(const t of train)for(let i=0;i<t.length;i++){freq[t[i]]++;if(i)bi[t[i-1]][t[i]]++}
 const u=freq.map(x=>x/sum(freq)),lu=u.map(x=>Math.log(29*x)),lb=bi.map(row=>row.map((x,j)=>Math.log(29*(x+12*u[j])/(sum(row)+12))));
 const score=t=>t.reduce((s,x,i)=>s+(i?lb[t[i-1]][x]:lu[x]),0)/t.length;
 function optimum(c){
  let best={score:-Infinity};
  for(let a=1;a<29;a++){
   let states=[{score:0,path:[]}];
   for(const w of c){
    const delta=w.length===2?mod((w[1]-w[0])*inv[a]):0,next=[];
    for(let x=0;x<29;x++){
     const p=w.length===2?[x,mod(x+delta)]:[x],inner=p.length===2?lb[p[0]][p[1]]:0;
     let b={score:-Infinity};
     for(const old of states){const s=old.score+(old.path.length?lb[old.path.at(-1)][x]:lu[x])+inner;if(s>b.score)b={score:s,path:old.path.concat(p)}}
     next.push(b);
    }states=next;
   }
   for(const state of states)if(state.score>best.score)best={...state,a};
  }
  best.score/=c.flat().length;
  assert(Math.abs(best.score-score(best.path))<1e-10);
  let k=0;for(const w of c){const b=mod(w[0]-best.a*best.path[k]);for(const x of w)assert(x===mod(best.a*best.path[k++]+b))}
  return best;
 }
 const opt=optimum(cs),cal=[];
 for(const d of donors.slice(-3)){
  const p=d.words.flat().slice(123,201);let j=0;const enc=cs.map((w,i)=>w.map(()=>mod(2*p[j++]+i*i+7)));
  const b=optimum(enc);assert(b.score>=score(p)-1e-10);cal.push({name:d.name,trueScore:score(p),optimizedScore:b.score,exact:b.path.filter((x,i)=>x===p[i]).length});
 }
 return {source:{wordLengths:whole.map(w=>w.length),centerRunes:flat,pairs:pairs(cs)},orig,totalWindows:orig.reduce((s,x)=>s+x.windows,0),lexicon:{uniqueWords:vocab.size,feasibleSlopes:lex.filter(x=>!x.zero.length),all:lex},control,language:{original:{...opt,translit:opt.path.map(x=>gp.translit[x]).join(' ')},cal}};
}
const inputs=paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'));
console.log(JSON.stringify(run(inputs),null,2));
