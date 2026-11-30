"use strict";
// Exact source-locator for a p50 ciphertext-fed state graph with arbitrary
// GP29 output permutation at each state. See im-results/lp2-p50-autonomous-256state-allkey-original-gate.md.
// No external dependencies. No target text or guessed key is fitted.
// State feedback is observable even at the generously free repeat positions.
function setup(gp,g,raws,nativeSource){
  const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  const encode=raw=>{const a=[];for(const word of raw.match(/[A-Za-z]+/g)||[]){const s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/K/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG");let w=[];for(let i=0;i<s.length;){const t=tok.find(t=>s.startsWith(t.s,i));if(!t){w=[];break}w.push(t.i);i+=t.s.length}a.push(...w)}return Uint8Array.from(a)};
  const bank=raws.slice(0,3).map(encode);bank.push(Uint8Array.from(raws[3].split(/\r?\n/).map(s=>s.trim()).filter(s=>/^[0-9A-S]+$/.test(s)).flatMap(s=>[...s].map(c=>parseInt(c,29)))));
  const C=[],first=[],cuts=[];for(const p of gp.pages.slice(0,56)){if(!p.indices.length)continue;if([0,3,8,15,23,27,33,40,54].includes(p.page))cuts.push(C.length);for(let j=0;j<p.indices.length;j++){C.push(p.indices[j]);first.push(j===0)}}cuts.push(C.length);
  const D=C.map((x,i)=>(x-(first[i]?0:C[i-1])+29)%29),ex=C.map((x,i)=>!first[i]&&x===C[i-1]);
  const a59=g.alphabet.replace("f",""),B59=g.pages.flatMap(p=>p.tokens).map(t=>59*a59.indexOf(t[0])+a59.indexOf(t[1]));
  const native=nativeSource.sections.flatMap(s=>[...s.source_text].map(x=>nativeSource.runes.indexOf(x)).filter(x=>x>=0));
  if(C.length!==12956||first.filter(Boolean).length!==55||ex.filter(Boolean).length!==86||native.length!==2979||JSON.stringify(cuts)!=="[0,729,1874,3603,5506,6527,7960,9640,12648,12956]"||JSON.stringify(bank.map(x=>x.length))!=="[62696,323083,217644,204802]"||g.bytes.length!==256||B59.length!==256||B59.some(x=>x<0||x>255))throw Error("source geometry or donor normalization mismatch");
  return {C,D,first,ex,cuts,bank,native,tables:[[60,g.bytes],[59,B59]]};
}

function step(B,op,s,x){return op==="xor"?B[s]^x:(B[s]+x)&255}

function rankMass(h,free=0){const a=Array(5).fill(free);for(let s=0;s<256;s++){const row=Array.from(h.subarray(s*29,s*29+29)).sort((a,b)=>b-a);let sum=0;for(let k=0;k<5;k++){sum+=row[k];a[k]+=sum}}return a}

function fullCapacity(data,B,driver,op,out){const F=data[driver],X=data[out],max=Array(5).fill(-1),arg=Array(5).fill(-1);let st=Uint8Array.from({length:256},(_,i)=>i),merge=null;
  for(let i=0;i<F.length;i++){if(st.every(s=>s===st[0])){merge=i;break}for(let j=0;j<256;j++)st[j]=step(B,op,st[j],F[i])}
  for(let seed=0;seed<256;seed++){let s=seed;const h=new Uint16Array(256*29);for(let i=0;i<F.length;i++){if(!(out==="D"&&data.first[i]))h[s*29+X[i]]++;s=step(B,op,s,F[i])}const a=rankMass(h,out==="D"?55:0);for(let k=0;k<5;k++)if(a[k]>max[k]){max[k]=a[k];arg[k]=seed}}
  return {max,arg,merge,top5With86Free:max[4]+86};
}

function donorCalibration(bank,N){return bank.map(a=>{const h=Array(29).fill(0),min=Array(5).fill(Infinity),arg=Array(5).fill(-1);for(let i=0;i<N;i++)h[a[i]]++;for(let o=0;o<=a.length-N;o++){if(o){h[a[o-1]]--;h[a[o+N-1]]++}const row=h.slice().sort((a,b)=>b-a);let sum=0;for(let k=0;k<5;k++){sum+=row[k];if(sum<min[k]){min[k]=sum;arg[k]=o}}}return {length:a.length,windows:a.length-N+1,min,arg}})}

function disjointFirst(pairs){const used=new Set(),first=[],rest=[];for(const p of pairs){if(!used.has(p[0])&&!used.has(p[1])){first.push(p);used.add(p[0]);used.add(p[1])}else rest.push(p)}return {pairs:first.concat(rest),disjoint:first.length}}

function universalPairs(F,X,B,op,skip){const st=Uint8Array.from({length:256},(_,i)=>i),seen=new Map(),pairs=[];let merge=null;for(let i=0;i<F.length;i++){if(merge===null&&st.every(s=>s===st[0]))merge=i;if(!skip[i]){const key=String.fromCharCode(...st,X[i]);if(seen.has(key))pairs.push([seen.get(key),i]);else seen.set(key,i)}for(let seed=0;seed<256;seed++)st[seed]=step(B,op,st[seed],F[i])}return {...disjointFirst(pairs),merge}}

function constraints(F,X,B,op,skip,seed){let state=seed;const seen=new Int32Array(256*29).fill(-1),rows=Array.from({length:256},()=>[]),eq=[],ne=[];for(let i=0;i<F.length;i++){if(!skip[i]){const id=state*29+X[i];if(seen[id]>=0)eq.push([seen[id],i]);else{seen[id]=i;for(const j of rows[state])ne.push([j,i]);rows[state].push(i)}}state=step(B,op,state,F[i])}return {eq:disjointFirst(eq).pairs,ne:disjointFirst(ne).pairs}}

function compatible(a,o,eq,ne,eqStart=0){for(let z=eqStart;z<eq.length;z++){const [i,j]=eq[z];if(a[o+i]!==a[o+j])return false}for(const [i,j] of ne)if(a[o+i]===a[o+j])return false;return true}

function locate(F,X,B,op,skip,bank,fullLength=F.length){
  const u=universalPairs(F,X,B,op,skip),uSurv=bank.map(a=>{if(!u.pairs.length)return null;const list=[];for(let o=0;o<=a.length-fullLength;o++)if(compatible(a,o,u.pairs,[]))list.push(o);return Int32Array.from(list)});
  const counts=uSurv.map((v,j)=>v===null?bank[j].length-fullLength+1:v.length);
  const base={length:F.length,fullLength,universalPairs:u.pairs.length,disjoint:u.disjoint,merge:u.merge,windows:bank.map(a=>a.length-fullLength+1),universalSurvivors:counts};
  if(counts.every(x=>x===0))return {...base,groups:0,exact:[0,0,0,0],hits:[]};
  const groups=new Map();for(let s=0;s<256;s++){const p=constraints(F,X,B,op,skip,s),key=JSON.stringify(p);if(!groups.has(key))groups.set(key,{...p,seeds:[]});groups.get(key).seeds.push(s)}
  const hits=[],exact=[],checks=[];
  for(let b=0;b<bank.length;b++){const a=bank[b],max=a.length-fullLength,caches=new Map();let combos=0,numChecks=0;
    const list=d=>{if(!caches.has(d)){const r=[];for(let t=0;t+d<a.length;t++)if(a[t]===a[t+d])r.push(t);caches.set(d,Int32Array.from(r))}return caches.get(d)};
    for(const {eq,ne,seeds} of groups.values()){
      const test=(o,eqStart)=>{numChecks++;if(compatible(a,o,eq,ne,eqStart)){combos+=seeds.length;hits.push({bank:b,offset:o,seeds})}};
      if(uSurv[b]!==null){for(const o of uSurv[b])test(o,0)}
      else if(eq.length){const [i,j]=eq[0];for(const t of list(j-i)){const o=t-i;if(o>=0&&o<=max)test(o,1)}}
      else for(let o=0;o<=max;o++)test(o,0);
    }exact.push(combos);checks.push(numChecks);
  }
  return {...base,groups:groups.size,exact,checks,hits};
}

function makePerms(seed){let rng=seed>>>0;const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return rng>>>0};return Array.from({length:256},()=>{const a=Array.from({length:29},(_,j)=>j);for(let j=28;j>0;j--){const k=random()%(j+1);[a[j],a[k]]=[a[k],a[j]]}return a})}

function plant(P,first,B,driver,op,out,seed,keySeed){const perms=makePerms(keySeed),C=[],D=[];let s=seed,prev=0;for(let i=0;i<P.length;i++){const x=perms[s][P[i]],c=out==="C"?x:first[i]?P[i]:(prev+x)%29,d=(c-(first[i]?0:prev)+29)%29;C.push(c);D.push(d);s=step(B,op,s,driver==="C"?c:d);prev=c}let correct=0;s=seed;for(let i=0;i<P.length;i++){const p=out==="D"&&first[i]?C[i]:perms[s].indexOf(out==="C"?C[i]:D[i]);if(p===P[i])correct++;s=step(B,op,s,driver==="C"?C[i]:D[i])}if(correct!==P.length)throw Error("roundtrip failed");return {C,D,correct,perms}}

function blindPlant(data,radix,driver,op,out,bankId,offset,seed,keySeed){
  const B=data.tables.find(t=>t[0]===radix)[1],l=data.cuts[7],r=data.cuts[8],first=data.first.slice(l,r),L=r-l,train=2000,P=Array.from(data.bank[bankId].subarray(offset,offset+L)),p=plant(P,first,B,driver,op,out,seed,keySeed),skip=p.C.map((x,i)=>!first[i]&&x===p.C[i-1]||(out==="D"&&first[i]));
  const found=locate(p[driver].slice(0,train),p[out].slice(0,train),B,op,skip.slice(0,train),data.bank,L);
  const locations=new Set(found.hits.map(x=>x.bank+":"+x.offset));if(locations.size!==1||!locations.has(bankId+":"+offset)||!found.hits.some(h=>h.seeds.includes(seed)))throw Error("blind donor control not uniquely located");
  // Infer partial inverse chart only from training. Predict a held rune only
  // when all training-compatible seed/chart paths supply the same known value.
  const seeds=found.hits.flatMap(h=>h.seeds),preds=Array.from({length:L-train},()=>[]);
  for(const s0 of seeds){let s=s0;const chart=new Int16Array(256*29).fill(-1);for(let i=0;i<L;i++){const x=p[out][i],id=s*29+x;if(i<train&&!skip[i])chart[id]=P[i];else if(i>=train)preds[i-train].push(skip[i]?-1:chart[id]);s=step(B,op,s,p[driver][i])}}
  let covered=0,correct=0;for(let i=0;i<preds.length;i++){const q=preds[i];if(q[0]>=0&&q.every(x=>x===q[0])){covered++;if(q[0]===P[train+i])correct++}}if(covered!==correct)throw Error("incorrect held prediction");
  return {radix,driver,op,out,bankId,offset,seed,L,train,roundtrip:p.correct,locations:[...locations],compatibleSeeds:seeds,held:{covered,correct,total:L-train},locator:found};
}

function runMode(data,radix,driver,op,out,chapters=Array.from({length:9},(_,i)=>i)){const B=data.tables.find(t=>t[0]===radix)[1],capacity=fullCapacity(data,B,driver,op,out);const nativeP=Array.from({length:data.C.length},(_,i)=>data.native[i%data.native.length]),p=plant(nativeP,data.first,B,driver,op,out,84,0x33014225);const h=new Uint16Array(256*29);let s=84;for(let i=0;i<nativeP.length;i++){if(!(out==="D"&&data.first[i]))h[s*29+p[out][i]]++;s=step(B,op,s,p[driver][i])}const pc=rankMass(h,out==="D"?55:0);const nh=Array(29).fill(0);for(const x of nativeP)nh[x]++;nh.sort((a,b)=>b-a);let total=0;const nt=nh.slice(0,5).map(v=>total+=v);if(nt.some((v,i)=>v>pc[i]))throw Error("capacity rejected plant");
  const loc=chapters.map(j=>{const l=data.cuts[j],r=data.cuts[j+1],skip=data.ex.slice(l,r).map((x,k)=>x||(out==="D"&&data.first[l+k]));return {chapter:j,...locate(data[driver].slice(l,r),data[out].slice(l,r),B,op,skip,data.bank)}});
  return {radix,driver,op,out,capacity,plant:{roundtrip:p.correct,truth:nt,capacity:pc},loc};
}

const inputPaths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-grid-256.json","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt","resources/control/shakespeare_first300k.txt","resources/control/latin-vulgate-gp-wholewords.txt","resources/external/relikd-solved-gp29-native-v1.json"];
module.exports={setup,step,rankMass,fullCapacity,donorCalibration,disjointFirst,universalPairs,constraints,compatible,locate,makePerms,plant,blindPlant,runMode,inputPaths};
if(require.main===module){
  const fs=require("node:fs"),path=require("node:path");
  const raw=inputPaths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"));
  const data=setup(JSON.parse(raw[0]),JSON.parse(raw[1]),raw.slice(2,6),JSON.parse(raw[6]));
  const modes=[];
  const filter=process.argv[2];
  for(const radix of [60,59])for(const driver of ["C","D"])for(const op of ["xor","add"])for(const out of ["C","D"]){
    if(filter&&filter!==[radix,driver,op,out].join("-"))continue;
    modes.push(runMode(data,radix,driver,op,out));
  }
  const result={calibration:donorCalibration(data.bank,data.C.length),modes,blind:filter?[]:[blindPlant(data,60,"C","xor","C",0,1703,84,0x33014226),blindPlant(data,59,"D","add","D",2,45001,151,0x33014227)]};
  if(modes.some(m=>m.capacity.top5With86Free>=Math.min(...result.calibration.map(c=>c.min[4]))))throw Error("original capacity exclusion changed");
  console.log(JSON.stringify(result,null,2));
}
