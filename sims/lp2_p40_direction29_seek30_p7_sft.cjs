"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),M=x=>((x%29)+29)%29,Q=[17,24];
const corpus=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const ink=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-ink-annotations.json"),"utf8"));
const punct=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-punctuation-identity.json"),"utf8"));
const signed=fs.readFileSync(path.join(root,"resources/historical/cicada2016-4gq25-outguess.asc"),"utf8");
const ri=new Map(corpus.runes.map((r,i)=>[r,i]));
function mul([a,b],[c,d]){return[M(a*c+8*b*d),M(a*d+b*c+3*b*d)];}
function pow(x,n){let r=[1,0];while(n){if(n&1)r=mul(r,x);x=mul(x,x);n=Math.floor(n/2);}return r;}
function ev(cs){let r=[0,0],p=[1,0];for(const c of cs){r=[M(r[0]+c*p[0]),M(r[1]+c*p[1])];p=mul(p,[0,1]);}return r;}
const T=x=>pow(mul(Q,x),29),Tp=(x,n)=>{let r=x;while(n--)r=T(r);return r;};
const body=signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const words=body.match(/\b[A-Za-z]+\b/g).filter(w=>!["BEGIN","PGP","SIGNED","MESSAGE","Hash","SHA"].includes(w)).map(w=>w.toUpperCase());
assert.equal(words[29],"DIRECTION");assert.equal(words[30],"SEEK");
const states=[];for(const p of ink.pages)for(const s of p.red_spans||[])states.push({page:p.page,start:s.start,length:s.length,state:ev([...s.runes].map(r=>ri.get(r)))});
const byState=new Map();for(const x of states){const k=x.state.join();if(!byState.has(k))byState.set(k,[]);byState.get(k).push(x);}
const p40=states.find(x=>x.page===40&&x.start===0&&x.length===8),p7=states.find(x=>x.page===7&&x.start===194&&x.length===14);assert(p40&&p7);
assert.deepEqual(Tp(p40.state,30),p7.state);
const authentic=(punct.events||[]).filter(e=>e.original_ink_event!==false);
const offset29=authentic.filter(e=>e.local_rune_offset===29);
assert.deepEqual(offset29.map(e=>[e.page,e.local_rune_offset,e.symbol]),[[40,29,"⁘"]]);
const first=new Map();for(const e of authentic)if(!first.has(e.page)||e.local_rune_offset<first.get(e.page))first.set(e.page,e.local_rune_offset);
assert.equal(first.get(40),29);
const rows=[];
for(const source of states){
 if(source.state.every(v=>v===0))continue;
 const f=first.get(source.page);if(f===undefined||f+1>=words.length)continue;
 const wi=f+1,targets=byState.get(Tp(source.state,wi).join())||[];
 rows.push({source:[source.page,source.start,source.length],firstPunctuation:f,wordIndex:wi,word:words[wi],targets:targets.map(t=>[t.page,t.start,t.length])});
}
const hits=rows.filter(x=>x.targets.length);
assert.deepEqual(hits,[
 {source:[15,0,9],firstPunctuation:0,wordIndex:1,word:"THE",targets:[[40,0,8]]},
 {source:[40,0,8],firstPunctuation:29,wordIndex:30,word:"SEEK",targets:[[7,194,14]]}
]);
console.log(JSON.stringify({status:"PASS",uniqueAuthenticLocalOffset29:offset29,p40:{state:p40.state,firstPunctuation:29,opcode:[29,words[29]],operand:[30,words[30]],target:[p7.page,p7.start,p7.length],targetState:p7.state},successorCharge:{rows:rows.length,hits}},null,2));