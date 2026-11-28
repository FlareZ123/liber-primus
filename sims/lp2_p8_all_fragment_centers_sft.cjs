'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const corpus = JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const ink = JSON.parse(read('resources/liber-primus/lp2-ink-annotations.json'));
const text = read('resources/lp2-transcription.txt').replace(/\r/g, '');
const native = JSON.parse(read('resources/external/relikd-solved-gp29-native-v1.json'));
const ri = new Map(corpus.runes.map((r, i) => [r, i]));
const parts = text.split(/^\s*%\s*$/m).slice(0, 55);
const Q = 29;
function fragments(page) {
  const source = corpus.pages.find((p) => p.page === page).indices;
  const out = []; let cur = [], start = 0, offset = 0, line = 0;
  const flush = () => { if (cur.length) { out.push({index:out.length,start,end:offset,line,values:cur}); cur=[]; } };
  for (const ch of parts[page]) {
    if (ch === '\n') { line++; continue; }
    const v = ri.get(ch);
    if (v !== undefined) { if (!cur.length) start=offset; assert.equal(source[offset],v); cur.push(v); offset++; }
    else if (ch !== '/' && !/\s/u.test(ch)) flush();
  }
  flush(); assert.equal(offset,source.length); return out;
}
const center = (v) => v.length % 2 ? [v[(v.length-1)/2]] : v.slice(v.length/2-1,v.length/2+1);
function nativeWords(s) {
  const out=[]; let cur=[];
  const flush=()=>{if(cur.length){out.push(cur);cur=[];}};
  for(const ch of s){const v=ri.get(ch);if(v!==undefined)cur.push(v);else flush();}
  flush(); return out;
}
function model() {
  assert.deepEqual(native.runes,corpus.runes);
  const sections=native.sections.map(s=>[...s.source_text].filter(ch=>ri.has(ch)).map(ch=>ri.get(ch)));
  const u=Array(Q).fill(.5), b=Array.from({length:Q},()=>Array(Q).fill(0));
  for(const s of sections)for(let i=0;i<s.length;i++){u[s[i]]++;if(i)b[s[i-1]][s[i]]++;}
  const sum=a=>a.reduce((x,y)=>x+y,0),p=u.map(x=>x/sum(u)),lu=p.map(x=>Math.log(Q*x));
  const lb=b.map(row=>row.map((x,j)=>Math.log(Q*(x+12*p[j])/(sum(row)+12))));
  const score=v=>v.reduce((z,x,i)=>z+(i?lb[v[i-1]][x]:lu[x]),0)/v.length;
  const ioc=v=>{const c=Array(Q).fill(0);for(const x of v)c[x]++;return c.reduce((z,n)=>z+n*(n-1),0)/(v.length*(v.length-1));};
  return {sections,score,ioc};
}
function run() {
  const all=fragments(8), p9=fragments(9), ann=ink.pages.find(p=>p.page===8);
  const red=all.filter(f=>(ann.red_spans||[]).some(s=>f.start>=s.start&&f.end<=s.start+s.length));
  const black=all.filter(f=>!red.includes(f));
  assert.deepEqual(red.map(f=>f.values.length),[4,8]); assert.equal(black.length,49);
  assert.equal(black.reduce((z,f)=>z+f.values.length,0),243);
  const seamWord=black.at(-1).values.concat(p9[0].values);
  assert.deepEqual(seamWord,[12,26,7,25,6,11]);
  const words=black.slice(0,-1).map((f,i)=>({wordIndex:i+1,source:'p8',line:f.line,start:f.start,end:f.end,values:f.values,center:center(f.values)}));
  words.push({wordIndex:49,source:'p8@254:255 + p9@0:5',line:'p8 '+black.at(-1).line+' + p9 '+p9[0].line,start:254,end:255,values:seamWord,center:center(seamWord)});
  const output=words.flatMap(w=>w.center), pageLocal=black.flatMap(f=>center(f.values));
  assert.equal(words.length,49); assert.equal(output.length,78); assert.equal(pageLocal.length,77);
  const m=model(), controls=[];
  for(let si=0;si<native.sections.length;si++){
    const ws=nativeWords(native.sections[si].source_text);
    for(let st=0;st+49<=ws.length;st++){
      const v=ws.slice(st,st+49).flatMap(center);
      controls.push({section:native.sections[si].name,start:st,length:v.length,score:m.score(v),ioc:m.ioc(v)});
    }
  }
  assert.equal(controls.length,409);
  const scores=controls.map(x=>x.score), iocs=controls.map(x=>x.ioc), lens=controls.map(x=>x.length);
  const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)];};
  const nativeScores=m.sections.map(m.score), raw=corpus.pages.find(p=>p.page===8).indices.slice(12);
  assert(m.score(output)<Math.min(...scores));
  return {status:'PASS',input:{redFragments:red.length,redLengths:red.map(f=>f.values.length),blackFragments:black.length,blackRunes:243,completeWords:words.length},words,
    output:{values:output,length:output.length,score:m.score(output),ioc:m.ioc(output)},
    pageLocalFragmentVariant:{values:pageLocal,length:pageLocal.length,score:m.score(pageLocal),ioc:m.ioc(pageLocal)},
    rawBody:{length:raw.length,score:m.score(raw),ioc:m.ioc(raw)},
    native:{sectionScores:nativeScores,sectionRange:[Math.min(...nativeScores),Math.max(...nativeScores)],windows:controls.length,
      outputLengthRange:[Math.min(...lens),Math.max(...lens)],scoreRange:[Math.min(...scores),Math.max(...scores)],scoreMedian:med(scores),
      iocRange:[Math.min(...iocs),Math.max(...iocs)],iocMedian:med(iocs)},
    decision:'The source-correct 49-complete-word center stream is not native plaintext; no typed key consumer or independent prediction follows.'};
}
if(require.main===module) console.log(JSON.stringify(run(),null,2));
module.exports={run,fragments,center};
