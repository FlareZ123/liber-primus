"use strict";
const fs=require("node:fs"),path=require("node:path");
function experiment(texts){
 const [gp,native,gib,sh,em,...historic]=[JSON.parse(texts[0]),JSON.parse(texts[1]),...texts.slice(2)];
 const N=264,FIT=176,mod=x=>(x%29+29)%29,inv=Array.from({length:29},(_,a)=>Array.from({length:29},(_,b)=>b).find(b=>mod(a*b)===1)||0);
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),rmap=new Map(gp.runes.map((s,i)=>[s,i]));
 function encode(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");while(w.length){const t=tok.find(t=>w.startsWith(t.s));if(!t)throw Error("unknown "+w);out.push(t.i);w=w.slice(t.s.length)}}return Uint8Array.from(out)}
 function body(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<=i)throw Error("donor bounds");return s.slice(i,j)}
 const records=native.sections.map(s=>({name:s.name,d:Uint8Array.from([...s.source_text].filter(x=>rmap.has(x)).map(x=>rmap.get(x)))}));
 records.push({name:"Gibran",d:encode(body(gib,"Almustafa, the{7} chosen","End of the Project Gutenberg EBook of The Prophet"))},{name:"Shakespeare",d:encode(sh)},{name:"Emerson",d:encode(body(em,"THERE is one mind","*** END OF THIS PROJECT GUTENBERG EBOOK"))});
 ["BookLawI","BookLawII","BookLawIII","SelfReliance","BlakeMarriage"].forEach((name,i)=>records.push({name,d:encode(historic[i])}));
 let total=0,len=0;for(const s of records){s.base=len;len+=s.d.length;s.windows=Math.max(0,s.d.length-N+1);total+=s.windows}
 const tape=new Uint8Array(len),starts=new Uint32Array(total),record=new Uint8Array(total);let z=0;
 for(let i=0;i<records.length;i++){const s=records[i];tape.set(s.d,s.base);for(let j=0;j<s.windows;j++){starts[z]=s.base+j;record[z++]=i}}
 function loc(i){return {record:records[record[i]].name,offset:starts[i]-records[record[i]].base}}

 const train=["Gibran","Shakespeare","Emerson"].map(name=>{const d=records.find(s=>s.name===name).d;return d.slice(0,Math.floor(.7*d.length))});
  const A=29,pow=[1,29,841,24389,707281,20511149],counts=Array.from({length:4},(_,l)=>new Uint32Array(pow[l+1])),ct5=new Map(),tot=Array.from({length:5},(_,l)=>new Uint32Array(pow[l]));
 for(const d of train)for(let i=0;i<d.length;i++){let code=d[i];for(let l=0;l<=Math.min(i,4);l++){if(l)code+=d[i-l]*pow[l];if(l<4)counts[l][code]++;else ct5.set(code,(ct5.get(code)||0)+1);tot[l][Math.floor(code/A)]++}}
 const probs=counts.map(a=>new Float64Array(a.length));
 for(let l=0;l<4;l++)for(let h=0;h<pow[l];h++){const p=l===0?14.5:8,den=tot[l][h]+p;for(let z=0;z<A;z++){const code=h*A+z,back=l===0?1/A:probs[l-1][code%pow[l]];probs[l][code]=(counts[l][code]+p*back)/den}}
 const ll=probs.map(a=>Float64Array.from(a,Math.log));const l5=new Map();for(const [code,n] of ct5)l5.set(code,Math.log(n+8*probs[3][code%pow[4]]));const logDen=Float64Array.from(tot[4],n=>Math.log(n+8)),log8=Math.log(8);
 function logp(h,z,l){const code=h*A+z;if(l<4)return ll[l][code];return (l5.get(code)??(log8+ll[3][code%pow[4]]))-logDen[h]}

 function decode(C,known,truth,width=1024){
 const [i,j,k]=[known,...[0,1,2].filter(x=>x!==known)];let beam=[{h0:0,h1:0,s:0,parent:null}],peak=0;
 for(let t=0;t<N;t++){
  const x=truth[t],a=C[i][t],b=C[j][t],c=C[k][t],pairs=[];
  if(a===b&&b===c)pairs.push([x,x]);else if(a===b){for(let z=0;z<29;z++)if(z!==x)pairs.push([x,z])}else{const ratio=mod((c-a)*inv[mod(b-a)]);for(let y=0;y<29;y++)if(y!==x)pairs.push([y,mod(x+ratio*(y-x))]);}
  const l=Math.min(t,4),cap=pow[4],best=new Map();
  for(const q of beam)for(const [y,z] of pairs){const h0=(q.h0*29+y)%cap,h1=(q.h1*29+z)%cap,key=h0*cap+h1,s=q.s+logp(q.h0,y,l)+logp(q.h1,z,l),old=best.get(key);if(!old||s>old.s)best.set(key,{h0,h1,s,parent:q,y,z});}
  beam=[...best.values()].sort((a,b)=>b.s-a.s).slice(0,width);peak=Math.max(peak,best.size);
 }
 const P=[[],[],[]],top=beam[0];P[i]=truth.slice();for(let q=top;q.parent;q=q.parent){P[j].push(q.y);P[k].push(q.z)}P[j].reverse();P[k].reverse();
 const K=P[0].map((_,t)=>{let a=1,b=mod(C[0][t]-P[0][t]);for(let j=1;j<3;j++)if(P[j][t]!==P[0][t]){a=mod((C[j][t]-C[0][t])*inv[mod(P[j][t]-P[0][t])]);b=mod(C[0][t]-a*P[0][t]);break}if(!a||P.some((p,j)=>mod(a*p[t]+b)!==C[j][t]))throw Error("replay");return [a,b]});
 return {P,K,score:top.s,peak};
 }
 let rng=573301;function random(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n)}
 function control(name,locations,known,shared){const P=locations.map(([name,offset])=>Array.from(records.find(r=>r.name===name).d.slice(offset,offset+N)));if(P.some(p=>p.length!==N))throw Error("control length");const C=[[],[],[]];for(let t=0;t<N;t++){const a=1+random(28),b=random(29);for(let j=0;j<3;j++)C[j].push(mod(a*P[j][t]+(shared?b:random(29))))}const out=decode(C,known,P[known]);return {name,known,shared,locations,...out,hits:out.P.map((p,j)=>p.filter((x,t)=>x===P[j][t]).length),heldHits:out.P.map((p,j)=>p.slice(FIT).filter((x,t)=>x===P[j][t+FIT]).length)};}
 const controls=[
 control("native",[["0_welcome",10],["0_koan_1",15],["0_loss_of_divinity",20]],0,true),
 control("literary",[["Gibran",42001],["Shakespeare",190001],["Emerson",270001]],1,true),
 control("historical",[["BookLawI",330],["BookLawIII",1301],["BlakeMarriage",2301]],2,true),
 control("fresh literary",[["Gibran",43101],["Shakespeare",200331],["Emerson",290331]],0,true),
 control("independent",[["Gibran",42001],["Shakespeare",190001],["Emerson",270001]],1,false)];
 const gate=controls.slice(0,4).every(c=>c.hits.every(x=>x>=.9*N)&&c.heldHits.every(x=>x>=.9*(N-FIT)));
 return {scope:"known true single passage oracle, shared arbitrarily changing affine key, two latent GP native tracks, fivegram beam width1024, original not opened",controls,gate};
}

const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/cicada2014-self-reliance-2014-bookcode-witness.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
