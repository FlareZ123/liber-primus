'use strict';
// Exact checksum-bin affine key search. 29-ary meet-in-the-middle score.
const paths=["resources/liber-primus/lp2-corpus.json","resources/liber-primus/lp2-transcription.txt","resources/historical/cicada2016-4gq25-outguess.asc","resources/external/relikd-solved-gp29-native-v1.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
function prepare(src){
 const corpus=JSON.parse(src[0]),lookup=new Map(corpus.runes.map((x,i)=>[x,i])),parts=src[1].split(/^\s*%\s*$/m).slice(0,55),words=[];let run=[],p0=0,s0=0;
 function flush(){if(run.length){words.push({p:p0,s:s0,v:run});run=[]}}
 for(let b=0;b<parts.length;b++){const p=b>=50?b+1:b;let s=0;for(const c of parts[b]){if(lookup.has(c)){if(!run.length){p0=p;s0=s}run.push(lookup.get(c));s++}else if(!/[\s/]/u.test(c))flush()}}
 flush();
 const mod=x=>(x%29+29)%29, sum=v=>mod(v.reduce((a,b)=>a+b,0)), pack=v=>v.reduce((a,b)=>29*a+b,0), seq=corpus.translit.map((t,i)=>[t,i]).sort((a,b)=>b[0].length-a[0].length);
 function encode(word){let s=word.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").replace(/[^A-Z]/g,""),v=[];while(s.length){if(s.startsWith("ING")){v.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){v.push(27);s=s.slice(2);continue}const x=seq.find(([t])=>s.startsWith(t));if(!x)return [];v.push(x[1]);s=s.slice(x[0].length)}return v}
 const spec=[[30,112,4,-1,20],[33,132,4,-1,0],[36,169,5,2,10],[37,146,4,-1,7],[40,71,4,-1,0]];
 const anchors=spec.map(([p,s,n,rm,k])=>{let c=corpus.pages.find(x=>x.page===p).indices.slice(s,s+n);if(rm>=0)c.splice(rm,1);return {p,s,c,k,ps:mod(sum(c)-k)}});
 const narrow=new Map();function add(m,v){if(v.length===4)m.set(pack(v),v)}
 for(const sec of JSON.parse(src[3]).sections)for(const w of sec.source_text.match(/[\u16a0-\u16ff]+/gu)||[])add(narrow,[...w].map(c=>lookup.get(c)));
 // signed cleartext only (exclude armor header and signature).
 const signed=src[2].split(/\r?\n\r?\n/).slice(1).join("\n\n").split("-----BEGIN PGP SIGNATURE-----")[0];
 for(const w of signed.match(/[A-Za-z]+/g)||[])add(narrow,encode(w));
 const broad=new Map(narrow),plants=[];
 for(const text of src.slice(4)){let cut=Math.floor(text.length*.57);while(/[A-Za-z]/.test(text[cut]||""))cut++;
 for(const w of text.slice(0,cut).match(/[A-Za-z]+/g)||[])add(broad,encode(w));
 plants.push((text.slice(cut).match(/[A-Za-z]+/g)||[]).map(encode).filter(v=>v.length===4).slice(0,509))}
 const held=words.filter(w=>w.v.length===4&&!anchors.some(a=>a.p===w.p&&a.s===w.s));
 if(words.length!==2896||held.length!==509||held.filter(w=>w.p<30).length!==293||narrow.size!==69||broad.size!==1086)throw Error(JSON.stringify({words:words.length,held:held.length,narrow:narrow.size,broad:broad.size}));
 return {anchors,narrow:[...narrow.values()],broad:[...broad.values()],held,plants,translit:corpus.translit};
}
function recover(fixture,mode="original"){
 const {anchors,narrow,broad,held,plants,translit}=fixture, mod=x=>(x%29+29)%29, sum=v=>mod(v.reduce((a,b)=>a+b,0)),pack=v=>v.reduce((a,b)=>29*a+b,0),dot=(a,b)=>mod(a.reduce((s,x,i)=>s+x*b[i],0)),mul=(a,b)=>a.map(row=>b[0].map((_,j)=>dot(row,b.map(r=>r[j]))));
 function inv(a){const n=a.length,b=a.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);for(let i=0;i<n;i++){let j=i;while(j<n&&!b[j][i])j++;if(j===n)return null;[b[i],b[j]]=[b[j],b[i]];let k=1;while(mod(k*b[i][i])!==1)k++;b[i]=b[i].map(x=>mod(x*k));for(j=0;j<n;j++)if(j!==i){k=b[j][i];b[j]=b[j].map((x,l)=>mod(x-k*b[i][l]))}}return b.map(r=>r.slice(n))}
 const T=anchors.map(a=>[...a.c,1]),Ti=inv(T);if(!Ti)throw Error("singular anchors");
 const weights=c=>mul([[...c,1]],Ti)[0],bins=anchors.map(a=>(mode==="narrow"?narrow:broad).filter(v=>sum(v)===a.ps)),sizes=bins.map(b=>b.length),N=sizes.reduce((a,b)=>a*b,1);
 const dict=new Set(broad.map(pack)),D=Array.from({length:29},()=>[]);for(const v of broad)D[sum(v)].push(v);
 const get=id=>{let p=[];for(let j=4;j>=0;j--){p[j]=bins[j][id%sizes[j]];id=Math.floor(id/sizes[j])}return p};
 const encodeId=p=>p.reduce((id,v,j)=>id*sizes[j]+bins[j].findIndex(w=>pack(w)===pack(v)),0);
 const key=p=>{const m=mul(Ti,p),A=Array.from({length:4},(_,j)=>m.slice(0,4).map(row=>row[j])),B=m[4],Ai=inv(A);return {A,B,Ai}};
 const decode=(k,c)=>k.A.map((row,i)=>mod(dot(row,c)+k.B[i])),encrypt=(k,p)=>k.Ai.map(row=>dot(row,p.map((x,i)=>mod(x-k.B[i]))));
 const eq=(a,b)=>pack(a)===pack(b);
 function record(id,inputs){const p=get(id),k=key(p);if(!k.Ai)return null;let hit=0,replay=0,examples=[];for(const c of inputs){const v=decode(k,c);if(dict.has(pack(v))){hit++;if(examples.length<20)examples.push(v.map(x=>translit[x]).join(""))}if(eq(encrypt(k,v),c))replay++}if(replay!==inputs.length||!anchors.every((a,i)=>eq(decode(k,a.c),p[i])))throw Error("replay");return {id,anchorWords:p.map(v=>v.map(x=>translit[x]).join("")),A:k.A,B:k.B,hit,replay,examples}}
 let data=held.map(w=>w.v),trueId=null,control=null;
 if(mode.startsWith("plant")){let seed=2891;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}let p;do{p=bins.map(b=>b[rng(b.length)])}while(!key(p).Ai);trueId=encodeId(p);control=plants[Number(mode.slice(5))||0];const k=key(p);data=control.map(v=>encrypt(k,v));}
 const pc=sizes[0]*sizes[1],tc=sizes[2]*sizes[3]*sizes[4],scores=new Uint16Array(N),heads=new Int32Array(29**3),next=new Int32Array(tc),px=new Uint8Array(pc),py=new Uint8Array(pc),pz=new Uint8Array(pc);
 function score(inputs){for(const c of inputs){const w=weights(c);if(sum(w)!==1)throw Error("weight sum");const sc=bins.map((b,j)=>b.map(v=>v.slice(0,3).map(x=>mod(x*w[j]))));
 let id=0;for(const a of sc[0])for(const b of sc[1]){px[id]=(a[0]+b[0])%29;py[id]=(a[1]+b[1])%29;pz[id++]=(a[2]+b[2])%29}
 heads.fill(-1);id=0;
 for(const a of sc[2])for(const b of sc[3])for(const d of sc[4]){const h=((a[0]+b[0]+d[0])%29)*841+((a[1]+b[1]+d[1])%29)*29+(a[2]+b[2]+d[2])%29;next[id]=heads[h];heads[h]=id++}
 const targetSum=dot(w,anchors.map(a=>a.ps));
 for(const v of D[targetSum])for(let j=0;j<pc;j++){const h=((v[0]-px[j]+29)%29)*841+((v[1]-py[j]+29)%29)*29+(v[2]-pz[j]+29)%29,base=j*tc;for(let t=heads[h];t!==-1;t=next[t])scores[base+t]++}
 }}
 function leaders(){let max=0;const hist=[];for(let i=0;i<N;i++){const s=scores[i];hist[s]=(hist[s]||0)+1;if(s>max)max=s}for(let s=max;s>=0;s--){let count=0,ids=[];for(let i=0;i<N;i++)if(scores[i]===s&&key(get(i)).Ai){count++;ids.push(i)}if(count)return {max:s,rawMax:max,count,ids,hist}}throw Error("no invertible key")}
 const start=Date.now(),discovery=data.slice(0,293),test=data.slice(293);score(discovery);
 if(mode==="narrow"){for(let i=0;i<N;i++){const p=get(i);const direct=discovery.reduce((n,c)=>{const w=weights(c);const v=Array.from({length:4},(_,j)=>dot(w,p.map(a=>a[j])));return n+ +dict.has(pack(v))},0);if(direct!==scores[i])throw Error("join mismatch")}}
 const top=leaders(),rows=top.ids.map(id=>record(id,test)),testMax=Math.max(...rows.map(x=>x.hit)),testMin=Math.min(...rows.map(x=>x.hit));
 const tr=trueId===null?null:{id:trueId,discovery:scores[trueId],test:record(trueId,test),amongLeaders:top.ids.includes(trueId),exact:data.reduce((n,c,i)=>n+ +eq(decode(key(get(trueId)),c),control[i]),0),expectedCoverage:control.filter(v=>dict.has(pack(v))).length};
 const selected=rows.slice(0,10);for(const row of selected)row.discovery=record(row.id,discovery).hit;
 score(test);const full=leaders();
 return {mode,N,sizes,discovery:discovery.length,test:test.length,discoveryMax:top.max,discoveryRawMax:top.rawMax,discoveryTies:top.count,testMin,testMax,selected,fullMax:full.max,fullRawMax:full.rawMax,fullTies:full.count,fullSelected:full.ids.slice(0,10).map(id=>record(id,data)),hist:full.hist,control:tr,ms:Date.now()-start};
}
module.exports={paths,prepare,recover};
if(require.main===module){const fs=require('node:fs');const fixture=prepare(paths.map(p=>fs.readFileSync(p,'utf8')));console.log(JSON.stringify(recover(fixture,process.argv[2]||'original'),null,2));}
