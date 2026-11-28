"use strict";
/** Director #3541: exact GP whole-word lattice matching. */
const paths=[
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp1-plaintext-reference.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/external/blake-marriage-1906-gutenberg45315.txt",
  "resources/external/2013-liber-al-bookcode-I.txt",
  "resources/external/2013-liber-al-bookcode-II.txt",
  "resources/external/2013-liber-al-bookcode-III.txt",
  "resources/external/cicada2014-self-reliance-2014-bookcode-witness.txt"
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

 const historical=["Law I","Law II","Law III","Self-Reliance"].map((name,i)=>({name,words:(inputs[i+7].toUpperCase().match(/[A-Z]+/g)||[]).map(lattice)}));
 assert(JSON.stringify(historical.map(x=>x.words.length))===JSON.stringify([1897,1968,2002,10170]),"historical counts");
 donors.push(...historical,{name:"Law concatenated",words:historical.slice(0,3).flatMap(d=>d.words)});
 const chapterOf=g=>cuts.findIndex((v,i)=>i<cuts.length-1&&g.offset>=v&&g.offset<cuts[i+1]);
 function partition(gs,priv){const map=new Map();gs.forEach((g,i)=>{const key=(priv?chapterOf(g)+":":"")+g.w;(map.get(key)||map.set(key,[]).get(key)).push(i);});return [...map.values()].filter(c=>c.length>1);}
 function intersect(a,b){return a.filter(v=>b.includes(v));}
 function forms(words,start,positions,mode){let r=words[start+positions[0]][mode];for(let i=1;i<positions.length&&r.length;i++)r=intersect(r,words[start+positions[i]][mode]);return r;}
 function scan(d,gs,priv,mode){const n=gs.length,classes=partition(gs,priv),split=Math.floor(2*n/3),windows=Math.max(0,d.words.length-n+1);
 const train=classes.map(c=>c.filter(i=>i<split)).filter(c=>c.length>1).sort((a,b)=>b.length-a.length),predict=classes.filter(c=>c[0]<split&&c[c.length-1]>=split).map(c=>({train:c.filter(i=>i<split),held:c.filter(i=>i>=split),values:new Set()}));
 const full=classes.slice().sort((a,b)=>b.length-a.length);let training=0,survivors=0,examples=[];
 for(let start=0;start<windows;start++){if(!train.every(c=>forms(d.words,start,c,mode).length))continue;training++;for(const p of predict){for(const v of forms(d.words,start,p.train,mode))p.values.add(v);}
 if(!full.every(c=>forms(d.words,start,c,mode).length))continue;survivors++;if(examples.length<10)examples.push({start,repeatedClasses:full.map(c=>({positions:c,forms:forms(d.words,start,c,mode)}))});}
 return {windows,training,survivors,examples,trainConstraints:train.length,repeatedClasses:classes.length,predictableClasses:predict.length,heldTokens:predict.reduce((s,p)=>s+p.held.length,0),uniquePredictedClasses:predict.filter(p=>p.values.size===1).length,predictions:predict.map(p=>({held:p.held,variants:p.values.size,unique:p.values.size===1?[...p.values][0]:null}))};
 }
 // A pairwise intersection is insufficient: the triple has no common form.
 const toy=[{broad:["a","b"]},{broad:["b","c"]},{broad:["c","a"]}];assert(forms(toy,0,[0,1],"broad").length===1&&forms(toy,0,[1,2],"broad").length===1&&forms(toy,0,[0,2],"broad").length===1&&forms(toy,0,[0,1,2],"broad").length===0,"triple intersection");
 const planted=[lattice("ING"),lattice("NG"),lattice("THING"),lattice("THING")];
 assert(forms(planted,0,[0,1],"typoBroad").length>0&&forms(planted,0,[2,3],"typoBroad").length>0,"mixed controls");
 const scopes=[...Array.from({length:9},(_,i)=>({name:"chapter"+i,gs:groups.filter(g=>chapterOf(g)===i),priv:false})),{name:"full-global",gs:groups,priv:false},{name:"full-chapter-private",gs:groups,priv:true}];
 return {method:"Each repeated ciphertext type requires nonempty intersection of permitted plaintext rune forms across all occurrences. Distinct ciphertext types may share a plaintext form. No word lengths or injectivity imposed. Training first floor(2n/3) tokens; prediction variant unions over training survivors only. Singleton-only chapters unconstrained.",controls:{tripleIntersection:true,mixedPlant:true},scopes:scopes.map(s=>({name:s.name,n:s.gs.length,repeatClasses:partition(s.gs,s.priv).length,donors:donors.map(d=>({name:d.name,strict:scan(d,s.gs,s.priv,"strict"),broad:scan(d,s.gs,s.priv,"typoBroad")}))}))};
}
module.exports={analyze,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(analyze(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));}
