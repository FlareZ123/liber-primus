"use strict";
/** Fixed six nonpublic p47 state rows as GF29 Hill6 matrix; source-selected p7 and p13 receivers. No fitted phases or row permutations. */
function run(gp,native){
 const Q=29,mod=x=>((x%Q)+Q)%Q,assert=(x,m)=>{if(!x)throw Error(m)};
 const page=n=>gp.pages.find(p=>p.page===n).indices;
 const rect=page(47).slice(38,212),rows=Array.from({length:29},(_,i)=>rect.slice(i*6,i*6+6));
 const roleOrder=[23,5,6,15,8,19,2,3,4],pub=new Set([8,19,2]),privateOrder=roleOrder.filter(x=>!pub.has(x)),M=privateOrder.map(i=>rows[i]);
 assert(rect.length===174&&privateOrder.join(",")==="23,5,6,15,3,4","source frame");
 const mul=(m,v)=>m.map(row=>mod(row.reduce((s,x,i)=>s+x*v[i],0)));
 const tr=m=>m[0].map((_,j)=>m.map(row=>row[j]));
 function invert(m){const d=m.length,a=m.map((row,i)=>row.concat(Array.from({length:d},(_,j)=>+(i===j))));let det=1;
  for(let i=0;i<d;i++){let j=i;while(j<d&&!a[j][i])j++;if(j===d)return {det:0,inv:null};if(j!==i){[a[i],a[j]]=[a[j],a[i]];det=mod(-det)}const p=a[i][i];det=mod(det*p);let k=1;while(mod(k*p)!==1)k++;a[i]=a[i].map(x=>mod(x*k));for(j=0;j<d;j++)if(j!==i){const f=a[j][i];a[j]=a[j].map((x,k)=>mod(x-f*a[i][k]))}}
  return {det,inv:a.map(row=>row.slice(d))};
 }
 const {det,inv}=invert(M);assert(det===27&&inv,"fixed private-role matrix invertibility");
 const maps=[["M",M,inv],["M^-1",inv,M],["M^T",tr(M),tr(inv)],["M^-T",tr(inv),tr(M)]];
 const sections=native.sections.map(s=>({name:s.name,a:[...s.source_text].map(x=>gp.runes.indexOf(x)).filter(x=>x>=0)}));
 const train=sections.filter(s=>!s.name.startsWith("p5")),uni=Array(Q).fill(0.5),bi=Array.from({length:Q},()=>Array(Q).fill(0));
 for(const {a} of train)for(let i=0;i<a.length;i++){uni[a[i]]++;if(i)bi[a[i-1]][a[i]]++}
 const sum=a=>a.reduce((s,x)=>s+x,0),u=uni.map(x=>x/sum(uni)),logu=u.map(x=>Math.log(Q*x)),logbi=bi.map(row=>row.map((x,j)=>Math.log(Q*(x+12*u[j])/(sum(row)+12))));
 const score=a=>a.reduce((s,x,i)=>s+(i?logbi[a[i-1]][x]:logu[x]),0)/a.length;
 const text=a=>a.map(x=>gp.translit[x]).join("");
 function transform(a,m){const out=[];for(let i=0;i+6<=a.length;i+=6)out.push(...mul(m,a.slice(i,i+6)));return out.concat(a.slice(out.length))}
 const line=[16,3,14,26,19,0,14,18,3,25,6,26,20,3,12,0,15,25,12,19,27,22,7];assert(page(13).slice(45,68).join(",")===line.join(","),"p13 source line");
 const receivers=[["p7 black",page(7).slice(0,194)],["p13 line3",page(13).slice(45,68)]];
 const outputs=receivers.map(([name,a])=>{const n=a.length-a.length%6;return {name,n,fringe:a.slice(n),rawScore:score(a.slice(0,n)),candidates:maps.map(([map,decode,encode])=>{const p=transform(a,decode);assert(transform(p,encode).join(",")===a.join(","),"round trip");return {map,score:score(p.slice(0,n)),preview:text(p.slice(0,n))}})}});
 const controls=sections.filter(s=>s.name==="p57_parable"||s.name==="p56_an_end").map(({name,a})=>{const n=a.length-a.length%6;return {name,n,nativeScore:score(a.slice(0,n)),controls:maps.map(([map,decode,encode])=>{const c=transform(a,encode),p=transform(c,decode);assert(p.join(",")===a.join(","),"native plant");return {map,recovered:p.length}})}});
 // Separate exact rank-6 expansion: generator columns are the 29 selected rectangle rows.
 // The same six private-role row positions form a nonsingular information set.
 const codeChecks=receivers.map(([name,a])=>{const n=Math.floor(a.length/29);const blocks=[];for(let k=0;k<n;k++){const c=a.slice(k*29,k*29+29),p=mul(inv,privateOrder.map(i=>c[i])),replay=mul(rows,p);blocks.push({offset:k*29,matching:replay.filter((x,i)=>x===c[i]).length,exact:replay.join(",")===c.join(",")})}return {name,blocks}});
 const plant=[1,3,15,4,7,25],code=mul(rows,plant),back=mul(inv,privateOrder.map(i=>code[i]));assert(back.join(",")===plant.join(","),"linear-code plant");
 return {roleOrder,privateOrder,matrix:M,det,inverse:inv,outputs,controls,codeChecks};
}
const fs=require("node:fs"),path=require("node:path");const files=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json"];const raw=files.map(p=>JSON.parse(fs.readFileSync(path.join(__dirname,"..",p),"utf8")));console.log(JSON.stringify(run(...raw),null,2));
