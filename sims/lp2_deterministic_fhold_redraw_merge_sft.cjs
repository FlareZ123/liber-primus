'use strict';
/** Director #3563: exact deterministic one-redraw F-hold ambiguity. */
const fs=require('node:fs');
const path=require('node:path');
function study(corpus){
 const c=JSON.parse(corpus),mod=x=>((x%29)+29)%29;
 /** @param {number} p @param {number} prev @param {number[]} key @param {number} j @param {boolean} redraw */
 function emit(p,prev,key,j,redraw){
  if(p===0)return {c:0,j};const a=key[j%key.length],nom=mod(p+a);
  if(nom===prev&&redraw)return {c:mod(p+key[(j+1)%key.length]),j:j+2};
  return {c:nom,j:j+1};
 }
 function enc(pair,b,key,policy){let j=0;const out=[];for(let i=0;i<pair.length;i++){const q=emit(pair[i],b,key,j,policy(i,j,b));out.push(q.c);b=q.c;j=q.j;}return {out,j,b};}
 let checks=0,keep=0,redraw=0;const witnesses=[];
 for(let a=1;a<29;a++)for(let d=0;d<29;d++)if(d!==a)for(let b=1;b<29;b++)for(const choice of [false,true]){
  const p=[0,mod(-a)],q=choice?[mod(-a),mod(-a)]:[mod(-a),0];
  const key=[a,d,7],policy=(i,j,prev)=>i===1&&j===0&&prev===0&&choice;
  const x=enc(p,b,key,policy),y=enc(q,b,key,policy);
  if(JSON.stringify(x)!==JSON.stringify(y)||p.join()===q.join())throw Error("merge failure");
  checks++;if(choice)redraw++;else keep++;
  if(a===2&&d===11&&b===4)witnesses.push({a,d,b,choice,p,q,observed:x});
 }
 // For an arbitrary fixed current key a and predecessor b, a redraw can be a
 // bijection of the 28 consuming inputs iff the output is unchanged or equals
 // the previously missing a. The F hold is still ambiguous in general.
 let consumingChecks=0,nontrivialBijections=0,fullBijections=0;
 for(let a=0;a<29;a++)for(let d=0;d<29;d++)for(let b=0;b<29;b++){
  const key=[a,d],out=Array.from({length:28},(_,i)=>emit(i+1,b,key,0,true).c),bij=new Set(out).size===28;
  const expected=b===a||d===a||mod(b+d-a)===a;
  if(bij!==expected)throw Error("consuming criterion");
  if(bij&&b!==a&&d!==a)nontrivialBijections++;
  const full=new Set([0,...out]).size===29;
  const expectedFull=a===0&&(b===0||d===0)||a!==0&&b===0&&d===mod(2*a);
  if(full!==expectedFull)throw Error("full criterion");
  if(full)fullBijections++;
  consumingChecks++;
 }
 // The unique minimal full GP29 local repair if 0 is reserved for F:
 // replace only the duplicate consuming zero by the missing label a.
 function reserve(p,a){if(p===0)return 0;const z=mod(p+a);return z===0?a:z;}
 function inverse(z,a){if(z===0)return 0;return z===a?mod(-a):mod(z-a);}
 let localRoundTrips=0;
 for(let a=0;a<29;a++){if(new Set(Array.from({length:29},(_,p)=>reserve(p,a))).size!==29)throw Error("reserve map");
  for(let p=0;p<29;p++){if(inverse(reserve(p,a),a)!==p)throw Error("inverse");localRoundTrips++;}}
 const tok=c.translit.map((x,i)=>[x,i]).sort((a,b)=>b[0].length-a[0].length);
 function gp(s){const p=[];for(const w of s.toUpperCase().replaceAll("V","U").replaceAll("K","C").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){const a=tok.find(([x])=>w.startsWith(x,i));if(a){p.push(a[1]);i+=a[0].length;}else i++;}}return p;}
 const plain=gp("AN END WITHIN THE DEEP WEB THERE EXISTS A PAGE THAT HASHES TO IT IS THE DUTY OF EUERY PILGRIM TO SEEC OUT THIS PAGE"),primes=[];
 for(let n=2;primes.length<85;n++){let ok=true;for(let j=2;j*j<=n;j++)if(n%j===0){ok=false;break;}if(ok)primes.push((n-1)%29);}
 let j=0,holds=[],consumingZero=[],repaired=[];
 const authentic=plain.map((p,i)=>{if(!p){holds.push(i);repaired.push(0);return 0;}const a=primes[j++],z=mod(p+a);if(!z)consumingZero.push(i);repaired.push(reserve(p,a));return z;});
 if(plain.length!==85||authentic.join()!==c.pages[56].indices.join())throw Error("p56 replay");
 const changed=authentic.flatMap((z,i)=>z!==repaired[i]?[i]:[]);
 if(changed.join()!==consumingZero.join())throw Error("reserve changes");
 return {mergeChecks:checks,keep,redraw,witnesses,consumingChecks,nontrivialBijections,fullBijections,localRoundTrips,p56:{replay:85,holds,consumingZero,changed,consumed:j}};
}
console.log(JSON.stringify(study(fs.readFileSync(path.resolve(__dirname,'..','resources/liber-primus/lp2-corpus.json'),'utf8')),null,2));
