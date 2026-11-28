"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),M=x=>((x%29)+29)%29,INV2=15;
const corpus=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const signed=fs.readFileSync(path.join(root,"resources/historical/cicada2016-4gq25-outguess.asc"),"utf8");
const body=signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const words=body.match(/\b[A-Za-z]+\b/g).filter(w=>!["BEGIN","PGP","SIGNED","MESSAGE","Hash","SHA"].includes(w)).map(w=>w.toUpperCase());
function enc(word){const s=word.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),ts=corpus.translit.map((symbol,value)=>({symbol,value})).sort((a,b)=>b.symbol.length-a.symbol.length),o=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){o.push(21);i+=3;continue;}if(s.startsWith("IO",i)){o.push(27);i+=2;continue;}const t=ts.find(z=>s.startsWith(z.symbol,i));assert(t,word+"@"+i);o.push(t.value);i+=t.symbol.length;}return o;}
function H(v){return[M(v[0]-v[3]),M(v[1]-v[2]),M(v[1]+v[2]),M(v[0]+v[3])];}
function Hi(v){return[M((v[0]+v[3])*INV2),M((v[1]+v[2])*INV2),M((v[2]-v[1])*INV2),M((v[3]-v[0])*INV2)];}
function perms(a){const out=[],used=Array(a.length).fill(false),cur=[];(function rec(){if(cur.length===a.length){out.push(cur.slice());return;}for(let i=0;i<a.length;i++)if(!used[i]){used[i]=true;cur.push(a[i]);rec();cur.pop();used[i]=false;}})();return out;}
const shell=[23,8,2,27],C=[3,15,17,22],signed4=words.map((word,index)=>({word,index,v:enc(word)})).filter(x=>x.v.length===4);
const rows=[];
for(const p of perms(shell))for(const op of ["H","Hinv"]){const key=op==="H"?H(p):Hi(p),plain=C.map((v,i)=>M(v-key[i]));rows.push({perm:p,op,key,keySum:M(key.reduce((a,b)=>a+b,0)),plain,plainSum:M(plain.reduce((a,b)=>a+b,0)),matches:signed4.filter(x=>x.v.every((v,i)=>v===plain[i])).map(x=>[x.index,x.word])});}
assert.equal(rows.length,48);
const hits=rows.filter(x=>x.matches.length);
assert.deepEqual(hits,[{perm:[23,8,2,27],op:"Hinv",key:[25,5,26,2],keySum:0,plain:[7,10,20,20],plainSum:28,matches:[[33,"WILL"]]}]);
const Csum=M(C.reduce((a,b)=>a+b,0));
assert.equal(Csum,28);
const checksumTargets=signed4.filter(x=>M(x.v.reduce((a,b)=>a+b,0))===Csum).map(x=>[x.index,x.word,x.v]);
assert.deepEqual(checksumTargets,[[33,"WILL",[7,10,20,20]]]);
// For H^-1([a,b,c,d]), key-sum = c+d. Source order ends [K,-K].
assert.equal(M(Hi(shell).reduce((a,b)=>a+b,0)),M(shell[2]+shell[3]));
assert.equal(M(shell[2]+shell[3]),0);
// For H([a,b,c,d]), key-sum = 2(a+b)=q for [p,A,K,-K].
assert.equal(M(H(shell).reduce((a,b)=>a+b,0)),M(2*(shell[0]+shell[1])));
assert.equal(M(H(shell).reduce((a,b)=>a+b,0)),4);
console.log(JSON.stringify({status:"PASS",shell,ciphertext:C,ciphertextSum:Csum,serializers:rows.length,authenticatedWordHits:hits,signedFourRuneChecksumTargets:checksumTargets,sourceOrdered:{H:{key:H(shell),sum:M(H(shell).reduce((a,b)=>a+b,0))},Hinv:{key:Hi(shell),sum:M(Hi(shell).reduce((a,b)=>a+b,0))}}},null,2));