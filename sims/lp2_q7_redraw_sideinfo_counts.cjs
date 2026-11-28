"use strict";
// Count exact plaintext support with true event masks and total counts.
function sideInfo(native,raw) {
 const R=29,Q=7,A=30,mod=x=>(x+29)%29;
 const parts=native.sections.map(s=>({name:s.name,p:[...s.source_text].map(x=>native.runes.indexOf(x)).filter(x=>x>=0)}));
 const target=new Set(["0_warning","0_koan_1","0_loss_of_divinity","p57_parable"]);
 const concat={name:"protocol_concat",p:parts.filter(s=>target.has(s.name)).flatMap(s=>s.p).slice(0,1729)};
 const keys=raw.keys;
 function plant(p,k,seed){let s=seed>>>0;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296};let j=Math.floor(rand()*Q),prev=-1;const c=[],phases=[j],n=[];for(const x of p){let y=0,t=0;if(x){y=mod(x+k[j]);j=(j+1)%Q;t=1;if(y===prev&&rand()<.8){y=mod(x+k[j]);j=(j+1)%Q;t=2}}c.push(y);n.push(t);phases.push(j);prev=y}return{c,n,phases}}
 function choices(j,c,b,k){const out=[];if(!c)out.push([j,0,0]);const p=mod(c-k[j]),j1=(j+1)%Q;if(p)out.push([j1,p,1]);if(b>=0&&mod(c-b)===mod(k[j1]-k[j])){const x=mod(b-k[j]);if(x)out.push([(j+2)%Q,x,2])}return out}
 function eligible(n,truth,mask){return (!(mask&1)||(n===0)===(truth===0))&&(!(mask&2)||(n===2)===(truth===2))}
 function count(g,k,mask,final){let a=Array(Q).fill(0n);a[g.phases[0]]=1n;for(let i=0;i<g.c.length;i++){const b=Array(Q).fill(0n);for(let j=0;j<Q;j++)if(a[j])for(const [j1,p,n] of choices(j,g.c[i],i?g.c[i-1]:-1,k))if(eligible(n,g.n[i],mask))b[j1]+=a[j];a=b}return final?a[g.phases.at(-1)]:a.reduce((s,x)=>s+x,0n)}
 // Exact joint counts for fixed F/redraw totals. Phase at each step is
 // determined by initial phase + i - F_count + redraw_count mod7.
 // Therefore no extra phase dimension is necessary.
 function totalCount(g,k,mask){
  const F=g.n.filter(x=>x===0).length,D=g.n.filter(x=>x===2).length,W=D+1;
  let a=new Map([[0,1n]]);const j0=g.phases[0];
  for(let i=0;i<g.c.length;i++){const b=new Map();const remain=g.c.length-i-1;
   for(const [state,num] of a){const f=Math.floor(state/W),d=state%W,j=((j0+i-f+d)%Q+Q)%Q;for(const [j1,p,n] of choices(j,g.c[i],i?g.c[i-1]:-1,k)){if(!eligible(n,g.n[i],mask))continue;const ff=f+ +(n===0),dd=d+ +(n===2);if(ff>F||dd>D||F-ff+D-dd>remain)continue;const z=ff*W+dd;b.set(z,(b.get(z)||0n)+num)}}a=b;
  }return a.get(F*W+D)||0n;
 }
 const rows=[];
 for(const x of raw.cases.filter(x=>x.generatorRedraw===.8)){
  const p=(x.name==="protocol_concat"?concat:parts.find(s=>s.name===x.name)).p,k=keys[x.k],g=plant(p,k,x.seed),counts={};
  for(let m=0;m<4;m++){const free=count(g,k,m,false),final=count(g,k,m,true),totals=totalCount(g,k,m);
   if(totals<1n||final<totals||free<final)throw Error("invalid nesting");counts[m]={free:free.toString(),endPhase:final.toString(),bothTotals:totals.toString()};}
  if(counts[0].free!==x.known.paths||counts[3].free!=="1")throw Error("count check failed");
  rows.push({name:x.name,k:x.k,seed:x.seed,n:p.length,holdCount:g.n.filter(x=>x===0).length,redrawCount:g.n.filter(x=>x===2).length,counts});
 }
 const summary=[];
 for(const g of ["individual","protocol_concat"])for(const m of [0,1,2,3]){const a=rows.filter(x=>(x.name==="protocol_concat")===(g==="protocol_concat"));for(const t of ["free","endPhase","bothTotals"]){const vals=a.map(x=>BigInt(x.counts[m][t]));const logs=vals.map(x=>Math.log2(Number(x)));summary.push({group:g,mask:m,condition:t,cases:a.length,nonunique:vals.filter(x=>x>1n).length,minBits:Math.min(...logs),maxBits:Math.max(...logs)});}}
 return {masks:{"0":"none","1":"all literal F positions","2":"all redraw positions","3":"both event masks"},rows,summary};
}
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const read=p=>JSON.parse(fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"));const out=sideInfo(read("resources/external/relikd-solved-gp29-native-v1.json"),read("im-results/lp2-q7-redraw-oracle-posterior.json"));const s=JSON.stringify(out,null,2)+"\n";if(process.argv[2])fs.writeFileSync(process.argv[2],s);else process.stdout.write(s);}
module.exports={sideInfo};
