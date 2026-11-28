#!/usr/bin/env node
'use strict';
// Bounded Director #3481 test, 2026-11-28, preregistered in issue comment 7240820777.
// Source selected as fixed Dickins1915 Dæg stanza; no target-specific key fitting.
const fs=require('fs');
const path=require('path');
const root=path.join(__dirname,'..');
const poem=fs.readFileSync(path.join(root,'resources/external/dickins1915-rune-poem-old-english.txt'),'utf8');
const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const stanzas=poem.trim().split(/\r?\n\s*\r?\n/);
if(stanzas.length!==29)throw new Error('Historical source must contain exactly 29 stanzas');
const stanza=stanzas.find(s=>s.startsWith('Dæg '));
if(!stanza||!stanza.endsWith('eallum brice.'))throw new Error('Changed original Dæg stanza');
const gp=corpus.translit;
const m=new Map(gp.map((t,i)=>[t,i]));
const source=stanza.toUpperCase()
  .replace(/Þ/g,'TH').replace(/Ð/g,'TH').replace(/Æ/g,'AE')
  .replace(/Œ/g,'OE').replace(/[^A-Z]/g,'');
const two=['TH','EO','NG','OE','AE','IA','EA'];
const key=[];
for(let i=0;i<source.length;){
  const t=two.find(z=>source.startsWith(z,i))||source[i];
  if(!m.has(t))throw new Error('Unmapped GP rune from original poem: '+t);
  key.push(m.get(t));i+=t.length;
}
if(key.length!==80)throw new Error('Unexpected source-key length');
function score(a){
  const f=Array(29).fill(0);
  a.forEach(x=>f[x]++);
  const ioc=f.reduce((s,n)=>s+n*(n-1),0)/(a.length*(a.length-1));
  const human=a.map(x=>gp[x]).join('');
  const snippets=['THE','AND','THAT','OF','TO','IN','IS','YOU','YOUR','WAY','KEY'];
  const matched=snippets.filter(s=>human.includes(s));
  return {ioc:Number(ioc.toFixed(6)),human,commonEnglishSnippets:matched};
}
const out={
  provenance:'Original 2015-published Dickins Old English source; p24 full-page fixed and p25 unchanged full-page holdout',
  source:'resources/external/dickins1915-rune-poem-old-english.txt',
  stanza, gpKeyLength:key.length,
  gpKey:key.map(x=>gp[x]).join(' '),
  operation:'P[i]=(C[i] + sign*K[i mod 80]) mod 29; key phase resets to 0 at each page',
  pages:[]
};
for(const pageNum of [24,25]){
  const pg=corpus.pages.find(p=>p.page===pageNum);
  if(!pg)throw Error('missing source page'+pageNum);
  const entry={page:pageNum,n:pg.indices.length,signs:{}};
  for(const sign of [-1,1]){
    const p=pg.indices.map((x,i)=>(x+sign*key[i%key.length]+29)%29);
    entry.signs[String(sign)]=score(p);
  }
  out.pages.push(entry);
}
console.log(JSON.stringify(out,null,2));
