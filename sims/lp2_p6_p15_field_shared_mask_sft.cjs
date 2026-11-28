'use strict';
// Fixed p6/p15 double-marked red11 twin, p3-field shared multiplicative mask. Independent original-cipher hypothesis; no phase search.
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

 // Field pair a+b*u, u^2=3*u+8 from p3 red polynomial 13+23*u+2*u^2.
 const field=841,pack=(a,b)=>a+29*b;
 const mul=(x,y)=>{const a=x%29,b=Math.floor(x/29),c=y%29,d=Math.floor(y/29);return pack((a*c+8*b*d)%29,(a*d+b*c+3*b*d)%29);};
 const roots=Array.from({length:29},(_,i)=>i).filter(i=>(13+23*i+2*i*i)%29===0);if(roots.length)throw Error("p3 polynomial reducible");
 const prod=new Uint16Array(field*field),inverse=new Uint16Array(field);
 for(let x=0;x<field;x++)for(let y=0;y<field;y++){const z=mul(x,y);prod[x*field+y]=z;if(x&&z===1)inverse[x]=y;}
 if(inverse.slice(1).some(v=>!v))throw Error("field inversion");
 const times=(x,y)=>prod[x*field+y],unpack=x=>[x%29,Math.floor(x/29)];
 const toPairs=a=>Array.from({length:a.length/2},(_,i)=>pack(a[i*2],a[i*2+1]));
 const fromPairs=a=>a.flatMap(unpack);
 const enc=(a,k)=>toPairs(a).map((x,i)=>times(x,k[i]));
 const acc=(a,b)=>a.filter((x,i)=>x===b[i]).length/a.length;
 const ink=JSON.parse(read(base+"lp2-ink-annotations.json")),twins=[];
 for(const p of ink.pages)for(const s of p.red_spans??[]){if(s.length!==11)continue;const marks=new Set((p.large_punctuation??[]).filter(m=>m[1]===13&&m[2]==="red").map(m=>m[0]));if(marks.has(s.start)&&marks.has(s.start+s.length))twins.push([p.page,s.start+s.length]);}
 if(JSON.stringify(twins)!=="[[6,82],[15,20]]")throw Error("source-selected twins changed");
 const poly=C.pages.find(p=>p.page===3).indices.slice(119,122);if(JSON.stringify(poly)!=="[13,23,2]")throw Error("source field polynomial");
 const src=twins.map(([p,start])=>C.pages.find(x=>x.page===p).indices.slice(start)),N=2*Math.floor(Math.min(...src.map(a=>a.length))/2);
 if(N!==114)throw Error("unexpected overlap");
 const prefix=2*Math.floor(N/3); // 76 runes / 38 runes, both whole field pairs.
 /** @param {number} n @param {number} previous @param {number} h @param {object} e @param {number} i */
 function step(n,previous,h,e,i){const w=nodes[n].word;return {n:e.to,p:e.reset&&w>=0?w:previous,h:(h%Q3)*Q+e.sym,s:e.score+(e.reset?corr(previous,w):0)+.5*charScore(h,e.sym,i),sym:e.sym,reset:e.reset};}
 /** Decode only the given pairs, preserving arbitrary segmentation and the stationary suffix start.
  * @param {number[]} ca @param {number[]} cb @param {number} width */
 function decodePair(ca,cb,width){
  if(ca.length!==cb.length||!ca.length)throw Error("pair length");
  let beam=[{a:suffix,b:suffix,pa:-1,pb:-1,ha:0,hb:0,score:0}],layers=[];
  for(let j=0;j<ca.length;j++){
   const i=2*j,m=new Map(),pivot=ca[j]||!cb[j]?0:1,x=pivot?cb[j]:ca[j],y=pivot?ca[j]:cb[j];
   // x nonzero: every possible nonzero plaintext pivot determines the other field pair.
   // x=y=0: both plaintext pairs must be zero; this mask is unidentifiable.
   const rel=new Int16Array(field);rel.fill(-1);
   if(x){const ratio=times(y,inverse[x]);for(let v=1;v<field;v++)rel[v]=times(ratio,v);}else rel[0]=0;
   for(let parent=0;parent<beam.length;parent++){
    const s=beam[parent],an=pivot?s.b:s.a,ap=pivot?s.pb:s.pa,ah=pivot?s.hb:s.ha,bn=pivot?s.a:s.b,bp=pivot?s.pa:s.pb,bh=pivot?s.ha:s.hb;
    const ae=edges(an);edges(bn);
    for(const e0 of ae){
     const s0=step(an,ap,ah,e0,i),ae1=edges(s0.n);
     for(const e1 of ae1){
      const v=pack(e0.sym,e1.sym),w=rel[v];if(w<0)continue;
      const f0s=nodes[bn].lookup[w%29];if(!f0s.length)continue;
      const s1=step(s0.n,s0.p,s0.h,e1,i+1);
      for(const f0 of f0s){
       const t0=step(bn,bp,bh,f0,i);edges(t0.n);
       for(const f1 of nodes[t0.n].lookup[Math.floor(w/29)]){
        const t1=step(t0.n,t0.p,t0.h,f1,i+1);
        const a=pivot?t1:s1,b=pivot?s1:t1,a0=pivot?t0:s0,b0=pivot?s0:t0;
        const score=s.score+s0.s+s1.s+t0.s+t1.s;
        const id=a.n+","+b.n+","+a.p+","+b.p+","+a.h+","+b.h;
        const old=m.get(id);
        if(!old||score>old.score)m.set(id,{a:a.n,b:b.n,pa:a.p,pb:b.p,ha:a.h,hb:b.h,score,parent,va:pack(a0.sym,a.sym),vb:pack(b0.sym,b.sym),ba:(a0.reset?1:0)+(a.reset?2:0),bb:(b0.reset?1:0)+(b.reset?2:0)});
       }
      }
     }
    }
   }
   const next=[...m.values()].sort((a,b)=>b.score-a.score).slice(0,width);
   if(!next.length)return {status:"no-path",pair:j};
   layers.push({parent:Int32Array.from(next,x=>x.parent),a:Uint16Array.from(next,x=>x.va),b:Uint16Array.from(next,x=>x.vb),ba:Uint8Array.from(next,x=>x.ba),bb:Uint8Array.from(next,x=>x.bb)});
   beam=next;
  }
  const a=Array(ca.length),b=Array(cb.length),ba=Array(ca.length),bb=Array(cb.length);let k=0;
  for(let j=ca.length-1;j>=0;j--){const l=layers[j];a[j]=l.a[k];b[j]=l.b[k];ba[j]=l.ba[k];bb[j]=l.bb[k];k=l.parent[k];}
  const pad=a.map((v,i)=>ca[i]?times(ca[i],inverse[v]):cb[i]?times(cb[i],inverse[b[i]]):1);
  if(a.some((v,i)=>times(v,pad[i])!==ca[i]||times(b[i],pad[i])!==cb[i]||!pad[i]))throw Error("exact replay");
  const bounds=v=>v.flatMap(x=>[x&1,(x>>1)&1]),render=(v,b)=>v.map((x,i)=>(b[i]?" ":"")+C.translit[x]).join("");
  const aa=fromPairs(a),bb2=fromPairs(b),ba2=bounds(ba),bb3=bounds(bb);
  return {status:"decoded",score:beam[0].score,scorePerRune:beam[0].score/(4*ca.length),a:aa,b:bb2,pad,identifiable:ca.map((x,i)=>Boolean(x||cb[i])),textA:render(aa,ba2),textB:render(bb2,bb3),exactReplay:true};
 }
 const h=held.map(ws=>ws.flatMap(gp)),lpTape=lp.flatMap(gp);
 const cases=[["LP1-A",lpTape.slice(0,N),lpTape.slice(400,400+N)],["LP1-B",lpTape.slice(170,170+N),lpTape.slice(800,800+N)],
 ["Gibran/Emerson",h[0].slice(0,N),h[1].slice(4000,4000+N)],["Emerson/Shakespeare",h[1].slice(8000,8000+N),h[2].slice(2000,2000+N)],
 ["Shakespeare/Gibran",h[2].slice(9000,9000+N),h[0].slice(6000,6000+N)],["Shakespeare/Emerson",h[2].slice(14000,14000+N),h[1].slice(28000,28000+N)]];
 let seed=(0x33010615+batch)>>>0;function random(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
 const pad=n=>Array.from({length:n},()=>1+random()%840);
 const split=(ca,cb)=>[decodePair(ca.slice(0,prefix/2),cb.slice(0,prefix/2),2048),decodePair(ca.slice(prefix/2),cb.slice(prefix/2),2048)];
 const combine=res=>res.every(x=>x.status==="decoded")?res.reduce((s,x)=>s+x.score,0)/(2*N):null;
 let control=null,original=null;
 if(batch>=0&&batch<cases.length){const [name,a,b]=cases[batch];if(a.length!==N||b.length!==N)throw Error("control size");
  const k=pad(N/2),l=pad(N/2),ca=enc(a,k),cb=enc(b,k),cc=enc(b,l);
  const pos=split(ca,cb),neg=split(ca,cc);
  const recovered=pos.every(x=>x.status==="decoded")?pos.flatMap(x=>x.pad):null;
  const identifiable=pos.every(x=>x.status==="decoded")?pos.flatMap(x=>x.identifiable):null;
  const accuracy=recovered?recovered.filter((v,i)=>identifiable[i]&&v===k[i]).length/identifiable.filter(Boolean).length:null;
  control={name,positive:pos,negative:neg,combinedPositive:combine(pos),combinedNegative:combine(neg),keyAccuracy:accuracy,plainAccuracy:recovered?acc(pos.flatMap(x=>x.a),a):null,plainAccuracyB:recovered?acc(pos.flatMap(x=>x.b),b):null,truth:{a,b,pad:k},cipher:{a:ca,b:cb,independentB:cc}};
 }
 if(batch===6||batch===7){const a=toPairs(src[0].slice(0,N)),b=toPairs(src[1].slice(0,N));const x=batch===6?split(a,b):[decodePair(a,b,2048)];
 original={ranges:[[82,82+N],[20,20+N]],splitPrefix:prefix,results:x,combined:combine(x),cipher:{a,b}};}
 return {batch,source:{twins,poly,field:"a+b*u, u^2=3*u+8",overlap:N,prefix,remainder:src.map(a=>a.length-N)},model:{dictionaryForms:entries.length,trieNodes:nodes.length,trainRunes:total,ngram5Contexts:c5.size,width:2048},control,original};
}
console.log(JSON.stringify(experiment(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),Number(process.argv[2]??0)),null,2));
