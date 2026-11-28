"use strict";

const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const readText=p=>fs.readFileSync(path.join(ROOT,p),"utf8").replace(/\r/g,"");
const read=p=>fs.readFileSync(path.join(ROOT,p));

const corpus=JSON.parse(readText("resources/liber-primus/lp2-corpus.json"));
const grid=JSON.parse(readText("resources/liber-primus/lp2-grid-256.json"));
const transcription=readText("resources/lp2-transcription.txt");
const signed=readText("resources/historical/cicada2016-4gq25-outguess.asc");
const p8Image=read("resources/liber-primus/25.jpg");
assert.equal(
  crypto.createHash("sha256").update(p8Image).digest("hex"),
  "6b1026dfdfb447a5a76819883fe576254e8a47fdf1e97ecf1825166833bc6f00",
);

const runeIndex=new Map(corpus.runes.map((rune,index)=>[rune,index]));
const parts=transcription.split(/^\s*%\s*$/m);
function physicalPart(page){return parts[page<=49?page:page-1]||"";}

function pageGroups(page){
  const groups=[];
  let current=null;
  let line=1;
  let offset=0;
  const finish=()=>{if(current)groups.push(current);current=null;};
  for(const ch of physicalPart(page)){
    const value=runeIndex.get(ch);
    if(value!==undefined){
      if(!current)current={sites:[]};
      current.sites.push({line,offset,value});
      offset+=1;
    }else if(ch==="/"){
      line+=1;
    }else if(/\s/u.test(ch)){
      // printed wrapping stays in the canonical group
    }else{
      finish();
    }
  }
  finish();
  return groups;
}

function splitCounts(group){
  const lines=[...new Set(group.sites.map(site=>site.line))];
  return lines.map(line=>group.sites.filter(site=>site.line===line).length);
}
function isOneFive(group){
  return JSON.stringify(splitCounts(group))===JSON.stringify([1,5]);
}
function row(page,groupIndex,group){
  const values=group.sites.map(site=>site.value);
  const suffix=values.slice(1);
  return {
    page,
    group:groupIndex+1,
    split:splitCounts(group),
    startOffset:group.sites[0].offset,
    endOffset:group.sites.at(-1).offset,
    values,
    prefix:values[0],
    suffix,
    fullRawSum:values.reduce((a,b)=>a+b,0),
    suffixRawSum:suffix.reduce((a,b)=>a+b,0),
    fullProductMod29:values.reduce((a,b)=>a*b,1)%29,
    suffixProductMod29:suffix.reduce((a,b)=>a*b,1)%29,
  };
}

const p47Groups=pageGroups(47);
const p47Selected=p47Groups.map((g,i)=>row(47,i,g)).filter(x=>x.split[0]===1&&x.split[1]===5);
assert.deepEqual(p47Selected.map(x=>x.group),[47]);
assert.equal(p47Selected[0].startOffset,206);
assert.equal(p47Selected[0].endOffset,211);

const allOneFive=[];
for(let page=0;page<=55;page+=1){
  if(page===50)continue;
  pageGroups(page).forEach((group,index)=>{
    if(isOneFive(group))allOneFive.push(row(page,index,group));
  });
}
assert.equal(allOneFive.length,11);

// Critic: charge the geometry across every printed split, not just 1|5.
const allGroups=[];
for(let page=0;page<=55;page+=1){
  if(page===50)continue;
  pageGroups(page).forEach((group,index)=>allGroups.push(row(page,index,group)));
}
const wraps=allGroups.filter(g=>g.split.length>1);
const byGeometry=new Map();
for(const g of wraps){
  const key=JSON.stringify([g.startOffset,g.split]);
  if(!byGeometry.has(key))byGeometry.set(key,[]);
  byGeometry.get(key).push(g);
}
const sharedGeometry=[...byGeometry.values()].filter(b=>b.length>1);
const twinEndpoints=sharedGeometry.flat();
const twinPairCount=sharedGeometry.reduce((s,b)=>s+b.length*(b.length-1)/2,0);
const p47Partners=sharedGeometry.flatMap(b=>b.some(g=>g.page===47)?b.filter(g=>g.page!==47):[]);
const sixGroups=allGroups.filter(g=>g.values.length===6);
const sixTwinEndpoints=twinEndpoints.filter(g=>g.values.length===6);
const isTarget=g=>g.prefix===18&&g.suffixRawSum===41;
assert.equal(allGroups.length,2928);
assert.equal(wraps.length,388);
assert.equal(sharedGeometry.length,15);
assert.equal(twinEndpoints.length,31);
assert.equal(twinPairCount,17);
assert.deepEqual(p47Partners.map(g=>[g.page,g.group]),[[8,43],[32,9]]);
assert.equal(sixGroups.length,252);
assert.equal(sixGroups.filter(isTarget).length,1);
assert.equal(sixGroups.filter(g=>g.page===8).length,7);
assert.equal(sixGroups.filter(g=>g.page===8&&isTarget(g)).length,1);
assert.equal(sixTwinEndpoints.length,6);
assert.equal(sixTwinEndpoints.filter(isTarget).length,1);

const geometryTwins=allOneFive.filter(x=>
  x.startOffset===p47Selected[0].startOffset
  && x.endOffset===p47Selected[0].endOffset
);
assert.deepEqual(
  geometryTwins.map(x=>[x.page,x.group]),
  [[8,43],[47,47]],
);

const p8=geometryTwins.find(x=>x.page===8);
assert.ok(p8);
assert.deepEqual(p8.values,[18,2,15,20,3,1]);
assert.deepEqual(p8.suffix,[2,15,20,3,1]);
assert.equal(p8.prefix,18);
assert.equal(p8.suffixRawSum,41);
assert.equal(p8.fullRawSum,59);
assert.equal(p8.fullProductMod29,7);
assert.equal(p8.suffixProductMod29,2);

