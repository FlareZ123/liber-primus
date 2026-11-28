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

 const u=new Float64Array(29).fill(.5),B=new Float64Array(841),T=new Float64Array(24389);
 for(const name of ["Gibran","Shakespeare","Emerson"]){const d=records.find(s=>s.name===name).d,L=Math.floor(.7*d.length);for(let i=0;i<L;i++){u[d[i]]++;if(i)B[d[i-1]*29+d[i]]++;if(i>1)T[(d[i-2]*29+d[i-1])*29+d[i]]++}}
 const us=u.reduce((a,b)=>a+b);for(let i=0;i<29;i++)u[i]/=us;
 for(let i=0;i<29;i++){let n=0;for(let j=0;j<29;j++)n+=B[i*29+j];for(let j=0;j<29;j++)B[i*29+j]=(B[i*29+j]+8*u[j])/(n+8)}
 for(let i=0;i<841;i++){let n=0;for(let j=0;j<29;j++)n+=T[i*29+j];for(let j=0;j<29;j++)T[i*29+j]=(T[i*29+j]+8*B[(i%29)*29+j])/(n+8)}
 const singleton=Array.from({length:29},(_,i)=>[i]),except=Array.from({length:29},(_,i)=>Array.from({length:29},(_,j)=>j).filter(j=>j!==i));
 function constraints(C,order,a,b,L){const [i,j,k]=order,out=[];for(let t=0;t<L;t++){const x=tape[a+t],y=tape[b+t],c=C[i][t],d=C[j][t],e=C[k][t];if((x===y)!==(c===d))return null;if(c===d)out.push(e===c?singleton[x]:except[x]);else out.push(singleton[mod(x+mod((e-c)*inv[mod(d-c)])*(y-x))]);}return out}
 function lm(allowed,trace=false){let prev=new Map([[0,1]]),best=trace?new Map([[0,1]]):null;const logs=[],back=[];for(let t=0;t<allowed.length;t++){const next=new Map(),vbest=trace?new Map():null,bk=trace?new Map():null;for(const [h,p] of prev)for(const x of allowed[t]){const w=t===0?u[x]:t===1?B[h*29+x]:T[h*29+x],nh=(h%29)*29+x;next.set(nh,(next.get(nh)||0)+p*w);if(trace){const q=best.get(h)*w;if(q>(vbest.get(nh)||0)){vbest.set(nh,q);bk.set(nh,h)}}}
  let total=0;for(const v of next.values())total+=v;logs.push(Math.log(total*29/allowed[t].length));for(const [h,p] of next)next.set(h,p/total);prev=next;
  if(trace){let mx=0;for(const q of vbest.values())mx=Math.max(mx,q);for(const [h,q] of vbest)vbest.set(h,q/mx);best=vbest;back.push(bk)}}
 let path=null;if(trace){let h=0,m=-1;for(const [k,q] of best)if(q>m){m=q;h=k}path=[];for(let t=allowed.length-1;t>=0;t--){path[t]=h%29;h=back[t].get(h)}}
 return {prefix:logs.slice(0,FIT).reduce((a,b)=>a+b,0),held:logs.slice(FIT).reduce((a,b)=>a+b,0),path};}
 function solve(C,exclude=null){
  const results=[],top=[];const allowedRecord=records.map(s=>s.name!==exclude);
  for(const order of [[0,1,2],[0,2,1],[1,2,0]]){const [i,j,k]=order,eq=Array.from({length:FIT},(_,t)=>t).filter(t=>C[i][t]===C[j][t]),neq=Array.from({length:FIT},(_,t)=>t).filter(t=>C[i][t]!==C[j][t]),eqKey=eq.slice(0,9),head=new Map(),next=new Int32Array(total).fill(-1),keys=new Float64Array(total);if(eqKey.length<3)throw Error("too few prefix equalities for bounded runtime");
   for(let a=0;a<total;a++)if(allowedRecord[record[a]]){let h=0;for(const t of eqKey)h=h*29+tape[starts[a]+t];keys[a]=h;next[a]=head.get(h)??-1;head.set(h,a)}
   let pairs=0,compatible=0,max=-Infinity,runner=-Infinity,winners=[];
   const cmp=(a,b)=>b.prefix-a.prefix;
   for(let a=0;a<total;a++)if(allowedRecord[record[a]]){const s=starts[a];for(let b=head.get(keys[a])??-1;b>=0;b=next[b]){pairs++;const q=starts[b];let valid=true;for(const t of neq)if(tape[s+t]===tape[q+t]){valid=false;break}if(!valid)continue;for(const t of eq)if(tape[s+t]!==tape[q+t]){valid=false;break}if(!valid)continue;
    compatible++;const con=constraints(C,order,s,q,FIT),score=lm(con).prefix;
    const item={order,a,b,prefix:score,locations:[loc(a),loc(b)]};
    if(score>max){runner=max;max=score;winners=[item]}else if(score===max)winners.push(item);else runner=Math.max(runner,score);
   }}
   results.push({order,eq,pairs,compatible,max:Number.isFinite(max)?max:null,runner:Number.isFinite(runner)?runner:null,winners:winners.map(({a,b,...x})=>x)});
   top.push(...winners);
  }
  top.sort((a,b)=>b.prefix-a.prefix);
  const winners=top.length?top.filter(x=>x.prefix===top[0].prefix):[],candidates=[];
  for(const win of winners){const {order,a,b}=win,con=constraints(C,order,starts[a],starts[b],N);if(!con){candidates.push({...win,heldCompatible:false});continue}const m=lm(con,true),P=[[],[],[]];P[order[0]]=Array.from(tape.slice(starts[a],starts[a]+N));P[order[1]]=Array.from(tape.slice(starts[b],starts[b]+N));P[order[2]]=m.path;
   const K=P[0].map((_,t)=>{let a=1,b=mod(C[0][t]-P[0][t]);for(let j=1;j<3;j++)if(P[j][t]!==P[0][t]){a=mod((C[j][t]-C[0][t])*inv[mod(P[j][t]-P[0][t])]);b=mod(C[0][t]-a*P[0][t]);break}if(!a||P.some((p,j)=>mod(a*p[t]+b)!==C[j][t]))throw Error("replay");return [a,b]});
   candidates.push({...win,heldCompatible:true,heldLLR:m.held,P,K});
  }
  return {results,globalPrefixWinners:candidates};
 }
 let rng=2513301;function random(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n)}
 function control(name,locations,exclude,shared){const P=locations.map(([name,offset])=>Array.from(records.find(r=>r.name===name).d.slice(offset,offset+N)));if(P.some(p=>p.length!==N))throw Error("control length");
  const hidden=P[locations.findIndex(x=>x[0]===exclude)];if(!hidden)throw Error("excluded track absent");const hiddenString=String.fromCharCode(...hidden);
  for(const s of records)if(s.name!==exclude){let hit=false;for(let t=0;t<s.windows;t++){if(s.d[t]!==hidden[0]||s.d[t+1]!==hidden[1])continue;let same=true;for(let j=2;j<N;j++)if(s.d[t+j]!==hidden[j]){same=false;break}if(same){hit=true;break}}if(hit)throw Error("excluded plaintext aliases "+s.name)}
  const C=[[],[],[]],K=[];for(let t=0;t<N;t++){const a=1+random(28),b=random(29);K.push([a,b]);for(let j=0;j<3;j++)C[j].push(mod(a*P[j][t]+(shared?b:random(29))))}
  const result=solve(C,exclude),candidates=result.globalPrefixWinners.map(w=>{if(!w.heldCompatible)return w;const hits=w.P.map((p,j)=>p.reduce((n,x,t)=>n+(x===P[j][t]),0));const heldHits=w.P.map((p,j)=>p.slice(FIT).reduce((n,x,t)=>n+(x===P[j][t+FIT]),0));return {...w,hits,heldHits}});
  return {name,shared,locations,exclude,...result,globalPrefixWinners:candidates};
 }
 const controls=[
  control("native", [["0_welcome",10],["0_koan_1",15],["0_loss_of_divinity",20]],"0_loss_of_divinity",true),
  control("literary", [["Gibran",42001],["Shakespeare",190001],["Emerson",270001]],"Gibran",true),
  control("historical",[["BookLawI",330],["BookLawIII",1301],["BlakeMarriage",2301]],"BookLawIII",true),
  control("independent",[["Gibran",42001],["Shakespeare",190001],["Emerson",270001]],"Gibran",false)
 ];
 const positive=controls.slice(0,3).every(c=>c.globalPrefixWinners.length>0&&c.globalPrefixWinners.every(w=>w.heldCompatible&&w.hits.every(n=>n>=.9*N)&&w.heldHits.every(n=>n>=.9*(N-FIT))&&w.heldLLR>0));
 const negative=controls[3].globalPrefixWinners.every(w=>!w.heldCompatible||w.heldLLR<0);
 const gate=positive&&negative;
 const C=[24,25,26].map((p,j)=>gp.pages.find(x=>x.page===p).indices.slice([3,2,1][j],[3,2,1][j]+N));
 return {scope:"exact all three pair choices, all independent pinned source starts; prefix-only trigram marginal selection; third track unconstrained by donor; held equality and likelihood; no printed words",totalWindows:total,controls,gate,original:gate?solve(C):null};
}

const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/cicada2014-self-reliance-2014-bookcode-witness.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
