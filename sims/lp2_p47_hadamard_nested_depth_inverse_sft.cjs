"use strict";
// Source-fixed nested M-depth inverse; run from repository root with Node.js.
function mod(n){return (n%29+29)%29;}

function check(ok,msg){if(!ok)throw new Error(msg);}

function same(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i]);}

function encode(text,translit){
 const alpha=translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),out=[];
 for(const w of text.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
  for(let i=0;i<w.length;){
   if(w.startsWith("ING",i)){out.push(21);i+=3;}
   else if(w.startsWith("IO",i)){out.push(27);i+=2;}
   else{const t=alpha.find(x=>w.startsWith(x.s,i));check(t,"unrecognized word "+w);out.push(t.i);i+=t.s.length;}
  }
 }
 return out;
}

function nested(tape,direction){
 const out=tape.slice(),a=direction===1?22:20,b=direction===1?25:1;
 for(let r=0;r<tape.length/6;r++)for(let s=0;s<3;s++){
  const i=6*r+s,j=6*r+5-s;let x=tape[i],y=tape[j];
  for(let k=0;k<=s;k++){[x,y]=[mod(a*x+b*y),mod(b*x+a*y)];}
  out[i]=x;out[j]=y;
 }
 return out;
}

function classes(exchange){
 const lut=new Uint16Array(15**3),ids=new Map();
 for(let a=0;a<15;a++)for(let b=0;b<15;b++)for(let c=0;c<15;c++){
  let best=Infinity;
  for(let k=1;k<=14;k++){
   const t=[a,b,c].map(x=>{let d=mod(k*x);return Math.min(d,29-d);});
   if(exchange)t.sort((x,y)=>x-y);
   best=Math.min(best,225*t[0]+15*t[1]+t[2]);
  }
  if(!ids.has(best))ids.set(best,ids.size);
  lut[225*a+15*b+c]=ids.get(best);
 }
 return {lut,count:ids.size};
}

function keyAt(a,i,lut){
 const d=(x,y)=>{const z=mod(x-y);return Math.min(z,29-z);};
 return lut[225*d(a[i],a[i+5])+15*d(a[i+1],a[i+4])+d(a[i+2],a[i+3])];
}

function gate(d,target,cls){
 const {lut,count}=cls,T=new Int16Array(count);
 for(let r=0;r<29;r++)T[keyAt(target,6*r,lut)]++;
 let matches=0,nearest=29,first=-1;const witnesses=[];
 for(let phase=0;phase<6;phase++){
  const keys=[];
  for(let i=phase;i+5<d.length;i+=6)keys.push(keyAt(d,i,lut));
  if(keys.length<29)continue;
  const H=new Int16Array(count);let overlap=0;
  const change=(j,v)=>{const old=H[j];H[j]+=v;overlap+=Math.min(H[j],T[j])-Math.min(old,T[j]);};
  for(let i=0;i<29;i++)change(keys[i],1);
  for(let start=0;start+29<=keys.length;start++){
   if(start){change(keys[start-1],-1);change(keys[start+28],1);}
   const off=phase+6*start,miss=29-overlap;
   if(miss<nearest){nearest=miss;first=off;}
   if(miss===0){matches++;if(witnesses.length<10)witnesses.push(off);}
  }
 }
 return {matches,nearest,first,witnesses};
}

function train(sections){
 const c=new Float64Array(29*29).fill(0.5),n=new Float64Array(29).fill(14.5);
 for(const d of sections)for(let i=1;i<d.length;i++){c[d[i-1]*29+d[i]]++;n[d[i-1]]++;}
 return c.map((v,i)=>Math.log(v/n[Math.floor(i/29)]));
}

function score(t,log){let n=0;for(let i=1;i<t.length;i++)n+=log[t[i-1]*29+t[i]];return n/(t.length-1);}

function internal(t,log){let n=0;for(let i=1;i<t.length;i++)if(i%6)n+=log[t[i-1]*29+t[i]];return n;}

function rowOrderBound(t,log){
 const best=[];
 for(let r=0;r<29;r++){
  let v=-Infinity;
  for(let q=0;q<29;q++)if(q!==r)v=Math.max(v,log[t[6*r+5]*29+t[6*q]]);
  best.push(v);
 }
 return (internal(t,log)+best.reduce((a,b)=>a+b,0)-Math.min(...best))/173;
}

function transport(p,seed){
 const out=Array(174),inverse=Array(174);
 for(let r=0;r<29;r++){
  const src=(r*7+3+seed)%29,k=1+(r+3*seed)%28;
  const kinv=Array.from({length:28},(_,i)=>i+1).find(x=>mod(x*k)===1);
  for(let s=0;s<3;s++){
   const t=(s+r+seed)%3,i=6*src+t,j=6*src+5-t,flip=(r+s+seed)%2,b=mod(r+s+seed);
   out[6*r+s]=mod(k*p[flip?j:i]+b);out[6*r+5-s]=mod(k*p[flip?i:j]+b);
   inverse[flip?j:i]=mod(kinv*(out[6*r+s]-b));inverse[flip?i:j]=mod(kinv*(out[6*r+5-s]-b));
  }
 }
 check(same(p,inverse),"transport inverse");return out;
}

