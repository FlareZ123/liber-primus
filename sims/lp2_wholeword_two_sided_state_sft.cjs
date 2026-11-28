"use strict";
const paths=[
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "resources/external/relikd-solved-gp29-native-v1.json",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt",
  "resources/liber-primus/lp2-ink-annotations.json",
  "resources/liber-primus/lp2-punctuation-identity.json"
];
function main(inputs){
 const R="ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ", assert=(x,m)=>{if(!x)throw Error(m)};
 const counts=xs=>{let m=new Map;for(const x of xs)m.set(x,(m.get(x)||0)+1);return m};
 const sorted=xs=>[...counts(xs).values()].sort((a,b)=>b-a);
 const sum=xs=>xs.reduce((a,b)=>a+b,0), prefix=a=>{let p=[0];for(const v of a)p.push(p.at(-1)+v);return p};
 let physical=0,offset=0,tape="",positions=[],pageTape={};
 for(const ch of inputs[0]){if(ch==="%"){physical++;continue}if(ch==="/"||/\s/u.test(ch))continue;tape+=ch;const page=physical+(physical>=50?1:0);positions.push({page,offset});if(R.includes(ch)){(pageTape[page]??=[]).push(R.indexOf(ch));offset++}}
 const corpus=JSON.parse(inputs[1]);for(const p of corpus.pages)assert(JSON.stringify(pageTape[p.page]||[])===JSON.stringify(p.indices),"page "+p.page);
 const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];
 let starts={},total=0;for(const p of corpus.pages){starts[p.page]=total;total+=p.indices.length}
 let red=new Set;for(const p of JSON.parse(inputs[7]).pages)for(const s of p.red_spans||[])for(let i=0;i<s.length;i++)red.add(starts[p.page]+s.start+i);
 let marks=new Set(JSON.parse(inputs[8]).events.filter(x=>x.symbol==="⁜").map(x=>x.rune_offset));
 const groups=[...tape.matchAll(new RegExp("["+R+"]+","gu"))].map(m=>({w:m[0],...positions[m.index],endPage:positions[m.index+m[0].length-1].page})).filter(g=>g.page<56).map(g=>({...g,L:g.w.length,ink:red.has(g.offset)?"R":"B",chapter:cuts.findIndex(v=>v>g.offset)-1,after:+marks.has(g.offset)}));
 assert(groups.length===2896&&sum(groups.map(g=>g.L))===12956&&groups.filter(g=>g.page!==g.endPage).length===32,"source counts");
 assert(sum(groups.filter(g=>g.ink==="R").map(g=>g.L))===[...red].filter(x=>x<12956).length,"red words align");
 const dict=new Map(["F","U","TH","O","R","C","G","W","H","N","I","J","EO","P","X","S","T","B","E","M","L","NG","OE","D","A","AE","Y","IA","EA"].map((x,i)=>[x,R[i]]));
 function gp(w){return [...w.toUpperCase().replace(/['’]/g,"").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").matchAll(/ING|TH|EO|NG|OE|AE|IA|EA|[A-Z]/g)].map(m=>dict.get(m[0]==="ING"?"NG":m[0])).join("")}
 function english(s){const start=s.search(/\*\*\* START OF/i);if(start>=0)s=s.slice(s.indexOf("\n",start)+1);const end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);return (s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]).map(gp)}
 const native=JSON.parse(inputs[2]).sections.map(s=>({name:s.name,words:s.source_text.match(new RegExp("["+R+"]+","gu"))||[]}));
 const donors=[...["Emerson","Gibran","Shakespeare","Blake"].map((name,i)=>({name,words:english(inputs[i+3])})),...native,{name:"solved-descriptive",words:native.flatMap(x=>x.words)}];
 // Minimal degree necessary from sorted prefix capacities in both directions,
 // and minimum support incidence vs available support capacity in both directions.
 function lower(a,b){assert(sum(a)===sum(b),"margin mismatch");if(!a.length)return 0;if(b[0]===1)return a[0];if(a[0]===1)return b[0];
  const pa=prefix(a),pb=prefix(b);
  function directional(x,py){let j=0,q=1,required=0;for(let i=0;i<x.length;i++){while(py[j]<x[i])j++;required+=j;j=0}
   j=0;let s=0;for(let i=0;i<x.length;i++){s+=x[i];while(py[j]<s)j++;q=Math.max(q,Math.ceil(j/(i+1)))}return [q,required]}
  const [ab,needA]=directional(a,pb),[ba,needB]=directional(b,pa);
  let q=Math.max(ab,ba);while(sum(b.map(v=>Math.min(q,v)))<needA||sum(a.map(v=>Math.min(q,v)))<needB)q++;
  return q;
 }
 function greedy(a,b){let aa=a.map((v,i)=>({v,i})),bb=b.map((v,i)=>({v,i})),da=a.map(()=>0),db=b.map(()=>0),edges=[];
  while(aa.length){aa.sort((x,y)=>y.v-x.v);bb.sort((x,y)=>y.v-x.v);let x=aa[0],y=bb[0],n=Math.min(x.v,y.v);assert(n>0,"edge");edges.push([x.i,y.i,n]);da[x.i]++;db[y.i]++;x.v-=n;y.v-=n;if(!x.v)aa.shift();if(!y.v)bb.shift()}
  assert(!bb.length,"remaining columns");let sa=a.map(()=>0),sb=b.map(()=>0);for(const [i,j,n] of edges){sa[i]+=n;sb[j]+=n}assert(JSON.stringify(sa)===JSON.stringify(a)&&JSON.stringify(sb)===JSON.stringify(b),"witness margins");
  return Math.max(...da,...db)
 }
 function parts(n,max=n){if(!n)return [[]];let out=[];for(let i=Math.min(n,max);i>=1;i--)for(const p of parts(n-i,i))out.push([i,...p]);return out}
 function exact(a,b){let best=Math.max(a.length,b.length),rem=b.slice(),deg=b.map(()=>0);
  function row(i,maxDeg){if(i===a.length){if(rem.every(x=>x===0))best=Math.min(best,maxDeg);return}
   function col(j,left,k){if(Math.max(k,maxDeg)>=best)return;if(j===b.length){if(!left)row(i+1,Math.max(k,maxDeg,...deg));return}for(let n=0;n<=Math.min(left,rem[j]);n++){rem[j]-=n;deg[j]+=+(n>0);col(j+1,left-n,k+(n>0));deg[j]-=+(n>0);rem[j]+=n}}
   col(0,a[i],0)
  }row(0,0);return best
 }
 let tests=0,gaps=0,firstGap=null;for(let n=1;n<=7;n++)for(const a of parts(n))for(const b of parts(n)){const l=lower(a,b),e=exact(a,b),u=greedy(a,b);assert(l<=e&&e<=u,"tiny bound "+JSON.stringify({a,b,l,e,u}));tests++;if(l<e){gaps++;firstGap??={a,b,l,e,u}}}
 const partitions={ink:g=>g.ink,chapter:g=>g.chapter,after:g=>g.after,inkChapter:g=>g.ink+":"+g.chapter,chapterAfter:g=>g.chapter+":"+g.after,inkAfter:g=>g.ink+":"+g.after,joint:g=>g.ink+":"+g.chapter+":"+g.after};
 const maxL=Math.max(...groups.map(g=>g.L));let strata=[];
 for(let L=1;L<=maxL;L++){let gs=groups.filter(g=>g.L===L);if(!gs.length)continue;let b=sorted(gs.map(g=>g.w)),n=gs.length;
  const caps=Object.entries(partitions).map(([name,f])=>{let m=new Map;for(const g of gs){const k=f(g);if(!m.has(k))m.set(k,[]);m.get(k).push(g.w)}let lists=[...m.values()].map(x=>prefix(sorted(x)));let v=Array.from({length:b.length+1},(_,k)=>sum(lists.map(p=>p[Math.min(k,p.length-1)])));return {name,classes:m.size,maxOne:v[1],v}});
  const rows=donors.map(d=>{let seq=d.words.filter(w=>w.length===L);if(seq.length<n)return {name:d.name,available:seq.length,windows:0};let m=counts(seq.slice(0,n)),min=Infinity,first=-1,minCount=0,witness=null;let passes=Object.fromEntries(caps.map(c=>[c.name,0]));let minMax=Infinity;
   for(let i=0;i+n<=seq.length;i++){if(i){let old=seq[i-1],k=m.get(old);if(k===1)m.delete(old);else m.set(old,k-1);let w=seq[i+n-1];m.set(w,(m.get(w)||0)+1)}
    const a=[...m.values()].sort((x,y)=>y-x),q=lower(a,b);minMax=Math.min(minMax,a[0]);if(q<min){min=q;first=i;minCount=0;witness=greedy(a,b)}if(q===min){minCount++;if(witness>min)witness=Math.min(witness,greedy(a,b))}
    for(const c of caps){let s=0,ok=true;for(let j=0;j<a.length;j++){s+=a[j];if(s>c.v[Math.min(j+1,c.v.length-1)]){ok=false;break}}passes[c.name]+=+ok}
   }
   return {name:d.name,available:seq.length,windows:seq.length-n+1,lower:min,witnessUpper:witness,minCount,first,minMax,passes}
  });
  strata.push({L,n,distinct:b.length,maxC:b[0],classes:caps.map(({name,classes,maxOne})=>({name,classes,maxOne})),rows})
 }
 const target=Array(maxL+1).fill(0);for(const g of groups)target[g.L]++;
 const exactLength=donors.filter(d=>d.words.length>=groups.length).map(d=>{const n=groups.length,m=counts(d.words.slice(0,n).map(w=>w.length));let match=0,minL1=Infinity;
   for(let i=0;i+n<=d.words.length;i++){if(i){let a=d.words[i-1].length,b=d.words[i+n-1].length;m.set(a,m.get(a)-1);m.set(b,(m.get(b)||0)+1)}let d1=0;for(let j=1;j<=maxL;j++)d1+=Math.abs((m.get(j)||0)-target[j]);for(const [j,v] of m)if(j>maxL)d1+=v;minL1=Math.min(minL1,d1);match+=+(d1===0)}return {name:d.name,windows:d.words.length-n+1,match,minL1}});
 return {source:{groups:groups.length,maxL,redWords:groups.filter(g=>g.ink==="R").length,afterMarkWords:groups.filter(g=>g.after).length,globalClasses:Object.fromEntries(Object.entries(partitions).map(([k,f])=>[k,new Set(groups.map(f)).size]))},controls:{tests,gaps,firstGap},exactLength,strata}
}
module.exports={main,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(main(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
