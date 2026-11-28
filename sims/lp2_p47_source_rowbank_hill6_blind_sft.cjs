"use strict";
/** Agent16: exact top-K row-bank inverse Hill6 recovery from p47 source; fit/held source registration fixed. CommonJS, read-only. */
function experiment(raw,mode="both",K=64){
 const gp=JSON.parse(raw[0]),gold=JSON.parse(raw[1]),q=29,d=6,mod=x=>(x%q+q)%q,check=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const rows=Array.from({length:q},(_,i)=>gp.pages.find(p=>p.page===47).indices.slice(38+6*i,44+6*i)),ix=new Map(gp.runes.map((x,i)=>[x,i])),alphabet=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 check(same(rows[0],[1,3,15,4,7,25])&&same(rows[28],[19,1,10,27,11,3]),"rectangle");
 function native(t){const out=[];for(const w of t.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3}else if(w.startsWith("IO",i)){out.push(27);i+=2}else{const z=alphabet.find(a=>w.startsWith(a.s,i));check(z,"unmapped");out.push(z.i);i+=z.s.length}}}return out}
 const donor=raw.slice(2).map(native),solved=gold.sections.map(s=>[...s.source_text].map(x=>ix.get(x)).filter(x=>x!==undefined));
 const iv=Array(q).fill(0);for(let i=1;i<q;i++)for(let j=1;j<q;j++)if(i*j%q===1){iv[i]=j;break}
 function inverse(m){const n=m.length,a=m.map((x,i)=>x.concat(Array.from({length:n},(_,j)=>+(i===j))));for(let j=0;j<n;j++){let i=j;while(i<n&&!a[i][j])i++;if(i===n)return null;[a[j],a[i]]=[a[i],a[j]];const z=iv[a[j][j]];a[j]=a[j].map(x=>mod(x*z));for(i=0;i<n;i++)if(i!==j){const f=a[i][j];if(f)a[i]=a[i].map((x,k)=>mod(x-f*a[j][k]))}}return a.map(x=>x.slice(n))}
 function transform(a,M){const out=[];for(let i=0;i+d<=a.length;i+=d)for(const row of M)out.push(mod(row.reduce((s,x,j)=>s+x*a[i+j],0)));return out}
 const counts=Array.from({length:5},()=>new Map()),power=Array.from({length:6},(_,i)=>q**i);
 for(const seq of [donor[0],...solved])for(let i=0;i<seq.length;i++){let code=0;for(let l=1;l<=5&&l<=i+1;l++){code+=seq[i+1-l]*power[l-1];const m=counts[l-1];m.set(code,(m.get(code)||0)+1)}}
 const n=Array.from(counts[0].values()).reduce((a,b)=>a+b,0),l1=Array.from({length:q},(_,x)=>Math.log(((counts[0].get(x)||0)+0.5)/(n+0.5*q))),l2=Array.from({length:q},(_,a)=>Array.from({length:q},(_,b)=>Math.log(((counts[1].get(a*q+b)||0)+12*Math.exp(l1[b]))/((counts[0].get(a)||0)+12))));
 function score(P,order=5){let sum=0;for(let i=0;i<P.length;i++){let p=Math.exp(l1[P[i]]),code=P[i];for(let l=2;l<=order&&l<=i+1;l++){code+=P[i+1-l]*power[l-1];const context=Math.floor(code/q),a=counts[l-1].get(code)||0,b=counts[l-2].get(context)||0;p=(a+12*p)/(b+12)}sum+=Math.log(p)}return sum/P.length}
 const preview=a=>a.map(x=>gp.translit[x]).join("");
 function optimize(C,K){
  check(C.length%6===0,"fit blocks");const T=C.length/6;
  const S=rows.map(row=>Array.from({length:T},(_,i)=>mod(row.reduce((s,x,j)=>s+x*C[6*i+j],0))));
  const W=S.map(a=>S.map(b=>a.reduce((s,x,i)=>s+l2[x][b[i]],0))),E=S.map(a=>S.map(b=>a.slice(0,-1).reduce((s,x,i)=>s+l2[x][b[i+1]],0)));
  const DP=S.map((_,first)=>{const v=[E.map(x=>x[first])];for(let k=1;k<6;k++)v.push(W.map(row=>Math.max(...row.map((x,j)=>x+v[k-1][j]))));return v});
  const top=[],stats={nodes:0,pruned:0,dependentLeaves:0,leaves:0};let limit=-Infinity;
  function insert(ids,s){const M=ids.map(i=>rows[i]);if(!inverse(M)){stats.dependentLeaves++;return}const p=transform(C,M);check(Math.abs(score(p,2)*p.length-s)<1e-7,"exact bigram objective");
   const item={ids:ids.slice(),sum:s,mean2:s/C.length,mean5:score(p,5)};let i=top.findIndex(x=>x.sum<s);if(i<0)i=top.length;top.splice(i,0,item);if(top.length>K)top.pop();if(top.length===K)limit=top.at(-1).sum;
  }
  function dfs(first,ids,mask,s){stats.nodes++;const last=ids.at(-1),r=6-ids.length;if(s+DP[first][r][last]<limit-1e-9){stats.pruned++;return}
   if(r===0){stats.leaves++;insert(ids,s+E[last][first]);return}
   const cand=[];for(let j=0;j<q;j++)if(!(mask&(1<<j))){const v=s+W[last][j],upper=v+DP[first][r-1][j];if(upper>=limit-1e-9)cand.push([j,v,upper])}
   cand.sort((a,b)=>b[2]-a[2]);for(const [j,v,ub] of cand){if(ub<limit-1e-9){stats.pruned++;break}ids.push(j);dfs(first,ids,mask|(1<<j),v);ids.pop()}
  }
  const first=S.map((x,j)=>({j,score:l1[x[0]],upper:l1[x[0]]+DP[j][5][j]})).sort((a,b)=>b.upper-a.upper);
  for(const x of first){if(x.upper<limit-1e-9){stats.pruned++;break}dfs(x.j,[x.j],1<<x.j,x.score)}
  check(top.length===K,"exact topK");const selected=top.reduce((a,b)=>b.mean5>a.mean5?b:a);
  return {stats,top,selected,cutoff:limit}
 }
 let seed=0x330147;function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n}
 function key(){for(;;){let ids=[];while(ids.length<6){const x=rng(29);if(!ids.includes(x))ids.push(x)}const M=ids.map(i=>rows[i]),inv=inverse(M);if(inv)return {ids,M,inv}}}
 const firstN=120,fullN=192,otherN=18,report={scope:"p7[0,192) full six-rune blocks, fit first120 and hold last72; independently selected p13[45,63) held",K,trainingRunes:n,controls:[],wrongTransfer:[]};
 function run(C,H,truth){const o=optimize(C.slice(0,firstN),K),s=o.selected,M=s.ids.map(i=>rows[i]),inv=inverse(M),p=transform(C,M),h=transform(H,M);check(same(transform(p,inv),C)&&same(transform(h,inv),H),"all original or plant replay");return {selected:s,train2:score(p.slice(0,firstN),2),train5:score(p.slice(0,firstN)),hold2:score(p.slice(firstN),2),hold5:score(p.slice(firstN)),other2:score(h,2),other5:score(h),stats:o.stats,cutoff:o.cutoff,truthRank:truth?o.top.findIndex(x=>same(x.ids,truth.ids))+1:null,selectedTruth:truth?same(s.ids,truth.ids):null,exact:truth?p.filter((x,i)=>x===truth.P[i]).length:null,otherExact:truth?h.filter((x,i)=>x===truth.H[i]).length:null,top5:o.top.slice(0,5),preview:preview(p),heldPreview:preview(p.slice(firstN)),otherPreview:preview(h),plain:p,other:h}}
 if(mode!=="original")for(let i=0;i<8;i++){
  const D=donor[1+i%2],off=3301+197*i,P=D.slice(off,off+fullN),H=D.slice(off+600,off+600+otherN),k=key(),C=transform(P,k.inv),Ct=transform(H,k.inv);const z=run(C,Ct,{ids:k.ids,P,H});
  report.controls.push({source:i%2?"Emerson":"Gibran",off,truth:k.ids,...z});
  // Independent key only in withheld part: fit and selected key are unchanged.
  const alt=key(),M=z.selected.ids.map(i=>rows[i]),p=transform(transform(P.slice(firstN),alt.inv),M),h=transform(transform(H,alt.inv),M);
  report.wrongTransfer.push({i,alt:alt.ids,hold5:score(p),other5:score(h)});
 }
 if(mode!=="controls"){
  const page=n=>gp.pages.find(p=>p.page===n).indices,C=page(7).slice(0,fullN),H=page(13).slice(45,45+otherN);check(same(H,[16,3,14,26,19,0,14,18,3,25,6,26,20,3,12,0,15,25]),"source p13");
  report.original=run(C,H,null);report.raw={train5:score(C.slice(0,firstN)),hold5:score(C.slice(firstN)),other5:score(H)};report.fringes={p7:page(7).slice(fullN,194),p13:page(13).slice(45+otherN,68)};
 }
 return report;
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");const files=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];console.log(JSON.stringify(experiment(files.map(p=>fs.readFileSync(path.join(root,p),"utf8")),process.argv[2]??"both",64),null,2));}
