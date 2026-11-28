'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const mod = x => (x % 29 + 29) % 29;
const inv = Array.from({length:29}, (_,i) => {for(let j=1;j<29;j++) if(i*j%29===1) return j; return 0;});
/** @param {number[][]} input @param {number} n */
function rref(input,n){
  const M=input.map(r=>r.slice());const p=[];let k=0;
  for(let c=0;c<n&&k<M.length;c++){
    let q=k;while(q<M.length&&!M[q][c])q++;if(q===M.length)continue;
    [M[k],M[q]]=[M[q],M[k]];const a=inv[M[k][c]];
    for(let j=c;j<n;j++)M[k][j]=M[k][j]*a%29;
    for(let i=0;i<M.length;i++)if(i!==k&&M[i][c]){const t=M[i][c];for(let j=c;j<n;j++)M[i][j]=mod(M[i][j]-t*M[k][j]);}
    p.push(c);k++;
  }return {M,p};
}
/** @param {number[][]} rows */
function maxHyper(rows){
  const n=rows[0].length,k=n-1;let max=0,witness=null,sets=0,ind=0;const chosen=[];
  const rank=rref(rows,n).p.length;assert.equal(rank,n);
  function visit(start){
    if(chosen.length<k){for(let i=start;i<=rows.length-k+chosen.length;i++){chosen.push(i);visit(i+1);chosen.pop();}return;}
    sets++;const {M,p}=rref(chosen.map(i=>rows[i]),n);if(p.length!==k)return;ind++;
    const free=Array.from({length:n},(_,i)=>i).find(i=>!p.includes(i));const w=new Array(n).fill(0);w[free]=1;
    for(let i=0;i<k;i++)w[p[i]]=mod(-M[i][free]);
    const hits=[];for(let i=0;i<rows.length;i++)if(mod(rows[i].reduce((s,v,j)=>s+v*w[j],0))===0)hits.push(i);
    if(hits.length>max){max=hits.length;witness={w,hits};}
  }visit(0);return {rank,sets,ind,max,witness};
}
/** @param {number[][]} Y */
function geometry(Y){
  const x=[1,2,3,4,5,6];const w=x.map((a,i)=>inv[mod(x.reduce((p,b,j)=>i===j?p:p*(a-b),1))]);
  const L=x.map((a,i)=>mod(w[i]*x.reduce((p,b,j)=>i===j?p:p*(-b),1)));
  const cases=Y.map((y,r)=>{const s=mod(y.reduce((t,v,j)=>t+v*w[j],0));const p=mod(y.reduce((t,v,j)=>t+v*L[j],0));const candidates=s===0?[p]:x.map((_,i)=>mod(p-s*inv[w[i]]*L[i]));return {r,s,p,candidates:[...candidates].sort((a,b)=>a-b)};});
  const D=cases.map(c=>c.candidates);
  /** @param {number[] | null} force */
  function match(force=null){
    const m=new Array(29).fill(-1);if(force)m[force[1]]=force[0];
    function aug(r,seen){for(const v of D[r]){if(seen.has(v)||(force&&v===force[1]))continue;seen.add(v);if(m[v]===-1||aug(m[v],seen)){m[v]=r;return true;}}return false;}
    for(let r=0;r<29;r++)if((!force||r!==force[0])&&!aug(r,new Set()))return null;
    const p=new Array(29).fill(-1);m.forEach((r,v)=>{if(r>=0)p[r]=v;});return p;
  }
  const base=match();assert(base);const viable=D.map((d,r)=>d.filter(v=>match([r,v])!==null));
  const swaps=[];const used=new Set();for(let i=0;i<29;i++)for(let j=i+1;j<29;j++)if(!used.has(i)&&!used.has(j)&&D[i].includes(base[j])&&D[j].includes(base[i])){swaps.push([i,j]);used.add(i);used.add(j);}
  let bestAffine=0;for(let a=1;a<29;a++)for(let b=0;b<29;b++)bestAffine=Math.max(bestAffine,D.filter((d,r)=>d.includes(mod(a*r+b))).length);
  const result={w,L,zero:cases.filter(c=>!c.s).map(c=>c.r),self:cases.filter(c=>c.candidates.includes(c.r)).map(c=>c.r),bestAffine,edges:D.reduce((s,d)=>s+d.length,0),viableEdges:viable.reduce((s,d)=>s+d.length,0),viable,base,swaps,lowerBound:2**swaps.length,homogeneous:maxHyper(Y),affine:maxHyper(Y.map(r=>r.concat(1)))};
  return result;
}
const args=process.argv.slice(2);
const Y=args[0]==='--matrix'?fs.readFileSync(args[1],'utf8').trim().split(/\r?\n/).map(l=>l.trim().split(/\s+/).map(Number)):(()=>{const c=JSON.parse(fs.readFileSync(path.join(__dirname,'../resources/liber-primus/lp2-corpus.json'),'utf8'));const data=c.pages.find(p=>p.page===47).indices.slice(38,212);return Array.from({length:29},(_,i)=>data.slice(6*i,6*i+6));})();
assert.equal(Y.length,29);assert(Y.every(r=>r.length===6&&r.every(v=>Number.isInteger(v)&&v>=0&&v<29)));
const r=geometry(Y);console.log(JSON.stringify(r,null,2));
assert.equal(r.homogeneous.max,11);assert.equal(r.affine.max,11);assert.equal(r.bestAffine,12);assert.equal(r.edges,169);assert.equal(r.viableEdges,163);assert(r.lowerBound>=64);
