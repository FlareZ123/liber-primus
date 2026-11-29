"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = p => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const gp = JSON.parse(read("resources/liber-primus/lp2-corpus.json"));
const pages = gp.pages.filter(p => p.page < 56 && p.indices.length).map(p => p.indices);
const N = pages.flat().length;
const orig = pages.reduce((s,p) => s + p.filter((x,i) => i && p[i-1] === x).length, 0);
assert.equal(N,12956); assert.equal(orig,86); assert.equal(pages.length,55);
const tokens = gp.translit.map((s,i) => ({s,i})).sort((a,b) => b.s.length-a.s.length);
/** @param {string} t @returns {number[]} */
function encodeNativeGP(t) {
  const out=[];
  for(const w of t.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){
    for(let i=0;i<w.length;){
      if(w.startsWith("ING",i)){out.push(21);i+=3;}
      else if(w.startsWith("IO",i)){out.push(27);i+=2;}
      else {const a=tokens.find(a=>w.startsWith(a.s,i));assert(a);out.push(a.i);i+=a.s.length;}
    }
  }
  return out;
}
const rows=["CULPE","RZYXW","VTSQO","NMKIH","GFDBA"];
const orders=[[0,1,2,3,4],[1,0,2,3,4],[1,2,0,3,4],[1,2,3,0,4],[1,2,3,4,0],[2,1,3,4,0],[2,3,1,4,0],[2,3,4,1,0]];
/** @param {string} s @param {1|-1} dir @returns {string} */
function crypt(s,dir) {
  return [...s].map((c,i)=>{
    const square=orders[Math.floor(i/5)%8].map(j=>rows[j]);
    const y=square.findIndex(row=>row.includes(c)),x=square[y].indexOf(c);
    return square[(y+dir+5)%5][(x+dir+5)%5];
  }).join("");
}
const p="TRYMACDONALDONTHATMURPHYPROPOSITIONCURLY";
const c="KTQDCTXNFRIXCFLCRKLDTWGQWMRORXWKWNZTSUQP";
assert.equal(crypt(p,1),c);
assert.equal(crypt(c,-1),p);
const repeats="AAAAABBBBBCCCCCDDDDDEEEEE";
assert.equal(crypt(crypt(repeats,1),-1),repeats);
for(let i=1;i<repeats.length;i++) if(i%5) assert.equal(crypt(repeats,1)[i],crypt(repeats,1)[i-1]);
console.log("Gaines figure 149 and repeated-input inverse verified.");
/** @param {number[]} a */
function scan(a){
  const pref=Array.from({length:5},()=>new Uint32Array(a.length+1));
  for(let i=0;i<a.length;i++){
    for(let j=0;j<5;j++)pref[j][i+1]=pref[j][i];
    if(i&&a[i]===a[i-1])pref[i%5][i+1]++;
  }
  let min=Infinity,mins=0,mmax=0,over=0;
  for(let s=0;s+N<=a.length;s++){
    let total=0,k=s;
    for(const page of pages){
      const end=k+page.length;
      let sum=0,max=0;
      for(let j=0;j<5;j++){const v=pref[j][end]-pref[j][k+1];sum+=v;max=Math.max(max,v);}
      total+=sum-max;k=end;
    }
    if(total<min){min=total;mins=s;}
    mmax=Math.max(mmax,total);over+=Number(total<=orig);
  }
  return {length:a.length,windows:a.length-N+1,min,mins,mmax,atOrBelowOriginal:over};
}
const cases=[
 ["gibran_prophet_58585.txt",62492,49537,197,16984,258],
 ["shakespeare_first300k.txt",217106,204151,182,45297,397],
 ["emerson_essays_2944.txt",321327,308372,171,225723,270]
];
for(const [file,length,windows,min,mins,mmax] of cases){
  const result=scan(encodeNativeGP(read("resources/control/"+file)));
  console.log(file,result);
  assert.deepEqual(result,{length,windows,min,mins,mmax,atOrBelowOriginal:0});
}
console.log("All 562060 matched full-book windows excluded in the direct five-rune group model.");
