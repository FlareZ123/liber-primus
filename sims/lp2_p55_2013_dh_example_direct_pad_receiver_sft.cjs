#!/usr/bin/env node
"use strict";
/*
 * Narrow source-motivated direct consumer test of the 2013 published worked
 * DH exchange (p,g,A,B,K)=(23,5,8,19,2), with mathematically implied
 * minimal exponents (a,b)=(6,15). Old Cicada protocol is a pedagogical
 * worked example, NOT a recovered live DH session.
 *
 * LP2 physical p55 has exactly 75 runes after one p54->p55 carry,
 * and 43 strict printed-word interiors. Evaluate both obvious sequences
 * as fixed GP29 additive pads with NO phase/ordering/key fitting:
 * five public/written example values; seven including implied exponents.
 * Both +/- directions. Use solved p57 native GP29 as a positive reference
 * and a planted fixed-key forward+inverse correctness control.
 *
 * Usage: node sims/lp2_p55_2013_dh_example_direct_pad_receiver_sft.cjs
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const raw=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json'));
const a='0123456789abcdefghijklmnopqrs';
const original=gp.pages.find(p=>p.page===55).indices;
assert.equal(original.length,76);
assert.deepEqual(raw.p55.groups.flatMap(w=>[...w].map(c=>a.indexOf(c))),original);
const body=original.slice(1);
const strict=raw.p55.groups.flatMap(w=>[...w.slice(1,-1)].map(c=>a.indexOf(c)));
assert.deepEqual([body.length,strict.length],[75,43]);
const dh={p:23,g:5,A:8,B:19,K:2,a:6,b:15};
const pow=(b,e,p)=>{let r=1;for(;e>0;e=Math.floor(e/2)){
  if(e%2)r=r*b%p;b=b*b%p;}return r;};
assert.equal(pow(5,6,23),8);assert.equal(pow(5,15,23),19);
assert.equal(pow(19,6,23),2);assert.equal(pow(8,15,23),2);
const five=[dh.p,dh.g,dh.A,dh.B,dh.K];
const seven=[...five,dh.a,dh.b];
const mod=n=>(n%29+29)%29;
const ioc=v=>{const hist=Array(29).fill(0);for(const x of v)hist[x]++;
  return hist.reduce((s,k)=>s+k*(k-1),0)/(v.length*(v.length-1));
};
const readouts=[];
for(const [label,key]of [['writtenFive',five],['includingExponentsSeven',seven]])
for(const [sourceLabel,source]of [['body75',body],['strict43',strict]])
for(const sign of [-1,1]){
  const decoded=source.map((c,i)=>mod(c+sign*key[i%key.length]));
  assert.deepEqual(decoded.map((p,i)=>mod(p-sign*key[i%key.length])),source);
  readouts.push({label,sourceLabel,sign,
    originalIoc:ioc(source),decodedIoc:ioc(decoded),
    decodedGP29:decoded.map(i=>gp.translit[i]).join('')});
}
const reference=gp.pages.find(p=>p.page===57).indices;
const controls={knownNativeP57First75Ioc:ioc(reference.slice(0,75)),
  knownNativeP57First43Ioc:ioc(reference.slice(0,43))};
assert.ok(readouts.every(o=>o.decodedIoc<0.041));
assert.ok(controls.knownNativeP57First75Ioc>0.055&&controls.knownNativeP57First43Ioc>0.055);
const plant=reference.slice(0,75);
const plantCipher=plant.map((v,i)=>mod(v+five[i%five.length]));
assert.deepEqual(plantCipher.map((v,i)=>mod(v-five[i%five.length])),plant);
console.log(JSON.stringify({
 status:'No p55 unknown plaintext from exact historical DH worked-example cyclic GP29 pad; no role/phase tuning',
 source2013:'https://gist.github.com/navinpai/7837596',
 source2013Values:dh,
 originalReadouts:readouts,
 nativeReference:controls,
 native75PlantReproduced:true,
 limitations:'Rejects only additive +/- direct cyclic pad using 5 printed or 7 derived original worked-example numbers; not group DH, matrix cipher or key-derivation schemes'
},null,2));
console.log('SFT PASS: 8 original unmodified p55 receivers; complete source DH recomputation and native replay');
