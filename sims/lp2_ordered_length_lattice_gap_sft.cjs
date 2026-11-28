"use strict";
/** Exact all-offset length-lattice alignment; frozen #3541 spelling chart and #2936 donor register. */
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
function prepare(inputs) {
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

 return {groups,donors,cuts};
}
/** Convert source data to a simple numeric stream for the C++ exact DP. */
function main(){
 const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),crypto=require("node:crypto");
 const raw=paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"));
 const {groups,donors,cuts}=prepare(raw.map(s=>s.replace(/\r\n/g,"\n")));
 const scopes=[{name:"book",words:groups},...cuts.slice(0,-1).map((v,i)=>({name:"chapter"+i,words:groups.filter(g=>g.offset>=v&&g.offset<cuts[i+1])}))];
 const rows=[String(donors.length)];
 for(const d of donors){rows.push(d.name,String(d.words.length));for(const w of d.words){const lens=[...new Set(w.typoBroad.map(s=>s.length))].sort((a,b)=>a-b);rows.push(lens.length+" "+lens.join(" "));}}
 rows.push(String(scopes.length));
 for(const s of scopes){rows.push(s.name,String(s.words.length),s.words.map(g=>g.w.length).join(" "));}
 const input=rows.join("\n")+"\n",exe=process.argv[2];
 if(!exe)throw Error("Supply compiled C++ executable path");
 const r=cp.spawnSync(path.resolve(exe),[],{input,encoding:"utf8",maxBuffer:32*1024*1024,stdio:["pipe","pipe","inherit"]});
 if(r.error)throw r.error;if(r.status!==0)throw Error("DP failed: "+r.status);
 const result=JSON.parse(r.stdout);
 result.inputSha256=Object.fromEntries(paths.map((p,i)=>[p,crypto.createHash("sha256").update(raw[i]).digest("hex")]));
 result.bestText=result.scopes.map(s=>{if(!s.best)return null;const b=s.best;const d=donors.find(d=>d.name===b.donor);return {scope:s.name,donor:b.donor,start:b.start,end:b.end,firstWords:d.words.slice(b.start,b.start+25).map(w=>w.word),lastWords:d.words.slice(b.end-15,b.end).map(w=>w.word)};});
 const out=process.argv[3]||"agent18-ordered-gap-output.json";fs.writeFileSync(out,JSON.stringify(result,null,2)+"\n");
 console.log(JSON.stringify({controls:result.controls,scopes:result.scopes.map(s=>({name:s.name,runes:s.runes,groups:s.groups,best:s.best&&{donor:s.best.donor,cost:s.best.cost,start:s.best.start,end:s.best.end},budget:s.budget,withinBudget:s.withinBudget,holdout:s.holdout&&{trainCost:s.holdout.train.cost,trainDonor:s.holdout.train.donor,heldCost:s.holdout.held?.cost??null}})),plants:result.plants.map(p=>({donor:p.donor,exactLocation:p.exactLocation,edits:p.edits,bestCost:p.best.cost,tiedEnds:p.tiedEnds}))},null,2));
}
module.exports={paths,prepare};if(require.main===module)main();
