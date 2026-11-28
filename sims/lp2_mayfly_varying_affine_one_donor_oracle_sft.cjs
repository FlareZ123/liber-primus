'use strict';
// #3544 follow-on: one true known donor, two unknown tracks, arbitrary shared affine state.
// This is an oracle calibration, not an original plaintext search.
function experiment(inputs,opt={}){
 const [gp,native,gib,sh,em]=[JSON.parse(inputs[0]),JSON.parse(inputs[1]),inputs[2],inputs[3],inputs[4]];
 const A=29,L=264,F=176,width=1024,order=4,mod=x=>(x%29+29)%29,assert=(x,m)=>{if(!x)throw Error(m)};
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),rmap=new Map(gp.runes.map((s,i)=>[s,i]));
 function encode(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').replace(/ING/g,'NG').replace(/IO/g,'IA');while(w.length){let t=tok.find(t=>w.startsWith(t.s));assert(t,'unknown '+w);out.push(t.i);w=w.slice(t.s.length);}}return out;}
 function body(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,'donor bounds');return s.slice(i,j);}
 const donors=[encode(body(gib,'Almustafa, the{7} chosen','End of the Project Gutenberg EBook of The Prophet')),encode(sh),encode(body(em,'THERE is one mind','*** END OF THIS PROJECT GUTENBERG EBOOK'))];
 const train=donors.map(d=>d.slice(0,Math.floor(.7*d.length)));
 const pow=[1,29,841,24389,707281,20511149],counts=Array.from({length:4},(_,l)=>new Uint32Array(pow[l+1])),ct5=new Map(),tot=Array.from({length:5},(_,l)=>new Uint32Array(pow[l]));
 for(const d of train)for(let i=0;i<d.length;i++){let code=d[i];for(let l=0;l<=Math.min(i,4);l++){if(l)code+=d[i-l]*pow[l];if(l<4)counts[l][code]++;else ct5.set(code,(ct5.get(code)||0)+1);tot[l][Math.floor(code/A)]++;}}
 const probs=counts.map(a=>new Float64Array(a.length));
 for(let l=0;l<4;l++)for(let h=0;h<pow[l];h++){const p=l===0?14.5:8,den=tot[l][h]+p;for(let z=0;z<A;z++){let code=h*A+z,back=l===0?1/A:probs[l-1][code%pow[l]];probs[l][code]=(counts[l][code]+p*back)/den;}}
 const ll=probs.map(a=>Float64Array.from(a,Math.log)),l5=new Map();
 for(const [code,n] of ct5)l5.set(code,Math.log(n+8*probs[3][code%pow[4]]));const den=Float64Array.from(tot[4],n=>Math.log(n+8)),log8=Math.log(8);
 function logp(h,z,l){let code=h*A+z;if(l<4)return ll[l][code];return(l5.get(code)??(log8+ll[3][code%pow[4]]))-den[h];}
 const inv=Array.from({length:A},(_,a)=>Array.from({length:A},(_,j)=>j).find(j=>mod(a*j)===1)||0);
 const nat=['0_welcome','0_koan_1','0_loss_of_divinity'].map(name=>[...native.sections.find(s=>s.name===name).source_text].filter(x=>rmap.has(x)).map(x=>rmap.get(x)).slice(0,L));
 const lit=donors.map((d,j)=>d.slice(Math.floor(.8*d.length)+j*100,Math.floor(.8*d.length)+j*100+L)),lit2=donors.map((d,j)=>d.slice(Math.floor(.9*d.length)+j*100,Math.floor(.9*d.length)+j*100+L));
 let rng=33011029;function random(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n);}
 function plant(P,shared){const C=[[],[],[]],K=[];for(let t=0;t<L;t++){const a=1+random(28),b=random(29);K.push([a,b]);for(let j=0;j<3;j++)C[j].push(mod(a*P[j][t]+(shared?b:random(29))));}return {C,K};}
 function options(C,P,k){
  const other=[0,1,2].filter(j=>j!==k);
  return Array.from({length:L},(_,t)=>{let q=P[k][t],d=other.map(j=>mod(C[j][t]-C[k][t]));if(d.every(x=>!x))return [[q,q,1]];return Array.from({length:28},(_,i)=>[mod(q+(i+1)*d[0]),mod(q+(i+1)*d[1]),inv[i+1]]);});
 }
 function decode(C,P,k){
  const other=[0,1,2].filter(j=>j!==k),opts=options(C,P,k),cap=pow[4];let beam=[{h:[0,0],s:0,parent:null,p:null}],expanded=0,peak=0,fitBest=null;
  for(let t=0;t<L;t++){
   const l=Math.min(t,order),best=new Map();
   for(const b of beam)for(const p of opts[t]){
    const h0=(b.h[0]*A+p[0])%cap,h1=(b.h[1]*A+p[1])%cap,key=h0*cap+h1,score=b.s+logp(b.h[0],p[0],l)+logp(b.h[1],p[1],l),old=best.get(key);
    expanded++;if(!old||score>old.s)best.set(key,{h:[h0,h1],s:score,p,parent:b});
   }
   beam=[...best.values()].sort((a,b)=>b.s-a.s).slice(0,width);peak=Math.max(peak,best.size);if(t===F-1)fitBest=beam[0];
  }
  // Freeze the best prefix path; score/decode held continuation separately from its fixed history.
  function path(b){let p=[];for(;b.parent;b=b.parent)p.push(b.p);return p.reverse();}
  const whole=path(beam[0]);let heldBeam=[fitBest];for(let t=F;t<L;t++){
   const best=new Map();for(const b of heldBeam)for(const p of opts[t]){const h0=(b.h[0]*A+p[0])%cap,h1=(b.h[1]*A+p[1])%cap,key=h0*cap+h1,s=b.s+logp(b.h[0],p[0],4)+logp(b.h[1],p[1],4),old=best.get(key);if(!old||s>old.s)best.set(key,{h:[h0,h1],s,p,parent:b});}
   heldBeam=[...best.values()].sort((a,b)=>b.s-a.s).slice(0,width);
  }
  const frozen=path(heldBeam[0]),out=Array.from({length:3},(_,j)=>j===k?P[k].slice():frozen.map(p=>p[other.indexOf(j)])),key=frozen.map((p,t)=>[p[2],mod(C[k][t]-p[2]*P[k][t])]);
  for(let j=0;j<3;j++)for(let t=0;t<L;t++)assert(mod(key[t][0]*out[j][t]+key[t][1])===C[j][t],'exact replay');
  const hits=(p,lo,hi)=>other.map((j,v)=>p.slice(lo,hi).filter((x,t)=>x[v]===P[j][t+lo]).length);
  return {knownTrack:k,fullUnfrozenHits:hits(whole,0,L),prefixHits:hits(frozen,0,F),heldHits:hits(frozen,F,L),score:heldBeam[0].s,heldScore:heldBeam[0].s-fitBest.s,expanded,peak,out,key,opts};
 }
 // Exact conditional posterior under the same 5gram model with a genie:
 // reveal all plaintext except one residue class mod5 on both unknown tracks.
 // Each missing-site likelihood affects positions t..t+4 only, so those sites factor exactly.
 function genie(C,P,k,opts){
  const other=[0,1,2].filter(j=>j!==k),res=[];
  function local(p,t,x){let s=0;for(let i=t;i<Math.min(L,t+5);i++){let l=Math.min(i,4),h=0;for(let j=i-l;j<i;j++)h=h*A+(j===t?x:p[j]);s+=logp(h,i===t?x:p[i],l);}return s;}
  for(let r=0;r<5;r++){
   let entropy=0,logMap=0,truthLog=0,sites=0,realRank1=0,within1=0,ambiguous=0,attestedAlternatives=0;
   for(let t=F+r;t<L;t+=5){
    const a=opts[t],scores=a.map(p=>local(P[other[0]],t,p[0])+local(P[other[1]],t,p[1])),max=Math.max(...scores),mass=scores.map(s=>Math.exp(s-max)),z=mass.reduce((s,x)=>s+x,0),pr=mass.map(x=>x/z);
    entropy-=pr.reduce((s,x)=>s+(x?x*Math.log2(x):0),0);logMap+=-Math.log(z);const truth=a.findIndex(p=>p[0]===P[other[0]][t]&&p[1]===P[other[1]][t]);assert(truth>=0,'genie truth missing');
    truthLog+=Math.log(pr[truth]);realRank1+=Math.abs(scores[truth]-max)<1e-12;const near=scores.filter(s=>s>=scores[truth]-1).length;within1+=near-1;ambiguous+=near>1;sites++;
    // Stronger attestation check: every affected complete 5gram occurs in training.
    for(let v=0;v<a.length;v++)if(v!==truth){let ok=true;for(let j=0;j<2&&ok;j++){const p=P[other[j]],x=a[v][j];for(let i=t;i<Math.min(L,t+5);i++){if(i<4)continue;let code=0;for(let h=i-4;h<=i;h++)code=code*A+(h===t?x:p[h]);if(!ct5.has(code)){ok=false;break;}}}if(ok)attestedAlternatives++;}
   }
   res.push({r,sites,conditionalEntropyBits:entropy,logMaxPosterior:logMap,maxPosterior:Math.exp(logMap),trueLogPosterior:truthLog,realRank1,within1,ambiguous,attestedAlternatives});
  }return res;
 }
 const controls=[];
 for(const [i,P] of [nat,lit,lit2].entries())for(const shared of [true,false]){
  const {C,K}=plant(P,shared),k=i;
  if(opt.index!==undefined&&(opt.index!==i||opt.shared!==shared))continue;
  const {opts,...d}=decode(C,P,k);const keyHits=shared?d.key.slice(F).filter((x,t)=>x[0]===K[F+t][0]&&x[1]===K[F+t][1]).length:null;
  controls.push({source:['native','literary80','literary90'][i],shared,...d,heldKeyHits:keyHits,oracle:shared?genie(C,P,k,opts):null});
 }
 return {mode:'one-known-track oracle',seed:33011029,width,training:train.map(x=>x.length),split:[F,L-F],controls,criterion:'all shared controls require >=90% recovery each unknown full/held track before any one-donor original search; exact sparse conditional model is a stronger genie bound; no original scoring'};
}
module.exports={experiment};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),files=['resources/liber-primus/lp2-corpus.json','resources/external/relikd-solved-gp29-native-v1.json','resources/control/gibran_prophet_58585.txt','resources/control/shakespeare_first300k.txt','resources/control/emerson_essays_2944.txt'];console.log(JSON.stringify(experiment(files.map(p=>fs.readFileSync(path.join(root,p),'utf8')),JSON.parse(process.argv[2]||'{}')),null,2));}
