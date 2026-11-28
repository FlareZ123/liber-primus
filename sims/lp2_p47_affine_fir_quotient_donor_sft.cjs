"use strict";
/** Agent16: exact affine block-FIR donor locator and quotient-rank gate. All arithmetic in GF(29). Read-only CommonJS. */
function experiment(raw,lag,mode="both"){
 const q=29,d=6,rows=29,mod=x=>(x%q+q)%q,assert=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const iv=Array(q).fill(0);for(let i=1;i<q;i++)for(let j=1;j<q;j++)if(i*j%q===1){iv[i]=j;break}
 const gp=JSON.parse(raw[0]),gold=JSON.parse(raw[1]),ix=new Map(gp.runes.map((x,i)=>[x,i])),alphabet=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
 function native(t){const out=[];for(const w of t.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3}else if(w.startsWith("IO",i)){out.push(27);i+=2}else{const z=alphabet.find(a=>w.startsWith(a.s,i));assert(z,"unmapped "+w);out.push(z.i);i+=z.s.length}}}return Uint8Array.from(out)}
 const donors=raw.slice(2).map((x,i)=>({name:["Shakespeare","Gibran","Emerson"][i],a:native(x)})).concat(gold.sections.map(s=>({name:s.name,a:Uint8Array.from([...s.source_text].map(x=>ix.get(x)).filter(x=>x!==undefined))})));
 const C=gp.pages.find(p=>p.page===47).indices.slice(38,212);assert(C.length===174&&same(C.slice(0,6),[1,3,15,4,7,25])&&same(C.slice(-6),[19,1,10,27,11,3]),"source rectangle");
 assert(same(Array.from(donors.find(x=>x.name==="p57_parable").a),gp.pages.find(p=>p.page===57).indices),"solved p57");
 const windows=donors.reduce((s,x)=>s+Math.max(0,x.a.length-173),0);assert(windows===602094,"pinned donor registration");
 function rref(M){const a=M.map(x=>Array.from(x,mod)),piv=[];let k=0;for(let c=0;c<a[0].length&&k<a.length;c++){let i=k;while(i<a.length&&!a[i][c])i++;if(i===a.length)continue;[a[i],a[k]]=[a[k],a[i]];const p=iv[a[k][c]];for(let j=c;j<a[k].length;j++)a[k][j]=mod(a[k][j]*p);for(i=0;i<a.length;i++)if(i!==k){const f=a[i][c];if(f)for(let j=c;j<a[i].length;j++)a[i][j]=mod(a[i][j]-f*a[k][j])}piv.push(c);k++}return {a,piv,rank:k}}
 function rank(M){return rref(M).rank}
 function inverse(M){const n=M.length,z=rref(M.map((a,i)=>a.concat(Array.from({length:n},(_,j)=>+(i===j)))));if(z.piv.slice(0,n).some((x,i)=>x!==i)||z.rank!==n)return null;return z.a.map(x=>x.slice(n))}
 function mul(A,B){return A.map(a=>B[0].map((_,j)=>mod(a.reduce((s,v,k)=>s+v*B[k][j],0))))}
 function features(c){return Array.from({length:rows-lag},(_,i)=>[1,...Array.from({length:lag+1},(_,k)=>c.slice((i+lag-k)*d,(i+lag-k+1)*d)).flat()])}
 function factor(c){const X=features(c),T=X[0].map((_,j)=>X.map(x=>x[j])),{a,piv,rank:k}=rref(T),basis=piv.map(i=>(i+lag)*d),tests=[];for(let i=0;i<X.length;i++)if(!piv.includes(i)){const coeff=a.slice(0,k).map(r=>r[i]);assert(X[i].every((x,j)=>x===mod(coeff.reduce((s,v,h)=>s+v*X[piv[h]][j],0))),"exact feature relation");tests.push({at:(i+lag)*d,coeff})}return {X,piv,basis,tests,k}}
 // Exact minimum residual rank over all affine FIR coefficient matrices, including singular ones.
 // Reuse an echelon scratch array; stop at full six-dimensional residual rank.
 function quotientRank(a,off,F){const echelon=new Int32Array(d*d),used=new Uint8Array(d),v=new Int32Array(d);let k=0;
  for(const t of F.tests){
   for(let j=0;j<d;j++){let x=a[off+t.at+j];for(let h=0;h<F.k;h++)x-=t.coeff[h]*a[off+F.basis[h]+j];v[j]=mod(x)}
   for(let j=0;j<d;j++){let f=v[j];if(!f)continue;if(used[j]){for(let h=j;h<d;h++)v[h]=mod(v[h]-f*echelon[j*d+h])}else{used[j]=1;k++;if(k===d)return k;const z=iv[f];for(let h=j;h<d;h++)echelon[j*d+h]=mod(v[h]*z);break}}
  }return k
 }
 function fit(c,p,F){if(F.k!==F.X[0].length)return {identifiable:false};const B=F.piv.map(i=>F.X[i]),Y=F.piv.map(i=>Array.from(p.slice((i+lag)*d,(i+lag+1)*d))),Bi=inverse(B);assert(Bi,"feature basis invertible");const beta=mul(Bi,Y),a0=beta.slice(1,7),a0i=inverse(a0);
  const pred=mul(F.X,beta).flat(),target=Array.from(p.slice(lag*d));assert(same(pred,target),"rank-zero inverse prediction");
  if(a0i){const replay=c.slice(0,lag*d);for(let r=lag;r<rows;r++){let z=Array.from(p.slice(r*d,(r+1)*d), (x,j)=>mod(x-beta[0][j]));for(let k=1;k<=lag;k++){const prev=mul([replay.slice((r-k)*d,(r-k+1)*d)],beta.slice(1+6*k,7+6*k))[0];z=z.map((x,j)=>mod(x-prev[j]))}replay.push(...mul([z],a0i)[0])}assert(same(replay,c),"exact forward replay")}
  return {identifiable:true,invertible:!!a0i,beta,predicted:pred.length}
 }
 function scan(c){const F=factor(c),out=[],hits=[];for(const {name,a} of donors){const counts=Array(7).fill(0),examples=[];for(let off=0;off+174<=a.length;off++){const k=quotientRank(a,off,F);counts[k]++;if(k<=4&&examples.length<8)examples.push({off,rank:k});if(k===0){const p=a.slice(off,off+174);hits.push({name,off,fit:fit(c,p,F),plaintext:Array.from(p).map(x=>gp.translit[x]).join("")})}}
  out.push({name,length:a.length,counts,examples})}
  const total=Array(7).fill(0);for(const x of out)for(let k=0;k<=6;k++)total[k]+=x.counts[k];assert(total.reduce((s,x)=>s+x,0)===windows,"all windows");return {featureRank:F.k,featureCount:F.X[0].length,observations:F.X.length,quotientRows:F.tests.length,total,donors:out,hits}
 }
 let seed=0x330147+lag;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%q}
 function plant(p,k){let a0;do{a0=Array.from({length:d},()=>Array.from({length:d},rnd))}while(!inverse(a0));const a0i=inverse(a0),beta=[Array.from({length:d},rnd),...a0,...Array.from({length:lag*d},()=>Array.from({length:d},rnd))];
  const maskBasis=Array.from({length:k},(_,i)=>Array.from({length:d},(_,j)=>+(i===j)));
  const c=Array.from({length:lag*d},rnd),mask=[];for(let r=lag;r<rows;r++){const u=Array(d).fill(0);for(let i=0;i<k;i++){const a=rnd();for(let j=0;j<d;j++)u[j]=mod(u[j]+a*maskBasis[i][j])}mask.push(u);
   let z=Array.from(p.slice(r*d,(r+1)*d),(x,j)=>mod(x-beta[0][j]-u[j]));for(let l=1;l<=lag;l++){const prev=mul([c.slice((r-l)*d,(r-l+1)*d)],beta.slice(1+d*l,1+d*(l+1)))[0];z=z.map((x,j)=>mod(x-prev[j]))}c.push(...mul([z],a0i)[0])}
  const F=factor(c),actual=rank(mask),kr=quotientRank(p,0,F);assert(kr<=actual&&actual<=k,"rank nuisance necessary condition");if(k===0){const f=fit(c,p,F);assert(f.identifiable&&f.invertible&&same(f.beta.flat(),beta.flat()),"exact planted coefficient recovery")}
  return {c,beta,actual,kr,featureRank:F.k}
 }
 const result={lag,scope:"p47[38,212), six-rune rows, no fitted phase; early lag rows unscored",windows,controls:[]};
 if(mode!=="original"){
  const p0=donors[lag].a.slice(3301,3301+174),name=donors[lag].name;
  for(let k=0;k<=5;k++){const t=plant(p0,k);result.controls.push({source:name,offset:3301,maskRank:k,actualMaskRank:t.actual,quotientRank:t.kr,featureRank:t.featureRank});if(k===0){const a=scan(t.c);assert(a.hits.some(x=>x.name===name&&x.off===3301&&x.fit.invertible&&same(x.fit.beta.flat(),t.beta.flat())),"blind donor locator");result.plantedScan={total:a.total,hits:a.hits}}}
 }
 if(mode!=="controls")result.original=scan(C);
 return result;
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");const files=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];const raw=files.map(p=>fs.readFileSync(path.join(root,p),"utf8"));const lag=Number(process.argv[2]??0);if(![0,1,2].includes(lag))throw Error("lag 0,1,2");console.log(JSON.stringify(experiment(raw,lag,process.argv[3]??"both"),null,2));}
