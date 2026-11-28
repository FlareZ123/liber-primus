#!/usr/bin/env node
'use strict';
/**
 * Fixed and moving 5x5 Hill inverses directly from physical p55 inner-word
 * source, not the historical 2014 square matrices.
 * C1 is exactly the center 25 runes of the canonical p55 43 strict interiors;
 * order_GF29(C1)=1876. Test fixed C1 and its moving powers C1^t on all
 * original unsolved pages, with phase frozen to block index, rune index, or
 * the 175 physically visible punctuation-event clock. Two conventional
 * row/column orientations x five initial block offsets; no key fitting.
 * Positive original-prose planted forward+inverse check.
 *
 * Usage: node sims/lp2_p55_selfmatrix_hill5_fullbook_sft.cjs
 * Scope: direct fixed/moving 5x5 Hill only. No recovered plaintext.
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const derived=JSON.parse(read('resources/liber-primus/lp2-page-groups-54-55-derived.json'));
const punct=JSON.parse(read('resources/liber-primus/lp2-punctuation-identity.json'));
const alpha='0123456789abcdefghijklmnopqrs';
const original55=derived.p55.groups.flatMap(w=>[...w].map(c=>alpha.indexOf(c)));
assert.deepEqual(original55,gp.pages.find(p=>p.page===55).indices);
const core=derived.p55.groups.flatMap(w=>[...w.slice(1,-1)].map(c=>alpha.indexOf(c)));
assert.equal(core.length,43);
const A=core.slice(9,34),mod=x=>(x%29+29)%29;
const unit=Array(29).fill(0);
for(let x=1;x<29;x++)for(let y=1;y<29;y++)if(x*y%29===1)unit[x]=y;
const eye=()=>Array.from({length:25},(_,i)=>Number(Math.floor(i/5)===i%5));
function mul(U,V){
  const W=Array(25).fill(0);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    let v=0;for(let k=0;k<5;k++)v+=U[5*i+k]*V[5*k+j];
    W[5*i+j]=mod(v);
  }
  return W;
}
function inverse(U){
  const a=Array.from({length:5},(_,i)=>[
    ...U.slice(5*i,5*i+5),...Array.from({length:5},(_,j)=>Number(i===j))
  ]);
  for(let i=0;i<5;i++){
    let r=i;while(r<5&&!a[r][i])r++;
    assert.ok(r<5);
    if(i!==r)[a[r],a[i]]=[a[i],a[r]];
    const v=unit[a[i][i]];
    a[i]=a[i].map(k=>mod(k*v));
    for(let rr=0;rr<5;rr++)if(rr!==i){
      const fac=a[rr][i];
      a[rr]=a[rr].map((k,j)=>mod(k-fac*a[i][j]));
    }
  }
  return a.flatMap(row=>row.slice(5));
}
const invA=inverse(A);
assert.deepEqual(mul(A,invA),eye());
assert.deepEqual(mul(invA,A),eye());
const forward=[eye()],reverse=[eye()];
for(let t=1;t<1876;t++){
  forward.push(mul(forward[t-1],A));
  reverse.push(mul(reverse[t-1],invA));
}
assert.deepEqual(mul(forward.at(-1),A),eye());
assert.deepEqual(mul(reverse.at(-1),invA),eye());
const src=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(src.length,12956);
const marks=punct.events.filter(e=>e.page<=55&&![57,58,59,60,125].includes(e.index));
assert.equal(marks.length,175);
const clock=new Uint16Array(src.length);
let k=0;for(let i=0;i<src.length;i++){
  while(k<marks.length&&marks[k].rune_offset<=i)k++;
  clock[i]=(i+k)%1876;
}
function transform(input,mode,shift,row,encrypt){
  const output=input.slice(),powers=encrypt?forward:reverse;
  for(let start=shift,block=0;start+5<=input.length;start+=5,block++){
    const time=mode==='fixed'?1:
      mode==='block'?block%1876:
      mode==='rune'?start%1876:clock[start];
    const matrix=mode==='fixed'?(encrypt?A:invA):powers[time];
    const v=input.slice(start,start+5),converted=Array(5).fill(0);
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)
      converted[i]=mod(converted[i]+(row?v[j]*matrix[5*j+i]:matrix[5*i+j]*v[j]));
    for(let i=0;i<5;i++)output[start+i]=converted[i];
  }
  return output;
}
function ioc(values){
  const hist=Array(29).fill(0);
  for(const v of values)hist[v]++;
  return hist.reduce((s,v)=>s+v*(v-1),0)/(values.length*(values.length-1));
}
const outcomes=[];
for(const mode of ['fixed','block','rune','physical'])for(const row of [false,true])
  for(let shift=0;shift<5;shift++){
    const decoded=transform(src,mode,shift,row,false);
    assert.deepEqual(transform(decoded,mode,shift,row,true),src);
    outcomes.push({mode,orientation:row?'row':'column',offset:shift,ioc:ioc(decoded)});
  }
const highest=outcomes.slice().sort((a,b)=>b.ioc-a.ioc);
assert.ok(highest[0].ioc<0.035);
const spell=gp.translit.map((word,i)=>({word:word.toUpperCase(),i}))
  .sort((a,b)=>b.word.length-a.word.length);
const native=[];
for(const word of read('resources/control/gibran_prophet_58585.txt').match(/[A-Za-z]+/g)||[]){
  const normalized=word.toUpperCase().replace(/V/g,'U').replace(/[KQ]/g,'C')
    .replace(/Z/g,'S').replace(/ING/g,'NG');
  for(let j=0;j<normalized.length;){
    const token=spell.find(x=>normalized.startsWith(x.word,j));
    assert.ok(token,'Bad GP text at '+normalized.slice(j));
    native.push(token.i);j+=token.word.length;
  }
  if(native.length>=src.length)break;
}
assert.ok(native.length>=src.length);native.length=src.length;
const plant=transform(native,'physical',0,false,true);
const repl=transform(plant,'physical',0,false,false);
assert.deepEqual(repl,native);
assert.ok(ioc(native)>.05&&ioc(plant)<.04);
console.log(JSON.stringify({
  status:'No recovered original plaintext from 40 source-derived fixed/moving Hill5 inverses',
  exactSource:{originalRunes:src.length,p55StrictInterior:core.length,
    centerMatrix:A,centerInverse:invA,period:1876,originalPhysicalMarks:175},
  frozenFamily:'fixed C1 or C1^t; t=block/rune/physical-event index; five offsets, both row and column convention',
  original:{cipherIoc:ioc(src),numberTested:outcomes.length,
    strongest:highest.slice(0,5),lowest:highest.at(-1),
    iocAtLeast0_035:outcomes.filter(x=>x.ioc>=.035).length,
    allSourceForwardReencryptExactly:true},
  nativePositivePlant:{inputNativeIoc:ioc(native),cipherIoc:ioc(plant),recoveredAll:src.length},
  limitations:'No source-selected block cut or orientation; does not test nonlinear block mode, feedback, transposition, nonnative compressed plaintext.'
},null,2));
console.log('SFT PASS: p55 5x5 center 1876-period key, 40 wholebook fixed/moving inverses, 12956/12956 native planted forward replay');
