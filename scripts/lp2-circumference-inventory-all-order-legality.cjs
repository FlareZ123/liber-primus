"use strict";
function scan(c){
 const C=c.pages[0].indices.slice(13).concat(c.pages[1].indices,c.pages[2].indices);
 const inventory=[0,10,4,0,1,19,0,18,4,18,9,0,18], values=[...new Set(inventory)].sort((a,b)=>a-b), counts=values.map(v=>inventory.filter(x=>x===v).length), q=13,full=(1<<q)-1, key=new Int8Array(q), blocked=new Int32Array(29), survival=new Int32Array(C.length+1);
 let tested=0,examples=[],max=0;
 function visit(d){
   if(d===q){
     tested++;let state=1,i=0;
     for(;i<C.length;i++){const x=C[i],t=state&~blocked[x];state=((t<<1)|(t>>12))&full|(x===0?state:0);if(!state)break}
     survival[i]++;if(i>max){max=i;examples=[]}if(i===max&&examples.length<5)examples.push(Array.from(key));return;
   }
   for(let k=0;k<values.length;k++){if(!counts[k])continue;const v=values[k];counts[k]--;key[d]=v;blocked[v]|=1<<d;visit(d+1);blocked[v]^=1<<d;counts[k]++}
 }
 visit(0);
 if(tested!==21621600)throw Error("enumeration count");
 const at=n=>survival.subarray(n).reduce((a,b)=>a+b,0);
 return {tested,checkpoints:[160,249,515,716].map(n=>({n,surviving:at(n)})),max,examples,deathHistogram:Array.from(survival)};
}
console.log(JSON.stringify(scan(JSON.parse(require("node:fs").readFileSync("resources/liber-primus/lp2-corpus.json","utf8"))),null,2));
