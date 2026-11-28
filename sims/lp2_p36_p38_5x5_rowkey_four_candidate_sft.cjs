'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const solved=JSON.parse(read('resources/external/relikd-solved-gp29-native-v1.json'));
const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
assert.deepEqual(corpus.runes,solved.runes,'GP29 alphabets');
const ri=new Map(solved.runes.map((r,i)=>[r,i]));
const transcript=read('resources/lp2-transcription.txt').replace(/\r/g,'');
const pages=transcript.split('%');
const squares=read('resources/cicada2014-openpuff-magic-squares.txt').trim().split(/\r?\n\s*\r?\n/).map(b=>b.trim().split(/\r?\n/).map(r=>r.trim().split(/\s+/).map(Number)));
const [A,B,C]=squares;
assert.deepEqual(squares.map(s=>[s.length,s[0].length]),[[5,5],[7,7],[5,5]]);
for(let p=36;p<=38;p++){
  const observed=[...pages[p]].filter(ch=>ri.has(ch)).map(ch=>ri.get(ch));
  assert.deepEqual(observed,corpus.pages.find(x=>x.page===p).indices,'page '+p+' transcription/corpus');
}
const numbered=pages.slice(36,39).join('\n'),start=numbered.indexOf('1-'),end=numbered.indexOf('&',numbered.indexOf('5-'));
assert(start>=0&&end>start);
const original=numbered.slice(start,end).split(/[1-5]-/).slice(1).map(s=>[...s].filter(ch=>ri.has(ch)).map(ch=>ri.get(ch)));
assert.deepEqual(original.map(s=>s.length),[139,91,98,96,129]);
const sections=Array.from({length:5},()=>[]),coordinates=Array.from({length:5},()=>[]);
let active=0;
for(let p=36;p<=38;p++){
  let offset=0; const lines=pages[p].split('\n');
  for(let li=0;li<lines.length;li++){
    let line=lines[li];
    if(p===38&&active===5&&line.trim().startsWith('&'))break;
    const m=line.match(/^\s*([1-5])-/);
    if(m){active=Number(m[1]);line=line.slice(m[0].length);}
    for(const ch of line){
      const v=ri.get(ch);
      if(v!==undefined){
        if(active>=1&&active<=5){sections[active-1].push(v);coordinates[active-1].push({page:p,line:li+1,offset});}
        offset++;
      }
    }
  }
}
assert.deepEqual(sections,original,'coordinate parser vs numbered-block parser');
const mod=x=>(x%29+29)%29,Q=29;
const nativeSections=solved.sections.map(s=>[...s.source_text].filter(ch=>ri.has(ch)).map(ch=>ri.get(ch)));
const u=Array(Q).fill(.5),bg=Array.from({length:Q},()=>Array(Q).fill(0));
for(const s of nativeSections)for(let i=0;i<s.length;i++){u[s[i]]++;if(i)bg[s[i-1]][s[i]]++;}
const sum=a=>a.reduce((x,y)=>x+y,0),p=u.map(x=>x/sum(u)),lu=p.map(x=>Math.log(Q*x));
const lb=bg.map(row=>row.map((x,j)=>Math.log(Q*(x+12*p[j])/(sum(row)+12))));
const score=v=>v.reduce((z,x,i)=>z+(i?lb[v[i-1]][x]:lu[x]),0)/v.length;
const ioc=v=>{const c=Array(Q).fill(0);for(const x of v)c[x]++;return c.reduce((z,n)=>z+n*(n-1),0)/(v.length*(v.length-1));};
const controls=sections.map(sec=>{
  const L=sec.length,w=[];
  for(const ns of nativeSections)for(let st=0;st+L<=ns.length;st++)w.push(score(ns.slice(st,st+L)));
  return w;
});
const candidates=[];
for(const [name,square] of [['A_3301',A],['C_1033',C]]){
  const key=square.map(row=>row.map(mod));
  for(const sign of [-1,1]){
    const output=sections.map((sec,j)=>sec.map((v,i)=>mod(v+sign*key[j][i%5])));
    const sectionScores=output.map(score),sectionIoCs=output.map(ioc);
    const percentiles=sectionScores.map((s,j)=>controls[j].filter(x=>x<=s).length/controls[j].length);
    const flat=output.flat();
    assert(percentiles.every(x=>x===0),'candidate must fall below every matched native window');
    candidates.push({
      name,sign,keyRows:key,sectionScores,sectionIoCs,matchedWindowPercentiles:percentiles,
      overallScore:output.reduce((z,sec,j)=>z+sectionScores[j]*sec.length,0)/flat.length,
      overallIoC:ioc(flat),sections:output,
      translit:output.map(sec=>sec.map(v=>corpus.translit[v]).join(''))
    });
  }
}
const rawScores=sections.map(score),rawIoCs=sections.map(ioc);
const med=a=>{const x=[...a].sort((m,n)=>m-n);return x[Math.floor(x.length/2)];};
const info={
  status:'PASS',
  sectionLengths:sections.map(s=>s.length),
  coordinates:coordinates.map(c=>({start:c[0],end:c.at(-1),count:c.length})),
  squares:{A_3301:A,C_1033:C},
  mod29Keys:{A:A.map(r=>r.map(mod)),C:C.map(r=>r.map(mod))},
  raw:{sectionScores:rawScores,sectionIoCs:rawIoCs},
  nativeSectionScores:nativeSections.map(score),
  controls:controls.map((w,j)=>({length:sections[j].length,count:w.length,range:[Math.min(...w),Math.max(...w)],median:med(w)})),
  candidates,
  decision:'All four fixed 5x5 row-key candidates are below every matched native window for every passage; reject this exact row-key transfer.'
};
console.log(JSON.stringify(info,null,2));
