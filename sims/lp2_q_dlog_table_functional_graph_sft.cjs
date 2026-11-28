'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const MOD=29;

const corpus=JSON.parse(fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const ink=JSON.parse(fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-ink-annotations.json'),'utf8'));
const grid=JSON.parse(fs.readFileSync(path.join(ROOT,'resources/liber-primus/lp2-grid-256.json'),'utf8'));
const signed=fs.readFileSync(path.join(ROOT,'resources/historical/cicada2016-4gq25-outguess.asc'),'utf8');
const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
const mod=x=>((x%MOD)+MOD)%MOD;
const mul=(x,y)=>[mod(x[0]*y[0]+8*x[1]*y[1]),mod(x[0]*y[1]+x[1]*y[0]+3*x[1]*y[1])];
const ev=a=>{let z=[0,0],p=[1,0];for(const c of a){z=[mod(z[0]+c*p[0]),mod(z[1]+c*p[1])];p=mul(p,[0,1]);}return z;};
const Q=[17,24];

const words=signed.split('-----BEGIN PGP SIGNATURE-----')[0].match(/\b[A-Za-z]+\b/g)
 .filter(w=>!['BEGIN','PGP','SIGNED','MESSAGE','Hash','SHA'].includes(w)).map(w=>w.toUpperCase());
assert.equal(words.length,43);

const dlog=new Map();let state=[1,0];
for(let k=0;k<840;k++){dlog.set(state.join(','),k);state=mul(state,Q);}
assert.deepEqual(state,[1,0]);

const red=[];
for(const pr of ink.pages)for(const sp of(pr.red_spans||[])){
 const residue=ev([...sp.runes].map(r=>runeIndex.get(r)));
 if(residue[0]===0&&residue[1]===0)continue;
 const k=dlog.get(residue.join(','));assert.notEqual(k,undefined);
 red.push({page:pr.page,start:sp.start,length:sp.length,k});
}
assert.equal(red.length,17);
const uniqueRed=[...new Map(red.map(r=>[r.k,r])).values()];
assert.equal(uniqueRed.length,16);
const redByK=new Map();
for(const r of red){
  if(!redByK.has(r.k))redByK.set(r.k,[]);
  redByK.get(r.k).push(r);
}

const tokens=grid.pages.flatMap(p=>p.tokens),a60=grid.alphabet,a59=a60.replace('f','');
const value=(token,alphabet,radix)=>{
 const hi=alphabet.indexOf(token[0]),lo=alphabet.indexOf(token[1]);
 return hi<0||lo<0?null:radix*hi+lo;
};

function analyze(radix,alphabet){
 const steps=Array.from({length:MOD},(_,i)=>value(tokens[i],alphabet,radix));
 assert(steps.every(Number.isInteger));
 const next=k=>(k+steps[k%MOD])%840;
 const cycleId=new Array(840).fill(null),onCycle=new Array(840).fill(false),distance=new Array(840).fill(null),cycles=[];
 for(let start=0;start<840;start++){
   if(cycleId[start]!==null)continue;
   const path=[],pos=new Map();let x=start;
   while(cycleId[x]===null&&!pos.has(x)){pos.set(x,path.length);path.push(x);x=next(x);}
   let id;
   if(pos.has(x)){
     const cut=pos.get(x),cycle=path.slice(cut);id=cycles.length;cycles.push(cycle);
     for(const v of cycle){cycleId[v]=id;onCycle[v]=true;distance[v]=0;}
     for(let i=cut-1;i>=0;i--){cycleId[path[i]]=id;distance[path[i]]=distance[next(path[i])]+1;}
   }else{
     id=cycleId[x];
     for(let i=path.length-1;i>=0;i--){cycleId[path[i]]=id;distance[path[i]]=distance[next(path[i])]+1;}
   }
 }
 const basins=cycles.map((cycle,id)=>({id,length:cycle.length,basin:cycleId.filter(x=>x===id).length,minState:Math.min(...cycle)}));
 const redOnCycle=uniqueRed.filter(r=>onCycle[r.k]).map(r=>({...r,cycle:cycleId[r.k]}));
 return {radix,steps,next,cycles,cycleId,onCycle,distance,basins,redOnCycle};
}

const b60=analyze(60,a60),b59=analyze(59,a59);
assert.deepEqual(b60.cycles.map(c=>c.length).sort((a,b)=>a-b),[4,4,4,4,4,4,4,54]);
assert.deepEqual(b59.cycles.map(c=>c.length).sort((a,b)=>a-b),[14,14,53]);
assert.deepEqual(b60.redOnCycle.map(r=>[r.page,r.start,r.k]).sort((a,b)=>a[2]-b[2]),[
 [6,71,456],[39,119,516],[7,194,603],[57,0,748],
]);
assert.equal(b59.redOnCycle.length,0);

const p39=red.find(r=>r.page===39&&r.start===119);assert(p39);
const p39Cycle=b60.cycles[b60.cycleId[p39.k]];
assert.equal(p39Cycle.length,54);
assert.equal(b60.basins.find(x=>x.id===b60.cycleId[p39.k]).basin,753);

const seq=[];let k=p39.k;
for(let step=0;step<p39Cycle.length;step++){
 const row=Math.floor(k/29),col=k%29,direction=b60.steps[col];
 seq.push({step,k,coord:[row,col],words:[words[row]||null,words[col]||null],directionWord:words[col]||null,tableValue:direction});
 k=b60.next(k);
}
assert.equal(k,p39.k);
assert.deepEqual(seq.slice(0,3).map(x=>[x.k,x.coord,x.words]),[
 [516,[17,23],['THE','ROAD']],
 [603,[20,23],['MEANING','ROAD']],
 [690,[23,23],['ROAD','ROAD']],
]);

const redCyclePositions=seq
 .map((x,i)=>({i,x}))
 .filter(({x})=>uniqueRed.some(r=>r.k===x.k))
 .map(({i,x})=>({stepFromP39:i,k:x.k,coord:x.coord,words:x.words,red:uniqueRed.filter(r=>r.k===x.k).map(r=>[r.page,r.start,r.length])}));
assert.deepEqual(redCyclePositions,[
 {stepFromP39:0,k:516,coord:[17,23],words:['THE','ROAD'],red:[[39,119,3]]},
 {stepFromP39:1,k:603,coord:[20,23],words:['MEANING','ROAD'],red:[[7,194,14]]},
 {stepFromP39:7,k:456,coord:[15,21],words:['WORDS','IS'],red:[[6,71,11]]},
 {stepFromP39:19,k:748,coord:[25,23],words:['THEIR','ROAD'],red:[[57,0,7]]},
]);

const redArcLengths=[
 redCyclePositions[1].stepFromP39-redCyclePositions[0].stepFromP39,
 redCyclePositions[2].stepFromP39-redCyclePositions[1].stepFromP39,
 redCyclePositions[3].stepFromP39-redCyclePositions[2].stepFromP39,
 p39Cycle.length-redCyclePositions[3].stepFromP39+redCyclePositions[0].stepFromP39,
];
assert.deepEqual(redArcLengths,[1,6,12,35]);
assert.equal(redArcLengths.reduce((a,b)=>a+b,0),54);

const p15First=uniqueRed.find(r=>r.page===15&&r.start===0);assert(p15First);
assert.equal(p15First.k,236);
const p15Transient=[];let p15k=p15First.k;
while(!b60.onCycle[p15k]){
 p15Transient.push(p15k);
 p15k=b60.next(p15k);
}
assert.deepEqual(p15Transient,[236,333]);
assert.equal(p15k,516);

let p15WalkK=p15First.k;
const p15ToSecond=[];
for(let step=0;step<=840;step++){
 p15ToSecond.push(p15WalkK);
 if(p15WalkK===748)break;
 p15WalkK=b60.next(p15WalkK);
}
assert.equal(p15WalkK,748);
assert.equal(p15ToSecond.length-1,21);
const p15RedWaypoints=[];
for(let step=0;step<p15ToSecond.length;step++){
 const k0=p15ToSecond[step],hits=redByK.get(k0);
 if(hits)p15RedWaypoints.push({step,k:k0,red:hits.map(r=>[r.page,r.start,r.length])});
}
assert.deepEqual(p15RedWaypoints,[
 {step:0,k:236,red:[[15,0,9]]},
 {step:2,k:516,red:[[39,119,8]]},
 {step:3,k:603,red:[[7,194,14]]},
 {step:9,k:456,red:[[6,71,11]]},
 {step:21,k:748,red:[[15,9,11],[57,0,7]]},
]);

let b59k=236;const b59Seen=new Set();let b59Hits748=false;
while(!b59Seen.has(b59k)){
 if(b59k===748){b59Hits748=true;break;}
 b59Seen.add(b59k);b59k=b59.next(b59k);
}
assert.equal(b59Hits748,false);

const redByPage=new Map();
for(const r of red){
 if(!redByPage.has(r.page))redByPage.set(r.page,[]);
 redByPage.get(r.page).push(r);
}
const multiRedPages=[...redByPage.entries()].filter(([,spans])=>spans.length>1);
assert.deepEqual(multiRedPages.map(([page,spans])=>[page,spans.map(r=>[r.start,r.k])]),[
 [15,[[0,236],[9,748]]],
 [33,[[0,810],[91,635]]],
]);
function reachSteps(analysis,start,target){
 let x=start,n=0;const seen=new Set();
 while(!seen.has(x)){
   if(x===target)return n;
   seen.add(x);x=analysis.next(x);n++;
 }
 return null;
}
const samePageReach=[];
for(const [page,spans] of multiRedPages){
 for(let i=0;i<spans.length;i++)for(let j=0;j<spans.length;j++)if(i!==j){
  samePageReach.push({
   page,
   from:[spans[i].start,spans[i].k],
   to:[spans[j].start,spans[j].k],
   base60:reachSteps(b60,spans[i].k,spans[j].k),
   base59:reachSteps(b59,spans[i].k,spans[j].k),
  });
 }
}
assert.deepEqual(samePageReach,[
 {page:15,from:[0,236],to:[9,748],base60:21,base59:null},
 {page:15,from:[9,748],to:[0,236],base60:null,base59:null},
 {page:33,from:[0,810],to:[91,635],base60:null,base59:null},
 {page:33,from:[91,635],to:[0,810],base60:null,base59:null},
]);

function variantReach(radix,alphabet,addressOrigin,sign,start,target){
 const vals=Array.from({length:MOD+addressOrigin},(_,i)=>value(tokens[i],alphabet,radix));
 let x=start,n=0;const seen=new Set();
 while(!seen.has(x)){
   if(x===target)return n;
   seen.add(x);
   const address=x%MOD+addressOrigin,step=vals[address];
   if(!Number.isInteger(step))return null;
   x=((x+sign*step)%840+840)%840;n++;
 }
 return null;
}
const samePageVariantFamily=[];
for(const [radix,alphabet] of [[60,a60],[59,a59]])for(const addressOrigin of [0,1])for(const sign of [1,-1]){
 const hits=[];
 for(const [page,spans] of multiRedPages)for(let i=0;i<spans.length;i++)for(let j=0;j<spans.length;j++)if(i!==j){
   const steps=variantReach(radix,alphabet,addressOrigin,sign,spans[i].k,spans[j].k);
   if(steps!==null)hits.push({page,from:[spans[i].start,spans[i].k],to:[spans[j].start,spans[j].k],steps});
 }
 samePageVariantFamily.push({radix,addressOrigin,direction:sign===1?'forward':'backward',hits});
}
assert.deepEqual(samePageVariantFamily.map(v=>[v.radix,v.addressOrigin,v.direction,v.hits]),[
 [60,0,'forward',[{page:15,from:[0,236],to:[9,748],steps:21}]],
 [60,0,'backward',[]],
 [60,1,'forward',[]],
 [60,1,'backward',[]],
 [59,0,'forward',[]],
 [59,0,'backward',[]],
 [59,1,'forward',[]],
 [59,1,'backward',[]],
]);

const result={
 schema:'lp2-q-dlog-table-functional-graph-v1',
 classification:'complete 840-state functional-graph census for the uniform dlog-coordinate word-number direction rule; post-discovery structural evidence, no plaintext',
 rule:'k -> (k + tableValue[wordIndex = k mod29]) mod840',
 base60:{
   cycleLengths:b60.cycles.map(c=>c.length).sort((a,b)=>a-b),
   basins:b60.basins,
   p39CycleLength:p39Cycle.length,
   p39CycleBasin:753,
   distinctRedStatesOnCycles:b60.redOnCycle.length,
   redCyclePositions,
   redArcLengths,
   p15FirstTransient:{startK:236,intermediateK:333,cycleEntryK:516,cycleEntryRed:'p39'},
   p15FirstToSecond:{steps:21,waypoints:p15RedWaypoints},
   samePageRedPairControl:samePageReach,
   samePageVariantFamily,
 },
 base59:{
   cycleLengths:b59.cycles.map(c=>c.length).sort((a,b)=>a-b),
   distinctRedStatesOnCycles:b59.redOnCycle.length,
 },
 boundary:`The canonical map has a dominant 753-state basin, so eventual basin membership is weak evidence. The discriminating finite observation is cycle membership: four distinct printed red residues lie on the same canonical 54-cycle, including the exact p39->p7 edge and the solved p57/p15-second Q-defining residue, whereas base59 places no printed red residue on any cycle. The four red-marked arc lengths around the canonical cycle are [1,6,12,35]; they are recorded without semantic interpretation. P15's first red state is a two-step transient [236,333] that enters the cycle exactly at p39 k516; continuing the same uniform map reaches p15's second red / solved-p57 residue k748 after exactly 21 total steps, with printed-red waypoints p15-first -> p39 -> p7 -> p6 -> p15-second/p57. The matched base59 walk from p15-first never reaches k748 before entering its cycle. Across every ordered pair on the only two multi-red pages (p15 and p33), canonical p15 first->second is the sole same-page red-to-red reachability. Extending the charge to all eight radix/origin/sign variants leaves exactly that one hit: base60, zero-based table addressing, forward direction, 21 steps. This remains post-discovery and is not a plaintext recovery.`,
};
const json=JSON.stringify(result,null,2);
console.log(json);
if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),json);
