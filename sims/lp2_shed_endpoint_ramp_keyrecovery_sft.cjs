'use strict';
// Reproduce from root: node sims/lp2_shed_endpoint_ramp_keyrecovery_sft.cjs
const fs=require('node:fs'),path=require('node:path');
function run(c,trans,emerson,gibran,shakespeare,dict){
const Q=29,mod=x=>(x%Q+Q)%Q,assert=(a,m)=>{if(!a)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0);
const rm=new Map(c.runes.map((r,i)=>[r,i])),pages=c.pages.filter(p=>p.page<56&&p.indices.length),chunks=trans.split("%").slice(0,pages.length);
let words=[],word=[],pos=0,start=0;for(let pi=0;pi<pages.length;pi++){
 const observed=[...chunks[pi]].filter(x=>rm.has(x)).map(x=>rm.get(x));assert(observed.every((v,i)=>v===pages[pi].indices[i])&&observed.length===pages[pi].indices.length,"source page");
 for(const ch of chunks[pi])if(rm.has(ch)){if(!word.length)start=pos;word.push(rm.get(ch));pos++;}else if("-.$&§".includes(ch)&&word.length){words.push({w:word,start});word=[];}
}if(word.length)words.push({w:word,start});
assert(pos===12956&&words.length===2896,"source geometry");
const slots=words.filter(o=>o.w.length>2).map(({w,start})=>({x:w[0],y:w.at(-1),c:w.slice(1,-1),start}));
assert(sum(slots.map(s=>s.c.length))===7247,"interior count");
const cut=9640;assert(slots.every(s=>s.start<cut?s.start+s.c.length+2<=cut:true),"split carry");
const tokens=["ING","IO",...c.translit].sort((a,b)=>b.length-a.length);
function gp(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const p=[];while(w.length){const t=tokens.find(x=>w.startsWith(x));if(!t)return null;p.push(c.translit.indexOf(t==="ING"?"NG":t==="IO"?"IA":t));w=w.slice(t.length)}return p}
function parse(s){return (s.match(/[A-Za-z]+/g)||[]).map(gp).filter(x=>x&&x.length<=12&&x.length>0)}
const alphabet="0123456789ABCDEFGHIJKLMNOPQRS",serial=w=>w.map(x=>alphabet[x]).join("");
const native=parse(emerson),G=parse(gibran),S=parse(shakespeare),lex=dict.split(/\r?\n/).map(l=>/^([a-z]+) (\d+)$/.exec(l)).filter(Boolean).map(m=>gp(m[1])).filter(x=>x&&x.length<=12);
const pools=source=>Array.from({length:13},(_,n)=>source.filter(w=>w.length===n));
const E=pools(native),GG=pools(G),SS=pools(S),DD=pools(lex);
const models=Array.from({length:13},(_,m)=>{if(m===0)return null;const counts=Array.from({length:m},()=>Array(Q).fill(.5)),map=new Map(),n=E[m].length;for(const w of E[m]){const z=serial(w);map.set(z,(map.get(z)||0)+1);for(let j=0;j<m;j++)counts[j][w[j]]++}
 const logs=counts.map(a=>a.map(v=>Math.log(v/sum(a))));return {logs,map,n}});
function score(p){const m=p.length,{logs,map,n}=models[m];let l=0;for(let j=0;j<m;j++)l+=logs[j][p[j]];const f=map.get(serial(p))||0;return Math.log(.1*Math.exp(l)+.9*f/Math.max(1,n))+m*Math.log(Q);}
function decode(s,A,B){return s.c.map((v,j)=>mod(v-j*A[s.x]-B[s.y]));}
function encode(p,x,y,A,B){return p.map((v,j)=>mod(v+j*A[x]+B[y]));}
function build(ss){const w=new Float64Array(Q**4);let perWordBound=0;for(const s of ss){const base=(s.x*Q+s.y)*Q*Q,p=s.c.slice();let best=-Infinity;for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){for(let j=0;j<p.length;j++)p[j]=mod(s.c[j]-j*a-b);const z=score(p);w[base+a*Q+b]+=z;if(z>best)best=z}perWordBound+=best;}let pairBound=0;for(let i=0;i<Q*Q;i++){let best=-Infinity;for(let j=0;j<Q*Q;j++)best=Math.max(best,w[i*Q*Q+j]);pairBound+=best}return {w,perWordBound,pairBound}}
let seed=0xc1ca3301;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const randKey=()=>Array.from({length:Q},()=>rnd()%Q);
function obj(w,A,B){let z=0;for(let x=0;x<Q;x++)for(let y=0;y<Q;y++)z+=w[((x*Q+y)*Q+A[x])*Q+B[y]];return z}
function fit(w){let top={v:-Infinity,A:[],B:[]};for(let t=0;t<64;t++){const A=t?randKey():Array(Q).fill(0),B=t?randKey():Array(Q).fill(0);for(let iter=0;iter<40;iter++){let change=0;for(let side=0;side<2;side++)for(let u=0;u<Q;u++){const own=side?B:A;let a0=own[u],hi=-Infinity;for(let a=0;a<Q;a++){let z=0;for(let v=0;v<Q;v++)z+=side?w[((v*Q+u)*Q+A[v])*Q+a]:w[((u*Q+v)*Q+a)*Q+B[v]];if(z>hi+1e-9){hi=z;a0=a}}if(a0!==own[u]){own[u]=a0;change++}}if(!change)break}
 const v=obj(w,A,B);if(v>top.v)top={v,A:A.slice(),B:B.slice()};}return top}
