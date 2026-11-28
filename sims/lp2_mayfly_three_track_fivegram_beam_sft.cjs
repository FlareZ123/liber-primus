"use strict";
function experiment(inputs,width=1024){
 const [gp,native,gib,sh,em,prior]=[JSON.parse(inputs[0]),JSON.parse(inputs[1]),inputs[2],inputs[3],inputs[4],JSON.parse(inputs[5])];
 const A=29,L=264,F=176,mod=x=>(x%29+29)%29,assert=(x,m)=>{if(!x)throw Error(m)};
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),rmap=new Map(gp.runes.map((s,i)=>[s,i]));
 function encode(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");while(w.length){const t=tok.find(t=>w.startsWith(t.s));assert(t,"unknown "+w);out.push(t.i);w=w.slice(t.s.length)}}return out}
 function body(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"donor bounds");return s.slice(i,j)}
 const donors=[encode(body(gib,"Almustafa, the{7} chosen","End of the Project Gutenberg EBook of The Prophet")),encode(sh),encode(body(em,"THERE is one mind","*** END OF THIS PROJECT GUTENBERG EBOOK"))];
 const train=donors.map(d=>d.slice(0,Math.floor(.7*d.length)));
 const pow=[1,29,841,24389,707281,20511149],counts=Array.from({length:4},(_,l)=>new Uint32Array(pow[l+1])),ct5=new Map(),tot=Array.from({length:5},(_,l)=>new Uint32Array(pow[l]));
 for(const d of train)for(let i=0;i<d.length;i++){let code=d[i];for(let l=0;l<=Math.min(i,4);l++){if(l)code+=d[i-l]*pow[l];if(l<4)counts[l][code]++;else ct5.set(code,(ct5.get(code)||0)+1);tot[l][Math.floor(code/A)]++}}
 const probs=counts.map(a=>new Float64Array(a.length));
 for(let l=0;l<4;l++)for(let h=0;h<pow[l];h++){const p=l===0?14.5:8,den=tot[l][h]+p;for(let z=0;z<A;z++){const code=h*A+z,back=l===0?1/A:probs[l-1][code%pow[l]];probs[l][code]=(counts[l][code]+p*back)/den}}
 const ll=probs.map(a=>Float64Array.from(a,Math.log));const l5=new Map();for(const [code,n] of ct5)l5.set(code,Math.log(n+8*probs[3][code%pow[4]]));const logDen=Float64Array.from(tot[4],n=>Math.log(n+8)),log8=Math.log(8);
 function logp(h,z,l){const code=h*A+z;if(l<4)return ll[l][code];return (l5.get(code)??(log8+ll[3][code%pow[4]]))-logDen[h]}
 const inv=Array.from({length:A},(_,a)=>Array.from({length:A},(_,j)=>j).find(j=>a*j%A===1)),plus=Array.from({length:A},(_,d)=>Int32Array.from({length:A},(_,z)=>(z+d)%A));
 function decode(C,a,order=4){
  const d=[1,2].map(j=>C[0].map((x,t)=>mod((C[j][t]-x)*inv[a])));let beam=[{h:[0,0,0],s:0,p:-1,parent:null}];let expanded=0,peak=0;
  for(let t=0;t<L;t++){
   const l=Math.min(t,order),cap=pow[order],D=plus[d[0][t]],E=plus[d[1][t]],best=new Map();
   for(const b of beam){const [h0,h1,h2]=b.h;for(let x=0;x<A;x++){let y=D[x],z=E[x],h=(h0*A+x)%cap,score=b.s+logp(h0,x,l)+logp(h1,y,l)+logp(h2,z,l),old=best.get(h);expanded++;if(!old||score>old.s)best.set(h,{h:[h,(h1*A+y)%cap,(h2*A+z)%cap],s:score,p:x,parent:b})}}
   beam=[...best.values()].sort((a,b)=>b.s-a.s).slice(0,width);peak=Math.max(peak,best.size);
  }
  const top=beam[0],p=[];for(let b=top;b.parent;b=b.parent)p.push(b.p);p.reverse();const P=[p,...d.map(ds=>p.map((x,t)=>mod(x+ds[t])))],K=C[0].map((x,t)=>mod(x-a*p[t]));for(let j=0;j<3;j++)for(let t=0;t<L;t++)assert(mod(a*P[j][t]+K[t])===C[j][t],"replay");return {P,K,score:top.s,margin:top.s-beam[1].s,expanded,peak}
 }
 const nat=["0_welcome","0_koan_1","0_loss_of_divinity"].map(name=>[...native.sections.find(s=>s.name===name).source_text].filter(x=>rmap.has(x)).map(x=>rmap.get(x)).slice(0,L));
 const lit=donors.map((d,j)=>d.slice(Math.floor(.8*d.length)+j*100,Math.floor(.8*d.length)+j*100+L)),lit2=donors.map((d,j)=>d.slice(Math.floor(.9*d.length)+j*100,Math.floor(.9*d.length)+j*100+L));
 const truths=[nat,lit,lit2,nat,lit];
 let seed=0x35393301;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const render=p=>p.map(x=>x===21?"ING":x===27?"IO":gp.translit[x]).join("");
 const controls=truths.map((P,j)=>{const aTrue=prior.controls[j].aTrue,a=prior.controls[j].a,K=Array.from({length:3},()=>Array.from({length:L},()=>Math.floor(rand()*A)));if(j<3)K[1]=K[2]=K[0];const C=P.map((p,k)=>p.map((x,t)=>mod(aTrue*x+K[k][t])));const out=decode(C,a);return {kind:prior.controls[j].kind,aTrue,a,hit:out.P.map((p,k)=>p.filter((x,t)=>x===P[k][t]).length),suffixHit:out.P.map((p,k)=>p.slice(F).filter((x,t)=>x===P[k][t+F]).length),...out,text:out.P.map(render)}});
 const passes=controls.slice(0,3).every(x=>x.a===x.aTrue&&x.hit.every(h=>h>=Math.ceil(.9*L))&&x.suffixHit.every(h=>h>=Math.ceil(.9*(L-F))));
 let original=null;if(passes){const C=[24,25,26].map((p,j)=>gp.pages.find(x=>x.page===p).indices.slice([3,2,1][j],[3,2,1][j]+L));const a=prior.original.a,out=decode(C,a);original={a,...out,text:out.P.map(render)}}
 return {width,order:5,training:train.map(x=>x.length),calibration:{passes,rule:"fixed trigram-prefix slope; all three shared controls >=90% each full and suffix; no original higher-order decoding unless passes"},controls,original};
}
const fs=require("node:fs"),path=require("node:path");
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","im-results/lp2-mayfly-three-track-constant-slope-spacingfree-output.json"];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8")),Number(process.argv[2]||1024)),null,2));
