"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),M=x=>((x%29)+29)%29,Q=[17,24];
const corpus=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const ink=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-ink-annotations.json"),"utf8"));
const punct=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-punctuation-identity.json"),"utf8");
const ri=new Map(corpus.runes.map((r,i)=>[r,i]));
function mul([a,b],[c,d]){return[M(a*c+8*b*d),M(a*d+b*c+3*b*d)];}
function ev(cs){let r=[0,0],p=[1,0];for(const c of cs){r=[M(r[0]+c*p[0]),M(r[1]+c*p[1])];p=mul(p,[0,1]);}return r;}
const orbit=new Map();let x=[1,0];for(let k=0;k<840;k++){orbit.set(x.join(),k);x=mul(x,Q);}assert.equal(orbit.size,840);
const counts=new Map();for(const e of punct.events||[])counts.set(e.page,(counts.get(e.page)||0)+1);
const rows=[];
for(const page of ink.pages)for(const span of page.red_spans||[]){const state=ev([...span.runes].map(r=>ri.get(r)));if(state[0]===0&&state[1]===0)continue;const k=orbit.get(state.join());assert.notEqual(k,undefined);const coord=[Math.floor(k/29),k%29],pc=counts.get(page.page)||0;rows.push({page:page.page,start:span.start,redLength:span.length,punctuationEvents:pc,k,coord,normal:pc===coord[0]&&span.length===coord[1],swapped:span.length===coord[0]&&pc===coord[1]});}
assert.equal(rows.length,17);
assert.deepEqual(rows.filter(x=>x.normal),[{page:40,start:0,redLength:8,punctuationEvents:5,k:153,coord:[5,8],normal:true,swapped:false}]);
assert.deepEqual(rows.filter(x=>x.swapped),[]);
const p40Events=(punct.events||[]).filter(e=>e.page===40);
assert.equal(p40Events.length,5);
assert.deepEqual(p40Events.map(e=>e.local_rune_offset),[29,75,96,165,229]);
console.log(JSON.stringify({status:"PASS",redSpanCount:rows.length,normalMatches:rows.filter(x=>x.normal),swappedMatches:rows.filter(x=>x.swapped),p40Events},null,2));