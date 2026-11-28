"use strict";
// Shared causal affine GF(29) decoder, conditional on the existing p30..42 cribs.
// Run: node sims/lp2_p6_corridor_causal_arx_sft.cjs
const mod=x=>((x%29)+29)%29;
const inv=Array.from({length:29},(_,x)=>x?Array.from({length:28},(_,i)=>i+1).find(y=>mod(x*y)===1):0);
function assert(x,msg){if(!x)throw Error(msg)}
function rref(eq,n){
  const a=eq.map(row=>row.map(mod)), piv=[];let k=0;
  for(let j=0;j<n;j++){
    const p=a.findIndex((row,i)=>i>=k&&row[j]);if(p<0)continue;
    [a[k],a[p]]=[a[p],a[k]];
    const q=inv[a[k][j]];a[k]=a[k].map(v=>mod(v*q));
    for(let i=0;i<a.length;i++)if(i!==k&&a[i][j]){
      const z=a[i][j];a[i]=a[i].map((v,l)=>mod(v-z*a[k][l]));
    }
    piv.push(j);k++;
  }
  const inconsistent=a.some(row=>row.slice(0,n).every(v=>!v)&&row[n]);
  const free=Array.from({length:n},(_,i)=>i).filter(i=>!piv.includes(i));
  const x=Array(n).fill(0);piv.forEach((j,i)=>x[j]=a[i][n]);
  const basis=free.map(j=>{const v=Array(n).fill(0);v[j]=1;piv.forEach((p,i)=>v[p]=mod(-a[i][j]));return v});
  return {rank:k,inconsistent,x,basis};
}
const drops={36:2,41:3,42:1};
const rawCuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];
function prepare(corpus,rows,skip){
  const C=[],packets=[],pageCuts=[0],removed=[];
  for(const page of corpus.pages.filter(p=>p.page<=55)){
    const r=rows.find(r=>r.p===page.page),raw=page.indices;
    let shift=0,begin=C.length;
    if(r){
      const d=drops[r.p],width=r.n+(d===undefined?0:1);
      const P=Array.from({length:width},()=>null);
      let k=0;for(let j=0;j<width;j++)if(j!==d)P[j]=r.P[k++];
      const got=raw.slice(r.s,r.s+width).filter((_,j)=>j!==d);
      assert(got.join()===r.C.join(),"anchor mismatch p"+r.p);
      if(skip&&d!==undefined){P.splice(d,1);shift=1;removed.push(begin+r.s+d+removed.length)}
      packets.push({p:r.p,start:begin+r.s,P});
    }
    for(let j=0;j<raw.length;j++)if(!(shift&&j===r.s+drops[r.p]))C.push(raw[j]);
    pageCuts.push(C.length);
  }
  assert(C.length===12956-(skip?3:0),"corpus length");
  const chapterCuts=rawCuts.map(c=>c-removed.filter(x=>x<c).length);
  return {C,packets,pageCuts,chapterCuts};
}
function equations(data,r,s){
  const eq=[];
  for(const {start,P} of data.packets)for(let j=r;j<P.length;j++){
    if(P[j]===null||P.slice(j-r,j).includes(null))continue;
    const t=start+j;if(t<s)continue;
    eq.push([1,...Array.from({length:r},(_,i)=>P[j-i-1]),...Array.from({length:s+1},(_,i)=>data.C[t-i]),P[j]]);
  }
  return eq;
}
// For r=s=4, x=[b,a1,a2,a3,a4,c0,c1,c2,c3,c4].
function forcing(C,t,x){return x[0]+x[5]*C[t]+x[6]*C[t-1]+x[7]*C[t-2]+x[8]*C[t-3]+x[9]*C[t-4]}
function next(C,t,x,a,b,c,d){return mod(forcing(C,t,x)+x[1]*a+x[2]*b+x[3]*c+x[4]*d)}
// Each exceptional packet has one missing P within first 4, and all later P known.
// A free initial state is allowed; test the exact consistency equations on that hole.
function packetGate(C,{start,P},x){
  const h=P.indexOf(null);if(h<0)return true;
  assert(h<4&&P.lastIndexOf(null)===h,"unexpected hole");
  let u=-1;
  for(let j=4;j<P.length;j++){
    let v=P[j]-forcing(C,start+j,x),a=0;
    for(let i=1;i<=4;i++)if(j-i===h)a=x[i];else v-=x[i]*P[j-i];
    v=mod(v);
    if(!a){if(v)return false;continue}
    const z=mod(v*inv[a]);if(u>=0&&z!==u)return false;u=z;
  }
  return true;
}
function makeFrames(data,cuts){
  const frames=[];
  for(let j=0;j<cuts.length-1;j++){
    const lo=cuts[j],hi=cuts[j+1],packets=data.packets.filter(p=>p.start>=lo&&p.start<hi);
    if(!packets.length)continue;
    const anchors=packets.flatMap(p=>p.P.flatMap((v,i)=>v===null?[]:[[p.start+i,v]]));
    const map=new Map(anchors);
    const seed=anchors.find(([t])=>[0,1,2,3].every(i=>map.has(t+i)));
    assert(seed,"no contiguous seed in chapter/global");
    frames.push({lo,hi,anchors,map,seed:seed[0]});
  }
  return frames;
}
function frameGate(C,frame,x){
  const {seed,map,anchors}=frame;
  let a=map.get(seed+3),b=map.get(seed+2),c=map.get(seed+1),d=map.get(seed);
  for(let t=seed+4;t<=anchors.at(-1)[0];t++){
    const p=next(C,t,x,a,b,c,d);
    if(map.has(t)&&map.get(t)!==p)return false;
    d=c;c=b;b=a;a=p;
  }
  a=map.get(seed);b=map.get(seed+1);c=map.get(seed+2);d=map.get(seed+3);
  for(let t=seed-1;t>=anchors[0][0];t--){
    const p=mod((d-forcing(C,t+4,x)-x[1]*c-x[2]*b-x[3]*a)*inv[x[4]]);
    if(map.has(t)&&map.get(t)!==p)return false;
    d=c;c=b;b=a;a=p;
  }
  return true;
}
function decryptFrame(C,frame,x){
  const {lo,hi,seed,map}=frame,P=Array(hi-lo);
  for(let j=0;j<4;j++)P[seed-lo+j]=map.get(seed+j);
  for(let t=seed+4;t<hi;t++)P[t-lo]=next(C,t,x,P[t-lo-1],P[t-lo-2],P[t-lo-3],P[t-lo-4]);
  for(let t=seed-1;t>=lo;t--)P[t-lo]=mod((P[t+4-lo]-forcing(C,t+4,x)-x[1]*P[t+3-lo]-x[2]*P[t+2-lo]-x[3]*P[t+1-lo])*inv[x[4]]);
  assert(frame.anchors.every(([t,p])=>P[t-lo]===p),"anchor replay");
  for(let t=lo+4;t<hi;t++){
    let z=P[t-lo]-x[0];
    for(let j=1;j<=4;j++)z-=x[j]*P[t-lo-j]+x[5+j]*C[t-j];
    assert(mod(z*inv[x[5]])===C[t],"reencryption");
  }
  return P;
}
function gate(data){
  const rank=[];
  for(let r=0;r<=4;r++){const eq=equations(data,r,4),z=rref(eq,r+6);rank.push({r,n:eq.length,rank:z.rank,inconsistent:z.inconsistent})}
  const z=rref(equations(data,4,4),10);
  if(z.inconsistent)return {rank,free:0,counts:[0],chapter:[],global:[]};
  assert(z.basis.length<=4,"more than 29^4: explicit cap");
  const holes=data.packets.filter(p=>p.P.includes(null)).sort((a,b)=>b.P.length-a.P.length);
  const chapterFrames=makeFrames(data,data.chapterCuts),globalFrames=makeFrames(data,[0,data.C.length]);
  const counts=Array(3+holes.length).fill(0),chapter=[],global=[],pageExamples=[],pageCandidates=[];
  function visit(x){
    counts[0]++;if(!x[4]||!x[5])return;counts[1]++;
    for(let i=0;i<holes.length;i++){if(!packetGate(data.C,holes[i],x))return;counts[2+i]++}
    pageCandidates.push(x.slice());if(pageExamples.length<5)pageExamples.push(x.slice());
    if(!chapterFrames.every(f=>frameGate(data.C,f,x)))return;
    counts[2+holes.length]++;chapter.push(x.slice());
    if(globalFrames.every(f=>frameGate(data.C,f,x)))global.push(x.slice());
  }
  function enumerate(i,x){
    if(i===z.basis.length){visit(x);return}
    const v=z.basis[i],a=x.slice();
    for(let k=0;k<29;k++){enumerate(i+1,a);for(let j=0;j<10;j++)a[j]=mod(a[j]+v[j])}
  }
  enumerate(0,z.x);
  return {rank,free:z.basis.length,holes:holes.map(p=>p.p),counts,chapter,global,pageExamples,pageCandidates};
}
function plant(data,clock){
  const x=[7,2,3,5,8,11,13,17,19,23],P=[],C=[],cuts=clock==="global"?[0,data.C.length]:data.chapterCuts;
  let state=0x3301;
  function digit(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%29}
  for(let t=0;t<data.C.length;t++)P.push(digit());
  for(let i=0;i<cuts.length-1;i++)for(let t=cuts[i];t<cuts[i+1];t++){
    if(t<cuts[i]+4){C.push(digit());continue}
    let z=P[t]-x[0];for(let j=1;j<=4;j++)z-=x[j]*P[t-j]+x[5+j]*C[t-j];
    C.push(mod(z*inv[x[5]]));
  }
  const packets=data.packets.map(p=>({...p,P:p.P.map((v,j)=>v===null?null:P[p.start+j])}));
  const d={...data,C,packets},res=gate(d),list=clock==="global"?res.global:res.chapter;
  assert(list.some(y=>y.join()===x.join()),"planted coefficient not recovered");
  const frames=makeFrames(d,cuts),held=frames.reduce((n,f)=>{
    const p=decryptFrame(C,f,x);assert(p.every((v,i)=>v===P[f.lo+i]),"planted plaintext mismatch");
    return n+p.length-f.anchors.length;
  },0);
  return {...res,clock,planted:x,verifiedUncribbed:held,unique:list.length===1};
}
function run(corpus,rows){
  return [false,true].map(skip=>{
    const data=prepare(corpus,rows,skip);
    const original=gate(data);
    return {skip,original,control:plant(data,"chapter")};
  });
}
module.exports={prepare,gate,plant,run,rref,makeFrames,decryptFrame};
if(require.main===module){
  const fs=require("node:fs");
  const corpus=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));
  const rows=JSON.parse(fs.readFileSync("im-results/lp2-p6-corridor-allsecret-filter-affine-output.json","utf8")).rows;
  console.log(JSON.stringify(run(corpus,rows),null,2));
}
