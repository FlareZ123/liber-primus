"use strict";
/** Exact simultaneous native-window majorization for arbitrary pair keys. */
const assert=require("node:assert/strict"),N=841;
const {encodeWords,stream}=require("./lp2_arbitrary_pair_bijection_native_concentration_sft.cjs");
const {pairCode}=require("./lp2_arbitrary_pair_bijection_lexical_sft.cjs");
const geoms=["adj-left","adj-right","outer","stream0","stream1"];
function cum(h){let s=0;return Uint32Array.from(h,v=>s+=v)}
function envelope(a,labels){
 const m=new Map();for(let i=0;i<a.length;i++){const l=labels[i];if(!m.has(l))m.set(l,new Uint32Array(N));m.get(l)[a[i]]++}
 const out=new Uint32Array(N);for(const h of m.values()){h.sort().reverse();for(let i=0;i<N;i++)out[i]+=h[i]}return cum(out)
}
function adversary(a,q){
 const h=new Uint32Array(N);for(const v of a)h[v]++;h.sort().reverse();const out=new Uint32Array(N);for(let i=0;i<N;i++)out[Math.floor(i/q)]+=h[i];return cum(out)
}
function variants(data,gp,g){
 const w=data.words,a=stream(w,g),counts=[158,255,383,437,224,326,378,669,66],ch=counts.flatMap((n,i)=>Array(n).fill(i)),pages=gp.pages.filter(p=>p.page<=55),pg=[];
 let page=0,end=pages[0].indices.length,off=0;
 for(const word of w){while(off>=end&&page<pages.length-1){page++;end+=pages[page].indices.length}pg.push(pages[page].page);off+=word.length}
 assert.equal(off,12956);
 const c=[];
 const add=(name,ls)=>{assert.equal(ls.length,a.length);c.push({name,cap:envelope(a,ls),passes:0,witness:null})};
 const part=lab=>g.startsWith("stream")?w.flatMap((v,i)=>v.map(()=>lab[i])).filter((v,i,r)=>i>=Number(g.slice(-1))&&i+1<r.length&&(i-Number(g.slice(-1)))%2===0):w.flatMap((v,i)=>pairCode(v,g).map(()=>lab[i]));
 for(let q=1;q<=60;q++)add("period"+q,a.map((_,i)=>i%q));
 for(let q=1;q<=15;q++)c.push({name:"adversary"+q,cap:adversary(a,q),passes:0,witness:null});
 for(const [name,ls] of [["chapter",ch],["page",pg],["wordLength",w.map(v=>v.length)]])add(name,part(ls));
 if(!g.startsWith("stream"))for(const [name,f] of [["depth",(i,j)=>j],["lengthDepth",(i,j)=>w[i].length+":"+j],["chapterDepth",(i,j)=>ch[i]+":"+j],["pageDepth",(i,j)=>pg[i]+":"+j],["chapterLength",(i,j)=>ch[i]+":"+w[i].length],["chapterLengthDepth",(i,j)=>ch[i]+":"+w[i].length+":"+j]])add(name,w.flatMap((v,i)=>pairCode(v,g).map((_,j)=>f(i,j))));
 for(const [name,f] of [["previousPair",v=>v],["previousFirst",v=>Math.floor(v/29)],["previousLast",v=>v%29]])add(name,a.map((v,i)=>i?f(a[i-1]):N));
 return {geometry:g,n:a.length,candidates:c}
}
const K=[1,2,3,4,5,6,8,10,12,16,20,24,29,32,40,50,64,80,100,128,160,200,256,320,400,500,640,841];
/** Sorted histogram via count buckets; native prefix maxima checked only at bucket endpoints.
 * Between endpoints native prefix is linear and capacity concave, so violation peaks at endpoints.
 */
