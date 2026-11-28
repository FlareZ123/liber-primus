'use strict';
// Weighted boundary-free two-stream lexical receiver. Frozen #3528 model, #3536 p8/p40 first-black-body overlap. Batches 0..5 controls, 6 prefix, 7 final-third holdout, 8 full fixed-model attempt.
const fs=require('node:fs');
const path=require('node:path');
function experiment(read, batch=0){
 const base="resources/liber-primus/",ctrl="resources/control/",Q=29,Q2=841,Q3=24389,Q4=707281;
 const C=JSON.parse(read(base+"lp2-corpus.json")),tokens=[{tok:"ING",i:21},{tok:"IO",i:27},...C.translit.map((tok,i)=>({tok,i}))].sort((a,b)=>b.tok.length-a.tok.length);
 const mod=x=>(x+Q)%Q, words=s=>(s.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g)||[]).map(w=>w.replace(/'/g,"")).filter(w=>w.length>1||/[aio]/.test(w));
 /** @param {string} word */
 function gp(word){word=word.toUpperCase().replace(/QU/g,"CW").replace(/[KVQZ]/g,x=>({K:"C",V:"U",Q:"C",Z:"S"})[x]);const a=[];for(let i=0;i<word.length;){const t=tokens.find(t=>word.startsWith(t.tok,i));if(!t)throw Error(word);a.push(t.i);i+=t.tok.length;}return a;}
 const ref=read(base+"lp1-plaintext-reference.txt");
 if(JSON.stringify(words(ref.split("### 57")[1]).flatMap(gp))!==JSON.stringify(C.pages.find(p=>p.page===57).indices))throw Error("p57 exact encoder");
 const lp=words(ref.split(/^### /m).slice(1).map(x=>[Number(x.split("\n")[0]),x.slice(x.indexOf("\n")+1)]).filter(([n])=>![4,7,8,56,57].includes(n)).map(([,s])=>s.replace(/^\[.*\]$/gm,"").replace(/^\(continued.*$/gmi,"")).join("\n"));
 const corp=[ctrl+"gibran_prophet_58585.txt",ctrl+"emerson_essays_2944.txt",ctrl+"shakespeare_first300k.txt"].map(p=>words(read(p)));
 const train=corp.map(ws=>ws.slice(0,Math.floor(ws.length*.7))),held=corp.map(ws=>ws.slice(Math.floor(ws.length*.7)));
 const entries=[],byForm=new Map(),bySpelling=new Map();
 function get(w){if(bySpelling.has(w))return bySpelling.get(w);const a=gp(w),key=a.join(",");let id=byForm.get(key);if(id===undefined){id=entries.length;byForm.set(key,id);entries.push({a,mass:.25,train:0});}bySpelling.set(w,id);return id;}
 for(const line of read(ctrl+"english_wordfreq_textblob.txt").split(/\r?\n/)){const m=line.match(/^([a-z]+) (\d+)$/);if(m&&(m[1].length>1||/[aio]/.test(m[1])))entries[get(m[1])].mass+=Number(m[2]);}
 // Include heldout types only at the same fixed floor; sequence counts come exclusively from training.
 for(const ws of [...corp,lp])for(const w of ws)get(w);
 const bigram=new Map(),prevCount=new Float64Array(entries.length);
 const c1=new Float64Array(Q),c2=new Float64Array(Q2),c3=new Float64Array(Q3),c4=new Float64Array(Q4),c5=new Map();
 let total=0;
 for(const ws of train){let prev=-1;const a=[];
  for(const w of ws){const id=get(w);entries[id].mass+=5;entries[id].train++;if(prev>=0){const k=prev*entries.length+id;bigram.set(k,(bigram.get(k)||0)+1);prevCount[prev]++;}prev=id;a.push(...entries[id].a);}
  let h=0;
  for(let i=0;i<a.length;i++){const x=a[i];c1[x]++;total++;if(i>=1)c2[(h%Q)*Q+x]++;if(i>=2)c3[(h%Q2)*Q+x]++;if(i>=3)c4[(h%Q3)*Q+x]++;if(i>=4){let v=c5.get(h);if(!v){v=new Uint32Array(Q);c5.set(h,v);}v[x]++;}h=(h%Q3)*Q+x;}
 }
 const mass=entries.reduce((s,e)=>s+e.mass,0),p1=Float64Array.from(c1,x=>(x+.2)/(total+Q*.2)),p2=new Float64Array(Q2),p3=new Float64Array(Q3),p4=new Float64Array(Q4);
 const normalize=(cs,prior,oldSpace,alpha,out)=>{for(let j=0;j<cs.length/Q;j++){let s=0;for(let x=0;x<Q;x++)s+=cs[j*Q+x];const k=(j%oldSpace)*Q;for(let x=0;x<Q;x++)out[j*Q+x]=(cs[j*Q+x]+alpha*prior[k+x])/(s+alpha);}};
 normalize(c2,p1,1,5,p2);normalize(c3,p2,Q,5,p3);normalize(c4,p3,Q2,7,p4);
 const l1=Float64Array.from(p1,Math.log),l2=Float64Array.from(p2,Math.log),l3=Float64Array.from(p3,Math.log),l4=Float64Array.from(p4,Math.log);
 const l5=Array(Q4);
 for(const [h,cs] of c5){let s=0;for(const n of cs)s+=n;const k=(h%Q3)*Q;l5[h]=Float64Array.from(cs,(x,i)=>Math.log((x+7*p4[k+i])/(s+7)));}
 function charScore(h,x,i){if(i===0)return l1[x];if(i===1)return l2[(h%Q)*Q+x];if(i===2)return l3[(h%Q2)*Q+x];if(i===3)return l4[(h%Q3)*Q+x];return l5[h]?.[x]??l4[(h%Q3)*Q+x];}
 // Probability-weighted trie. Separate suffix trie gives a length-biased
 // stationary initial fragment distribution and enters full words after its first end.
 const nodes=[];
 function node(){const id=nodes.length;nodes.push({mass:0,term:0,word:-1,child:new Map(),out:null,lookup:null});return id;}
 const root=node(),suffix=node();
 function insert(r,a,start,w,id){let n=r;nodes[n].mass+=w;for(let i=start;i<a.length;i++){const x=a[i];let next=nodes[n].child.get(x);if(next===undefined){next=node();nodes[n].child.set(x,next);}n=next;nodes[n].mass+=w;}nodes[n].term+=w;if(id>=0)nodes[n].word=id;}
 for(let id=0;id<entries.length;id++){const e=entries[id];insert(root,e.a,0,e.mass,id);for(let i=0;i<e.a.length;i++)insert(suffix,e.a,i,e.mass,-1);}
 function edges(id){const n=nodes[id];if(n.out)return n.out;const out=[];for(const [sym,to] of n.child)out.push({sym,to,score:Math.log(nodes[to].mass/n.mass),reset:false});
  if(n.term>0){const score=Math.log(n.term/n.mass);for(const [sym,to] of nodes[root].child)out.push({sym,to,score:score+Math.log(nodes[to].mass/nodes[root].mass),reset:true});}
  n.out=out;n.lookup=Array.from({length:Q},()=>[]);for(const e of out)n.lookup[e.sym].push(e);return out;
 }
 const corr=(prev,id)=>{if(prev<0||id<0)return 0;const prior=entries[id].mass/mass,alpha=20;return Math.log(((bigram.get(prev*entries.length+id)||0)+alpha*prior)/((prevCount[prev]+alpha)*prior));};
 const diff=(a,b)=>a.map((x,i)=>mod(x-b[i]));
 /** @param {number[]} d @param {number} width */
 function decode(d,width){
  let beam=[{a:suffix,b:suffix,pa:-1,pb:-1,ha:0,hb:0,score:0}],layers=[];
  for(let i=0;i<d.length;i++){
   const m=new Map(),di=d[i];
   for(let j=0;j<beam.length;j++){const s=beam[j],ea=edges(s.a);edges(s.b);const eb=nodes[s.b].lookup,wa=nodes[s.a].word,wb=nodes[s.b].word;
    const ca=corr(s.pa,wa),cb=corr(s.pb,wb);
    for(const x of ea){const v=x.sym,w=mod(v-di),ha=(s.ha%Q3)*Q+v,hb=(s.hb%Q3)*Q+w,pa=x.reset&&wa>=0?wa:s.pa;
     const aScore=x.score+(x.reset?ca:0)+.5*charScore(s.ha,v,i);
     const bChar=.5*charScore(s.hb,w,i);
     for(const y of eb[w]){const pb=y.reset&&wb>=0?wb:s.pb,score=s.score+aScore+y.score+(y.reset?cb:0)+bChar;
      const k=x.to+","+y.to+","+pa+","+pb+","+ha;const prior=m.get(k);if(!prior||score>prior.score)m.set(k,{a:x.to,b:y.to,pa,pb,ha,hb,score,parent:j,sym:v,ba:x.reset,bb:y.reset});}
    }
   }
   const next=[...m.values()].sort((a,b)=>b.score-a.score).slice(0,width);
   if(!next.length)return {status:"no-path",i};
   layers.push({parent:Int32Array.from(next,x=>x.parent),sym:Uint8Array.from(next,x=>x.sym),ba:Uint8Array.from(next,x=>+x.ba),bb:Uint8Array.from(next,x=>+x.bb)});
   beam=next;
  }
  const a=Array(d.length),b=Array(d.length),ba=Array(d.length),bb=Array(d.length);let j=0;
  for(let i=d.length-1;i>=0;i--){const l=layers[i];a[i]=l.sym[j];b[i]=mod(a[i]-d[i]);ba[i]=l.ba[j];bb[i]=l.bb[j];j=l.parent[j];}
  const render=(a,bounds)=>a.map((x,i)=>(bounds[i]?" ":"")+C.translit[x]).join("");
  return {status:"decoded",score:beam[0].score,scorePerRune:beam[0].score/(2*d.length),a,b,ba,bb,textA:render(a,ba),textB:render(b,bb)};
 }
 const h=held.map(ws=>ws.flatMap(gp)),lpTape=lp.flatMap(gp);
 const ink=JSON.parse(read(base+"lp2-ink-annotations.json"));
 const p8=ink.pages.find(x=>x.page===8),p40=ink.pages.find(x=>x.page===40);
 if(p8.red_spans.length!==1||p8.red_spans[0].start!==0||p8.red_spans[0].length!==12||p40.red_spans.length!==1||p40.red_spans[0].start!==0||p40.red_spans[0].length!==8)throw Error("physical red boundary");
 const originalA=C.pages.find(p=>p.page===8).indices.slice(12),originalB=C.pages.find(p=>p.page===40).indices.slice(8);
 const L=Math.min(originalA.length,originalB.length),cut=Math.floor(2*L/3);
 if(L!==223||cut!==148)throw Error("fixed overlap");
 const cases=[
 ["LP1-1",lpTape.slice(0,L),lpTape.slice(400,400+L)],
 ["LP1-2",lpTape.slice(600,600+L),lpTape.slice(1300,1300+L)],
 ["Gibran/Emerson-1",h[0].slice(0,L),h[1].slice(4000,4000+L)],
 ["Gibran/Emerson-2",h[0].slice(4000,4000+L),h[1].slice(16000,16000+L)],
 ["Emerson/Shakespeare-1",h[1].slice(8000,8000+L),h[2].slice(2000,2000+L)],
 ["Emerson/Shakespeare-2",h[1].slice(40000,40000+L),h[2].slice(32000,32000+L)]
 ];
 let seed=(0x33014008+batch)>>>0;
 function pad(n){return Array.from({length:n},()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%Q;});}
 const acc=(a,b)=>a.filter((x,i)=>x===b[i]).length/a.length,enc=(a,k)=>a.map((x,i)=>mod(x+k[i]));
 function segment(ca,cb,begin,end,key=null){const a=ca.slice(begin,end),b=cb.slice(begin,end),d=diff(a,b),o=decode(d,2048),k=diff(a,o.a);
 if(JSON.stringify(enc(o.a,k))!==JSON.stringify(a)||JSON.stringify(enc(o.b,k))!==JSON.stringify(b))throw Error("exact replay");
 return {relativeRange:[begin,end],...o,key:k,exactReplay:true,accuracy:key?acc(k,key.slice(begin,end)):null};}
 let result=null,original=null;
 if(batch>=0&&batch<cases.length){const [name,a,b]=cases[batch];if(a.length!==L||b.length!==L)throw Error("plant size");const k=pad(L),j=pad(L),ca=enc(a,k),cb=enc(b,k),cc=enc(b,j);
 const positive=[segment(ca,cb,0,cut,k),segment(ca,cb,cut,L,k)],negative=[segment(ca,cc,0,cut),segment(ca,cc,cut,L)];
 const combined=ss=>ss.reduce((z,x)=>z+x.score,0)/(2*L);
 result={name,positive,negative,positiveCombined:combined(positive),negativeCombined:combined(negative),keyAccuracy:(positive[0].accuracy*cut+positive[1].accuracy*(L-cut))/L};}
 if(batch>=6&&batch<=8){const range=batch===6?[0,cut]:batch===7?[cut,L]:[0,L];original=segment(originalA.slice(0,L),originalB.slice(0,L),range[0],range[1]);}
 return {batch,source:{physicalPages:[8,40],blackStart:[12,8],blackLengths:[originalA.length,originalB.length],overlap:L,cut,unusedP8Suffix:originalA.length-L,model:"Frozen #3528 weighted lexical receiver, beam2048"},dictionaryForms:entries.length,trainRunes:total,result,original};

}
console.log(JSON.stringify(experiment(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),Number(process.argv[2]??0)),null,2));
