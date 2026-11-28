"use strict";
const fs=require("node:fs"),path=require("node:path");
function experiment(texts){
 const [gp,native,gib,sh,em]=[JSON.parse(texts[0]),JSON.parse(texts[1]),texts[2],texts[3],texts[4]];
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),rmap=new Map(gp.runes.map((s,i)=>[s,i]));
 function encode(s){const out=[];for(let w of s.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/ING/g,"NG").replace(/IO/g,"IA");while(w.length){const t=tok.find(t=>w.startsWith(t.s));if(!t)throw Error("unknown "+w);out.push(t.i);w=w.slice(t.s.length)}}return out}
 function body(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<=i)throw Error("donor bounds");return s.slice(i,j)}
 const donors=[encode(body(gib,"Almustafa, the{7} chosen","End of the Project Gutenberg EBook of The Prophet")),encode(sh),encode(body(em,"THERE is one mind","*** END OF THIS PROJECT GUTENBERG EBOOK"))];
 const train=donors.map(d=>d.slice(0,Math.floor(.7*d.length)));
 const mod=x=>((x%29)+29)%29,inv=Array.from({length:29},(_,a)=>Array.from({length:29},(_,b)=>b).find(b=>mod(a*b)===1)||0);
 const u=new Float64Array(29).fill(.5),B=new Float64Array(841);
 for(const s of train)for(let i=0;i<s.length;i++){u[s[i]]++;if(i)B[s[i-1]*29+s[i]]++}
 const us=u.reduce((a,b)=>a+b);for(let i=0;i<29;i++)u[i]/=us;
 for(let i=0;i<29;i++){let row=0;for(let j=0;j<29;j++)row+=B[29*i+j];for(let j=0;j<29;j++)B[29*i+j]=(B[29*i+j]+8*u[j])/(row+8)}
 let rng=33011029;function random(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n)}
 function plant(P,shared){const C=[[],[],[]],K=[];for(let t=0;t<264;t++){const a=1+random(28),b=random(29);K.push([a,b]);for(let j=0;j<3;j++)C[j].push(mod(a*P[j][t]+(shared?b:random(29))))}return {C,K}}
 const states=new Map();function signature(c){if(c[0]===c[1])return c[1]===c[2]?"all":"01";return String(mod((c[2]-c[0])*inv[mod(c[1]-c[0])]))}
 function options(c){const sig=signature(c);if(states.has(sig))return states.get(sig);const x=[],y=[],z=[];for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let d=0;d<29;d++)if(signature([a,b,d])===sig){x.push(a);y.push(b);z.push(d)}const res=[Uint8Array.from(x),Uint8Array.from(y),Uint8Array.from(z)];states.set(sig,res);return res}
 function decode(C,P,K){const N=C[0].length,opts=Array.from({length:N},(_,t)=>options(C.map(c=>c[t]))),backs=[],marg=[],path=[];let prev,pbest;
 for(let t=0;t<N;t++){const [x,y,z]=opts[t],n=x.length,v=new Float64Array(n),best=new Float64Array(n),back=new Uint16Array(n);if(!t){for(let j=0;j<n;j++)v[j]=best[j]=u[x[j]]*u[y[j]]*u[z[j]]}else{const [a,b,d]=opts[t-1];for(let i=0;i<a.length;i++){const m=prev[i],q=pbest[i],ia=a[i]*29,ib=b[i]*29,id=d[i]*29;for(let j=0;j<n;j++){const w=B[ia+x[j]]*B[ib+y[j]]*B[id+z[j]];v[j]+=m*w;const candidate=q*w;if(candidate>best[j]){best[j]=candidate;back[j]=i}}}}
 const total=v.reduce((a,b)=>a+b),max=best.reduce((a,b)=>Math.max(a,b));if(!(total>0&&max>0))throw Error("mass");for(let j=0;j<n;j++){v[j]/=total;best[j]/=max}marg.push(Math.log(total*29**3/n));prev=v;pbest=best;backs.push(back)}
 let j=0;for(let i=1;i<pbest.length;i++)if(pbest[i]>pbest[j])j=i;for(let t=N-1;t>=0;t--){path[t]=opts[t].map(a=>a[j]);j=backs[t][j]}
 const score=(lo,hi)=>marg.slice(lo,hi).reduce((a,b)=>a+b,0)/(hi-lo);
 const key=path.map((p,t)=>{const c=C.map(x=>x[t]);let a=1,b=mod(c[0]-p[0]);for(let j=1;j<3;j++)if(p[j]!==p[0]){a=mod((c[j]-c[0])*inv[mod(p[j]-p[0])]);b=mod(c[0]-a*p[0]);break}if(!a||p.some((x,j)=>mod(a*x+b)!==c[j]))throw Error("roundtrip");return [a,b]});
 const acc=(lo,hi)=>P?path.slice(lo,hi).reduce((n,p,i)=>n+p.filter((x,j)=>x===P[j][i+lo]).length,0)/(3*(hi-lo)):null;
 const ka=(lo,hi)=>K?key.slice(lo,hi).filter((k,i)=>k.every((x,j)=>x===K[i+lo][j])).length/(hi-lo):null;
 return {prefixLLR:score(0,176),heldLLR:score(176,N),fullLLR:score(0,N),prefixRuneAccuracy:acc(0,176),heldRuneAccuracy:acc(176,N),fullRuneAccuracy:acc(0,N),heldKeyAccuracy:ka(176,N),equalPatterns:opts.filter(x=>x[0].length===29).length,path,key};
 }
 const nat=["0_welcome","0_koan_1","0_loss_of_divinity"].map(name=>[...native.sections.find(s=>s.name===name).source_text].filter(x=>rmap.has(x)).map(x=>rmap.get(x)).slice(0,264));
 const lit=donors.map((d,j)=>d.slice(Math.floor(.8*d.length)+j*100,Math.floor(.8*d.length)+j*100+264)),lit2=donors.map((d,j)=>d.slice(Math.floor(.9*d.length)+j*100,Math.floor(.9*d.length)+j*100+264));
 const controls=[];for(const [name,P] of [["native",nat],["literary80",lit],["literary90",lit2]])for(const shared of [true,false]){const {C,K}=plant(P,shared);controls.push({name,shared,...decode(C,P,shared?K:null)})}
 const positives=controls.filter(x=>x.shared),negatives=controls.filter(x=>!x.shared),separates=positives.every(x=>x.heldLLR>Math.max(...negatives.map(y=>y.heldLLR)));
 const C=[24,25,26].map((p,j)=>gp.pages.find(x=>x.page===p).indices.slice([3,2,1][j],[3,2,1][j]+264));if(C.some(x=>x.length!==264))throw Error("original length");
 const original=separates?decode(C,null,null):null;
 return {trainLengths:train.map(x=>x.length),controls,separates,original,criterion:"original held LLR interpreted only if all three shared plants exceed all three independent-pad controls on held 88; actual plaintext claim needs high accuracy, not LLR alone"};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