function experiment(texts){
 const corpus=JSON.parse(texts[0]),native=JSON.parse(texts[1]),ri=new Map(corpus.runes.map((s,i)=>[s,i]));
 const target=corpus.pages.find(x=>x.page===47).indices.slice(38,212);check(target.length===174,"target");
 const solved=native.sections.map(s=>[s.name,[...s.source_text].map(x=>ri.get(x)).filter(x=>x!==undefined)]);
 const donors=texts.slice(2).map((x,i)=>[["Shakespeare","Gibran","Emerson"][i],encode(x,corpus.translit)]).concat(solved);
 const log=train(solved.map(x=>x[1])),ordered=classes(false),unordered=classes(true);
 const results=[1,-1].map(dir=>{
  const p=nested(target,dir);check(same(nested(p,-dir),target),"original exact replay");
  const gates=donors.filter(x=>x[1].length>=174).map(([name,d])=>({name,windows:d.length-173,ordered:gate(d,p,ordered),unordered:gate(d,p,unordered)}));
  const total=gates.reduce((a,x)=>({windows:a.windows+x.windows,ordered:a.ordered+x.ordered.matches,unordered:a.unordered+x.unordered.matches,nearestOrdered:Math.min(a.nearestOrdered,x.ordered.nearest),nearestUnordered:Math.min(a.nearestUnordered,x.unordered.nearest)}),{windows:0,ordered:0,unordered:0,nearestOrdered:29,nearestUnordered:29});
  return {dir,plaintext:p,render:p.map(x=>corpus.translit[x]).join(""),score:score(p,log),rowOrderBound:rowOrderBound(p,log),gates,total};
 });
 const plants=[];
 for(const [i,[name,d]] of solved.filter(x=>x[1].length>=174).slice(0,3).entries())for(const dir of [1,-1]){
  const p=d.slice(0,174),c=nested(p,-dir),decoded=nested(c,dir);
  check(same(p,decoded),"direct plant");
  const mixed=transport(p,i),ct=nested(mixed,-dir),u=nested(ct,dir);
  check(same(mixed,u),"nested transported plant");
  check(gate(p,u,unordered).matches===1,"transport plant orbit");
  plants.push({name,dir,exact: true,score:score(p,log),rowOrderBound:rowOrderBound(p,log)});
 }
 const literature=donors.slice(0,3).map(([name,d])=>{
  let s=0;for(let i=1;i<174;i++)s+=log[d[i-1]*29+d[i]];
  let min=s/173,max=min,below=[0,0],sum=0;
  for(let off=0;off+174<=d.length;off++){
   if(off)s+=log[d[off+172]*29+d[off+173]]-log[d[off-1]*29+d[off]];
   const v=s/173;min=Math.min(min,v);max=Math.max(max,v);sum+=v;
   results.forEach((r,i)=>{if(v<=r.rowOrderBound)below[i]++;});
  }
  return {name,windows:d.length-173,min,max,mean:sum/(d.length-173),belowRowOrderBound:below};
 });
 return {target,classes:{ordered:ordered.count,unordered:unordered.count},results,plants,literature,allDepth:allDepthGate(target,donors,solved,ordered,unordered)};
}

