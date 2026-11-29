"use strict";
/** Affine/projective word-private outer maps; arbitrary deterministic state encoders. Node.js CJS. */
const fs=require("node:fs");
const path=require("node:path");
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt","resources/liber-primus/lp1-plaintext-reference.txt"];
function experiment(files,includeWitness=false){
 const gp=JSON.parse(files[0]),lut=new Map(gp.runes.map((x,i)=>[x,i])),src=[];
 const mod=x=>(x%29+29)%29, inv=Array(29).fill(0);
 for(let x=1;x<29;x++)for(let y=1;y<29;y++)if(x*y%29===1){inv[x]=y;break}
 const check=(x,m)=>{if(!x)throw Error(m)};
 let w=[];function finish(){if(w.length)src.push(w);w=[]}
 for(const ch of files[1].split("%").slice(0,55).join("%")){if(lut.has(ch))w.push(lut.get(ch));else if(ch!=="%"&&ch!=="/"&&!/\s/.test(ch))finish()}finish();
 const pp=gp.pages.filter(p=>p.page<=55),tape=pp.flatMap(p=>p.indices),pageByRune=pp.flatMap(p=>p.indices.map(()=>p.page));
 check(src.length===2896&&src.flat().join(",")===tape.join(",")&&tape.length===12956,"canonical alignment");
 const bounds=[2,7,14,22,26,32,39,53,55],chapter=p=>bounds.findIndex(x=>p<=x);
 let pos=0;const meta=src.map(c=>{const out={page:pageByRune[pos],end:pageByRune[pos+c.length-1],offset:pos};pos+=c.length;return out});
 check(Math.max(...src.map(c=>c.length))<31,"mask width");
 const tokens=gp.translit.map((v,k)=>[v,k]).sort((a,b)=>b[0].length-a[0].length);
 /** @param {string} word */
 function encode(word){const s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),out=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){out.push(21);i+=3;continue}if(s.startsWith("IO",i)){out.push(27);i+=2;continue}const z=tokens.find(v=>s.startsWith(v[0],i));if(!z)throw Error(s);out.push(z[1]);i+=z[0].length}return out}
 const pools=files.slice(2,5).map(s=>{const m=new Map();for(const word of s.match(/[A-Za-z]+/g)||[]){const p=encode(word);if(!m.has(p.length))m.set(p.length,[]);m.get(p.length).push(p)}return m});
 const author=new Map(),sections=files[5].split(/### (\d+)\n/);
 for(let i=1;i<sections.length;i+=2){if(![1,3,6,9,10,11,12,13,14,15,57].includes(+sections[i]))continue;for(const word of sections[i+1].replace(/^\[[^\n]*\]$/gm,"").match(/[A-Za-z]+/g)||[]){const p=encode(word);if(!author.has(p.length))author.set(p.length,[]);author.get(p.length).push(p)}}
 pools.push(author);
 let seed=0x29af3301;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 function sample(pool){return src.map(c=>{const v=pool.get(c.length);return v?v[rand(v.length)]:null})}
 const key=v=>v.join(","),fmask=v=>v.reduce((m,x,j)=>x===0?(m|(1<<j)):m,0),strip=(v,m)=>v.filter((_,j)=>!(m&(1<<j)));
 /** Canonical orbit in AGL(1,29) or PGL(2,29); 29 represents infinity only in the signature. @param {number[]} v @param {string} mode */
 function shape(v,mode){if(v.length<2)return key(v.map(()=>0));const a=v[0],b=v.find(x=>x!==a);if(b===undefined)return key(v.map(()=>0));
  if(mode==="affine")return key(v.map(x=>mod((x-a)*inv[mod(b-a)])));
  const c=v.find(x=>x!==a&&x!==b);if(c===undefined)return key(v.map(x=>x===a?0:1));
  return key(v.map(x=>x===c?29:mod((x-a)*(b-c)*inv[mod((x-c)*(b-a))])));
 }
 /** @param {number[][]} C */
 function build(C){const masks=C.map(fmask);return [0,1,2].map(scope=>{const m=new Map();for(let i=0;i<C.length;i++){if(scope===2&&meta[i].page!==meta[i].end)continue;const s=scope===0?0:scope===1?chapter(meta[i].page):meta[i].page,k=s+":"+C[i].length;if(!m.has(k))m.set(k,{indices:[],cache:new Map()});m.get(k).indices.push(i)}return {m,C,masks}})}
 /** @param {{indices:number[],cache:Map}} g */
 function binsFor(G,g,mask,mode){const k=mode+":"+mask;if(g.cache.has(k))return g.cache.get(k);const m=new Map();for(const i of g.indices){if((G.masks[i]&mask)!==mask)continue;const s=shape(strip(G.C[i],mask),mode);if(!m.has(s))m.set(s,[]);m.get(s).push(i)}const counts=[...m.values()].map(v=>v.length).sort((a,b)=>b-a);let sum=0;const out={m,prefix:[0,...counts.map(v=>sum+=v)],total:sum};g.cache.set(k,out);return out}
 const levels=[1,5,8,13,29];
 /** Lower bound under any deterministic word encoder E_s, arbitrary per-word outer maps, and optional plaintext-F holds. @param {(number[]|null)[]} P */
 function fit(P,G,mode,hold){let lower=1,impossible=false,missing=0,words=0;const errors=levels.map(()=>0);
  for(const g of G.m.values()){const pm=new Map();for(const i of g.indices){const p=P[i];if(!p){missing++;continue}words++;const mask=hold?fmask(p):0;if(!pm.has(mask))pm.set(mask,new Map());const m=pm.get(mask),k=key(p);m.set(k,(m.get(k)||0)+1)}
   for(const [mask,m] of pm){const {prefix:c,total}=binsFor(G,g,mask,mode),p=[...m.values()].sort((a,b)=>b-a);let d=0,t=0;const e=levels.map(()=>0);
    for(let k=1;k<=p.length;k++){d+=p[k-1];while(t<c.length-1&&c[t]<d)t++;
     if(total<d)impossible=true;else lower=Math.max(lower,Math.ceil(t/k));
     for(let j=0;j<levels.length;j++)e[j]=Math.max(e[j],d-c[Math.min(c.length-1,k*levels[j])]);
    }for(let j=0;j<levels.length;j++)errors[j]+=e[j];
   }
  }return {words,missing,lower:impossible?null:lower,impossible,errors}
 }
 const orig=build(src),modes=["affine","projective"],scopeNames=["global","chapter","page"];
 const original={};for(const mode of modes){original[mode]=orig.map(G=>{let words=0,types=0,pairs=0;const byLength={};for(const g of G.m.values()){const {m}=binsFor(G,g,0,mode),n=g.indices.length,l=src[g.indices[0]].length,a=byLength[l]??={words:0,types:0,pairs:0};words+=n;types+=m.size;a.words+=n;a.types+=m.size;for(const b of m.values()){const v=b.length*(b.length-1)/2;pairs+=v;a.pairs+=v}}return {words,types,pairs,byLength}})}
 const donors=["Shakespeare","Gibran","Emerson","Selected solved-author reference"];
 const stats=v=>{if(!v.length)return null;const a=v.slice().sort((a,b)=>a-b);return [a[0],a[Math.floor(a.length/2)],a[a.length-1]]};
 const controls=[];const first=[];
 for(let d=0;d<pools.length;d++){const records=[];for(let trial=0;trial<128;trial++){const p=sample(pools[d]);if(trial===0)first.push(p);const row={};for(const mode of modes)for(const hold of [false,true])row[mode+":"+hold]=orig.map(G=>fit(p,G,mode,hold));records.push(row)}
  const out={source:donors[d],trials:records.length,models:{}};
  for(const name of Object.keys(records[0]))out.models[name]=scopeNames.map((scope,s)=>{const a=records.map(x=>x[name][s]);return {scope,words:stats(a.map(x=>x.words)),missing:stats(a.map(x=>x.missing)),stateLower:stats(a.filter(x=>!x.impossible).map(x=>x.lower)),impossibleAnyState:a.filter(x=>x.impossible).length,deficits:Object.fromEntries(levels.map((k,j)=>[k,stats(a.map(x=>x.errors[j]))]))}});
  controls.push(out)
 }
 /** Matrix action on a finite point. @param {number[]} M @param {number} x */
 function apply(M,x){const d=mod(M[2]*x+M[3]);check(d!==0,"finite pole");return mod((M[0]*x+M[1])*inv[d])}
 const inverse=M=>[M[3],mod(-M[1]),mod(-M[2]),M[0]];
 const mul=(A,B)=>[mod(A[0]*B[0]+A[1]*B[2]),mod(A[0]*B[1]+A[1]*B[3]),mod(A[2]*B[0]+A[3]*B[2]),mod(A[2]*B[1]+A[3]*B[3])];
 function normal(v){const a=v[0],b=v.find(x=>x!==a),c=v.find(x=>x!==a&&x!==b);return [mod(b-c),mod(-(b-c)*a),mod(b-a),mod(-(b-a)*c)]}
 /** Recover an actual orbit map from two equal signatures. @param {number[]} v @param {number[]} c @param {string} mode */
 function relation(v,c,mode){check(v.length===c.length&&shape(v,mode)===shape(c,mode),"orbit mismatch");if(!v.length)return [1,0,0,1];const j=v.findIndex(x=>x!==v[0]);if(j<0)return [1,mod(c[0]-v[0]),0,1];
  if(mode==="affine"||new Set(v).size<3){const a=mod((c[j]-c[0])*inv[mod(v[j]-v[0])]);return [a,mod(c[0]-a*v[0]),0,1]}
  return mul(inverse(normal(c)),normal(v))
 }
 const plant=[];
 for(const mode of modes)for(const hold of [false,true])for(const S of [1,5,8,13]){
  const p=sample(pools[0]);check(p.every(Boolean),"plant needs full length register");
  const charts=Array.from({length:S},()=>Array.from({length:5},()=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}));
  let replay=0;
  const C=p.map(v=>{const z=rand(S),m=hold?fmask(v):0,cons=strip(v,m),e=cons.map((x,j)=>charts[z][j%5][x]),a=1+rand(28),b=rand(29);let M=[a,b,0,1];
   if(mode==="projective"&&e.length){const candidates=Array.from({length:29},(_,x)=>x).filter(x=>!e.includes(x)),pole=candidates[rand(candidates.length)];M=[b,mod(a-b*pole),1,mod(-pole)]}
   const c=e.map(x=>apply(M,x));const dec=c.map((x,j)=>charts[z][j%5].indexOf(apply(inverse(M),x)));check(key(dec)===key(cons),"plant inverse");
   let k=0;const out=v.map((x,j)=>m&(1<<j)?0:c[k++]);let l=0;check(key(out.map((x,j)=>m&(1<<j)?0:dec[l++]))===key(v),"plant held inverse");replay+=v.length;return out});
  const B=build(C),gates=B.map(G=>fit(p,G,mode,hold));check(gates.every(x=>!x.impossible&&x.lower<=S),"false state bound on plant");
  plant.push({mode,hold,states:S,exactRunes:replay,bounds:gates.map(x=>x.lower)})
 }
 /** A constructive H-shuffle witness with injective E_s and word-private invertible orbit maps. */
 function witness(P,mode){check(P.every(Boolean),"witness missing lengths");const G=orig[0],used=new Map(),records=Array(src.length),inverseTable=new Map();let upper=1,wordCount=0,runeCount=0,adjusted=0;
  for(const g of G.m.values()){
   const types=new Map();for(const i of g.indices){const k=key(P[i]);if(!types.has(k))types.set(k,[]);types.get(k).push(i)}
   const buckets=[...binsFor(G,g,0,mode).m.values()].map(v=>v.slice());
   const rows=[...types.values()].sort((a,b)=>b.length-a.length||a[0]-b[0]);
   for(const row of rows){let remaining=row.length,z=0,usedP=0;
    while(remaining){let j=-1;for(let k=0;k<buckets.length;k++){const n=buckets[k].length;if(!n)continue;if(j<0||(n>=remaining&&buckets[j].length<remaining)||(n>=remaining&&buckets[j].length>=remaining&&n<buckets[j].length)||(n<remaining&&buckets[j].length<remaining&&n>buckets[j].length))j=k}
     check(j>=0,"transport exhausted");const bucket=buckets[j],take=Math.min(remaining,bucket.length),idx=bucket.slice(bucket.length-take),target=src[idx[0]],k=z+":"+target.length;let set=used.get(k);if(!set)used.set(k,set=new Set());let rep=target.slice();
     if(set.has(key(rep))){let found=false;for(let a=1;a<29&&!found;a++)for(let b=0;b<29&&!found;b++){const v=target.map(x=>mod(a*x+b));if(!set.has(key(v))){rep=v;found=true}}if(!found&&mode==="projective"){for(let pole=0;pole<29&&!found;pole++)if(!target.includes(pole))for(let a=1;a<29&&!found;a++)for(let b=0;b<29&&!found;b++){const v=target.map(x=>mod(b+a*inv[mod(x-pole)]));if(!set.has(key(v))){rep=v;found=true}}}check(found,"injective representative allocation failed");adjusted++}
     set.add(key(rep));const ik=z+":"+key(rep);check(!inverseTable.has(ik),"encoder collision");inverseTable.set(ik,P[row[0]]);
     for(let u=0;u<take;u++){const t=idx[u],pidx=row[usedP++],M=relation(rep,src[t],mode);const c=rep.map(x=>apply(M,x)),e=src[t].map(x=>apply(inverse(M),x)),plain=inverseTable.get(z+":"+key(e));check(key(c)===key(src[t])&&key(plain)===key(P[pidx])&&!records[t],"exact witness replay");records[t]={target:t,source:pidx,state:z,representative:rep,matrix:M};wordCount++;runeCount+=plain.length}
     bucket.length-=take;remaining-=take;z++;
    }upper=Math.max(upper,z)
   }
   check(buckets.every(v=>v.length===0),"unassigned cipher")
  }
  check(wordCount===src.length&&runeCount===tape.length&&new Set(records.map(x=>x.source)).size===src.length,"witness bijection");
  const lower=fit(P,G,mode,false).lower;check(lower<=upper,"witness upper below lower");
  return {mode,lower,upper,exactMinimum:lower===upper,words:wordCount,runes:runeCount,partialEncoderEntries:inverseTable.size,adjustedRepresentatives:adjusted,...(includeWitness?{records}: {})}
 }
 const witnesses=[];for(let d=0;d<2;d++)for(const mode of modes)witnesses.push({source:donors[d],...witness(first[d],mode)});
 return {status:"No recovered LP2 plaintext; arbitrary-state orbit capacity and exact witness",original,controls,plant,witnesses,seed:"0x29af3301",trialsPerDonor:128,scopeNames,levels};
}
if(require.main===module){const files=paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8")); console.log(JSON.stringify(experiment(files,process.argv.includes("--witness")),null,2));}
module.exports={experiment,paths};
