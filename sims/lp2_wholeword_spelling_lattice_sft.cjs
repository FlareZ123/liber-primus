"use strict";
/** Director #3541: exact GP whole-word lattice matching. */
const paths=[
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp1-plaintext-reference.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt"
];
function analyze(inputs) {
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const gp=JSON.parse(inputs[1]), R=gp.runes.join(""), rg=new RegExp("["+R+"]+","gu");
 let offset=0,physical=0,tape="",positions=[],pageTape={};
 for(const c of inputs[0]){if(c==="%"){physical++;continue}if(c==="/"||/\s/u.test(c))continue;let page=physical+(physical>=50?1:0);tape+=c;positions.push({offset,page});if(R.includes(c)){(pageTape[page]??=[]).push(R.indexOf(c));offset++;}}
 for(const p of gp.pages)assert(JSON.stringify(pageTape[p.page]||[])===JSON.stringify(p.indices),"physical page mismatch "+p.page);
 const groups=[...tape.matchAll(rg)].map(m=>({w:m[0],...positions[m.index],end:positions[m.index+m[0].length-1].page})).filter(x=>x.page<56);
 assert(groups.length===2896&&groups.reduce((a,x)=>a+x.w.length,0)===12956&&groups.filter(x=>x.page!==x.end).length===32,"original census");
 const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956];
 const norm=w=>w.toUpperCase().replace(/['’]/g,"").replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 const tokens=new Map(gp.translit.map((s,i)=>[s,gp.runes[i]]));tokens.set("IO",gp.runes[27]);tokens.set("ING",gp.runes[21]);
 const cache=new Map();
 function lattice(raw){
  let w=norm(raw);if(cache.has(w))return cache.get(w);
  let variants=[""];const suffix=new Map([[w.length,[""]]]);
  for(let i=w.length-1;i>=0;i--){let out=new Set();for(let k=1;k<=3&&i+k<=w.length;k++){const g=tokens.get(w.slice(i,i+k));if(g)for(const tail of suffix.get(i+k))out.add(g+tail);}suffix.set(i,[...out]);}
  variants=suffix.get(0);assert(variants.length>0,"unencodable "+w);
  let greedy="";for(let i=0;i<w.length;){let hit=false;for(let k=Math.min(3,w.length-i);k>=1;k--){const g=tokens.get(w.slice(i,i+k));if(g){greedy+=g;i+=k;hit=true;break;}}assert(hit,"greedy "+w);}
  const typoBroad=w==="WISDOM"?[...new Set([...variants,"WIDSOM".split("").map(c=>tokens.get(c)).join("")])]:variants;
  const obj={word:w,strict:[greedy],broad:variants,typoBroad};cache.set(w,obj);return obj;
 }
 const ref=inputs[2].split(/### (\d+)\n/),rs=new Map();for(let i=1;i<ref.length;i+=2)rs.set(+ref[i],ref[i+1].replace(/^\[[^\n]*\]$/gm,"").replace(/[’']/g,"").match(/[A-Z]+/g)||[]);
 const native=[rs.get(1),rs.get(3),rs.get(5),rs.get(6).concat(rs.get(9)),[10,11,12,13].flatMap(i=>rs.get(i)),rs.get(14),rs.get(15).concat(rs.get(16)),rs.get(56),rs.get(57)];
 assert(JSON.stringify(native.map(x=>x.length))===JSON.stringify([45,124,31,208,181,87,18,25,20]),"source donor counts");
 const nativeNames=["WARNING","WELCOME","SOME WISDOM","KOAN1","LOSS OF DIVINITY","KOAN2","AN INSTRUCTION","AN END","PARABLE"];
 function english(s){const start=s.search(/\*\*\* START OF/i);if(start>=0)s=s.slice(s.indexOf("\n",start)+1);const end=s.search(/\*\*\* END OF/i);if(end>=0)s=s.slice(0,end);return s.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[];}
 const donors=[...native.map((w,i)=>({name:nativeNames[i],words:w.map(lattice)})),{name:"solved concatenated descriptive",words:native.flat().map(lattice)},...["Emerson","Gibran","Shakespeare","Blake"].map((name,i)=>({name,words:english(inputs[i+3]).map(lattice)}))];
 // Exact maximum cardinality in a slot-to-allowed-string bipartite graph.
 function match(lists){const owner=new Map();const assignment=Array(lists.length).fill(null);function augment(i,seen){for(const s of lists[i]){if(seen.has(s))continue;seen.add(s);const old=owner.get(s);if(old===undefined||augment(old,seen)){owner.set(s,i);assignment[i]=s;return true;}}return false;}
  let size=0;for(const i of lists.keys())if(augment(i,new Set()))size++;assert(new Set(assignment.filter(x=>x!==null)).size===size,"matching injection");return {size,assignment};}
 function brute(lists,i=0,used=new Set()){if(i===lists.length)return 0;let m=brute(lists,i+1,used);for(const s of lists[i])if(!used.has(s)){used.add(s);m=Math.max(m,1+brute(lists,i+1,used));used.delete(s);}return m;}
 let toyChecks=0;const subsets=Array.from({length:8},(_,i)=>["a","b","c"].filter((_,j)=>i&(1<<j)));
 for(let k=0;k<4096;k++){let n=k,lists=[];for(let i=0;i<4;i++){lists.push(subsets[n%8]);n=Math.floor(n/8);}assert(match(lists).size===brute(lists),"exact matching toy");toyChecks++;}
 const profile=words=>{let counts=new Map();for(const w of words)counts.set(w,(counts.get(w)||0)+1);return {n:words.length,D:counts.size,max:Math.max(...counts.values()),pairs:[...counts.values()].reduce((a,c)=>a+c*(c-1)/2,0)}};
 const scopes=[8,7,0,1,2,3,4,5,6].map(i=>({name:"chapter"+i,words:groups.filter(x=>x.offset>=cuts[i]&&x.offset<cuts[i+1]).map(x=>x.w)}));
 scopes.push({name:"all",words:groups.map(x=>x.w)});
 assert(scopes[0].words.length===66&&scopes[1].words.length===669,"frozen chapters");
 function scan(d,target,mode){const n=target.n,words=d.words;if(words.length<n)return {windows:0};let counts=new Map(),upper=0,maxUpper=0,upperSurvivors=0,exactSurvivors=0,orderedLengthSurvivors=0,first=null,maxExactAmongCandidates=0;
  const change=(w,delta)=>{const old=counts.get(w.word)||0,now=old+delta,cap=w[mode].length;upper+=Math.min(now,cap)-Math.min(old,cap);if(now)counts.set(w.word,now);else counts.delete(w.word);};
  for(let i=0;i<n;i++)change(words[i],1);
  const fixed=match(words.slice(0,n).map(w=>w[mode])).size;let maximumExact=fixed,bestOffset=0,matchingEvaluations=1;
  for(let i=0;i+n<=words.length;i++){if(i){change(words[i-1],-1);change(words[i+n-1],1);}maxUpper=Math.max(maxUpper,upper);if(upper>maximumExact){const mm=match(words.slice(i,i+n).map(w=>w[mode])).size;matchingEvaluations++;if(mm>maximumExact){maximumExact=mm;bestOffset=i;}}if(upper<target.D)continue;upperSurvivors++;
   const list=words.slice(i,i+n).map(w=>w[mode]);const m=match(list);maxExactAmongCandidates=Math.max(maxExactAmongCandidates,m.size);if(m.size<target.D)continue;exactSurvivors++;
   if(target.D===n){const lm=match(list.map((vs,j)=>vs.filter(v=>v.length===target.lengths[j])));if(lm.size===n)orderedLengthSurvivors++;if(first===null)first={offset:i,words:words.slice(i,i+n).map(w=>w.word),spelling:m.assignment,orderedLengthMatch:lm.size};}
   else if(first===null)first={offset:i,match:m.size};
  }
  return {windows:words.length-n+1,firstWindowExactMaximum:fixed,maximumExact,bestOffset,matchingEvaluations,maxUpper,upperSurvivors,exactSurvivors,maxExactAmongCandidates,orderedLengthSurvivors:target.D===n?orderedLengthSurvivors:null,first};
 }
 // Attested solved spelling is greedy except the excluded WIDSOM typo; the broad graph
 // deliberately allows unattested splits, and therefore is an upper relaxation.
 const nativePlants=native.map((w,i)=>{const forms=w.map(x=>lattice(x).strict[0]);const n=profile(forms);assert(match(w.map(x=>lattice(x).strict)).size===n.D,"native normalized greedy plant");return {name:nativeNames[i],D:n.D,n:n.n};});
 // Mixed spelling control is synthetic, because no alternating source segmentation exists.
 const mixedWords=["THING","THING","THE","THE","ROAD","ROAD","CICADA","WISDOM"];const mixed=mixedWords.map(lattice);
 const plant=match(mixed.map(w=>w.broad));assert(plant.size===7,"mixed chart plant count "+plant.size);
 const wrong=match(mixed.map(w=>w.strict));assert(wrong.size===5,"strict negative plant");
 const results=scopes.map(s=>{const p=profile(s.words),t={...p,lengths:s.words.map(x=>x.length)};return {name:s.name,original:p,donors:donors.map(d=>({name:d.name,strict:scan(d,t,"strict"),broad:scan(d,t,"broad"),typoBroad:scan(d,t,"typoBroad")}))};});
 return {source:{groups:groups.length,runes:12956,carries:32},normalization:"QU→CW,V→U,K/Q→C,Z→S; strict longest match including ING/IO; broad all segmentations of normalized Latin spelling, explicitly unattested; typoBroad adds the one observed WIDSOM form to WISDOM as sensitivity, not a general typo law",toyChecks,nativePlants,mixedControl:{words:mixedWords,broad:plant,strict:wrong},scopes:results};
}
module.exports={analyze,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(analyze(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
