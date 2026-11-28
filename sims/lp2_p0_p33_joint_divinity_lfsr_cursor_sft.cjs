'use strict';
/** Exact common recurrence, source-pinned independent chapter seeds. */
function languageFree(corpus,start,end,order=9){
  const mod=x=>((x%29)+29)%29;
  const chapters=[[0,2],[33,39]].map(([a,b])=>corpus.pages.filter(p=>p.page>=a&&p.page<=b).flatMap(p=>p.indices));
  const cribs=[[23,10,1,10,9,10,16,26,7,10,2,10,9],[2,18,23,10,1,10,9,10,16,26]];
  const seeds=chapters.map((p,i)=>cribs[i].map((x,j)=>mod(p[j]-x)));
  const rows=seeds.flatMap(s=>s.slice(order).map((k,i)=>[...Array.from({length:order},(_,j)=>s[i+order-j-1]),k]));
  const piv=[];
  for(let j=0;j<order;j++){const p=rows.findIndex((row,k)=>k>=piv.length&&row[j]!==0);if(p===-1)continue;const i=piv.length;[rows[i],rows[p]]=[rows[p],rows[i]];const iv=Array.from({length:28},(_,x)=>x+1).find(x=>mod(x*rows[i][j])===1);rows[i]=rows[i].map(x=>mod(x*iv));for(let k=0;k<rows.length;k++){if(k===i)continue;const f=rows[k][j];rows[k]=rows[k].map((x,l)=>mod(x-f*rows[i][l]));}piv.push(j);}
  if(rows.some(row=>row.slice(0,order).every(x=>x===0)&&row[order]!==0))throw Error("Inconsistent");
  const free=Array.from({length:order},(_,i)=>i).filter(i=>!piv.includes(i));
  const count=29**free.length;
  const a=new Int16Array(order),k=new Int16Array(Math.max(...chapters.map(p=>p.length))+1);
  let old=new Int16Array(k.length),next=new Int16Array(k.length);
  function coeff(id){for(const j of free){a[j]=id%29;id=Math.floor(id/29);}for(let i=0;i<piv.length;i++)a[piv[i]]=mod(rows[i][order]-free.reduce((v,j)=>v+rows[i][j]*a[j],0));}
  // Exact cursor reachability, retaining every literal-zero and consumed-nonzero path.
  function reach(c,seed,truth=-1){
    k.set(seed);
    let generated=seed.length,active=1;old[0]=seed.length;
    for(let i=seed.length;i<c.length;i++){
      const max=old[active-1];
      while(generated<=max){
        let sum=0;for(let j=0;j<order;j++)sum+=a[j]*k[generated-j-1];k[generated++]=sum%29;
      }
      let n=0;
      const x=c[i];
      for(let z=0;z<active;z++){
        const t=old[z];
        if(x===0&&(n===0||next[n-1]!==t))next[n++]=t;
        if(k[t]!==x&&(n===0||next[n-1]!==t+1))next[n++]=t+1;
      }
      [old,next]=[next,old];
      active=n;
      if(!n)return {end:i,active:0,truth:false};
    }
    return {end:c.length,active,truth:old.subarray(0,active).includes(truth)};
  }
  // Positive: original clear p57 repeated to match both receiver lengths,
  // same coefficient vector but independent title seeds, exact historical F.
  const clear=corpus.pages.find(p=>p.page===57).indices;
  const planted=[];
  coeff(count-1);
  for(let j=0;j<2;j++){
    const seed=seeds[j],key=seed.slice(),c=chapters[j].slice(0,seed.length);
    while(key.length<chapters[j].length){let sum=0;for(let z=0;z<order;z++)sum+=a[z]*key[key.length-z-1];key.push(sum%29);}
    let t=seed.length;
    for(let i=seed.length;i<chapters[j].length;i++){const x=clear[(i-seed.length)%clear.length];c.push(x===0?0:(x+key[t++])%29);}
    const test=reach(c,seed,t);
    if(!test.truth||test.end!==c.length)throw Error('Positive path lost');
    planted.push({page:[0,33][j],expectedClock:t,...test});
  }
  const stats={both:0,p0:0,p33:0,p0Best:0,p33Best:0,p0Last:[],p33Last:[],joint:[]};
  for(let id=start;id<Math.min(end,count);id++){
    coeff(id);const x=reach(chapters[0],seeds[0]),y=reach(chapters[1],seeds[1]);
    if(x.end>stats.p0Best){stats.p0Best=x.end;stats.p0Last=[id];}else if(x.end===stats.p0Best&&stats.p0Last.length<10)stats.p0Last.push(id);
    if(y.end>stats.p33Best){stats.p33Best=y.end;stats.p33Last=[id];}else if(y.end===stats.p33Best&&stats.p33Last.length<10)stats.p33Last.push(id);
    if(x.active)stats.p0++;
    if(y.active)stats.p33++;
    if(x.active&&y.active){stats.both++;stats.joint.push({id,coeff:[...a],ends:[x,y]});}
  }
  return {order,start,end:Math.min(end,count),count,chapterLengths:chapters.map(p=>p.length),stats,planted};
}
module.exports = languageFree;
if (require.main === module) {
  const fs = require('node:fs');
  const path = require('node:path');
  const corpus = JSON.parse(fs.readFileSync(path.join(__dirname,'..','resources/liber-primus/lp2-corpus.json'),'utf8'));
  const order = Number(process.argv[2] || 9);
  const start = Number(process.argv[3] || 0);
  const end = Number(process.argv[4] || (order === 8 ? 29 : 707281));
  console.log(JSON.stringify(languageFree(corpus,start,end,order),null,2));
}
