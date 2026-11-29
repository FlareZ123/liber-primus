"use strict";
// Exact original-layout carry factor and source-prose nonidentifiability controls.
// Node.js CommonJS, no dependencies. Run from repository root.
const fs=require("node:fs");
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/control/english_wordfreq_textblob.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/liber-primus/lp1-plaintext-reference.txt"
];
function core(input) {
  const gp=JSON.parse(input[0]),q=13,mod=x=>(x%29+29)%29;
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const pages=gp.pages.filter(p=>p.page<56&&p.indices.length),pageNo=pages.map(p=>p.page),runeMap=new Map(gp.runes.map((x,i)=>[x,i]));
  const pos=[],words=[];let word=[];
  function finish(){if(word.length){const id=words.length;words.push(word);for(const i of word)pos[i].word=id;word=[];}}
  const parts=input[1].split("%").slice(0,55);
  for(let p=0;p<parts.length;p++){
    let j=0;
    for(const ch of parts[p]){
      if(runeMap.has(ch)){let c=runeMap.get(ch);assert(c===pages[p].indices[j],`source mismatch ${p}:${j}`);word.push(pos.length);pos.push({p,j,c});j++;}
      else if(ch!=="/"&&!/\s/u.test(ch))finish();
    }
    assert(j===pages[p].indices.length,`length ${p}`);
  }
  finish();
  const carries=words.map((w,id)=>({w,id,p:pos[w[0]].p,next:pos[w.at(-1)].p,cut:w.filter(i=>pos[i].p===pos[w[0]].p).length})).filter(x=>x.p!==x.next);
  assert(pos.length===12956&&words.length===2896&&carries.length===32,"source inventory");
  const carryIds=new Set(carries.map(x=>x.id)),carrySlots=new Set(carries.flatMap(x=>x.w));
  const outgoing=new Map(carries.map(x=>[x.p,x])),incoming=new Map(carries.map(x=>[x.next,x]));
  const components=[];let comp=[0];
  for(let p=1;p<pages.length;p++){if(outgoing.get(p-1)?.next===p)comp.push(p);else{components.push(comp);comp=[p];}}
  components.push(comp);
  const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
  function variants(word,optional=true,strict=true){
    const s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),out=[];
    function visit(i,p){
      if(i===s.length){if(!p.includes(12)&&!p.includes(22)&&(!strict||p.length!==1||p[0]===24||p[0]===10))out.push(p);return;}
      const z=tokens.find(t=>s.startsWith(t[0],i));if(!z)return;
      const special=s.startsWith("ING",i)?["ING",21]:s.startsWith("IO",i)?["IO",27]:null;
      if(special)visit(i+special[0].length,[...p,special[1]]);
      if(optional||!special)visit(i+z[0].length,[...p,z[1]]);
    }
    visit(0,[]);return out;
  }
  const seqs=input.slice(3).map(s=>s.replace(/^#.*$/gm,"").match(/[A-Za-z]+/g).map(x=>x.toUpperCase()));
  const banks=seqs.map(s=>[...new Set(s)]);
  const rawWords=[...new Set([...input[2].split("\n").map(l=>l.match(/^([a-z]+)\s+\d+/i)?.[1]?.toUpperCase()).filter(Boolean),...banks.flat()])];
  const inv=Array(29).fill(0);for(let a=1;a<29;a++)for(let b=1;b<29;b++)if(mod(a*b)===1)inv[a]=b;
  const maps=[];for(let a=1;a<29;a++)for(let b=0;b<29;b++)maps.push({a,b});
  function rng(seed){let x=seed>>>0;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n};}
  function makeVocab(strict){
    const vocab=new Map(),pool=new Map();
    for(const w of rawWords)for(const p of variants(w,true,strict)){let k=p.join(",");if(vocab.has(k))continue;vocab.set(k,w);if(!pool.has(p.length))pool.set(p.length,[]);pool.get(p.length).push({w,p});}
    const donors=banks.map(bank=>{let m=new Map();for(const w of bank)for(const p of variants(w,false,strict)){if(!m.has(p.length))m.set(p.length,[]);m.get(p.length).push({w,p});}return m;});
    return {vocab,pool,donors};
  }
  function fullPlant(t,strict,vocab,pool,donors){
    const seed=3594+7919*t,rnd=rng(seed),P=Array(pos.length),names=[],fallback=[];
    for(let id=0;id<words.length;id++){
      let w=words[id],d=donors[t].get(w.length);
      if(!d?.length){d=pool.get(w.length);fallback.push(id);}
      assert(d?.length,`uncovered word length ${w.length}`);let z=d[rnd(d.length)];names[id]=z.w;w.forEach((i,j)=>P[i]=z.p[j]);
    }
    const keys=Array.from({length:pages.length*q},()=>maps[rnd(maps.length)]);
    const C=[],rows=[],byRow=Array.from({length:keys.length},()=>[]);
    let ph=0,last=-1;
    for(let i=0;i<P.length;i++){const p=pos[i].p;if(p!==last){ph=0;last=p;}if(P[i]===0){rows[i]=-1;C[i]=0;}else{const row=p*q+ph;rows[i]=row;byRow[row].push(i);const k=keys[row];C[i]=mod(k.a*P[i]+k.b);ph=(ph+1)%q;}}
    const oneBody=new Set();for(let p=0;p<pages.length;p++){let id=words.findIndex((w,id)=>!carryIds.has(id)&&pos[w[0]].p===p);if(id>=0)for(const i of words[id])oneBody.add(i);}
    const counts=[0,0,0],countsBody=[0,0,0],states=pages.map(()=>[]);let bits=0,bitsBody=0;
    function state(p,row=-1,key=null,change=new Map()){
      const left=incoming.get(p),right=outgoing.get(p),value=i=>change.get(i)??P[i];
      return {row,key,change,left:left?left.w.slice(left.cut).map(value).join(","):"",right:right?right.w.slice(0,right.cut).map(value).join(","):""};
    }
    for(let p=0;p<pages.length;p++)states[p].push(state(p));
    let witness=null,bodyChangingRows=0,allBodyAmbiguousRows=0;
    for(let row=0;row<keys.length;row++){
      const at=byRow[row],known=at.filter(i=>carrySlots.has(i)),known2=at.filter(i=>carrySlots.has(i)||oneBody.has(i));
      const d=new Set(known.map(i=>C[i])).size,d2=new Set(known2.map(i=>C[i])).size;
      counts[Math.min(2,d)]++;countsBody[Math.min(2,d2)]++;
      bits+=Math.log2(d===0?812:d===1?28:1);bitsBody+=Math.log2(d2===0?812:d2===1?28:1);
      const p=Math.floor(row/q),truth=keys[row],groups=new Map();
      for(const i of at){const id=pos[i].word;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(i);}
      const body=[...groups.entries()].filter(([id])=>!carryIds.has(id)).sort((a,b)=>words[b[0]].length-words[a[0]].length);
      let countJoint=0,changeJoint=0;
      for(const k of maps){
        if(k.a===truth.a&&k.b===truth.b)continue;
        let ok=true,changes=new Map();
        for(const i of at){const v=mod(inv[k.a]*(C[i]-k.b));if(v===0||v===12||v===22){ok=false;break;}if(v!==P[i])changes.set(i,v);}
        if(!ok)continue;
        for(const [id] of body){if(!vocab.has(words[id].map(i=>changes.get(i)??P[i]).join(","))){ok=false;break;}}
        if(!ok)continue;
        const cand=state(p,row,k,changes);states[p].push(cand);
        const carryOK=[...groups.keys()].filter(id=>carryIds.has(id)).every(id=>vocab.has(words[id].map(i=>changes.get(i)??P[i]).join(",")));
        if(!carryOK)continue;countJoint++;
        if(changes.size)changeJoint++;
        if(!witness&&changes.size&&known.every(i=>!changes.has(i))){
          let alt=P.map((x,i)=>changes.get(i)??x),clock=0,prev=-1;
          for(let i=0;i<P.length;i++){
            let pp=pos[i].p;if(pp!==prev){prev=pp;clock=0;}
            if(alt[i]===0){assert(rows[i]===-1&&C[i]===0,"hold replay");continue;}
            const rr=pp*q+clock,kk=rr===row?k:keys[rr];assert(rr===rows[i]&&C[i]===mod(kk.a*alt[i]+kk.b),"consuming replay");clock=(clock+1)%q;
          }
          assert(words.every(w=>vocab.has(w.map(i=>alt[i]).join(","))),"body and carry lexicon");
          const changedWords=[...new Set([...changes.keys()].map(i=>pos[i].word))].map(id=>({id,old:names[id],oldGP:words[id].map(i=>P[i]),alternative:vocab.get(words[id].map(i=>alt[i]).join(",")),newGP:words[id].map(i=>alt[i])}));
          witness={page:pageNo[p],phase:row%q,trueMap:truth,alternativeMap:k,changedRunes:changes.size,changedWords,exactReplay:true,allCarryPlaintextFixed:true};
        }
      }
      if(countJoint)allBodyAmbiguousRows++;
      if(changeJoint)bodyChangingRows++;
    }
    // Exact path-factor join. Candidate states contain no guessed seam phases:
    // the true F path is granted to every candidate, and all emitted values replay.
    let independent=1n,coupled=1n;
    const perComponent=[];
    for(const s of states)independent*=BigInt(s.length);
    for(const comp of components){
      let dp=states[comp[0]].map(()=>1n);
      for(let z=1;z<comp.length;z++){
        const left=states[comp[z-1]],right=states[comp[z]],bySuffix=new Map();
        for(let i=0;i<left.length;i++)bySuffix.set(left[i].right,(bySuffix.get(left[i].right)??0n)+dp[i]);
        dp=right.map(r=>{let n=0n;for(const [prefix,count] of bySuffix)if(vocab.has(prefix+","+r.left))n+=count;return n;});
      }
      const n=dp.reduce((a,b)=>a+b,0n);assert(n>=1n,"truth lost in coupled join");coupled*=n;perComponent.push(n.toString());
    }
    // Matched decoy: cross the suffixes between every ordered distinct pair
    // of original seam groups with identical printed length and split.
    let decoyPairs=0,decoyLegal=0;
    for(const a of carries)for(const b of carries)if(a.id!==b.id&&a.cut===b.cut&&a.w.length===b.w.length){
      decoyPairs++;const v=[...a.w.slice(0,a.cut),...b.w.slice(b.cut)].map(i=>P[i]);if(vocab.has(v.join(",")))decoyLegal++;
    }
    return {seed,donor:t,strict,fallback:fallback.length,carryFallback:fallback.filter(id=>carryIds.has(id)).length,carryRowsByDistinct:counts,carryPlusFirstBodyRowsByDistinct:countsBody,carryKeyBits:bits,carryPlusFirstBodyKeyBits:bitsBody,oneRowLocalCandidateCounts:states.map(s=>s.length),independentOneRowKeyTuples:independent.toString(),coupledOneRowKeyTuples:coupled.toString(),perComponent,allBodyAmbiguousRows,bodyChangingRows,decoyPairs,decoyLegal,witness};
  }
  const strict=makeVocab(true),broad=makeVocab(false);
  const strictTrials=Array.from({length:4},(_,t)=>fullPlant(t,true,strict.vocab,strict.pool,strict.donors));
  const broadTrials=Array.from({length:4},(_,t)=>fullPlant(t,false,broad.vocab,broad.pool,broad.donors));
  // Genuine contiguous source text matched to p49's 66 runes, incoming
  // complete word length nine with 8|1 split. The body group pattern may differ.
  const proseStats=[],examples=[];
  for(let donor=0;donor<seqs.length;donor++){
    const seq=seqs[donor].map(w=>({w,p:variants(w,false,true)[0]}));let eligible=0,ambiguous=0,alternatives=0;
    for(let i=0;i<seq.length;i++){
      if(seq[i].p?.length!==9)continue;let n=1,j=i+1;while(j<seq.length&&n<66&&seq[j].p)n+=seq[j++].p.length;if(n!==66)continue;
      eligible++;const ws=seq.slice(i,j),P=ws.flatMap(x=>x.p).slice(8);
      let rows=[],wi=[],local=[],ph=0,o=0;
      for(let k=0;k<ws.length;k++)for(let z=k===0?8:0;z<ws[k].p.length;z++){
        wi[o]=k;local[o]=z;rows[o]=P[o]===0?-1:ph;if(P[o]!==0)ph=(ph+1)%q;o++;
      }
      let found=false;
      for(let h=0;h<q;h++){
        const at=rows.map((x,k)=>x===h?k:-1).filter(x=>x>=0);if(!at.length)continue;
        for(const {a:m,b:d} of maps){
          if(m===1&&d===0)continue;
          const change=at.filter(k=>mod(m*P[k]+d)!==P[k]);
          if(!change.length||change.includes(0))continue;
          const ids=[...new Set(change.map(k=>wi[k]))];if(ids.length!==1)continue;
          const w=ids[0],v=ws[w].p.slice();let ok=true;
          for(const k of at)if(wi[k]===w){const x=mod(m*P[k]+d);if(x===0||x===12||x===22){ok=false;break;}v[local[k]]=x;}
          if(!ok||!strict.vocab.has(v.join(",")))continue;
          found=true;alternatives++;
          // Use an arbitrary but fixed independently generated true key and
          // derive alternative by composition. The relation holds for any key.
          const rnd=rng(0x35940000+donor*100000+i),key=Array.from({length:q},()=>maps[rnd(maps.length)]);
          const altKey=key.map(x=>({...x})),old=key[h];altKey[h]={a:mod(old.a*inv[m]),b:mod(old.b-mod(old.a*inv[m])*d)};
          const alt=P.map((x,k)=>rows[k]===h?mod(m*x+d):x);
          const encode=(p,keys)=>{let phase=0;return p.map(x=>{if(x===0)return 0;let k=keys[phase];phase=(phase+1)%q;return mod(k.a*x+k.b);});};
          const C=encode(P,key),C2=encode(alt,altKey);assert(C.every((c,k)=>c===C2[k])&&P.every((x,k)=>(x===0)===(alt[k]===0))&&P[0]===alt[0],"contiguous replay");
          examples.push({donor,wordOffset:i,phase:h,plainTransform:{m,d},phasePlain:at.map(k=>P[k]),changedRunes:change.length,wordOrdinal:w,original:ws.map(x=>x.w).join(" "),oldWord:ws[w].w,oldGP:ws[w].p,alternativeWord:strict.vocab.get(v.join(",")),newGP:v,trueMap:old,alternativeMap:altKey[h],ciphertext:C,exactReplay:true});
        }
      }
      if(found)ambiguous++;
    }
    proseStats.push({donor,eligible,ambiguous,alternatives});
  }
  return {
    model:"q13 page-private affine, plaintext F literal hold; exact supplied F-clock in oracle tests",
    source:{pages:pages.length,words:words.length,runes:pos.length,carryWords:carries.length,carryRunes:carrySlots.size,components:components.map(c=>c.map(p=>pageNo[p])),page49CarryRunes:[...carrySlots].filter(i=>pageNo[pos[i].p]===49).length},
    universalOracleBound:{rows:pages.length*q,atLeastUnobservedRows:pages.length*q-carrySlots.size,minimumBits:(pages.length*q-carrySlots.size)*Math.log2(812)+carrySlots.size*Math.log2(28),p49MinimumBits:12*Math.log2(812)+Math.log2(28)},
    strictVocabSize:strict.vocab.size,broadVocabSize:broad.vocab.size,strictTrials,broadTrials,proseStats,proseExamples:examples
  };
}
if(require.main===module) console.log(JSON.stringify(core(paths.map(p=>fs.readFileSync(p,"utf8"))),null,2));
module.exports={core,paths};
