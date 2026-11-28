#!/usr/bin/env node
'use strict';

/**
 * Issue #3500 preregistered serializer gate.
 * Grammar: visible fragment LENGTH only, left-to-right, preserving printed
 * carry fragments; p47 line10 -> carry-selected line11 -> final line12.
 * Withheld: independently selected p55 duplicated terminal two-word bookend.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');
const raw=read('resources/liber-primus/lp2-transcription.txt');
const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
const parts=raw.split(/^\s*%\s*$/m);

function physicalPart(page){
  assert.notEqual(page,50);
  return parts[page<=49?page:page-1]||'';
}
function pageGroups(page){
  const groups=[];let current=null,offset=0,line=1;
  const finish=()=>{if(current)groups.push(current);current=null;};
  for(const ch of physicalPart(page)){
    const value=runeIndex.get(ch);
    if(value!==undefined){
      if(!current)current={start:offset,sites:[]};
      current.sites.push({offset,line,value});offset++;
    }else if(ch==='/')line++;
    else if(/\s/u.test(ch)){}
    else finish();
  }
  finish();return groups;
}
function lineFragments(page,line){
  return pageGroups(page)
    .filter(group=>group.sites.some(site=>site.line===line))
    .map(group=>{
      const sites=group.sites.filter(site=>site.line===line);
      return {
        length:sites.length,
        continuation:group.sites[0].line<line,
        continues:group.sites.at(-1).line>line,
        complete:group.sites[0].line===line&&group.sites.at(-1).line===line,
      };
    });
}
const printedLines=[];
for(let page=0;page<=55;page++){
  if(page===50)continue;
  const groups=pageGroups(page);
  const lines=[...new Set(groups.flatMap(g=>g.sites.map(s=>s.line)))];
  for(const line of lines)printedLines.push({page,line,fragments:lineFragments(page,line)});
}
assert.equal(printedLines.length,594);
const vector=row=>row.fragments.map(f=>f.length);
const same=(a,b)=>a.join(',')===b.join(',');

const l10=lineFragments(47,10),l11=lineFragments(47,11),l12=lineFragments(47,12);
const v10=l10.map(f=>f.length),v11=l11.map(f=>f.length),v12=l12.map(f=>f.length);
assert.deepEqual(v10,[5,6,3,3,3,2]);
assert.deepEqual(v11,[4,3,10,4]);
assert.deepEqual(v12,[3,3,11,3,4]);

const class10=printedLines.filter(({fragments})=>
  fragments.length===6&&fragments[0].continuation&&fragments.at(-1).continues&&
  fragments.slice(1,-1).every(f=>f.complete));
assert.equal(class10.length,89);
assert.deepEqual(class10.filter(row=>same(vector(row),v10)).map(r=>[r.page,r.line]),[[47,10]]);

const class11=printedLines.filter(({fragments})=>
  fragments.length===4&&fragments[0].continuation&&fragments.at(-1).continues&&
  fragments.slice(1,-1).every(f=>f.complete));
assert.equal(class11.length,22);
assert.deepEqual(class11.filter(row=>same(vector(row),v11)).map(r=>[r.page,r.line]),[[47,11]]);

const lastLine=new Map();
for(const row of printedLines)lastLine.set(row.page,Math.max(lastLine.get(row.page)||0,row.line));
const class12=printedLines.filter(({page,line,fragments})=>
  line===lastLine.get(page)&&fragments.length===5&&fragments[0].continuation&&
  !fragments.some(f=>f.continues)&&fragments.slice(1).every(f=>f.complete));
assert.equal(class12.length,20);
assert.deepEqual(class12.filter(row=>same(vector(row),v12)).map(r=>[r.page,r.line]),[[47,12]]);

const stream=[...v10,...v11,...v12];
assert.deepEqual(stream,[5,6,3,3,3,2,4,3,10,4,3,3,11,3,4]);

const state={p:23,g:5,a:6,b:15,A:8,B:19,K:2,e:3,q:4};
const ordered=Object.values(state);
assert.deepEqual(ordered,[23,5,6,15,8,19,2,3,4]);
const rawAtoms=Object.fromEntries(Object.entries(state).map(([name,value])=>[
  name,{value,present:stream.includes(value),positions:stream.map((x,i)=>x===value?i:null).filter(x=>x!==null)}
]));
assert.deepEqual(Object.fromEntries(Object.entries(rawAtoms).map(([k,v])=>[k,v.present])),{
  p:false,g:true,a:true,b:false,A:false,B:false,K:true,e:true,q:true,
});
assert.equal(ordered.every((value,index)=>stream[index]===value),false);
assert.ok(!stream.includes(state.p)&&!stream.includes(state.b)&&!stream.includes(state.A)&&!stream.includes(state.B));

// Independently selected p55 terminal duplicated bookend, frozen upstream.
const p55=corpus.pages.find(p=>p.page===55).indices;
const footer=p55.slice(-6);
assert.deepEqual(footer,[23,11,1,17,18,10]);
const withheldWords=[footer.slice(0,3),footer.slice(3)];
const withheldLengths=withheldWords.map(w=>w.length);
assert.deepEqual(withheldLengths,[3,3]);
assert.deepEqual(withheldLengths,[state.e,state.e]);
const withheldCoverage=Object.fromEntries(Object.entries(state).map(([name,value])=>[name,withheldLengths.includes(value)]));
assert.deepEqual(withheldCoverage,{
  p:false,g:false,a:false,b:false,A:false,B:false,K:false,e:true,q:false,
});

console.log(JSON.stringify({
  status:'PASS',
  preregisteredGrammar:'visible fragment length only, left-to-right; no sums/products/endpoints/H/composites',
  p47:{
    line10:{classSize:class10.length,vector:v10,hits:[[47,10]]},
    line11:{classSize:class11.length,vector:v11,hits:[[47,11]]},
    line12:{classSize:class12.length,vector:v12,hits:[[47,12]]},
    serialized:stream,
    orderedDH:state,
    rawAtomCoverage:rawAtoms,
    missingRawAtoms:['p','b','A','B'],
  },
  withheldP55:{footer,wordLengths:withheldLengths,rawAtomCoverage:withheldCoverage},
  decision:'The length grammar is source-specific but cannot serialize the full ordered DH state: p,b,A,B never occur as raw outputs. The p55 holdout yields only [e,e] and no new prediction. Close the serializer claim rather than switching statistic class.',
},null,2));
