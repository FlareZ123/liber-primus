"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const grid=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-grid-256.json"),"utf8"));
const ink=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-ink-annotations.json"),"utf8"));
const signed=fs.readFileSync(path.join(root,"resources/historical/cicada2016-4gq25-outguess.asc"),"utf8");
const tokens=grid.pages.flatMap(p=>p.tokens),base60=grid.pages.flatMap(p=>p.bytes),a59=grid.alphabet.replace("f","");
const base59=t=>a59.indexOf(t[0])*59+a59.indexOf(t[1]);
const body=signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const words=body.match(/\b[A-Za-z]+\b/g).filter(w=>!["BEGIN","PGP","SIGNED","MESSAGE","Hash","SHA"].includes(w)).map(w=>w.toUpperCase());
const redPages=new Set(ink.pages.filter(p=>(p.red_spans||[]).length).map(p=>p.page));
const qAddresses=[["p8",222],["p15",236],["p23",155],["p40",153],["p53",90],["p56",121]];
const rows=[];
for(const [source,cell] of qAddresses)for(const radix of [59,60]){const value=radix===59?base59(tokens[cell]):base60[cell];rows.push({source,cell,radix,token:tokens[cell],value,signedWord:value<words.length?words[value]:null,physicalPage:value<=57?value:null,targetIsRedPage:redPages.has(value)});}
const hits=rows.filter(x=>x.signedWord&&x.targetIsRedPage);
assert.deepEqual(hits,[
 {source:"p40",cell:153,radix:59,token:"0X",value:33,signedWord:"WILL",physicalPage:33,targetIsRedPage:true},
 {source:"p40",cell:153,radix:60,token:"0X",value:33,signedWord:"WILL",physicalPage:33,targetIsRedPage:true}
]);
assert.equal(tokens[153],"0X");assert.equal(base59(tokens[153]),33);assert.equal(base60[153],33);assert.equal(words[33],"WILL");
const p33=ink.pages.find(p=>p.page===33);assert(p33);assert(p33.red_spans.some(s=>s.start===91&&s.length===8));
const receiverStart=91+8+33;assert.equal(receiverStart,132);
const whole={};
for(const radix of [59,60]){const a=[];for(let cell=0;cell<256;cell++){const value=radix===59?base59(tokens[cell]):base60[cell];if(value<words.length&&redPages.has(value))a.push({cell,token:tokens[cell],value,word:words[value]});}whole[radix]=a;}
assert.equal(whole[59].length,9);assert.deepEqual(whole[59],whole[60]);
console.log(JSON.stringify({status:"PASS",qAddresses:rows,qClassHits:hits,wholeGridTypedHits:whole[59],p40Bridge:{cell:153,token:"0X",value:33,word:"WILL",page:33,p33SecondRedEnd:99,receiverStart}},null,2));