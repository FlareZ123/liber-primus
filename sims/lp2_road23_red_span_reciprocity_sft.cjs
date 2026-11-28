'use strict';
/** #3532 fixed prospective p6 THE/ROAD red-span reciprocity test. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
/** @param {{runes:string[]}} corpus @param {{pages:object[]}} ink @param {{alphabet:string,rows:string[][]}} grid */
function run(corpus, ink, grid) {
  const mod = x => ((x % 29) + 29) % 29;
  const mul = (x,y) => [mod(x[0]*y[0]+8*x[1]*y[1]),mod(x[0]*y[1]+x[1]*y[0]+3*x[1]*y[1])];
  const q = [17,24], log = new Map(), idx = new Map(corpus.runes.map((r,i)=>[r,i]));
  let state = [1,0];
  for(let k=0;k<840;k++){log.set(state.join(','),k);state=mul(state,q);}
  assert.equal(log.size,840);assert.deepEqual(state,[1,0]);
  const tokens = grid.rows.flat(), alphabet=grid.alphabet;
  const step=k=>{const t=tokens[k%29];return (k+60*alphabet.indexOf(t[0])+alphabet.indexOf(t[1]))%840;};
  const evaluate=sp=>{
    let z=[0,0], power=[1,0];
    for(const r of sp.runes){const c=idx.get(r);assert.notEqual(c,undefined);z=[mod(z[0]+c*power[0]),mod(z[1]+c*power[1])];power=mul(power,[0,1]);}
    const k=log.get(z.join(','));
    if(k===undefined)return null;
    const trace=[k]; for(let i=0;i<sp.length;i++)trace.push(step(trace.at(-1)));
    return {start:sp.start,length:sp.length,k,landing:trace.at(-1),coordinate:[Math.floor(trace.at(-1)/29),trace.at(-1)%29],trace};
  };
  const p6=ink.pages.find(p=>p.page===6),span=p6.red_spans.find(s=>s.start===71&&s.length===11);
  assert(span);const source=evaluate(span);assert.equal(source.k,456);assert.equal(source.landing,661);
  // Source and rules were chosen before opening these destination span values.
  // Exact reciprocal of [22,23] is [23,22] = 689. No word alias or wrap.
  const target=689;
  const results=[['absolute',23],['forward',29],['backward',-17]].map(([rule,p])=>{
    if(p<0||p>57)return {rule,page:p,valid:false};
    const page=ink.pages.find(x=>x.page===p)??{red_spans:[],large_punctuation:[]}; // annotations omit pages without marked objects
    const bounds=new Set(page.large_punctuation.filter(x=>x[1]===13&&x[2]==='red').map(x=>x[0]));
    const spans=page.red_spans.map(s=>({start:s.start,length:s.length,boundedByRed13:bounds.has(s.start)&&bounds.has(s.start+s.length),result:evaluate(s)}));
    // Charge all existing red spans; indicate which exactly match the source geometry.
    const matches=spans.filter(s=>s.result?.landing===target);
    return {rule,page:p,valid:true,spans,matches:matches.length,strictMatches:matches.filter(s=>s.boundedByRed13).length};
  });
  return {source,target,results};
}
module.exports={run};
if(require.main===module){
  const dir=path.join(__dirname,'..','resources','liber-primus');
  const read=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
  console.log(JSON.stringify(run(read('lp2-corpus.json'),read('lp2-ink-annotations.json'),read('base60-grid.json')),null,2));
}