const exactPacket=allOneFive.filter(x=>
  x.prefix===18 && x.suffixRawSum===41 && x.fullRawSum===59
);
assert.deepEqual(exactPacket.map(x=>[x.page,x.group]),[[8,43]]);

const clear=signed
  .slice(signed.indexOf("Hello."),signed.indexOf("-----BEGIN PGP SIGNATURE-----"))
  .replace(/\b[0-9A-F]{8}\b/g,"")
  .replace(/\b\d+\b/g,"");
const signedWords=(clear.match(/[A-Za-z]+/g)||[]).map(word=>word.toUpperCase());
assert.equal(signedWords.length,43);
assert.equal(signedWords[18],"MAP");

const alphabet60=grid.alphabet;
const alphabet59=alphabet60.replace("f","");
assert.equal(alphabet60.length,60);
assert.equal(alphabet59.length,59);
const tokens=grid.pages.flatMap(page=>page.tokens);
assert.ok(!tokens.some(token=>token.includes("f")));
function tokenValue(token,alphabet){
  const high=alphabet.indexOf(token[0]),low=alphabet.indexOf(token[1]);
  assert.ok(high>=0&&low>=0);
  return high*alphabet.length+low;
}

assert.equal(tokens[41],"1O");
const base59=tokenValue(tokens[41],alphabet59);
const base60=tokenValue(tokens[41],alphabet60);
assert.equal(base59,83);
assert.equal(base60,84);
const all83=tokens.flatMap((t,i)=>[59,60].filter(rad=>tokenValue(t,rad===59?alphabet59:alphabet60)===83).map(rad=>[i,rad]));
assert.deepEqual(all83,[[41,59],[93,59],[100,60],[215,59]]);
assert.equal(p8.fullRawSum,p8.prefix+p8.suffixRawSum);

const translitIndex=Object.fromEntries(corpus.translit.map((name,index)=>[name,index]));
const emerge=[translitIndex.E,translitIndex.M,translitIndex.E,translitIndex.R,translitIndex.G,translitIndex.E];
assert.deepEqual(emerge,[18,19,18,4,6,18]);
const emergeGp0=emerge.reduce((a,b)=>a+b,0);
assert.equal(emergeGp0,83);
assert.equal(corpus.prime[22],83);

// Existing DH23 register, used only as a secondary state consistency audit.
const state={p:23,g:5,a:6,b:15,A:8,B:19,K:2,e:3,q:4,u:1};
assert.deepEqual(p8.values,[state.p-state.g,state.K,state.b,state.q*state.g,state.e,state.u]);
assert.equal(p8.suffix.length,state.g);
assert.equal(p8.suffixRawSum%29,(state.q+state.A)%29);
assert.equal(p8.suffixProductMod29,state.K);
assert.equal(p8.suffix[2],state.q*state.g);
assert.equal(p8.fullRawSum%29,state.u);
assert.equal(p8.fullProductMod29,(state.g+state.K)%29);

console.log(JSON.stringify({
  status:"PASS",
  classification:"post-discovery source/navigation cross-lock; no unknown plaintext",
  selector:{
    source:"layout-selected p47/group47 1|5 receiver",
    p47Offsets:[206,211],
    exactGeometryTwins:geometryTwins.map(x=>({page:x.page,group:x.group,values:x.values})),
  },
  p8Packet:{
    page:8,
    group:43,
    imageSha256:"6b1026dfdfb447a5a76819883fe576254e8a47fdf1e97ecf1825166833bc6f00",
    split:"1|5",
    values:p8.values,
    isolatedPrefix:{value:p8.prefix,signedWord:signedWords[p8.prefix]},
    receivingSuffix:{values:p8.suffix,rawSum:p8.suffixRawSum},
    fullRawSum:p8.fullRawSum,
    stateAudit:{
      rawValues:"[p-g,K,b,qg,e,u]",
      suffixLength:"g",
      suffixSumMod29:"q+A",
      suffixProductMod29:"K",
      suffixCenter:"qg",
      fullSumMod29:"u",
      fullProductMod29:"g+K",
    },
  },
  mapExecution:{
    operator:"MAP",
    address:p8.suffixRawSum,
    radix:p8.fullRawSum,
    p50Token:tokens[p8.suffixRawSum],
    base59,
    base60Rival:base60,
    target:{
      gp0Word:"EMERGE",
      gp0:emergeGp0,
      primeOrdinal23:corpus.prime[22],
    },
  },
  controls:{
    bookwideOneFiveCount:allOneFive.length,
    broaderGeometry:{groups:allGroups.length,wraps:wraps.length,sharedClasses:sharedGeometry.length,twinEndpoints:twinEndpoints.length,twinPairs:twinPairCount,p47Partners:p47Partners.map(g=>[g.page,g.group])},
    conditionalIntactSixGroupReassignment:{fixedSite:[1,252],eitherP47Partner:[2,252],allSixTwinEndpoints:[6,252],withinP8:[1,7],discoveryCorrected:false},
    all83,
    fullSumDependent:true,
    exactGeometryTwinCount:geometryTwins.length,
    exactMap41Base59PacketCount:exactPacket.length,
    exactMap41Base59Packet:exactPacket.map(x=>({page:x.page,group:x.group})),
  },
  decision:"The sole non-p47 exact 1|5 geometry twin is p8/g43. Its isolated prefix is signed-word MAP, receiving suffix sum is 41, and full-group sum is 59; those three source quantities execute p50[41]=1O under base59 to 83=GP0(EMERGE)=23rd prime. Preserve as a post-discovery intended-route cross-lock, not unknown plaintext.",
},null,2));
