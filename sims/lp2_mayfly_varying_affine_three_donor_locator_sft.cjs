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
 const pat=(a,b,c)=>a===b?(b===c?29:30):mod((c-a)*inv[mod(b-a)]);
 const makeIndex=(positions)=>{const head=new Map(),next=new Int32Array(total).fill(-1),keys=new Float64Array(total);for(let i=0;i<total;i++){let k=0,s=starts[i];for(const t of positions)k=k*29+tape[s+t];keys[i]=k;next[i]=head.get(k)??-1;head.set(k,i)}return {head,next,keys}};
 function solve(C){
  const pairs=[[0,1,2],[0,2,1],[1,2,0]].map(order=>({order,eq:Array.from({length:FIT},(_,t)=>t).filter(t=>C[order[0]][t]===C[order[1]][t])})).sort((a,b)=>b.eq.length-a.eq.length);
  const {order,eq}=pairs[0],X=order.map(j=>C[j]),sig=Array.from({length:N},(_,t)=>pat(X[0][t],X[1][t],X[2][t]));
  const probe=Array.from({length:FIT},(_,t)=>t).filter(t=>sig[t]<29).slice(0,6),eqKey=eq.slice(0,9);
  if(probe.length<6||eqKey.length<4)throw Error("unindexed control; too few equality/non-equality probes");
  const left=makeIndex(eqKey),third=makeIndex(probe);
  const tab=probe.map(t=>Uint8Array.from({length:841},(_,i)=>{const a=Math.floor(i/29),b=i%29;return a===b?255:mod(a+sig[t]*(b-a))}));
  let equalCandidates=0,probeCandidates=0,prefixMatches=0,heldMatches=0;const matches=[],prefixTexts=new Set(),heldTexts=new Set();
  for(let i=0;i<total;i++){const a=starts[i];for(let j=left.head.get(left.keys[i])??-1;j>=0;j=left.next[j]){equalCandidates++;const b=starts[j];let k=0,ok=true;for(let h=0;h<probe.length;h++){const t=probe[h],v=tab[h][29*tape[a+t]+tape[b+t]];if(v===255){ok=false;break}k=k*29+v}if(!ok)continue;
   for(let m=third.head.get(k)??-1;m>=0;m=third.next[m]){probeCandidates++;const c=starts[m];let t=0;for(;t<FIT;t++)if(pat(tape[a+t],tape[b+t],tape[c+t])!==sig[t])break;if(t!==FIT)continue;prefixMatches++;prefixTexts.add([a,b,c].map(s=>Array.from(tape.slice(s,s+FIT)).join(",")).join("|"));
    for(;t<N;t++)if(pat(tape[a+t],tape[b+t],tape[c+t])!==sig[t])break;if(t!==N)continue;heldMatches++;heldTexts.add([a,b,c].map(s=>Array.from(tape.slice(s,s+N)).join(",")).join("|"));
    const P=[[],[],[]],locs=[];[i,j,m].forEach((v,h)=>{P[order[h]]=Array.from(tape.slice(starts[v],starts[v]+N));locs[order[h]]=loc(v)});
    const K=P[0].map((_,t)=>{let a=1,b=mod(C[0][t]-P[0][t]);for(let j=1;j<3;j++)if(P[j][t]!==P[0][t]){a=mod((C[j][t]-C[0][t])*inv[mod(P[j][t]-P[0][t])]);b=mod(C[0][t]-a*P[0][t]);break}if(!a||P.some((p,j)=>mod(a*p[t]+b)!==C[j][t]))throw Error("replay");return [a,b]});matches.push({locations:locs,P,K});
   }
  }}
  return {order,eqPrefix:eq,eqKey,probe,equalCandidates,probeCandidates,prefixMatches,heldMatches,uniquePrefixTexts:prefixTexts.size,uniqueHeldTexts:heldTexts.size,matches};
 }
 let rng=2913301;function random(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n)}
 function control(name,locations,shared){const P=locations.map(([name,offset])=>Array.from(records.find(r=>r.name===name).d.slice(offset,offset+N)));if(P.some(p=>p.length!==N))throw Error("control length");
  const C=[[],[],[]],K=[];for(let t=0;t<N;t++){const a=1+random(28),b=random(29);K.push([a,b]);for(let j=0;j<3;j++)C[j].push(mod(a*P[j][t]+(shared?b:random(29))))}
  const result=solve(C);const recovered=result.matches.find(m=>m.P.every((p,j)=>p.every((x,t)=>x===P[j][t])));
  if(shared&&!recovered)throw Error("failed planted plaintext");let identifiable=0,correct=0;if(recovered)for(let t=0;t<N;t++)if(!P.every(p=>p[t]===P[0][t])){identifiable++;if(K[t].every((x,j)=>x===recovered.K[t][j]))correct++}if(shared&&correct!==identifiable)throw Error("key");
  return {name,shared,locations,recovered:!!recovered,identifiable,correct,...result};
 }
 const controls=[control("native", [["0_welcome",10],["0_koan_1",15],["0_loss_of_divinity",20]],true),control("literary", [["Gibran",10331],["Shakespeare",13301],["Emerson",23301]],true),control("historical",[["BookLawI",330],["SelfReliance",1301],["BlakeMarriage",2301]],true),control("independent",[["Gibran",10331],["Shakespeare",13301],["Emerson",23301]],false)];
 if(controls.slice(0,3).some(c=>c.uniquePrefixTexts!==1||c.uniqueHeldTexts!==1)||controls[3].heldMatches!==0)throw Error("calibration failed");
 const C=[24,25,26].map((p,j)=>gp.pages.find(x=>x.page===p).indices.slice([3,2,1][j],[3,2,1][j]+N));
 return {scope:"all ordered independent 264-rune starts in the pinned native, literary and historical records; no cross-record concatenation; fit176 then held88; arbitrary varying shared nonzero affine key",totalWindows:total,records:records.map(s=>({name:s.name,length:s.d.length,windows:s.windows})),controls,original:solve(C)};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/external/2013-book-of-law-I.txt","resources/external/2013-book-of-law-II.txt","resources/external/2013-book-of-law-III.txt","resources/external/cicada2014-self-reliance-2014-bookcode-witness.txt","resources/external/blake-marriage-1906-gutenberg45315.txt"];
if(require.main===module)console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"))),null,2));