const lexSets=DD.map(a=>new Set(a.map(serial)));
const allLex=pools([...lex,...native,...G,...S]);
const inv=Array.from({length:Q},(_,a)=>Array.from({length:Q},(_,b)=>b).find(b=>a*b%Q===1)||0);
function sig(w){const d=w.slice(2).map((v,i)=>mod(v-2*w[i+1]+w[i]));const a=d.find(x=>x!==0)||0;return a?serial(d.map(x=>mod(x*inv[a]))):"Z";}
const signatures=allLex.map(a=>new Set(a.filter(w=>w.length>=3).map(sig)));
function metrics(ss,A,B){let z=0,known=0,n=0;const out=[];for(const s of ss){const p=decode(s,A,B);assert(encode(p,s.x,s.y,A,B).every((v,i)=>v===s.c[i]),"replay");z+=score(p);known+=Number(lexSets[p.length].has(serial(p)));n+=p.length;out.push(p)}
 const f=Array(Q).fill(0);for(const p of out)for(const x of p)f[x]++;return {n,words:ss.length,llr:z,llrPerRune:z/n,lexiconMatches:known,ioc:sum(f.map(x=>x*(x-1)))/(n*(n-1)),sample:out.slice(0,22).map(p=>p.map(x=>c.translit[x]).join("")).join(" "),out}}
function experiment(ss,truth){const train=ss.filter(s=>s.start<cut),test=ss.filter(s=>s.start>=cut),b=build(train),key=fit(b.w),tr=metrics(train,key.A,key.B),te=metrics(test,key.A,key.B);let heldBound=build(test);
const result={fit:tr.llr,fitPerRune:tr.llrPerRune,fitWords:tr.words,fitLex:tr.lexiconMatches,fitIOC:tr.ioc,fitPairBound:b.pairBound,fitWordBound:b.perWordBound,held:te.llr,heldPerRune:te.llrPerRune,heldWords:te.words,heldRunes:te.n,heldLex:te.lexiconMatches,heldIOC:te.ioc,heldPairBound:heldBound.pairBound,heldWordBound:heldBound.perWordBound,sample:te.sample,key:{A:key.A,B:key.B}};
if(truth){let correct=0,total=0;for(let k=0;k<test.length;k++)for(let j=0;j<test[k].c.length;j++){correct+=Number(te.out[k][j]===test[k].p[j]);total++}result.heldHits=[correct,total];result.keyHits=key.A.filter((x,j)=>x===truth.A[j]).length+key.B.filter((x,j)=>x===truth.B[j]).length;result.trueHeld=metrics(test,truth.A,truth.B).llr;result.trueFit=metrics(train,truth.A,truth.B).llr;}return result;}
const original=experiment(slots,null);
const exact=[];for(let m=3;m<=12;m++){const a=slots.filter(s=>s.c.length===m);exact.push({length:m,words:a.length,anyAffineRamp:a.filter(s=>signatures[m].has(sig(s.c))).length,referenceWords:allLex[m].length})}
const controls=[];for(const [name,pool] of [["Gibran",GG],["Shakespeare",SS]]){const A=randKey(),B=randKey();let fallback=0;const plant=slots.map(s=>{const a=pool[s.c.length].length?pool[s.c.length]:DD[s.c.length];if(!pool[s.c.length].length)fallback++;assert(a.length,"control pool");const p=a[rnd()%a.length];return {...s,p,c:encode(p,s.x,s.y,A,B)}});controls.push({name,fallback,...experiment(plant,{A,B})})}
return {source:{words:words.length,interiorWords:slots.length,interiorRunes:7247,cut,nativeTrainingWords:native.length,lexiconWords:lex.length},original,exact,controls};
}
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/control/emerson_essays_2944.txt","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/english_wordfreq_textblob.txt"];
console.log(JSON.stringify(run(JSON.parse(read(paths[0])),...paths.slice(1).map(read)),null,2));
