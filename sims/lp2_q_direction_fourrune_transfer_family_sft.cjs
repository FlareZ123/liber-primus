"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),M=x=>((x%29)+29)%29;
const corpus=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-corpus.json"),"utf8"));
const ink=JSON.parse(fs.readFileSync(path.join(root,"resources/liber-primus/lp2-ink-annotations.json"),"utf8"));
const signed=fs.readFileSync(path.join(root,"resources/historical/cicada2016-4gq25-outguess.asc"),"utf8");
const rmap=new Map(corpus.runes.map((r,i)=>[r,i]));
function mul([a,b],[c,d]){return[M(a*c+8*b*d),M(a*d+b*c+3*b*d)];}
function pow(x,n){let r=[1,0];for(;n;n=Math.floor(n/2),x=mul(x,x))if(n&1)r=mul(r,x);return r;}
function ev(cs){let r=[0,0],p=[1,0];for(const c of cs){r=[M(r[0]+c*p[0]),M(r[1]+c*p[1])];p=mul(p,[0,1]);}return r;}
function inv(x){for(let i=1;i<29;i++)if(M(x*i)===1)return i;throw Error("inv");}
function div(num,den){const a=num.map(M),q=Array(a.length-den.length+1).fill(0),li=inv(den.at(-1));for(let i=a.length-1;i>=den.length-1;i--){const z=M(a[i]*li),k=i-den.length+1;q[k]=z;for(let j=0;j<den.length;j++)a[k+j]=M(a[k+j]-z*den[j]);}return{q,r:a.slice(0,den.length-1)};}
function red(page,start,len){const p=ink.pages.find(x=>x.page===page),s=p.red_spans.find(x=>x.start===start&&x.length===len);assert(s);return[...s.runes].map(r=>rmap.get(r));}
const p3=red(3,119,3),p15b=red(15,9,11),p57=red(57,0,7);
const d=div(p15b.map((v,i)=>M(v-(p57[i]??0))),p3);assert.deepEqual(d.r,[0,0]);assert.deepEqual(d.q,[5,5,14,9,10,4,27,17,25]);
const Q=ev(d.q);assert.deepEqual(Q,[17,24]);
const T=x=>pow(mul(Q,x),29),Tp=(x,n)=>{let r=x;while(n--)r=T(r);return r;};
const body=signed.split("-----BEGIN PGP SIGNATURE-----")[0];
const words=body.match(/\b[A-Za-z]+\b/g).filter(w=>!["BEGIN","PGP","SIGNED","MESSAGE","Hash","SHA"].includes(w)).map(w=>w.toUpperCase());
function enc(word){const s=word.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),ts=corpus.translit.map((symbol,value)=>({symbol,value})).sort((a,b)=>b.symbol.length-a.symbol.length),out=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){out.push(21);i+=3;continue;}if(s.startsWith("IO",i)){out.push(27);i+=2;continue;}const t=ts.find(z=>s.startsWith(z.symbol,i));assert(t,word+"@"+i);out.push(t.value);i+=t.symbol.length;}return out;}
const hInv=v=>{const z=inv(2);return[M((v[0]+v[3])*z),M((v[1]+v[2])*z),M((v[2]-v[1])*z),M((v[3]-v[0])*z)];};
const key=hInv([p3[1],pow(Q,30)[0],pow(Q,29)[0],M(-pow(Q,29)[0])]);assert.deepEqual(key,[25,5,26,2]);
const states=[];for(const p of ink.pages)for(const s of p.red_spans||[])states.push({page:p.page,start:s.start,length:s.length,end:s.start+s.length,state:ev([...s.runes].map(r=>rmap.get(r)))});
const by=new Map();for(const x of states){const k=x.state.join();if(!by.has(k))by.set(k,[]);by.get(k).push(x);}
const family=[];
for(const source of states){if(source.state.every(v=>v===0))continue;for(let off=1;off<words.length-1;off++){for(const target of by.get(Tp(source.state,off).join())||[]){const ni=off+1,expected=enc(words[ni]);if(expected.length!==4)continue;const page=corpus.pages.find(p=>p.page===target.page),start=target.end+ni,fits=start+4<=page.indices.length;let C=null,P=null,match=false;if(fits){C=page.indices.slice(start,start+4);P=C.map((v,i)=>M(v-key[i]));match=P.every((v,i)=>v===expected[i]);}family.push({source:[source.page,source.start,source.length],offset:off,edgeWord:words[off],target:[target.page,target.start,target.length],nextIndex:ni,nextWord:words[ni],receiverStart:start,pageLength:page.indices.length,fits,expected,ciphertext:C,plaintext:P,match});}}}
assert.deepEqual(family.map(x=>[x.source[0],x.offset,x.target[0],x.nextWord,x.receiverStart,x.fits,x.match]),[
[15,2,27,"LIES",22,true,false],[23,32,33,"WILL",132,true,true],[27,29,7,"SEEK",238,false,false],[33,24,23,"THEIR",41,true,false],[56,39,15,"PATHS",60,true,false],[56,39,57,"PATHS",47,true,false]]);
assert.deepEqual(family.find(x=>x.nextWord==="WILL").plaintext,[7,10,20,20]);
assert.deepEqual(family.find(x=>x.target[0]===27).plaintext,[5,22,11,28]);
assert.deepEqual(family.find(x=>x.target[0]===23).plaintext,[19,27,1,27]);
assert.deepEqual(family.find(x=>x.target[0]===15).plaintext,[8,11,13,15]);
assert.deepEqual(family.find(x=>x.target[0]===57).plaintext,[7,25,7,1]);
assert.equal(family.filter(x=>x.match).length,1);
console.log(JSON.stringify({status:"PASS",Q,key,family,conclusion:"Only the pre-existing p33 WILL event succeeds; all fresh unchanged-key four-rune transfers fail and p7 SEEK has no receiver."},null,2));
