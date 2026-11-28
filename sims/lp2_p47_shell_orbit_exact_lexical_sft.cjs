'use strict';
/** Exact lexical inverse of the position-preserving p47 symmetric shell orbit.
 * Minimize OOV word count over all arbitrary per-row nonzero scales, pair flips,
 * and independent common translations of the three reflected pairs.
 * No fitted key, beam, plaintext-order alteration, or cross-row state law.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const M=x=>((x%29)+29)%29;
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const code=(a,start=0,len=a.length)=>{let z=0;for(let i=start;i<start+len;i++)z=29*z+a[i];return z;};
const SUB=Array.from({length:29},(_,d)=>Array.from({length:29},(_,x)=>M(x-d)));
/** @param {number[]} row */
function deltas(row){
 const ds=[0,1,2].map(i=>M(row[i]-row[5-i])),out=new Map();
 for(let k=1;k<=14;k++)for(let mask=0;mask<8;mask++){
  const d=ds.map((x,i)=>M(k*x*(mask>>i&1?-1:1)));out.set(code(d),d);
 }
 return out;
}
function admissible(row,opts){return opts.has(code([M(row[0]-row[5]),M(row[1]-row[4]),M(row[2]-row[3])]));}
/** @param {object} gp @param {string} transcript @param {string} dictionary */
function inputs(gp,transcript,dictionary){
 const ri=new Map(gp.runes.map((x,i)=>[x,i]));
 const words=(transcript.split('%').slice(0,55).join('').replace(/\/\r?\n/g,'').replace(/[\r\n%]/g,'').match(new RegExp('['+gp.runes.join('')+']+','gu'))||[]).map(w=>[...w].map(x=>ri.get(x)));
 const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
 assert.equal(words.length,2896);assert(same(words.flat(),tape));
 const start=gp.pages.filter(p=>p.page<47).reduce((n,p)=>n+p.indices.length,0)+38;
 const target=tape.slice(start,start+174),slots=[];let pos=0;
 for(let i=0;i<words.length;i++){const n=words[i].length;if(pos+n>start&&pos<start+174)slots.push({ordinal:i,start:pos-start,len:n});pos+=n;}
 assert.equal(slots.length,40);assert.equal(slots[0].start,0);assert.equal(slots.at(-1).start+slots.at(-1).len,174);
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length),bylen=Array.from({length:30},()=>new Map());
 for(const line of dictionary.split(/\r?\n/)){
  const m=/^([a-z]+)\s+(\d+)$/i.exec(line.trim());if(!m)continue;
  let s=m[1].toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S'),a=[];
  while(s){if(s.startsWith('ING')){a.push(21);s=s.slice(3);continue;}if(s.startsWith('IO')){a.push(27);s=s.slice(2);continue;}const t=tokens.find(([v])=>s.startsWith(v));if(!t){a=[];break;}a.push(t[1]);s=s.slice(t[0].length);}
  if(a.length&&a.length<30)bylen[a.length].set(a.join(','),a);
 }
 const lex=bylen.map(x=>[...x.values()]);
 assert.equal(lex.reduce((n,a)=>n+a.length,0),29060);
 return {target,slots,lex,bylen,spell:a=>a.map(i=>gp.translit[i]).join('')};
}
/** Add all distinct minimal-cost predecessors of a state; store one exact witness. */
function accumulate(map,key,cost,count,witness,row){
 const old=map.get(key);
 if(!old||cost<old.cost)map.set(key,{cost,count,witness:row?{previous:witness,row:row.slice()}:witness});
 else if(cost===old.cost)old.count+=count;
}
/** @param {number[]} cipher @param {object[]} slots @param {number[][][]} lex */
function decode(cipher,slots,lex){
 let live=new Map([[-1,{cost:0,count:1n,witness:null}]]);const stats=[];
 const sets=lex.map((ws,n)=>new Set(n<=6?ws.map(w=>code(w)):[]));
 for(let r=0;r<29;r++){
  const lo=6*r,hi=lo+6,c=cipher.slice(lo,hi),opts=deltas(c);
  const pieces=slots.filter(s=>s.start+s.len>lo&&s.start<hi).map(s=>({...s,offset:Math.max(0,lo-s.start),rowPos:Math.max(0,s.start-lo),size:Math.min(hi,s.start+s.len)-Math.max(lo,s.start),incoming:s.start<lo,outgoing:s.start+s.len>hi}));
  const left=pieces[0].incoming?pieces[0]:null,right=pieces.at(-1).outgoing?pieces.at(-1):null;
  const next=new Map();
  if(left&&right&&left.ordinal===right.ordinal){
   // Same dictionary candidate on both row boundaries: no transition ambiguity.
   for(const [id,e] of live){
    if(id===-1){accumulate(next,id,e.cost,e.count*BigInt(opts.size*29**3),e.witness,c);continue;}
    const row=lex[left.len][id].slice(left.offset,left.offset+6);
    if(admissible(row,opts))accumulate(next,id,e.cost,e.count,e.witness,row);
   }
  }else{
   const leftMap=new Map(),wild=live.get(-1),full=pieces.filter(s=>!s.incoming&&!s.outgoing);
   if(left)for(const [id,e] of live)if(id!==-1){
    const frag=code(lex[left.len][id],left.offset,left.size);
    accumulate(leftMap,frag,e.cost,e.count,e.witness,null);
   }
   const rightMap=new Map();
   if(right)for(let id=0;id<lex[right.len].length;id++){
    const frag=code(lex[right.len][id],0,right.size);
    if(!rightMap.has(frag))rightMap.set(frag,[]);
    rightMap.get(frag).push(id);
   }
   const best=new Map(),row=Array(6);
   // Unique delta triples times all first-half assignments enumerates the entire
   // six-rune orbit exactly once, including zero differences.
   for(const d of opts.values())for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let cc=0;cc<29;cc++){
    row[0]=a;row[1]=b;row[2]=cc;row[3]=SUB[d[2]][cc];row[4]=SUB[d[1]][b];row[5]=SUB[d[0]][a];
    let e=left?leftMap.get(code(row,0,left.size)):wild;
    let count=e?.count??0n;
    if(left&&wild){if(!e||wild.cost<e.cost){e=wild;count=wild.count;}else if(wild.cost===e.cost)count+=wild.count;}
    if(!e)continue;
    let cost=e.cost;
    for(const s of full)if(!sets[s.len].has(code(row,s.rowPos,s.size)))cost++;
    if(right){
     const frag=code(row,right.rowPos,right.size);
     if(rightMap.has(frag))accumulate(best,frag,cost,count,e.witness,row);
     accumulate(best,-1,cost+1,count,e.witness,row); // OOV new carried word
    }else accumulate(best,-1,cost,count,e.witness,row);
   }
   if(right){
    for(const [frag,e] of best){
     if(frag===-1)next.set(-1,e);
     else for(const id of rightMap.get(frag))next.set(id,e);
    }
   }else next.set(-1,best.get(-1));
  }
  assert(next.size>0&&[...next.values()].every(Boolean));
  live=next;
  stats.push({row:r,deltaTriples:opts.size,live:live.size,minOov:Math.min(...[...live.values()].map(x=>x.cost))});
 }
 assert.equal(live.size,1);const end=live.get(-1),rows=[];let w=end.witness;
 while(w){rows.push(w.row);w=w.previous;}
 const p=rows.reverse().flat();assert.equal(p.length,174);
 for(let r=0;r<29;r++)assert(admissible(p.slice(r*6,r*6+6),deltas(cipher.slice(r*6,r*6+6))));
 const oov=slots.filter(s=>!lex[s.len].some(a=>same(a,p.slice(s.start,s.start+s.len)))).map(s=>s.ordinal);
 assert.equal(oov.length,end.cost);
 return {minOov:end.cost,count:end.count.toString(),p,oov,stats};
}
/** Compute and verify an exact direct-position forward affine-shell witness. */
function replay(p,c){
 const keys=[];
 for(let r=0;r<29;r++){
  let found;
  for(let k=1;k<=28&&!found;k++){
   const flips=[],shifts=[];let ok=true;
   for(let s=0;s<3;s++){
    const i=6*r+s,j=6*r+5-s,d=M(k*(p[i]-p[j])),e=M(c[i]-c[j]);
    if(d!==e&&M(-d)!==e){ok=false;break;}
    const flip=d!==e,shift=M(c[i]-k*p[flip?j:i]);flips.push(flip);shifts.push(shift);
    assert.equal(M(k*p[flip?i:j]+shift),c[j]);
   }
   if(ok)found={scale:k,flips,shifts};
  }
  assert(found);keys.push(found);
 }
 return keys;
}
function experiment(gp,transcript,dictionary){
 const {target,slots,lex,spell}=inputs(gp,transcript,dictionary);
 const original=decode(target,slots,lex);original.keys=replay(original.p,target);
 original.words=slots.map(s=>spell(original.p.slice(s.start,s.start+s.len)));
 // Matched-length planted dictionary sequence, deterministic arbitrary row action.
 const truth=slots.flatMap((s,i)=>lex[s.len][(131*i+19)%lex[s.len].length]),cipher=Array(174);
 for(let r=0;r<29;r++)for(let s=0;s<3;s++){
  const i=6*r+s,j=6*r+5-s,k=1+(7*r)%28,b=M(r+3*s),flip=(r+s)%2;
  cipher[i]=M(k*truth[flip?j:i]+b);cipher[j]=M(k*truth[flip?i:j]+b);
 }
 replay(truth,cipher);
 const plant=decode(cipher,slots,lex);assert.equal(plant.minOov,0);replay(plant.p,cipher);
 return {slots,original,plant:{minOov:plant.minOov,count:plant.count,truthMatches:plant.p.filter((x,i)=>x===truth[i]).length,stats:plant.stats}};
}
module.exports={experiment,decode,inputs,replay};
if(require.main===module){
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 console.log(JSON.stringify(experiment(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/liber-primus/lp2-transcription.txt'),read('resources/control/english_wordfreq_textblob.txt')),null,2));
}
