'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function experiment(gp,transcription,dict,ink){
 const mod=x=>(x%29+29)%29, inv=Array.from({length:29},(_,x)=>x===0?0:Array.from({length:28},(_,i)=>i+1).find(y=>x*y%29===1));
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const runeMap=new Map(gp.runes.map((x,i)=>[x,i]));
 const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
 const groups=(transcription.split("%").slice(0,55).join("").replace(/\/\r?\n/g,"").replace(/[\r\n%]/g,"").match(new RegExp("["+gp.runes.join("")+"]+","gu"))||[]).map(w=>[...w].map(x=>runeMap.get(x)));
 assert(groups.length===2896&&tape.length===12956&&groups.flat().join(",")===tape.join(","),"source mismatch");
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 const bylen=Array.from({length:30},()=>new Map());
 for(let line of dict.split(/\r?\n/)){
  let m=/^([a-z]+)\s+(\d+)$/i.exec(line.trim());if(!m)continue;
  let s=m[1].toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),a=[];
  while(s){if(s.startsWith("ING")){a.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){a.push(27);s=s.slice(2);continue}let t=tokens.find(([v])=>s.startsWith(v));if(!t){a=[];break}a.push(t[1]);s=s.slice(t[0].length)}
  if(a.length&&a.length<30)bylen[a.length].set(a.join(","),a);
 }
 const lex=bylen.map(m=>[...m.values()]);
 const pageRanges=[];let off=0;for(let p of gp.pages.filter(p=>p.page<=55)){pageRanges.push([p.page,off,off+p.indices.length]);off+=p.indices.length}
 let pos=0;const records=groups.map((c,i)=>{let start=pos;pos+=c.length;let page=pageRanges.find(x=>start>=x[1]&&start<x[2]);return {i,c,start,page:page[0],local:start-page[1]};});
 const anchors=records.filter(r=>r.c.length>=13);
 const held=records.filter(r=>r.c.length===11||r.c.length===12);
 const p8=records.filter(r=>r.page===8&&r.local>=12);
 const modes=["centerP","centerC","outsideP","outsideC"];
 function steps(p,c,mode){
  const n=p.length, result=[];
  if(mode.startsWith("center")){
   let l=(n-1)>>1,r=n>>1;
   let oldP=[p[l],p[r]],oldC=[c[l],c[r]];
   for(l--,r++;l>=0;l--,r++){
    const x=mode.endsWith("P")?oldP:oldC;
    result.push([p[l],p[r],x[0],x[1],1,c[l],c[r]]);
    oldP=[p[l],p[r]];oldC=[c[l],c[r]];
   }
  }else{
   let oldP=[p[0],p[n-1]],oldC=[c[0],c[n-1]];
   for(let l=1,r=n-2;l<r;l++,r--){
    const x=mode.endsWith("P")?oldP:oldC;
    result.push([p[l],p[r],x[0],x[1],1,c[l],c[r]]);
    oldP=[p[l],p[r]];oldC=[c[l],c[r]];
   }
  }
  return result;
 }
 // Reduced augmented system in five coefficients and two output columns.
 function rref(rows){
  const a=rows.map(x=>x.slice());let r=0;
  for(let j=0;j<5&&r<a.length;j++){
   let i=r;while(i<a.length&&!a[i][j])i++;
   if(i===a.length)continue;
   [a[i],a[r]]=[a[r],a[i]];
   let k=inv[a[r][j]];for(let t=j;t<7;t++)a[r][t]=mod(a[r][t]*k);
   for(i=0;i<a.length;i++)if(i!==r&&a[i][j]){let k=a[i][j];for(let t=j;t<7;t++)a[i][t]=mod(a[i][t]-k*a[r][t])}
   r++;
  }
  for(let i=r;i<a.length;i++)if(a[i][5]||a[i][6])return null;
  a.length=r;
  if(r===5&&mod(a[0][5]*a[1][6]-a[1][5]*a[0][6])===0)return null;
  return a;
 }
 function candidates(c,mode){let res=[];for(const p of lex[c.length]){let rows=rref(steps(p,c,mode));if(rows)res.push({p,rows})}return res}
 function compatible(a,b){
  if(a.length===5){for(const row of b){let u=0,v=0;for(let j=0;j<5;j++){u+=row[j]*a[j][5];v+=row[j]*a[j][6]}if(mod(u)!==row[5]||mod(v)!==row[6])return false}return true}
  if(b.length===5)return compatible(b,a);
  return !!rref(a.concat(b));
 }
 function supports(c,rows,mode){
  for(const p of lex[c.length])if(steps(p,c,mode).every(row=>{let u=0,v=0;for(let j=0;j<5;j++){u+=row[j]*rows[j][5];v+=row[j]*rows[j][6]}return mod(u)===row[5]&&mod(v)===row[6]}))return p;
  return null;
 }
 function pairAudit(recs,mode){
  let cs=recs.map(r=>candidates(r.c,mode)),n=recs.length,edges=[];
  let full=new Map(),pairCounts=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   let count=0,example=null;
   for(let a of cs[i])for(let b of cs[j]){
    if(!compatible(a.rows,b.rows))continue;
    count++;if(!example)example=[a.p,b.p];
    let joint=a.rows.length===5?a.rows:b.rows.length===5?b.rows:rref(a.rows.concat(b.rows));
    if(joint.length===5)full.set(joint.map(r=>r.slice(5).join(",")).join(";"),joint);
   }
   if(count)edges.push({i:recs[i].i,j:recs[j].i,count,example});
   pairCounts+=count;
  }
  let maxClique=[];
  const edgeSet=new Set(edges.map(e=>e.i+","+e.j));
  function visit(cl,rest){if(cl.length>maxClique.length)maxClique=cl.slice();if(cl.length+rest.length<=maxClique.length)return;for(let z=0;z<rest.length;z++){let i=rest[z];visit(cl.concat(i),rest.slice(z+1).filter(j=>edgeSet.has(i+","+j)||edgeSet.has(j+","+i)));}}
  visit([],recs.filter((r,i)=>cs[i].length).map(r=>r.i));
  let best=null;for(let rows of full.values()){let supp=recs.filter(r=>supports(r.c,rows,mode)).map(r=>r.i);if(!best||supp.length>best.supp.length)best={rows,supp};}
  return {domains:recs.map((r,i)=>({i:r.i,length:r.c.length,valid:cs[i].length,rank:cs[i].reduce((a,x)=>(a[x.rows.length]=(a[x.rows.length]||0)+1,a),{})})),edges,pairCounts,maxClique,fullKeys:full.size,best};
 }
 // Plant with independently arbitrary initial ciphertext center/pair, or first pair.
 let seed=3301;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function encrypt(p,mode,key){
  let c=Array(p.length).fill(0),n=p.length;
  const emit=(l,r,x)=>{let z=[p[l],p[r],x[0],x[1],1];c[l]=mod(z.reduce((s,v,j)=>s+v*key[j][0],0));c[r]=mod(z.reduce((s,v,j)=>s+v*key[j][1],0));};
  if(mode.startsWith("center")){
   let l=(n-1)>>1,r=n>>1;c[l]=rnd(29);if(r!==l)c[r]=rnd(29);
   for(l--,r++;l>=0;l--,r++){let x=mode.endsWith("P")?[p[l+1],p[r-1]]:[c[l+1],c[r-1]];emit(l,r,x)}
  }else{
   c[0]=rnd(29);c[n-1]=rnd(29);
   for(let l=1,r=n-2;l<r;l++,r--){let x=mode.endsWith("P")?[p[l-1],p[r+1]]:[c[l-1],c[r+1]];emit(l,r,x)}
   if(n%2)c[(n-1)>>1]=rnd(29);
  }return c;
 }
 let key=[[3,7],[4,2],[9,16],[21,10],[8,19]];
 assert(mod(key[0][0]*key[1][1]-key[1][0]*key[0][1])!==0,"key singular");
 const result={lexicon:lex.reduce((s,x)=>s+x.length,0),anchors:anchors.map(r=>({i:r.i,page:r.page,len:r.c.length})),p8:p8.map(r=>({i:r.i,length:r.c.length})),modes:{}};
 for(let mode of modes){
   let original=pairAudit(anchors,mode);
   let plant=anchors.map(r=>{let p=lex[r.c.length][rnd(lex[r.c.length].length)];return {...r,c:encrypt(p,mode,key),p}});
   let control=pairAudit(plant,mode);
   let trueRows=key.map((k,j)=>Array.from({length:5},(_,i)=>i===j?1:0).concat(k));
   assert(control.maxClique.length===anchors.length,"plant false negative");
   assert(control.best.supp.length===anchors.length,"plant key missing");
   const heldControls=held.slice(0,15).map(r=>{let p=lex[r.c.length][rnd(lex[r.c.length].length)];return {...r,p,c:encrypt(p,mode,key)}});
   let heldSupport=heldControls.filter(r=>supports(r.c,control.best.rows,mode)).length;
   result.modes[mode]={original,control:{fullKeys:control.fullKeys,best:control.best,exactKey:JSON.stringify(control.best.rows)===JSON.stringify(trueRows),heldSupport,heldTotal:heldControls.length}};
 }
 return result;
}
const d=["resources/liber-primus/lp2-corpus.json","resources/transcriptions/lp2-image-corrected.txt","resources/control/english_wordfreq_textblob.txt","resources/liber-primus/lp2-ink-annotations.json"].map(read);console.log(JSON.stringify(experiment(JSON.parse(d[0]),d[1],d[2],JSON.parse(d[3])),null,2));
