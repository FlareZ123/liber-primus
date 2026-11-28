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

 const u=new Float64Array(29).fill(.5),B=new Float64Array(841);
 for(const name of ["Gibran","Shakespeare","Emerson"]){const d=records.find(s=>s.name===name).d,L=Math.floor(.7*d.length);for(let i=0;i<L;i++){u[d[i]]++;if(i)B[d[i-1]*29+d[i]]++}}
 const us=u.reduce((a,b)=>a+b);for(let i=0;i<29;i++)u[i]/=us;
 for(let i=0;i<29;i++){let n=0;for(let j=0;j<29;j++)n+=B[i*29+j];for(let j=0;j<29;j++)B[i*29+j]=(B[i*29+j]+8*u[j])/(n+8)}
 const orderOf=i=>[i,...[0,1,2].filter(j=>j!==i)];
 function options(C,i,L){const [a,b,c]=orderOf(i);return Array.from({length:L},(_,t)=>{
  const A=C[a][t],D=C[b][t],E=C[c][t],ratio=A===D?null:mod((E-A)*inv[mod(D-A)]);
  return Array.from({length:29},(_,x)=>{const y=[],z=[];if(A===D&&D===E){y.push(x);z.push(x)}else if(A===D){for(let v=0;v<29;v++)if(v!==x){y.push(x);z.push(v)}}else for(let v=0;v<29;v++)if(v!==x){y.push(v);z.push(mod(x+ratio*(v-x)))}return [Uint8Array.from(y),Uint8Array.from(z)]});
 })}
 function composite(opt){const mass=opt.map(row=>row.map(([y,z])=>y.reduce((s,v,i)=>s+u[v]*u[z[i]],0)));
  const l0=Float64Array.from(mass[0],Math.log),tab=[];
  for(let t=1;t<opt.length;t++){const w=new Float64Array(841);for(let a=0;a<29;a++){const [py,pz]=opt[t-1][a];for(let b=0;b<29;b++){const [y,z]=opt[t][b];let m=0;for(let j=0;j<py.length;j++){const p=u[py[j]]*u[pz[j]],iy=29*py[j],iz=29*pz[j];let q=0;for(let k=0;k<y.length;k++)q+=B[iy+y[k]]*B[iz+z[k]];m+=p*q}w[29*a+b]=Math.log(m/mass[t-1][a]);}}tab.push(w);}
  return {l0,tab};
 }
 function scan(C,known,exclude,truth){const all=[];for(let i=0;i<3;i++){const opt=options(C,i,FIT),{l0,tab}=composite(opt);const rank=[];let truthScore=null,truthIndex=-1;
  if(truth&&known===i){const rec=records.findIndex(s=>s.name===truth[0]);for(let j=0;j<total;j++)if(record[j]===rec&&starts[j]-records[rec].base===truth[1]){truthIndex=j;break}if(truthIndex<0)throw Error("truth index");}
  const score=j=>{const s=starts[j];let x=tape[s],v=l0[x];for(let t=1;t<FIT;t++){const y=tape[s+t];v+=tab[t-1][29*x+y];x=y}return v};
  if(truthIndex>=0)truthScore=score(truthIndex);
  let truthRank=1;const heap=[];function push(item){if(heap.length<128){heap.push(item);let k=heap.length-1;while(k){const p=(k-1)>>1;if(heap[p].score<=heap[k].score)break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}}else if(item.score>heap[0].score){heap[0]=item;let k=0;while(true){let q=k*2+1;if(q>=heap.length)break;if(q+1<heap.length&&heap[q+1].score<heap[q].score)q++;if(heap[k].score<=heap[q].score)break;[heap[k],heap[q]]=[heap[q],heap[k]];k=q}}}
  for(let j=0;j<total;j++)if(!exclude.includes(records[record[j]].name)){const v=score(j);if(truthScore!==null&&v>truthScore)truthRank++;if(heap.length<128||v>heap[0].score)push({j,score:v});}
  function exact(j){let p=null,log=0;const s=starts[j];for(let t=0;t<FIT;t++){const [y,z]=opt[t][tape[s+t]],q=new Float64Array(y.length);if(!t){for(let k=0;k<y.length;k++)q[k]=u[y[k]]*u[z[k]]}else{const [a,b]=opt[t-1][tape[s+t-1]];for(let h=0;h<a.length;h++){const p0=p[h],ia=29*a[h],ib=29*b[h];for(let k=0;k<y.length;k++)q[k]+=p0*B[ia+y[k]]*B[ib+z[k]]}}const m=q.reduce((a,b)=>a+b);for(let k=0;k<q.length;k++)q[k]/=m;log+=Math.log(m*841/y.length);p=q}return log;}
  const candidates=heap.map(h=>({track:i,location:loc(h.j),composite:h.score,exact:exact(h.j),truth:h.j===truthIndex})).sort((a,b)=>b.exact-a.exact);
  all.push({track:i,truthScore,truthRank:truthIndex<0?null:truthRank,truthRetained:candidates.some(x=>x.truth),candidates});
 }
 const rank=all.flatMap(x=>x.candidates).sort((a,b)=>b.exact-a.exact);
 return {tracks:all,globalWinner:rank[0],globalTruthRank:truth?rank.findIndex(x=>x.truth)+1:null};
 }
 let rng=1983301;function random(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n)}
 function control(name,locations,known,shared){const P=locations.map(([name,offset])=>Array.from(records.find(r=>r.name===name).d.slice(offset,offset+N)));if(P.some(p=>p.length!==N))throw Error("control length");
  const exclude=locations.filter((_,j)=>j!==known).map(x=>x[0]),C=[[],[],[]];for(let t=0;t<N;t++){const a=1+random(28),b=random(29);for(let j=0;j<3;j++)C[j].push(mod(a*P[j][t]+(shared?b:random(29))))}
  const result=scan(C,known,exclude,shared?locations[known]:null);
  return {name,known,shared,locations,exclude,...result};
 }
 const controls=[
  control("native",[["0_welcome",10],["0_koan_1",15],["0_loss_of_divinity",20]],0,true),
  control("literary",[["Gibran",42001],["Shakespeare",190001],["Emerson",270001]],1,true),
  control("historical",[["BookLawI",330],["BookLawIII",1301],["BlakeMarriage",2301]],2,true),
  control("independent",[["Gibran",42001],["Shakespeare",190001],["Emerson",270001]],1,false)
 ];
 const gate=controls.slice(0,3).every(c=>c.globalTruthRank>0&&c.globalTruthRank<=16)&&controls.slice(0,3).every(c=>c.globalWinner.exact>controls[3].globalWinner.exact);
 return {scope:"all independent source starts, all three known-track placements; pairwise-composite GP bigram screen top128 per track; exact bigram joint marginal rerank; prefix176 only; gate before original",totalWindows:total,controls,gate};
}

const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/cicada2014-self-reliance-2014-bookcode-witness.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
