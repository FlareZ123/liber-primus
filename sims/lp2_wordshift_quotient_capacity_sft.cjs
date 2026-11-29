"use strict";
/** All-key quotient-word multiplicity capacity, arbitrary private Caesar shifts and bounded latent state. Node CJS, no packages. */
const fs=require("node:fs");
const path=require("node:path");
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/control/english_wordfreq_textblob.txt",
  "resources/control/shakespeare_first300k.txt",
  "resources/control/gibran_prophet_58585.txt",
  "resources/control/emerson_essays_2944.txt",
  "resources/liber-primus/lp1-plaintext-reference.txt"
];
function experiment(files) {
 const gp=JSON.parse(files[0]),lut=new Map(gp.runes.map((x,i)=>[x,i])),src=[];
 let w=[],page=0,start=0;
 function finish(){if(w.length)src.push({i:src.length,c:w,page:start>=50?start+1:start});w=[]}
 for(const ch of files[1].split("%").slice(0,55).join("%")){if(lut.has(ch)){if(!w.length)start=page;w.push(lut.get(ch))}else if(ch==="%")page++;else if(ch!=="/"&&!/\s/.test(ch))finish()}finish();
 if(src.length!==2896||src.flatMap(x=>x.c).join(",")!==gp.pages.filter(x=>x.page<=55).flatMap(x=>x.indices).join(","))throw Error("corpus mismatch");
 const tokens=gp.translit.map((v,k)=>[v,k]).sort((a,b)=>b[0].length-a[0].length);
 /** @param {string} word @returns {number[]} */
 function encode(word){const s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),out=[];for(let i=0;i<s.length;){if(s.startsWith("ING",i)){out.push(21);i+=3;continue}if(s.startsWith("IO",i)){out.push(27);i+=2;continue}const z=tokens.find(v=>s.startsWith(v[0],i));if(!z)throw Error(s);out.push(z[1]);i+=z[0].length}return out}
 const sig=x=>x.length+":"+x.slice(5).map((v,i)=>+(v===x[i])).join("")+x.slice(10).map((v,i)=>+(v===x[i])).join("");
 const D=new Map(),seen=new Set(),pools=[];
 for(const list of [files[2].split(/\r?\n/).map(x=>x.split(" ")[0]),...files.slice(3).map(x=>x.match(/[A-Za-z]+/g))]){
  const by=new Map();pools.push(by);
  for(const s of list){if(!/^[A-Za-z]+$/.test(s))continue;const p=encode(s),L=p.length;if(!by.has(L))by.set(L,[]);by.get(L).push(p);const k=p.join(",");if(seen.has(k))continue;seen.add(k);const q=sig(p);if(!D.has(q))D.set(q,[]);D.get(q).push({p,s})}
 }

 const mod=x=>(x+29)%29,shape=x=>x.slice(1).map(v=>mod(v-x[0])).join(",");
 const bounds=[2,7,14,22,26,32,39,53,55],chapter=p=>bounds.findIndex(v=>p<=v);
 const pageByRune=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices.map(()=>p.page));let pos=0;for(const w of src){w.end=pageByRune[pos+w.c.length-1];pos+=w.c.length;}
 let rng=33012026;function rand(n){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n}
 /** @param {(number[]|null)[]} source @param {number} scope @param {boolean} normalized */
 function groups(source,scope,normalized){const M=new Map();for(let i=0;i<src.length;i++){const w=src[i],p=source[i];if(!p||w.c.length<2||scope===2&&w.page!==w.end)continue;const k=(scope===0?0:scope===1?chapter(w.page):w.page)+":"+p.length,s=normalized?shape(p):p.join(",");if(!M.has(k))M.set(k,new Map());const m=M.get(k);m.set(s,(m.get(s)||0)+1)}return M}
 const cnts=m=>[...m.values()].sort((a,b)=>b-a),prefix=a=>{let x=0;return [0,...a.map(v=>x+=v)]};
 function stats(G){let words=0,types=0,pairs=0;for(const m of G.values()){const a=cnts(m);words+=a.reduce((s,x)=>s+x,0);types+=a.length;pairs+=a.reduce((s,x)=>s+x*(x-1)/2,0)}return{words,types,pairs}}
 const C=[0,1,2].map(s=>groups(src.map(w=>w.c),s,true));
 /** Lower bound on incompatible positions for ANY deterministic word encoder with S state labels and arbitrary word shifts. */
 function evaluate(P,C,S){let err=0;for(const [k,m] of P){const p=prefix(cnts(m)),c=prefix(cnts(C.get(k)));let e=0;for(let j=1;j<p.length;j++)e=Math.max(e,p[j]-c[Math.min(c.length-1,j*S)]);err+=e}return err}
 const res={original:C.map(stats),originalByLength:Object.fromEntries([...C[0]].map(([k,v])=>[k.slice(2),stats(new Map([[k,v]]))])),controls:[],positive:[]};
 const author=new Map(),sections=files[6].split(/### (\d+)\n/);
 for(let i=1;i<sections.length;i+=2){if(![1,3,6,9,10,11,12,13,14,15,57].includes(+sections[i]))continue;for(const w of sections[i+1].replace(/^\[[^\n]*\]$/gm,"").match(/[A-Za-z]+/g)||[]){const p=encode(w);if(!author.has(p.length))author.set(p.length,[]);author.get(p.length).push(p)}}
 const names=["Shakespeare","Gibran","Emerson","Solved-author reference (selected nonduplicated prose)"];
 function sample(pool){return src.map(w=>{const p=pool.get(w.c.length);return p?p[rand(p.length)]:null})}
 for(let j=1;j<=4;j++){const pool=j===4?author:pools[j],arr=[];
  for(let n=0;n<128;n++){const p=sample(pool),row=[];for(let s=0;s<3;s++){const P=groups(p,s,false);let min=1;while(evaluate(P,C[s],min))min++;row.push({words:stats(P).words,pairs:stats(P).pairs,minStates:min,e1:evaluate(P,C[s],1),e5:evaluate(P,C[s],5),e8:evaluate(P,C[s],8),e13:evaluate(P,C[s],13)})}arr.push(row)}
  res.controls.push({source:names[j-1],trials:128,scopes:[0,1,2].map(s=>Object.fromEntries(Object.keys(arr[0][s]).map(k=>{const v=arr.map(x=>x[s][k]).sort((a,b)=>a-b);return [k,[v[0],v[64],v[127]]]})))})
 }
 // True S-state nonlinear word encoders with independently arbitrary shifts.
 for(const S of [1,5,8,13]){
  const P=sample(pools[1]),charts=Array.from({length:S},()=>Array.from({length:5},()=>{const a=Array.from({length:29},(_,i)=>i);for(let i=28;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}));let exact=0;
  const cipher=P.map(p=>{const z=rand(S),h=rand(29),c=p.map((v,i)=>mod(charts[z][i%5][v]+h));const back=c.map((v,i)=>charts[z][i%5].indexOf(mod(v-h)));if(back.join(",")!==p.join(","))throw Error("inverse");exact+=p.length;return c});
  const stateLowerBounds=[0,1,2].map(s=>{const p=groups(P,s,false),c=groups(cipher,s,true);if(evaluate(p,c,S)!==0)throw Error("capacity theorem failed on plant");let n=1;while(evaluate(p,c,n))n++;return n});
  res.positive.push({plantedStates:S,exactRunes:exact,stateLowerBounds});
 }
 return res;
}
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
module.exports={experiment,paths};
