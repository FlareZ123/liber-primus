'use strict';
// #3543: exact native-source partial-injection test of the fixed p50 mask.
function experiment(raw,opt={}){
const [corpus,grid,...books]=raw;
const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
const C=pages.flatMap(p=>p.indices),mask=grid.pages.flatMap(p=>p.tokens.map(t=>+(t[0]==='0')));
if(C.length!==12956||pages.length!==55||mask.length!==256||mask.reduce((a,b)=>a+b,0)!==60)throw Error('source dimensions');
const repeat=C.slice(1).reduce((a,c,i)=>a+(c===C[i]),0),maskHits=C.slice(1).reduce((a,c,i)=>a+(c===C[i]&&mask[i%256]),0);
if(repeat!==86||maskHits!==33)throw Error('mask phase');
const names=['Gibran','Shakespeare','Emerson','Latin'];
const tokens=corpus.translit.map((s,i)=>({s,i})).sort((x,y)=>y.s.length-x.s.length);
function native(s){let out=[];for(const w of s.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith('ING',i)){out.push(21);i+=3;}else if(w.startsWith('IO',i)){out.push(27);i+=2;}else {let t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w.slice(i));out.push(t.i);i+=t.s.length;}}}return Uint8Array.from(out);}
const D=books.map((b,j)=>j!==3?native(b):Uint8Array.from(b.split(/\r?\n/).filter(s=>s.trim()&&!s.trim().startsWith('#')).join('').replace(/\s/g,'').split('').map(c=>'0123456789ABCDEFGHIJKLMNOPQRS'.indexOf(c))));
if(D.some((d,j)=>d.length!==[62492,217106,321327,204802][j]||d.some(x=>x>28)))throw Error('donor registration');
let seed=0x3543a91;
function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const rival=shuffle(mask.slice());
function constraints(c,m,start,exempt,fit=c.length){
 const rows=[],counts=Array.from({length:58},()=>Array(29).fill(0));let free=c.length-fit+1;
 for(let i=1;i<fit;i++){if(exempt&&c[i]===c[i-1]){free++;continue;}let row=29*m[(start+i-1)%256]+c[i-1];rows.push([i,row,c[i]]);counts[row][c[i]]++;}
 const freq=counts.map(a=>a.reduce((s,x)=>s+x,0));
 // Reorder only conjunctions, not plaintext coordinates: most constrained rows first.
 rows.sort((a,b)=>freq[b[1]]-freq[a[1]]||a[1]-b[1]||a[0]-b[0]);
 const bounds=[1,2,3,5].map(k=>counts.reduce((s,a)=>s+a.slice().sort((x,y)=>y-x).slice(0,k).reduce((x,y)=>x+y,0),free));
 return {rows,bounds,free,observed:counts.reduce((s,a)=>s+a.filter(x=>x).length,0)};
}
function scan(c,m,start,exempt,fit=c.length){
 const co=constraints(c,m,start,exempt,fit),N=c.length;
 const pos=Int32Array.from(co.rows,r=>r[0]),base=Int32Array.from(co.rows,r=>29*r[1]),out=Uint8Array.from(co.rows,r=>r[2]);
 const fs=new Uint32Array(1682),bs=new Uint32Array(1682),f=new Uint8Array(1682),b=new Uint8Array(1682);
 let stamp=0;
 const results=D.map((d,book)=>{
  let tests=Math.max(0,d.length-N+1),survive=0,maximum=0,examples=[];
  for(let off=0;off<tests;off++){
   ++stamp;let j=0;
   for(;j<pos.length;j++){const p=d[off+pos[j]],y=out[j],a=base[j]+p,z=base[j]+y;if((fs[a]===stamp&&f[a]!==y)||(bs[z]===stamp&&b[z]!==p))break;fs[a]=bs[z]=stamp;f[a]=y;b[z]=p;}
   maximum=Math.max(maximum,j);
   if(j===pos.length){
    survive++;
    if(examples.length<20){
     // freeze the fitted chart; report exact held positions, and separately full feasibility
     let known=0,correct=0,full=true;
     for(let k=fit;k<N;k++){if(exempt&&c[k]===c[k-1])continue;const r=29*(29*m[(start+k-1)%256]+c[k-1]),z=r+c[k],p=d[off+k];if(bs[z]===stamp){known++;correct+=b[z]===p;}}
     for(let k=fit;k<N;k++){if(exempt&&c[k]===c[k-1])continue;const r=29*(29*m[(start+k-1)%256]+c[k-1]),z=r+c[k],p=d[off+k],a=r+p;if((fs[a]===stamp&&f[a]!==c[k])||(bs[z]===stamp&&b[z]!==p)){full=false;break;}fs[a]=bs[z]=stamp;f[a]=c[k];b[z]=p;}
     examples.push({off,known,correct,full});
    }
   }
  }
  return {book:names[book],tests,survive,maximum,examples};
 });
 return {length:N,start,fit,exempt,bounds:co.bounds,free:co.free,fitConstraints:co.rows.length,observed:co.observed,results};
}
function plant(book,off,m){
 const p=D[book].slice(off,off+C.length),S=Array.from({length:58},(_,r)=>{let a=shuffle(Array.from({length:29},(_,i)=>i));let rare=21;let j=a.indexOf(r%29);[a[j],a[rare]]=[a[rare],a[j]];return a;});
 let c=[p[0]];for(let i=1;i<p.length;i++)c.push(S[29*m[(i-1)%256]+c[i-1]][p[i]]);
 const fit=Math.floor(c.length*0.75);
 const obs=Array.from({length:58},()=>Array(29).fill(-1));
 for(let i=1;i<fit;i++){let r=29*m[(i-1)%256]+c[i-1];obs[r][c[i]]=p[i];}
 let direct=obs.reduce((s,a)=>s+a.filter(x=>x>=0).length,0),implied=0;
 for(let r=0;r<58;r++){let a=obs[r];if(a.filter(x=>x<0).length===1){a[a.indexOf(-1)]=Array.from({length:29},(_,i)=>i).find(x=>!a.includes(x));implied++;}}
 let known=0,correct=0;for(let i=fit;i<c.length;i++){let r=29*m[(i-1)%256]+c[i-1],x=obs[r][c[i]];if(x>=0){known++;correct+=x===p[i];}}
 return {c,fit,stats:{book:names[book],off,direct,implied,possible:1682,known,correct,held:c.length-fit,repeats:c.slice(1).reduce((a,x,i)=>a+(x===c[i]),0),maskHits:c.slice(1).reduce((a,x,i)=>a+(x===c[i]&&m[i%256]),0)}};
}
if(opt.mode==='pages'){
 let offset=0,results=[];
 for(const p of pages){if(p.page>=opt.lo&&p.page<opt.hi)results.push({page:p.page,...scan(p.indices,mask,offset,true)});offset+=p.indices.length;}
 return {mode:'pages',range:[opt.lo,opt.hi],results};
}
if(opt.mode==='controls'){
 const a=plant(0,18000,mask),b=plant(2,40000,rival);
 return {mode:'controls',seed:'3543a91',mask,rival,plants:[{...a.stats,correctMask:scan(a.c,mask,0,false,a.fit),wrongMask:scan(a.c,rival,0,false,a.fit)},{...b.stats,correctMask:scan(b.c,rival,0,false,b.fit),wrongMask:scan(b.c,mask,0,false,b.fit)}]};
}
return {mode:'original',mask,rival,repeat,maskHits,strict:scan(C,mask,0,false),exempt:scan(C,mask,0,true),rival:scan(C,rival,0,true)};
}
module.exports={experiment};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
 const load=p=>fs.readFileSync(path.join(root,p),'utf8');
 const files=['resources/liber-primus/lp2-corpus.json','resources/liber-primus/lp2-grid-256.json','resources/control/gibran_prophet_58585.txt','resources/control/shakespeare_first300k.txt','resources/control/emerson_essays_2944.txt','resources/control/latin-vulgate-gp-wholewords.txt'];
 console.log(JSON.stringify(experiment(files.map((p,i)=>i<2?JSON.parse(load(p)):load(p)),JSON.parse(process.argv[2]||'{}')),null,2));
}
