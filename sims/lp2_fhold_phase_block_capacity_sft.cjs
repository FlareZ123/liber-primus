'use strict';
/** Reproduce exact phase-block bounds and pinned native-window comparisons.
 * Build the adjacent C++17 solver, then run:
 * node sims/lp2_fhold_phase_block_capacity_sft.cjs <solver-executable> [period]
 */
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const binary=path.resolve(process.argv[2]||'fhold_capacity.exe');
const only=process.argv[3]===undefined?null:Number(process.argv[3]);
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const c=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const order=[18,3,15,24,9,10,16,4,1,20,23,5,2,8,19];
const sizes=[5,8,10,12,15];
const masks=new Map(sizes.map(n=>[n,order.slice(0,n).reduce((a,b)=>a+(1<<b),0)]));
const donors=['gibran_prophet_58585.txt','shakespeare_first300k.txt','emerson_essays_2944.txt'];
const tokens=c.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
/** @param {string} text @returns {number[]} */
function gp(text){
 const a=[];
 for(const w of text.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').match(/[A-Z]+/g)||[]){
  for(let i=0;i<w.length;){
   if(w.startsWith('ING',i)){a.push(21);i+=3;continue;}
   if(w.startsWith('IO',i)){a.push(27);i+=2;continue;}
   const z=tokens.find(x=>w.startsWith(x.t,i));assert(z);a.push(z.i);i+=z.t.length;
  }
 }return a;
}
/** @param {number[]} tape @returns {string} */
function fnv(tape){let h=14695981039346656037n;for(const x of tape)h=BigInt.asUintN(64,(h^BigInt(x))*1099511628211n);return h.toString(16).padStart(16,'0');}
/** @param {number[]} tape @param {number} n */
function windowMin(tape,n){
 const counts=sizes.map(()=>0),mins=sizes.map(()=>Infinity);
 for(let i=0;i<tape.length;i++){
  for(let k=0;k<sizes.length;k++){
   const m=masks.get(sizes[k]);counts[k]+=(m>>tape[i])&1;
   if(i>=n)counts[k]-=(m>>tape[i-n])&1;
   if(i>=n-1)mins[k]=Math.min(mins[k],counts[k]);
  }
 }
 return {runes:tape.length,windows:tape.length-n+1,mins};
}
/** @param {string[]} args @returns {string} */
function run(args){const r=spawnSync(binary,args,{encoding:'utf8',maxBuffer:16*1024*1024});if(r.error)throw r.error;assert.equal(r.status,0,r.stderr);return r.stdout.trim();}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'lp2-fhold-'));
/** @param {number[]} tape @param {number} q @param {number} top @param {number} block */
function solve(tape,q,top,block){
 const f=path.join(temp,'tape.txt');fs.writeFileSync(f,tape.map(x=>x.toString(29)).join('')+'\n');
 const z=JSON.parse(run([f,String(q),String(masks.get(top)),String(block)]));
 assert.equal(z.runes,tape.length);assert.equal(z.q,q);assert.equal(z.mask,masks.get(top));
 assert.equal(z.blocks.reduce((a,b)=>a+b.score,0),z.bound);return z;
}
try{
 const selftest=run(['--selftest']);
 const tape=c.pages.filter(p=>p.page>=40&&p.page<=55).flatMap(p=>p.indices);
 const chapter=c.pages.filter(p=>p.page>=40&&p.page<=53).flatMap(p=>p.indices);
 assert.equal(tape.length,3316);assert.equal(fnv(tape),'be6c056ed7b1bd0a');
 assert.equal(chapter.length,3008);assert.equal(fnv(chapter),'d648cc2317d5021f');
 const donorStreams=donors.map(p=>gp(read('resources/control/'+p)));
 assert.deepEqual(donorStreams.map(a=>a.length),[62492,217106,321327]);
 const controls=donorStreams.map((a,i)=>({donor:donors[i],...windowMin(a,tape.length)}));
 const chapterControls=donorStreams.map((a,i)=>({donor:donors[i],...windowMin(a,chapter.length)}));
 const minima=sizes.map((_,i)=>Math.min(...controls.map(x=>x.mins[i])));
 assert.deepEqual(minima,[1136,1800,2108,2407,2708]);
 const spec=[
  [14,5,4,996],[15,5,4,1008],[16,5,4,1010],[17,5,4,1067],
  [18,5,4,1067],[19,5,4,1083],[20,5,4,1092],[21,5,4,1120],
  [22,8,3,1726],[23,8,3,1695],[24,8,3,1690],[25,8,3,1760],
  [26,8,3,1744],[27,8,3,1746],[28,8,3,1799],[29,8,3,1796],
  [30,10,3,2071],[31,10,3,2103],[32,12,3,2357],[33,12,3,2345],
  [34,12,3,2381],[35,12,3,2397],[36,12,4,2280],[37,12,4,2291],
  [38,12,4,2320],[39,12,4,2330],[40,12,4,2329],[41,12,4,2360],
  [42,12,4,2372],[43,12,4,2379],[44,12,4,2375],[45,12,4,2391],[46,12,4,2404]
 ];
 const results=[];
 for(const [q,top,b,expected] of spec){
  if(only!==null&&q!==only)continue;
  const z=solve(tape,q,top,b);assert.equal(z.bound,expected);
  const min=minima[sizes.indexOf(top)];assert(z.bound<min);
  results.push({...z,top,min,gap:min-z.bound});
  console.error('q'+q+' upper '+z.bound+' < '+min);
 }
 const chapter16=solve(chapter,16,5,4);assert.equal(chapter16.bound,939);
 assert(chapterControls.every(x=>x.mins[0]>chapter16.bound));
 // Source-native positive, independent fixed key and real F bypass.
 const p57=c.pages.find(p=>p.page===57).indices;
 const plain=Array.from({length:3316},(_,i)=>p57[i%p57.length]);
 const key=[17,3,24,7,13,2,11,9,8,21,6,5,0,28,16,1];
 let phase=0,held=0;const encrypted=plain.map(x=>{if(x===0){held++;return 0;}const y=(x+key[phase])%29;phase=(phase+1)%key.length;return y;});
 phase=0;const replay=encrypted.map((x,i)=>{if(plain[i]===0){assert.equal(x,0);return 0;}const y=(x-key[phase]+29)%29;phase=(phase+1)%key.length;return y;});
 assert.deepEqual(replay,plain);
 const count=plain.filter(x=>(masks.get(5)>>x)&1).length,plant=solve(encrypted,16,5,3);
 assert.equal(count,1290);assert.equal(held,105);assert.equal(plant.bound,1833);assert(plant.bound>=count);
 console.log(JSON.stringify({selftest,source:{runes:tape.length,visibleF:tape.filter(x=>x===0).length,fnv:fnv(tape)},controls,minima,results,chapter16,chapterControls,plant:{held,count,bound:plant.bound,visibleF:encrypted.filter(x=>x===0).length}},null,2));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