/** @param {number[]} t @param {number[]} k @returns {number[]} */
function depthScale(t,k){
 return t.map((x,i)=>mod(x*k[Math.min(i%6,5-i%6)]));
}
/** A collision-free base-30 integer encoding of an orbit histogram. */
function targetIndex(target,cls){
 const weights=Array.from({length:cls.count},(_,i)=>30n**BigInt(i)),map=new Map();
 for(let b=1;b<=14;b++)for(let c=1;c<=14;c++){
  const k=[1,b,c],u=depthScale(target,k);let h=0n;
  for(let i=0;i<174;i+=6)h+=weights[keyAt(u,i,cls.lut)];
  if(!map.has(h))map.set(h,[]);
  map.get(h).push(k);
 }
 return {weights,map};
}
/** Every sliding native window, in all six phases, against all fixed relative depth scales. */
function locateDepth(d,cls,idx){
 const {weights,map}=idx;let matchedWindows=0,matchedParameters=0;const examples=[];
 for(let phase=0;phase<6;phase++){
  const keys=[];
  for(let i=phase;i+5<d.length;i+=6)keys.push(keyAt(d,i,cls.lut));
  if(keys.length<29)continue;
  let h=0n;for(let i=0;i<29;i++)h+=weights[keys[i]];
  for(let start=0;start+29<=keys.length;start++){
   if(start)h+=weights[keys[start+28]]-weights[keys[start-1]];
   const ks=map.get(h);if(!ks)continue;
   matchedWindows++;matchedParameters+=ks.length;
   if(examples.length<20)examples.push({off:phase+6*start,scales:ks});
  }
 }
 return {matchedWindows,matchedParameters,examples};
}
/** Construct exact forward and inverse witnesses for arbitrary row and optional shell transport. */
function depthWitness(p,c,k,exchange,cls){
 const u=depthScale(c,k),pool=new Map(),perms=exchange?[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]:[[0,1,2]];
 for(let r=0;r<29;r++){const id=keyAt(p,6*r,cls.lut);if(!pool.has(id))pool.set(id,[]);pool.get(id).push(r);}
 const inv=x=>Array.from({length:28},(_,i)=>i+1).find(i=>mod(x*i)===1);
 const recovered=Array(174),forward=Array(174),rows=[];
 for(let r=0;r<29;r++){
  const src=pool.get(keyAt(u,6*r,cls.lut))?.pop();if(src===undefined)return null;
  let chosen;
  for(let a=1;a<=28&&!chosen;a++)for(const perm of perms){
   const flips=[],b=[];let ok=true;
   for(let s=0;s<3;s++){
    const t=perm[s],x=p[6*src+t],y=p[6*src+5-t],z=u[6*r+s],w=u[6*r+5-s];
    const d=mod(a*(x-y)),e=mod(z-w);
    if(d!==e&&mod(-d)!==e){ok=false;break;}
    const flip=d!==e;flips.push(flip);b.push(mod(z-a*(flip?y:x)));
   }
   if(ok){chosen={src,a,perm,flips,b};break;}
  }
  check(chosen,"orbit witness");
  const {a,perm,flips,b}=chosen,ia=inv(a);
  for(let s=0;s<3;s++){
   const t=perm[s],i=6*src+t,j=6*src+5-t,l=6*r+s,h=6*r+5-s;
   const x=flips[s]?j:i,y=flips[s]?i:j;
   forward[l]=mod(inv(k[s])*(a*p[x]+b[s]));forward[h]=mod(inv(k[s])*(a*p[y]+b[s]));
   recovered[x]=mod(ia*(k[s]*c[l]-b[s]));recovered[y]=mod(ia*(k[s]*c[h]-b[s]));
  }
  rows.push(chosen);
 }
 check(same(forward,c)&&same(recovered,p),"forward/inverse witness");
 return rows;
}
function allDepthGate(target,donors,solved,ordered,unordered){
 const results=[];
 for(const [name,cls,exchange] of [["ordered",ordered,false],["arbitrary",unordered,true]]){
  const idx=targetIndex(target,cls);
  const byDonor=donors.filter(x=>x[1].length>=174).map(([name,d])=>{
   const result=locateDepth(d,cls,idx);
   for(const e of result.examples)for(const k of e.scales)check(depthWitness(d.slice(e.off,e.off+174),target,k,exchange,cls),"original witness");
   return {name,windows:d.length-173,...result};
  });
  const planted=[];
  for(const [i,[source,d]] of solved.filter(x=>x[1].length>=174).slice(0,3).entries()){
   const p=d.slice(0,174),k=[1,2+i,11-i];
   let mixed;
   if(exchange)mixed=transport(p,i);
   else{
    mixed=Array(174);
    for(let row=0;row<29;row++){
     const src=(row*7+3+i)%29,a=1+(row+3*i)%28;
     for(let s=0;s<3;s++){
      const flip=(row+s+i)%2,b=mod(row+s+i),x=6*src+s,y=6*src+5-s;
      mixed[6*row+s]=mod(a*p[flip?y:x]+b);mixed[6*row+5-s]=mod(a*p[flip?x:y]+b);
     }
    }
   }
   const kinv=k.map(x=>Array.from({length:28},(_,j)=>j+1).find(y=>mod(x*y)===1));
   const c=depthScale(mixed,kinv),res=locateDepth(p,cls,targetIndex(c,cls));
   check(res.matchedWindows===1&&res.examples[0].scales.some(x=>same(x,k)),"hidden depth key admitted");
   check(depthWitness(p,c,k,exchange,cls),"plant exact witness");
   planted.push({source,k,matchedParameters:res.matchedParameters,exact:true});
  }
  results.push({name,uniqueHistograms:idx.map.size,parameters:196,byDonor,planted,totals:byDonor.reduce((a,x)=>({windows:a.windows+x.windows,matchedWindows:a.matchedWindows+x.matchedWindows,matchedParameters:a.matchedParameters+x.matchedParameters}),{windows:0,matchedWindows:0,matchedParameters:0})});
 }
 return results;
}

const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/emerson_essays_2944.txt"
];
module.exports={experiment};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));}