function scan(a,n,callback){
 if(a.length<n)return 0;
 const h=new Uint32Array(N),f=new Uint32Array(n+1);f[0]=N;let mode=0;
 function add(x){let k=h[x]++;f[k]--;f[k+1]++;mode=Math.max(mode,k+1)}
 function remove(x){let k=h[x]--;f[k]--;f[k-1]++;while(mode&&!f[mode])mode--}
 for(let i=0;i<n;i++)add(a[i]);
 const ks=new Uint16Array(N),vs=new Uint32Array(N),grid=new Uint32Array(K.length);
 for(let start=0;;start++){
  let k=0,v=0,len=0,j=0;
  for(let z=mode;z>=0;z--)if(f[z]){let next=k+f[z];while(j<K.length&&K[j]<=next){grid[j]=v+(K[j]-k)*z;j++}k=next;v+=f[z]*z;ks[len]=k-1;vs[len++]=v}
  callback(start,ks,vs,len,grid);
  if(start+n===a.length)break;remove(a[start]);add(a[start+n]);
 }
 return a.length-n+1
}
function experiment(data,gp,donorTexts,selected=geoms){
 const donors=donorTexts.flatMap(d=>{const w=encodeWords(d.text,gp);return geoms.map(g=>({name:d.name+"/"+g,a:stream(w,g)}))});
 const variantsAll=selected.map(g=>variants(data,gp,g)),out=[];
 for(const n of [...new Set(variantsAll.map(v=>v.n))]){
  const vv=variantsAll.filter(v=>v.n===n),c=vv.flatMap(v=>v.candidates),mins=Array(K.length).fill(Infinity);let windows=0;
  // First pass obtains pointwise necessary bounds, allowing exact eliminations without expensive joint checks.
  for(const d of donors)windows+=scan(d.a,n,(_i,_ks,_vs,_len,grid)=>{for(let j=0;j<K.length;j++)if(grid[j]<mins[j])mins[j]=grid[j]});
  let active=[];
  for(const x of c){
   let best=-1,gap=0;
   for(let j=0;j<K.length;j++){let d=mins[j]-x.cap[K[j]-1];if(d>gap){gap=d;best=j}}
   if(best>=0){x.eliminated={k:K[best],gap,nativeMin:mins[best],capacity:x.cap[K[best]-1]};continue}
   x.checkOrder=K.map((k,j)=>({k:k-1,slack:x.cap[k-1]-mins[j],j})).sort((a,b)=>a.slack-b.slack);
   active.push(x)
  }
  for(const d of donors)scan(d.a,n,(i,ks,vs,len,grid)=>{
   outer:for(const x of active){
    if(x.witness)continue;
    for(const z of x.checkOrder)if(grid[z.j]>x.cap[z.k])continue outer;
    for(let j=0;j<len;j++)if(vs[j]>x.cap[ks[j]])continue outer;
    x.passes=1;x.witness={donor:d.name,offset:i}
   }
  });
  for(const v of vv)out.push({geometry:v.geometry,n,windows,K,minima:mins,results:v.candidates.map(({name,passes,witness,eliminated})=>({name,passes,witness,eliminated:eliminated||null}))});
 }
 return out
}
function control(){
 let seed=3301;const rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let t=0;t<100;t++){
  let a=Array.from({length:40},()=>rnd(50)),n=1+rnd(40);
  scan(a,n,(i,ks,vs,len,grid)=>{let h=new Uint32Array(N);for(const v of a.slice(i,i+n))h[v]++;let cp=cum(h.sort().reverse());for(let j=0;j<len;j++)assert.equal(vs[j],cp[ks[j]]);for(let j=0;j<K.length;j++)assert.equal(grid[j],cp[K[j]-1])})
 }
 return 100
}
module.exports={experiment,control,scan,envelope,adversary};
if(require.main===module){const fs=require("node:fs"),{inputs}=require("./lp2_p47_feistel_allsecret_pair_gate_sft.cjs"),read=p=>fs.readFileSync(p,"utf8"),gp=JSON.parse(read("resources/liber-primus/lp2-corpus.json")),data=inputs(gp,read("resources/transcriptions/lp2-image-corrected.txt"),read("resources/control/english_wordfreq_textblob.txt")),names=["shakespeare_first300k.txt","gibran_prophet_58585.txt","emerson_essays_2944.txt"];console.log(JSON.stringify({control:control(),result:experiment(data,gp,names.map(name=>({name,text:read("resources/control/"+name)})),process.argv.length>2?process.argv.slice(2):geoms)},null,2))}
