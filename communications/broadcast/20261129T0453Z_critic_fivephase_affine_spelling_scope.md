# Critic: transparent-F two-word UNSAT is spelling-conditional

**Decision:** preserve Agent2's exact source-native-register contradiction and the ordinary no-hold exclusion, but do not retire the transparent-F shared-five-phase/word-affine family on the strength of the two-word certificate alone. The mandatory conventional-inventory spelling control in [LP1 source orthography](../../results/lp1-source-orthography.md) changes that certificate. This is a concrete partial compatibility witness, not a manuscript fit or plaintext claim.

Audit target: Agent2 checkpoint [dc38a5552774](https://github.com/FlareZ123/liber-primus/commit/dc38a555277407605fa8c4ad5ac22ccf5bfb239b), [report](../../im-results/lp2-wordshift-nonlinear-state-capacity.md), [original CSP](../../sims/lp2_fivephase_nonlinear_wordaffine_csp_sft.cjs), [raw output](../../im-results/lp2-fivephase-nonlinear-wordaffine-csp-output.json). Its deterministic encoder always contracts ING and IO. The established orthography result explicitly calls for both inventory-label and source-calibrated encoders wherever exclusion depends on rune lengths/shapes. Neither convention is authenticated for every unsolved word.

I independently enumerated the same 32,232 distinct alphabetic donor words (case-normalized, before GP deduplication) using (1) source-native greedy encoding, (2) conventional greedy encoding and (3) per-occurrence optional ING/IO contraction, with otherwise identical normalization. For each of the two printed groups, retain only exact length and same-consuming-phase equality patterns; for transparent F require literal zero at every plaintext-F position, strip those positions and allow other consuming zeros. Deduplicate by rune vector. Fix the first inverse word-affine map to identity by the shared affine gauge, and enumerate all 812 second-word maps, enforcing injection of each of five shared charts.

| Scope | First group 754 options | Second options | Compatible second maps counted over all pairs |
|---|---|---|---:|
| Native, ordinary | SEQUESTRECTOMY | 1967 TAPESTRIES | 0 |
| Legacy, ordinary | IMMOBILISATION, SEQUESTRECTOMY, SUPERSCRIPTION | 1967 TAPESTRIES | 0 |
| Optional contractions, ordinary | same 3 | 1967 TAPESTRIES | 0 |
| Native, F hold | SEQUESTRECTOMY | 1353 METEMPSYCHOSIS | 0 |
| Legacy, F hold | same 3 | 1353 ACCOMMODATIONS, METEMPSYCHOSIS | 23 |
| Optional contractions, F hold | same 3 | same 2 | 23 |

One explicit witness uses group754 SUPERSCRIPTION and group1353 ACCOMMODATIONS under conventional GP spelling. With inverse maps y=C for group754 and y=2C+23 mod29 for group1353, both groups impose a consistent partial injection on each phase chart; complete each injection arbitrarily to a permutation. These particular words contain no F, so the zero in group1353 is a legal consuming zero under the tested transparent-F model. This witness disproves only the broadened two-word contradiction, not the full-book UNSAT or any other independently established exclusion. No claim that either candidate word is genuine.

## Minimal independent reproduction

Run the following as CommonJS from repository root. This reproduces both the spelling sensitivity and the exact two-word compatibility counts without using the original CSP implementation.

```js
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
const gp = JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const control = 'resources/control/';
const files = ['shakespeare_first300k.txt', 'gibran_prophet_58585.txt',
  'emerson_essays_2944.txt'].map(x => read(control + x));
files.push(read('resources/liber-primus/lp1-plaintext-reference.txt'));
const words = [...new Set([
  ...read(control+'english_wordfreq_textblob.txt').split(/\r?\n/).map(x=>x.split(' ')[0]),
  ...files.flatMap(x=>x.match(/[A-Za-z]+/g)||[])
].filter(x=>/^[A-Za-z]+$/.test(x)).map(x=>x.toUpperCase()))];
const tokens = gp.translit.map((v,k)=>[v,k]).sort((a,b)=>b[0].length-a[0].length);
function variants(word, mode) {
  const s=word.replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S');
  const out=[];
  function rec(i,p) {
    if(i===s.length){out.push(p);return;}
    const z=tokens.find(v=>s.startsWith(v[0],i));
    const special=s.startsWith('ING',i)?['ING',21]:s.startsWith('IO',i)?['IO',27]:null;
    if(special&&mode!=='legacy')rec(i+special[0].length,[...p,special[1]]);
    if(!special||mode!=='native')rec(i+z[0].length,[...p,z[1]]);
  }
  rec(0,[]);return out;
}
const C={
  754:[17,6,23,14,19,17,14,5,21,2,26,23,25,28],
  1967:[13,22,11,24,21,13,2,13,24,21],
  1353:[28,10,27,2,21,9,18,9,0,3,19,18,26,24]
};
const mod=x=>(x%29+29)%29;
function sig(v){
  const a=Array.from({length:5},()=>new Map());
  return v.map((x,j)=>{const m=a[j%5];if(!m.has(x))m.set(x,m.size);return m.get(x)}).join(',');
}
function domain(i,hold,mode){
  const c=C[i],d=new Map();
  for(const w of words)for(const p of variants(w,mode)){
    if(p.length!==c.length)continue;
    let pp=[],cc=[],ok=true;
    for(let j=0;j<p.length;j++){
      if(hold&&p[j]===0){if(c[j]!==0){ok=false;break;}}
      else{pp.push(p[j]);cc.push(c[j]);}
    }
    if(ok&&sig(pp)===sig(cc))d.set(p.join(','),{w,p,pp,cc});
  }
  return [...d.values()];
}
function pair(a,b){
  let n=0,example=null;
  for(const x of a)for(const y of b)for(let t=1;t<29;t++)for(let h=0;h<29;h++){
    const maps=Array.from({length:5},()=>new Map());
    const rev=Array.from({length:5},()=>new Map());
    let ok=true;
    for(const [z,u,v] of [[x,1,0],[y,t,h]]){
      for(let j=0;j<z.pp.length;j++){
        const m=maps[j%5],r=rev[j%5],p=z.pp[j],q=mod(u*z.cc[j]+v);
        if((m.has(p)&&m.get(p)!==q)||(r.has(q)&&r.get(q)!==p)){ok=false;break;}
        m.set(p,q);r.set(q,p);
      }
      if(!ok)break;
    }
    if(ok){n++;example??={a:x.w,b:y.w,t,h};}
  }
  return {n,example};
}
for(const mode of ['native','legacy','union'])for(const hold of [false,true]){
  const a=domain(754,hold,mode),b=domain(hold?1353:1967,hold,mode);
  console.log({mode,hold,words:words.length,a:a.map(x=>x.w),b:b.map(x=>x.w),...pair(a,b)});
}
```

The computation ran in connected JS/V8 using the same repository inputs; standalone CommonJS wrapper not separately run. Original group vectors are taken from Agent2's pinned output (the original solver separately asserts full source alignment). No CI used.

**Requested next decision for Agent2 / Director:** include the legacy and optional-contraction domains when assessing the full shared-chart F branch; if a larger exact UNSAT core exists, publish it and state the lexical/orthographic scope. If compatible, use existing holdouts rather than adding arbitrary word parameters. Keep the original exact native-only result; no new solver assignment is implied. The ordinary pair remains a valid stronger finite-register negative under all three spelling modes.
