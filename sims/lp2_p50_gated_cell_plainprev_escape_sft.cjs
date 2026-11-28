"use strict";
/**
 * Exact p50-gated phase-cell plaintext escape source locator. GP29, no word boundaries.
 * All 256 source cells may have private arbitrary predicates of adjacent plaintext pairs;
 * 0D or all leading-zero cells are completely unconstrained. One-escape-per-row lower bound.
 * Run from repository root: node sims/lp2_p50_gated_cell_plainprev_escape_sft.cjs
 */
function run(gp,grid,sources,shas){
 const M=29,S=256*M,K=S*M,ALL=(1<<29)-1;
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pages=gp.pages.filter(p=>p.page<56&&p.indices.length),lengths=pages.map(p=>p.indices.length),tab=grid.rows.flat();
 const gates=[tab.map(t=>/^0[0-9]$/.test(t)),tab.map(t=>t[0]==="0")];
 const bytes=tab.map(t=>grid.alphabet.indexOf(t[0])*60+grid.alphabet.indexOf(t[1]));
 const tokens=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function native(raw){let s=raw.toUpperCase();let i=s.search(/\*\*\* START OF (?:THIS|THE) PROJECT GUTENBERG/);if(i>=0)s=s.slice(s.indexOf("\n",i)+1);i=s.search(/\*\*\* END OF (?:THIS|THE) PROJECT GUTENBERG/);if(i>=0)s=s.slice(0,i);s=s.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(const w of s.match(/[A-Z]+/g)||[])for(let j=0;j<w.length;){if(w.startsWith("ING",j)){a.push(21);j+=3;continue}if(w.startsWith("IO",j)){a.push(27);j+=2;continue}const t=tokens.find(t=>w.startsWith(t.s,j));assert(t,`native ${w}`);a.push(t.i);j+=t.s.length;}return Uint8Array.from(a)}
 function frame(c,lens){const n=c.length,eligible=new Uint8Array(n).fill(1),eq=new Uint8Array(n);let off=0;for(const len of lens){eligible[off]=0;off+=len}assert(off===n,"frame lengths");const pos=[];for(let j=1;j<n;j++)if(eligible[j]&&c[j]===c[j-1]){eq[j]=1;pos.push(j)}return {n,eligible,eq,pos,counts:gates.map(g=>pos.filter(j=>!g[(j-1)&255]).length)}}
 // For fixed plaintext and table cell, arbitrary predicate errors are independent across (cell,prev,next).
 // The one-escape-per-row relaxed bound selects at most one positive-gain successor per (cell,prev).
 function naive(p,off,fr,gate){
  const counts=new Map(),rows=new Map();let H=0;
  for(let j=1;j<fr.n;j++)if(fr.eligible[j]&&!gate[(j-1)&255]){const a=p[off+j-1],b=p[off+j],s=((j-1)&255)*M+a,k=s*M+b;let v=counts.get(k);if(!v){v=[0,0];counts.set(k,v)}v[fr.eq[j]?0:1]++;H+=fr.eq[j]}
  let pred=0;for(const [k,[h,m]] of counts){pred+=Math.min(h,m);const s=Math.floor(k/M);rows.set(s,Math.max(rows.get(s)||0,h-m))}
  return [pred,H-Array.from(rows.values()).reduce((s,x)=>s+x,0)];
 }
 function scan(p,fr){
  const pair=new Uint16Array(p.length),index=new Array(K);
  for(let i=1;i<p.length;i++){const z=p[i-1]*M+p[i];pair[i]=z;(index[z*256+(i&255)]??=[]).push(i)}
  const stamps=new Int32Array(K),best=[new Int16Array(S),new Int16Array(S)],touched=[[],[]];
  const pos=fr.pos.filter(j=>!gates[0][(j-1)&255]);
  const minima=gates.map((g,i)=>({gate:i===0?"0D":"0*",constrainedRepeats:fr.counts[i],predicateMin:Infinity,predicateOffset:-1,predicateZero:0,oneEscapeLowerMin:Infinity,oneEscapeOffset:-1,oneEscapeLowerZero:0}));
  const zeroOffsets=[[],[]];
  for(let off=0;off+fr.n<=p.length;off++){
   const pred=[0,0],stamp=off+1;
   for(const j of pos){const i=off+j,r=(j-1)&255,z=pair[i],a=Math.floor(z/M),b=z%M,s=r*M+a,code=s*M+b;
    if(stamps[code]===stamp)continue;stamps[code]=stamp;
    const occ=index[z*256+(i&255)];let lo=0,hi=occ.length;while(lo<hi){const mid=(lo+hi)>>1;if(occ[mid]<off+1)lo=mid+1;else hi=mid}
    let h=0,m=0;for(let t=lo;t<occ.length&&occ[t]<off+fr.n;t++){const j2=occ[t]-off;if(fr.eligible[j2]){if(fr.eq[j2])h++;else m++}}
    assert(h>0,"repeat index");const cost=Math.min(h,m),gain=h-m;
    for(let k=0;k<2;k++)if(!gates[k][r]){pred[k]+=cost;if(gain>best[k][s]){if(best[k][s]===0)touched[k].push(s);best[k][s]=gain}}
   }
   for(let k=0;k<2;k++){
    let lower=fr.counts[k];for(const s of touched[k]){lower-=best[k][s];best[k][s]=0}touched[k].length=0;
    const a=minima[k];if(pred[k]<a.predicateMin){a.predicateMin=pred[k];a.predicateOffset=off}if(lower<a.oneEscapeLowerMin){a.oneEscapeLowerMin=lower;a.oneEscapeOffset=off}
    if(pred[k]===0)a.predicateZero++;if(lower===0){a.oneEscapeLowerZero++;if(zeroOffsets[k].length<10)zeroOffsets[k].push(off)}
    if(off===0||off===200||off+fr.n===p.length){const v=naive(p,off,fr,gates[k]);assert(v[0]===pred[k]&&v[1]===lower,"naive disagreement")}
   }
  }
  for(let k=0;k<2;k++){const a=minima[k];assert(naive(p,a.predicateOffset,fr,gates[k])[0]===a.predicateMin,"predicate minimum");assert(naive(p,a.oneEscapeOffset,fr,gates[k])[1]===a.oneEscapeLowerMin,"escape minimum");a.firstZeroOffsets=zeroOffsets[k]}
  return {windows:p.length-fr.n+1,minima};
 }
 const c=pages.flatMap(p=>p.indices),fr=frame(c,lengths);
 assert(c.length===12956&&fr.pos.length===86&&fr.counts.join(",")==="76,53","original repeat profile");
 assert(gates[0].filter(Boolean).length===5&&gates[1].filter(Boolean).length===60,"gate sizes");
 const donors=sources.map(native),results=donors.map((p,i)=>({source:i,length:p.length,...scan(p,fr)}));
 let seed=0xa15b50;function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 const rare=[11,12,21,22,27,28],controls=[];
 for(let k=0;k<donors.length;k++){
  const start=4000+777*k,p=donors[k].slice(start,start+c.length),f=Uint8Array.from({length:S},()=>rare[rng(rare.length)]),ct=[],dec=[];
  for(let j=0;j<p.length;j++){
   const r=(j-1)&255,x=p[j],e=j?f[r*M+p[j-1]]:0;
   if(!fr.eligible[j])ct.push(x);
   else if(gates[0][r])ct.push((x+bytes[r])%M);
   else ct.push(x===e?ct[j-1]:(ct[j-1]+1+((x-(x>e)+bytes[r])%28))%M);
  }
  for(let j=0;j<ct.length;j++){const r=(j-1)&255;
   if(!fr.eligible[j])dec.push(ct[j]);
   else if(gates[0][r])dec.push((ct[j]-bytes[r]%M+M)%M);
   else{const e=f[r*M+dec[j-1]],d=(ct[j]-ct[j-1]+M)%M;if(!d)dec.push(e);else{const rank=(d-1-bytes[r]%28+28)%28;dec.push(rank+(rank>=e))}}
  }
  assert(dec.every((x,i)=>x===p[i]),"plant replay");
  const pf=frame(ct,lengths),local=donors[k].slice(start-200,start+c.length+200),s=scan(local,pf),trueCost=gates.map(g=>naive(local,200,pf,g));
  assert(trueCost.every(v=>v[0]===0&&v[1]===0),"true source lost");
  const domains=new Uint32Array(S).fill(ALL);
  for(let j=1;j<p.length;j++)if(pf.eligible[j]&&!gates[0][(j-1)&255]){const row=((j-1)&255)*M+p[j-1],bit=1<<p[j];domains[row]&=pf.eq[j]?bit:~bit}
  assert(domains.every((v,i)=>v&(1<<f[i])),"true function lost");
  controls.push({source:k,start,repeatCount:pf.pos.length,exactReplay:dec.length,trueCost,forcedRows:Array.from(domains).filter(v=>(v&(v-1))===0).length,local:s});
 }
 return {shas,n:c.length,physicalPages:pages.length,repeatCount:fr.pos.length,gateCells:gates.map(g=>g.flatMap((v,i)=>v?[i]:[])),results,controls};
}
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const files=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/base60-grid.json","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/control/gibran_prophet_58585.txt"];
const raw=files.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"));
const shas=raw.map(x=>crypto.createHash("sha1").update("blob "+Buffer.byteLength(x)+"\0").update(x).digest("hex"));
console.log(JSON.stringify(run(JSON.parse(raw[0]),JSON.parse(raw[1]),raw.slice(2),shas),null,2));
