'use strict';
/** Terminal p54 training, p55 exact holdout and conditional label null for mixed GP29 history. */
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt","resources/control/latin-vulgate-gp-wholewords.txt"];
const run=function run(raw){
 const check=(x,m)=>{if(!x)throw Error(m)},gp=JSON.parse(raw[0]),C=Uint8Array.from(gp.pages.filter(p=>p.page===54||p.page===55).flatMap(p=>p.indices));
 const H=232,N=308;check(C.length===N&&gp.pages.find(p=>p.page===54).indices.length===H,"terminal geometry");
 const tok=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),names=["Gibran","Shakespeare","Emerson","Latin Vulgate"];
 function encode(s,latin){const a=[];if(latin){for(const line of s.split(/\r?\n/)){const w=line.trim();if(!w||w.startsWith("#"))continue;for(const c of w){const j="0123456789ABCDEFGHIJKLMNOPQRS".indexOf(c);check(j>=0,"Latin");a.push(j)}}}else for(const w of s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){a.push(21);i+=3}else if(w.startsWith("IO",i)){a.push(27);i+=2}else{const z=tok.find(x=>w.startsWith(x.s,i));check(z,"GP");a.push(z.i);i+=z.s.length}}}return Uint8Array.from(a)}
 const refs=raw.slice(1).map((s,i)=>encode(s,i===3));check(refs.map(x=>x.length).join()==="62492,217106,321327,204802","source lengths");
 const fs=new Uint32Array(24389),bs=new Uint32Array(24389),f=new Uint8Array(24389),b=new Uint8Array(24389);let stamp=0;
 function positions(c,lo,hi){return Array.from({length:hi-lo-1},(_,j)=>lo+j+1).filter(i=>c[i]!==c[i-1])}
 const train=positions(C,0,H),held=positions(C,H,N);
 function add(t,start,c,pos,id){for(const i of pos){const row=841*c[i-1]+29*t[start+i-1],p=t[start+i],v=c[i],x=row+p,y=row+v;if(fs[x]===id&&f[x]!==v||bs[y]===id&&b[y]!==p)return false;fs[x]=id;f[x]=v;bs[y]=id;b[y]=p}return true}
 const trainSurvivors=[],fullSurvivors=[],counts=[];
 for(let j=0;j<refs.length;j++){const t=refs[j];let k=0,l=0;for(let start=0;start<=t.length-N;start++){const id=++stamp;if(!add(t,start,C,train,id))continue;k++;trainSurvivors.push([j,start]);if(add(t,start,C,held,id)){l++;fullSurvivors.push([j,start])}}counts.push({name:names[j],windows:t.length-N+1,train:k,full:l})}
 check(fullSurvivors.length===1&&fullSurvivors[0][0]===2&&fullSurvivors[0][1]===156085,"terminal result changed");
 const [j,start]=fullSurvivors[0],P=refs[j].slice(start,start+N),id=++stamp;check(add(P,0,C,train,id),"train");
 // Held positions with oracle preceding plaintext vs fully causal forward decode from one oracle start.
 let known=0,forced=0,novel=0,causal=0,firstMissing=null;const unseen=new Map,used=new Uint8Array(841);
 for(let row=0;row<841;row++)for(let c=0;c<29;c++)if(bs[row*29+c]===id)used[row]++;
 for(const i of held){const row=C[i-1]*29+P[i-1],y=row*29+C[i];if(bs[y]===id){check(b[y]===P[i],"conditional prediction");known++}else if(used[row]===28){check(fs[row*29+P[i]]!==id,"forced");forced++}else {novel++;if(!unseen.has(row))unseen.set(row,new Set);unseen.get(row).add(C[i])}}
 let prev=P[H];for(let i=H+1;i<N;i++){if(C[i]===C[i-1]){firstMissing={i,reason:"oracle repeat"};break}const row=C[i-1]*29+prev,y=row*29+C[i];let p=bs[y]===id?b[y]:-1;if(p<0&&used[row]===28){for(let k=0;k<29;k++)if(fs[row*29+k]!==id)p=k}if(p<0){firstMissing={i,reason:"unseen row/output"};break}check(p===P[i],"causal prediction");causal++;prev=p}
 let bits=0,newLabels=0;for(const [r,set] of unseen){newLabels+=set.size;for(let k=0;k<set.size;k++)bits+=Math.log2(29-used[r]-k)}
 // Complete every observed partial chart, then verify actual causal inverse of the survivor;
 // oracle page starts and repeat values explicitly supplied.
 const fullId=++stamp;check(add(P,0,C,train,fullId)&&add(P,0,C,held,fullId),"full replay map");
 const fwd=new Int8Array(24389).fill(-1),inv=new Int8Array(24389).fill(-1);
 for(let row=0;row<841;row++){const p=[],c=[];for(let k=0;k<29;k++){const z=row*29+k;if(fs[z]===fullId)fwd[z]=f[z];else p.push(k);if(bs[z]===fullId)inv[z]=b[z];else c.push(k)}check(p.length===c.length,"bijection completion");for(let k=0;k<p.length;k++){fwd[row*29+p[k]]=c[k];inv[row*29+c[k]]=p[k]}}
 const decoded=[],reencoded=[],oracle=[];for(let i=0;i<N;i++){if(i===0||i===H||C[i]===C[i-1]){decoded.push(P[i]);reencoded.push(C[i]);oracle.push(i);continue}const row=29*C[i-1]+decoded[i-1],p=inv[row*29+C[i]];check(p===P[i],"inverse");decoded.push(p);const y=fwd[(29*reencoded[i-1]+P[i-1])*29+P[i]];check(y===C[i],"forward");reencoded.push(y)}
 // Conditional label-exchange null: fixed p54, fixed source candidates,
 // p55 relabelled by uniformly shuffled alphabet; preserves equality and repeat sites.
 let seed=0x49d55;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 const trials=256,hist={},nullCandidateHits=new Uint32Array(trainSurvivors.length);
 for(let trial=0;trial<trials;trial++){const perm=Array.from({length:29},(_,i)=>i);for(let k=28;k>0;k--){const z=random()%(k+1);[perm[k],perm[z]]=[perm[z],perm[k]]}const c=C.slice();for(let i=H;i<N;i++)c[i]=perm[c[i]];let hits=0;for(let k=0;k<trainSurvivors.length;k++){const [j,s]=trainSurvivors[k],t=refs[j],id=++stamp;check(add(t,s,C,train,id),"locked training candidate");if(add(t,s,c,held,id)){hits++;nullCandidateHits[k]++}}hist[hits]=(hist[hits]||0)+1}
 const candidateIndex=trainSurvivors.findIndex(([a,b])=>a===j&&b===start);
 // Find the human-readable donor passage by reproducing GP indexing while retaining word offsets.
 const words=raw[3].toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[];let off=0;const passage=[];
 for(const w of words){const len=encode(w,false).length;if(off+len>start&&off<start+N)passage.push({word:w,offset:off,length:len});off+=len;if(off>=start+N)break}
 return {counts,trainTotal:trainSurvivors.length,fullSurvivors,trainEvents:train.length,heldEvents:held.length,survivor:{source:names[j],start,passage:passage.map(x=>x.word).join(" "),firstWordOffset:passage[0].offset,lastWordOffset:passage.at(-1).offset,plain:Array.from(P),known,forced,novel,causal,firstMissing,newLabels,oracle,replay:decoded.length,heldAmbiguityBitsOnFixedOracleContexts:bits},conditionalNull:{trials,hist,atLeastOne:trials-(hist[0]||0),sameCandidateSurvives:nullCandidateHits[candidateIndex]}};
};
module.exports={run,paths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'))),null,2));}
