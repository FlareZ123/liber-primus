"use strict";
// Arbitrary secret zero predictor plus independent nonzero GP29 multipliers.
// All donor starts, exact necessary AND sufficient mask feasibility.
const fs=require("node:fs"), path=require("node:path");
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
const raw=paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"));
function run(raw){
 const corpus=JSON.parse(raw[0]), mod=x=>(x%29+29)%29;
 const alphabet=corpus.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 /** @param {string} t */
 function native(t){
  const a=/\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*/i.exec(t),b=/\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*/i.exec(t);
  const p=[];
  for(const w0 of t.slice(a?a.index+a[0].length:0,b?b.index:t.length).toUpperCase().match(/[A-Z]+/g)||[]){
   const w=w0.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
   for(let k=0;k<w.length;){
    const v=w.startsWith("ING",k)?{t:"ING",i:21}:w.startsWith("IO",k)?{t:"IO",i:27}:alphabet.find(x=>w.startsWith(x.t,k));
    if(!v)throw Error(w);p.push(v.i);k+=v.t.length;
   }
  }return Uint8Array.from(p);
 }
 const pages=corpus.pages.filter(p=>p.page<56&&p.indices.length).map(p=>({page:p.page,c:p.indices}));
 if(pages.length!==55||pages.reduce((n,p)=>n+p.c.length,0)!==12956)throw Error("geometry");
 const refs=raw.slice(1).map(native), ends=[2,7,14,22,26,32,39,53,55];
 /** @param {{page:number,c:number[]}[]} pages @param {number} lag */
 function scope(pages,lag){
  let offset=0;const yes=[],no=[];
  for(const {c} of pages){
   for(let i=lag;i<c.length;i++)(c[i]===c[i-1]?yes:no).push(offset+i);
   offset+=c.length;
  }return {yes,no,length:offset,lag};
 }
 const full=(1<<29)-1, forced=new Int8Array(29), denied=new Int32Array(29);
 /** @param {Uint8Array} P @param {number} start @param {{yes:number[],no:number[],lag:number}} s */
 function fit(P,start,s){
  forced.fill(-1);denied.fill(0);
  for(const i of s.yes){
   const x=P[start+i-s.lag],y=P[start+i];
   if(forced[x]>=0&&forced[x]!==y)return 1;
   forced[x]=y;
  }
  for(const i of s.no){
   const x=P[start+i-s.lag],y=P[start+i];
   if(forced[x]===y)return 2;
   const d=denied[x]|(1<<y);
   if(d===full)return 3;
   denied[x]=d;
  }return 0;
 }
 /** @param {Uint8Array} P @param {number} length @param {{offset:number,s:ReturnType<typeof scope>}[]} tables */
 function scan(P,length,tables){
  const starts=Math.max(0,P.length-length+1),fail=[0,0,0,0];let first=null;
  // Test higher-density equality scopes first; no change to the candidate set.
  tables=tables.slice().sort((a,b)=>b.s.yes.length-a.s.yes.length);
  for(let k=0;k<starts;k++){
   let reason=0;
   for(const {offset,s} of tables){reason=fit(P,k+offset,s);if(reason)break}
   fail[reason]++;if(!reason&&first===null)first=k;
  }
  return {starts,survivors:fail[0],first,forcedConflict:fail[1],forbiddenForced:fail[2],exhaustedRow:fail[3]};
 }
 /** @param {{page:number,c:number[]}[]} pp @param {number} lag @param {"shared"|"private"} type */
 function tables(pp,lag,type){
  if(type==="shared")return [{offset:0,s:scope(pp,lag)}];
  let offset=0;return pp.map(p=>{const x={offset,s:scope([p],lag)};offset+=p.c.length;return x});
 }
 const results=[], controls=[], witnesses=[];
 for(const lag of [1,6]){
  let start=0;const chapters=ends.map(end=>{const pp=pages.filter(p=>p.page>=start&&p.page<=end);const id=`p${start}-${end}`;start=end+1;return {id,pp}});
  for(const {id,pp} of [{id:"all",pp:pages},...chapters]){
   const s=scope(pp,lag);
   for(const type of ["shared","private"]){
    const tab=tables(pp,lag,type);
    const rows=refs.map(P=>scan(P,s.length,tab));
    results.push({lag,id,type,length:s.length,positives:s.yes.length,negatives:s.no.length,refs:rows});
    if(type==="shared"&&(id==="p0-2"||id==="p54-55")){
     for(let j=0;j<refs.length;j++){
      const off=rows[j].first;if(off===null)continue;
      const P=refs[j].slice(off,off+s.length), C=pp.flatMap(p=>p.c);
      if(fit(P,0,s))throw Error("witness mask");
      const f=Array.from(forced,(x,i)=>{if(x>=0)return x;for(let y=0;y<29;y++)if(!(denied[i]&(1<<y)))return y;throw Error("missing row")});
      const k=Array(s.length).fill(null), replay=[], decoded=[];
      let offset=0;
      for(const p of pp){
       for(let i=0;i<p.c.length;i++){
        const z=offset+i;
        if(i<lag){replay.push(C[z]);decoded.push(P[z]);continue}
        const d=mod(P[z]-f[P[z-lag]]), D=mod(C[z]-C[z-1]);
        let key=1;while(key<=28&&mod(key*d)!==D)key++;
        if(key>28)throw Error("no multiplier");k[z]=key;
        replay.push(mod(replay[z-1]+key*d));
        let v=1;while(mod(key*v)!==1)v++;
        decoded.push(mod(f[decoded[z-lag]]+v*(C[z]-C[z-1])));
        if(replay[z]!==C[z]||decoded[z]!==P[z])throw Error("original witness");
       }offset+=p.c.length;
      }
      witnesses.push({lag,id,source:j,offset:off,predictor:f,multipliers:k,plaintext:Array.from(P),ciphertextReplayed:replay.length,plaintextRecovered:decoded.length});
     }
    }
   }
  }
  // Construct independently keyed page-private predictors and multipliers.
  let seed=0x1a2b3301+lag;
  const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const P=refs[0].slice(1234,1234+12956),plant=[];let o=0;
  for(const p of pages){
   const f=Array.from({length:29},()=>rnd(29)),c=[],decoded=[],keys=[];
   for(let i=0;i<p.c.length;i++){
    const y=P[o+i],k=1+rnd(28);keys.push(k);
    c.push(i<lag?rnd(29):mod(c[i-1]+k*(y-f[P[o+i-lag]])));
    if(i<lag)decoded.push(y);
    else{
     let v=1;while(mod(k*v)!==1)v++;
     decoded.push(mod(f[decoded[i-lag]]+v*(c[i]-c[i-1])));
    }
    if(decoded[i]!==y)throw Error("inverse");
   }
   plant.push({page:p.page,c});o+=c.length;
  }
  const tab=tables(plant,lag,"private");if(tab.some(({offset,s})=>fit(P,offset,s)))throw Error("positive mask");
  controls.push({lag,exactRecovered:o,positiveMask:true});
 }
 return {referenceLengths:refs.map(p=>p.length),results,controls,witnesses};
}
console.log(JSON.stringify(run(raw),null,2));
