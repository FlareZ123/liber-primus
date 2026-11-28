"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=(p)=>fs.readFileSync(path.join(ROOT,p),"utf8").replace(/\r/g,"");
const corpus=JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const ann=JSON.parse(read("resources/liber-primus/lp2-ink-annotations.json"));
const grid=JSON.parse(read("resources/liber-primus/lp2-grid-256.json"));
const tx=read("resources/liber-primus/lp2-transcription.txt");
const signed=read("resources/historical/cicada2016-4gq25-outguess.asc");
const MOD=29,mod=(x)=>((x%MOD)+MOD)%MOD;
const ri=new Map(corpus.runes.map((r,i)=>[r,i]));
const parts=tx.split(/^\s*%\s*$/m);
const all=signed.split("-----BEGIN PGP SIGNATURE-----")[0].match(/[A-Za-z]+/g).map(x=>x.toUpperCase());
const W=all.slice(all.indexOf("HELLO"));
assert.deepEqual(W.slice(1,30),["THE","PATH","LIES","EMPTY","EPIPHANY","SEEKS","THE","DEVOTED","LIBER","PRIMUS","IS","THE","WAY","ITS","WORDS","ARE","THE","MAP","THEIR","MEANING","IS","THE","ROAD","AND","THEIR","NUMBERS","ARE","THE","DIRECTION"]);
function pt(p){if(p===50)return"";return parts[p<50?p:p-1]??""}
function pw(p){let o=[],cur=[],start=null,local=0;const f=()=>{if(cur.length){o.push({start,end:local,values:cur.slice()});cur=[];start=null;}};for(const ch of pt(p)){const v=ri.get(ch);if(v!==undefined){if(start===null)start=local;cur.push(v);local++;}else if(ch==="/"||/\s/u.test(ch)){}else f();}f();return o}
function sp(v){return[v.reduce((a,b)=>(a+b)%29,0),v.reduce((a,b)=>(a*b)%29,1)]}
const labels=[1,2,3,4,5];
assert.deepEqual(labels.map(i=>W[i]),W.slice(1,6));
const w36=pw(36).find(w=>w.start===92);assert.deepEqual(w36.values,[10,2,3,8,27,6,8]);
const core36=w36.values.slice(2,-2),p36=[...sp(w36.values),w36.values[3],...sp(core36)];
assert.deepEqual(p36,[6,1,8,9,10]);assert.equal(sp(core36)[1],10);
assert.deepEqual(p36.map(i=>W[i]),W.slice(6,11));
assert.deepEqual(labels.map(i=>W[10+i]),W.slice(11,16));
assert.deepEqual(ann.pages.find(p=>p.page===49).large_punctuation,[[66,10,"red"]]);
const w49=pw(49).find(w=>w.end===66);assert.deepEqual(w49.values,[22,12,7,11,13,23]);
const o49=sp(w49.values),c49=sp(w49.values.slice(2,-2)),p49=[16,o49[0],c49[0],c49[1],o49[1]];
assert.deepEqual(p49,[16,1,18,19,20]);assert.deepEqual(p49.map(i=>W[i]),W.slice(16,21));
const tokens=grid.pages.flatMap(p=>p.tokens),a60=grid.alphabet,a59=a60.replace("f","");
const decode=(t,a)=>a.indexOf(t[0])*a.length+a.indexOf(t[1]);
function prime(n){if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true}
const primes=[];for(let n=2;primes.length<128;n++)if(prime(n))primes.push(n);
const rank=new Map(primes.map((p,i)=>[p,i+1])),R=(cell,a)=>rank.get(decode(tokens[cell],a));
assert.deepEqual([R(219,a60),R(211,a60),R(203,a59),25-5,R(43,a60),R(40,a59),R(41,a59),R(195,a60)],[17,18,19,20,21,22,23,24]);
assert.deepEqual(W.slice(17,21),p49.slice(1).map(i=>W[i]));
const p28=pw(28).filter(w=>w.start>=142&&w.end<=161).slice(0,4);
assert.deepEqual(p28.map(w=>[w.start,w.end]),[[142,146],[146,151],[151,155],[155,161]]);
const sums=p28.map(w=>sp(w.values)[0]),lens=p28.map(w=>w.values.length),D4=v=>[mod(v[0]-v[3]),mod(v[1]-v[2])],d28=[...D4(sums),...D4(lens)];
assert.deepEqual(d28,[25,26,27,1]);assert.deepEqual(d28.map(i=>W[i]),W.slice(25,29));
assert.equal(tokens[24],"1n");assert.deepEqual([R(24,a59),R(24,a60)],[28,29]);assert.deepEqual([W[28],W[29]],["THE","DIRECTION"]);
const one=i=>i>=1?W[i-1]:null;
assert.notDeepEqual(p36.map(one),W.slice(6,11));assert.notDeepEqual(p49.map(one),W.slice(16,21));assert.deepEqual(d28.map(one),["AND","THEIR","NUMBERS","HELLO"]);
const reconstructed=[...labels.map(i=>W[i]),...p36.map(i=>W[i]),...labels.map(i=>W[10+i]),...p49.map(i=>W[i]),...W.slice(21,25),...d28.map(i=>W[i]),W[29]];
assert.deepEqual(reconstructed,W.slice(1,30));
console.log("PASS signed-2016 word-map instruction chain through DIRECTION");
console.log(JSON.stringify({reconstructed,p36,p49,p50Ranks:[17,18,19,20,21,22,23,24],p28:d28,address24:[28,29],origin:"zero"},null,2));
