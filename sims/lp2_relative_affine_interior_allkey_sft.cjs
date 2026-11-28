'use strict';
const fs=require('node:fs');
const inputs=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/english_wordfreq_textblob.txt","resources/external/relikd-solved-gp29-native-v1.json"];
function experiment(raw,hold=false){
 const gp=JSON.parse(raw[0]),gold=JSON.parse(raw[3]),ix=new Map(gp.runes.map((r,i)=>[r,i])),assert=(v,m)=>{if(!v)throw Error(m)};
 const words=[];let page=0,w=[],start=0,offset=0;const finish=()=>{if(w.length){words.push({w,page:start>=50?start+1:start,index:words.length,offset});offset+=w.length;w=[];}};
 for(const c of raw[1].split('%').slice(0,55).join('%')){if(ix.has(c)){if(!w.length)start=page;w.push(ix.get(c));}else if(c==='%')page++;else if(c==='/'||/\s/u.test(c))continue;else finish();}finish();
 assert(words.length===2896&&words.flatMap(x=>x.w).join()===gp.pages.slice(0,56).flatMap(p=>p.indices).join(),'canonical parse');
 const tok=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length),D=new Map();
 function add(a){if(a.length<9||a.length>14)return;const k=a.join(',');if(!D.has(a.length))D.set(a.length,new Map());D.get(a.length).set(k,a);}
 for(const line of raw[2].split(/\r?\n/)){const m=line.match(/^([a-z]+)\s+\d+$/i);if(!m)continue;const s=m[1].toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S');for(const alt of [false,true]){const a=[];let j=0;while(j<s.length){const t=alt&&s.startsWith('ING',j)?{t:'ING',i:21}:alt&&s.startsWith('IO',j)?{t:'IO',i:27}:tok.find(t=>s.startsWith(t.t,j));assert(t,'unmapped '+s);a.push(t.i);j+=t.t.length;}add(a);}}
 for(const sec of gold.sections)for(const s of sec.source_text.split(/[^\u16a0-\u16ff]+/u)){if(s&&[...s].every(c=>ix.has(c)))add([...s].map(c=>ix.get(c)));}
 const mod=x=>(x%29+29)%29,inv=Array(29).fill(0);for(let x=1;x<29;x++)for(let y=1;y<29;y++)if(x*y%29===1)inv[x]=y;
 function sig(a){if(a.length<2)return 'constant';let k=1;while(k<a.length&&a[k]===a[0])k++;if(k===a.length)return 'constant';const u=inv[mod(a[k]-a[0])];let s='';for(const x of a)s+=String.fromCharCode(65+mod((x-a[0])*u));return s;}
 function transformed(a,u,v){const z=[];let A=1,B=0;for(const x of a){z.push(mod(A*x+B));B=mod(B-A*inv[u]*v);A=mod(A*inv[u]);}return z;}
 function inverseWitness(c,p,u,v){if(!c.length)return [1,0];const t=transformed(p,u,v);let j=1;while(j<c.length&&c[j]===c[0])j++;let a=j<c.length?mod((t[j]-t[0])*inv[mod(c[j]-c[0])]):1,b=mod(t[0]-a*c[0]);assert(a&&t.every((x,i)=>mod(a*c[i]+b)===x),'signature witness');let A=a,B=b;for(let i=0;i<c.length;i++){assert(mod(A*c[i]+B)===p[i],'exact inverse');assert(mod(inv[A]*(p[i]-B))===c[i],'exact forward');A=mod(u*A);B=mod(u*B+v);}return [a,b];}
 let seed=0x330129;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 const target=words.filter(x=>x.w.length>=9&&x.w.length<=14);assert(target.length===187,'long words');
 function makePlant(u,v){return target.map(({w,page,index})=>{const d=[...D.get(w.length).values()],p=d[rng(d.length)],a=1+rng(28),b=rng(29),c=[rng(29)];let A=a,B=b;for(let j=1;j<p.length-1;j++){if(hold&&p[j]===0){c.push(0);continue;}c.push(mod(inv[A]*(p[j]-B)));A=mod(u*A);B=mod(u*B+v);}c.push(rng(29));return {w:c,p,page,index};});}
 const controls=[{u:2,v:3},{u:1,v:11}].map(({u,v})=>({u,v,rows:makePlant(u,v)}));
 const chapters=[0,3,8,15,23,27,33,40,54];function chapter(p){let i=chapters.length-1;while(p<chapters[i])i--;return i;}
 const rows=target.map(r=>({...r,case:0})).concat(controls.flatMap((x,i)=>x.rows.map(r=>({...r,case:i+1}))));
 const mask=a=>a.reduce((m,x,i)=>x===0?m|(1<<i):m,0);
 const consuming=(a,m)=>a.filter((_,i)=>!(m&(1<<i)));
 const ixRows=new Map();for(let j=0;j<rows.length;j++){const r=rows[j],c=r.w.slice(1,-1),z=hold?mask(c):0;for(let m=z;;m=(m-1)&z){const k=r.w.length+':'+m+':'+sig(consuming(c,m));if(!ixRows.has(k))ixRows.set(k,[]);ixRows.get(k).push(j);if(!m)break;}}
 const support=rows.map(()=>new Set()),hits=Array.from({length:812},()=>Array(9).fill(0)),samples=[];let verified=0;
 for(let u=1;u<29;u++)for(let v=0;v<29;v++){
  const k=(u-1)*29+v;
  for(const [L,d] of D)for(const p of d.values()){
   const q=p.slice(1,-1),m=hold?mask(q):0,pp=consuming(q,m);const s=L+':'+m+':'+sig(transformed(pp,u,v));const list=ixRows.get(s);if(!list)continue;
   for(const j of list){const r=rows[j];if(!support[j].has(k)){support[j].add(k);if(r.case===0){hits[k][chapter(r.page)]++;if(samples.length<40)samples.push({word:r.index,page:r.page,c:r.w,p,u,v,start:inverseWitness(consuming(r.w.slice(1,-1),m),pp,u,v)});}else if(k===(controls[r.case-1].u-1)*29+controls[r.case-1].v&&p.join()===r.p.join()){inverseWitness(consuming(r.w.slice(1,-1),m),pp,u,v);verified++;}}else if(r.case>0&&k===(controls[r.case-1].u-1)*29+controls[r.case-1].v&&p.join()===r.p.join()){inverseWitness(consuming(r.w.slice(1,-1),m),pp,u,v);verified++;}}
  }
 }
 assert(verified===controls.length*target.length,'plant truth '+verified);
 const perLength={};for(let i=0;i<target.length;i++){const L=target[i].w.length;const q=perLength[L]??={groups:0,any:0,keys:0};q.groups++;if(support[i].size)q.any++;q.keys+=support[i].size;}
 const totals=hits.map(a=>a.reduce((n,x)=>n+x,0)),max=Math.max(...totals),keys=totals.map((x,k)=>x===max?[1+Math.floor(k/29),k%29]:null).filter(Boolean);
 return {model:'P_j=R^j(A(C_j)), R arbitrary relative affine in GP29, A arbitrary independent per-word invertible affine, first/last plaintext-cipher relations free',hold,lexicon:Object.fromEntries([...D].map(([L,d])=>[L,d.size])),original:{groups:target.length,perLength,any:target.filter((r,i)=>support[i].size).length,sharedMax:max,sharedBest:keys,chapterMax:chapters.map((page,i)=>({page,groups:target.filter(r=>chapter(r.page)===i).length,max:Math.max(...hits.map(h=>h[i]))})),wordDomains:target.map((r,i)=>({index:r.index,page:r.page,length:r.w.length,keys:[...support[i]].sort((a,b)=>a-b)})),samples},controls:controls.map((r,i)=>({u:r.u,v:r.v,truthMatches:r.rows.length,commonKeys:[...support[(i+1)*target.length]].filter(k=>r.rows.every((_,j)=>support[(i+1)*target.length+j].has(k))).map(k=>[1+Math.floor(k/29),k%29])})),verified};
}
if(require.main===module){const raw=inputs.map(p=>fs.readFileSync(p,'utf8'));console.log(JSON.stringify({ordinary:experiment(raw,false),transparentF:experiment(raw,true)},null,2));}
module.exports={experiment};
