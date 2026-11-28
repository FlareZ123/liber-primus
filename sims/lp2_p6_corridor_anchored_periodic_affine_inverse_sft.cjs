'use strict';
const fs=require('node:fs'),path=require('node:path');
function calc(raw,modeFilter="all",skipFilter="all",caseFilter="all"){
 const [c,a,...donors]=[JSON.parse(raw[0]),JSON.parse(raw[1]),...raw.slice(2)],N=29,M=812;
 const mod=x=>(x%N+N)%N,check=(b,msg)=>{if(!b)throw Error(msg);};
 const pp=new Map();let C=[],pg=[];for(const p of c.pages.filter(x=>x.page<56)){pp.set(p.page,C.length);C.push(...p.indices);pg.push(...p.indices.map(()=>p.page));}
 check(C.length===12956,"corpus length");
 const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956],split=pp.get(43),om=new Set([pp.get(36)+171,pp.get(41)+181,pp.get(42)+212]);
 const known=a.rows.flatMap(r=>r.P.map((P,i)=>{let d=({36:2,41:3,42:1})[r.p],j=i+(d!==undefined&&i>=d?1:0),g=pp.get(r.p)+r.s+j;check(C[g]===r.C[i],"anchor alignment");return {g,P,C:C[g]};}));check(known.length===57,"anchors");
 const maps=Array.from({length:M},(_,k)=>Int8Array.from({length:N},(_,v)=>mod((1+Math.floor(k/N))*v+k%N)));
 const all=Array.from({length:M},(_,i)=>i);
 const inv=Array.from({length:N},(_,a)=>a?Array.from({length:N},(_,b)=>b).find(b=>mod(a*b)===1):0);
 const enc=(p,k)=>mod((p-k%N)*inv[1+Math.floor(k/N)]);
 function domains(cipher,anchors,ph,q){const obs=Array.from({length:q},()=>[]);for(const z of anchors)obs[ph[z.g]%q].push([cipher[z.g],z.P]);return obs.map(o=>o.length?all.filter(k=>o.every(([C,P])=>maps[k][C]===P)):all);}
 function clock(mode,skip){let x=0,last=-1,ph=new Int32Array(C.length).fill(-1);for(let i=0;i<C.length;i++){let frame=mode==="global"?0:mode==="page"?pg[i]:cuts.findIndex((a,j)=>j<cuts.length-1&&i>=a&&i<cuts[j+1]);if(frame!==last){x=0;last=frame}if(skip&&om.has(i))continue;ph[i]=x++;}return ph;}
 const scans=[],selected=[];
 for(const mode of ["global","page","chapter"])for(const skip of [false,true]){
  if(modeFilter!=="all"&&modeFilter!==mode||skipFilter!=="all"&&skipFilter!==String(skip))continue;
  const ph=clock(mode,skip),pass=[];for(let q=1;q<=256;q++){let dom=domains(C,known,ph,q);if(dom.every(d=>d.length)){check(dom.every(d=>[1,28,M].includes(d.length)),"domain size");pass.push({q,fixed:dom.filter(d=>d.length===1).length,one:dom.filter(d=>d.length===28).length,free:dom.filter(d=>d.length===M).length,bits:dom.reduce((s,d)=>s+Math.log2(d.length),0)});}}
  scans.push({mode,skip,pass});
  if(pass.length){const x=pass[0];selected.push({mode,skip,...x,ph,dom:domains(C,known,ph,x.q)});}
 }
 const pageContradictions=[];for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++){let a=known[i],b=known[j];if(a.g-pp.get(pg[a.g])===b.g-pp.get(pg[b.g])&&((a.C===b.C)!==(a.P===b.P)))pageContradictions.push({p:[pg[a.g],pg[b.g]],offset:a.g-pp.get(pg[a.g]),C:[a.C,b.C],P:[a.P,b.P]});}
 if(caseFilter==="scan"||!selected.length)return {split,knownN:known.length,scans,pageContradictions,predictions:[]};
 const toks=c.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 function gp(text){const out=[];for(let w of text.toUpperCase().match(/[A-Z]+/g)||[]){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");for(let j=0;j<w.length;){const z=w.startsWith("ING",j)?{t:"ING",i:21}:w.startsWith("IO",j)?{t:"IO",i:27}:toks.find(x=>w.startsWith(x.t,j));check(z,"GP transliteration");out.push(z.i);j+=z.t.length;}}return out;}
 const tapes=donors.map(gp),L=new Float64Array(N*N).fill(.5),U=new Float64Array(N).fill(.5);
 for(const t of tapes){let end=Math.floor(t.length*.57);for(let i=0;i<end;i++){U[t[i]]++;if(i)L[t[i-1]*N+t[i]]++;}}
 for(let a=0;a<N;a++){let s=0;for(let b=0;b<N;b++)s+=L[a*N+b];for(let b=0;b<N;b++)L[a*N+b]=Math.log(L[a*N+b]/s);}
 let u=U.reduce((a,b)=>a+b,0);for(let i=0;i<N;i++)U[i]=Math.log(U[i]/u);
 function sufficient(cipher,ph,q,cut){let E=Array.from({length:q},()=>new Uint16Array(N*N)),S=Array.from({length:q},()=>new Uint16Array(N)),last=-1;for(let i=0;i<cut;i++){if(ph[i]<0)continue;let b=ph[i]%q;if(last>=0&&ph[i]===ph[last]+1)E[b][cipher[last]*N+cipher[i]]++;else S[b][cipher[i]]++;last=i;}return {E,S};}
 /** Group one side of the transition counts, choosing the smaller key domain. */
 function edge(count,da,db){
  const cs=[],ds=[],vs=[];for(let c=0;c<N;c++)for(let d=0;d<N;d++){let v=count[c*N+d];if(v){cs.push(c);ds.push(d);vs.push(v);}}
  const H=new Float64Array(N*N),out=new Float64Array(da.length*db.length);
  if(da.length<=db.length){
   for(let i=0;i<da.length;i++){H.fill(0);let A=maps[da[i]];
    for(let t=0;t<cs.length;t++){let x=A[cs[t]]*N,y=ds[t]*N,v=vs[t];for(let p=0;p<N;p++)H[y+p]+=v*L[x+p];}
    for(let j=0;j<db.length;j++){let B=maps[db[j]],z=0;for(let d=0;d<N;d++)z+=H[d*N+B[d]];out[i*db.length+j]=z;}
   }
  }else{
   for(let j=0;j<db.length;j++){H.fill(0);let B=maps[db[j]];
    for(let t=0;t<cs.length;t++){let x=B[ds[t]],y=cs[t]*N,v=vs[t];for(let p=0;p<N;p++)H[y+p]+=v*L[p*N+x];}
    for(let i=0;i<da.length;i++){let A=maps[da[i]],z=0;for(let c=0;c<N;c++)z+=H[c*N+A[c]];out[i*db.length+j]=z;}
   }
  }
  return out;
 }
 const sample=new Uint16Array(N*N);sample[3*N+5]=3;sample[7*N+5]=4;sample[7*N+21]=2;
 for(const [da,db] of [[[0,43,811],[14,123,725]],[[0,43,811],[14,123]]]){let et=edge(sample,da,db);for(let i=0;i<da.length;i++)for(let j=0;j<db.length;j++){let z=0;for(let c=0;c<N;c++)for(let d=0;d<N;d++)z+=sample[c*N+d]*L[maps[da[i]][c]*N+maps[db[j]][d]];check(Math.abs(z-et[i*db.length+j])<1e-10,"factorized edge");}}
 /** Exact max-product on the cycle with a singleton origin. */
 function fit(cipher,ph,q,dom,cut){
  const {E,S}=sufficient(cipher,ph,q,cut),origin=dom.findIndex(d=>d.length===1);check(origin>=0,"singleton origin");
  const unary=dom.map((d,i)=>Float64Array.from(d,k=>{let z=0,A=maps[k];for(let c=0;c<N;c++)z+=S[i][c]*U[A[c]];return z;}));
  let dp=Float64Array.of(unary[origin][0]),back=Array(q);
  for(let t=1;t<q;t++){let b=(origin+t)%q,a=(b+q-1)%q,da=dom[a],db=dom[b],e=edge(E[b],da,db),next=new Float64Array(db.length).fill(-Infinity),pred=new Int16Array(db.length).fill(-1);
   for(let i=0;i<da.length;i++)for(let j=0;j<db.length;j++){let z=dp[i]+e[i*db.length+j];if(z>next[j]){next[j]=z;pred[j]=i;}}
   for(let j=0;j<db.length;j++)next[j]+=unary[b][j];back[b]=pred;dp=next;
  }
  let a=(origin+q-1)%q,e=edge(E[origin],dom[a],dom[origin]),best=-Infinity,end=-1;
  for(let i=0;i<dp.length;i++){let z=dp[i]+e[i];if(z>best){best=z;end=i;}}
  let key=Array(q),j=end;for(let t=q-1;t>=1;t--){let b=(origin+t)%q;key[b]=dom[b][j];j=back[b][j];}check(j===0,"traceback");key[origin]=dom[origin][0];return {key,best};
 }
 function grade(cipher,ph,key,lo,hi){let last=-1,ll=0,joint=0,n=0,out=[];for(let i=lo;i<hi;i++){if(ph[i]<0)continue;let k=key[ph[i]%key.length],p=maps[k][cipher[i]];check(enc(p,k)===cipher[i],"exact inverse");if(last>=0&&ph[i]===ph[last]+1){let x=L[out.at(-1)*N+p];ll+=x;joint+=x;n++;}else joint+=U[p];out.push(p);last=i;}return {mean:ll/n,joint,n,out};}
 const toyC=[3,9,5,7,2,8,9,5,2],toyPh=Int32Array.from({length:9},(_,i)=>i),toyDom=[[43],[0,14,725],[14,123,811]],toy=fit(toyC,toyPh,3,toyDom,9);
 let brute=-Infinity;for(let x of toyDom[1])for(let y of toyDom[2])brute=Math.max(brute,grade(toyC,toyPh,[43,x,y],0,9).joint);check(Math.abs(brute-toy.best)<1e-10,"tiny exhaustive MAP");
 const plain=tapes.slice(0,2).map(t=>t.slice(Math.floor(t.length*.57)+1000,Math.floor(t.length*.57)+1000+C.length));check(plain.every(t=>t.length===C.length),"plant length");
 const predictions=[];
 for(const r of selected){const {mode,skip,q,ph,dom}=r;
  if(caseFilter==="all"||caseFilter==="original"){
   const f=fit(C,ph,q,dom,split),tr=grade(C,ph,f.key,0,split),ho=grade(C,ph,f.key,split,C.length),ra=grade(C,ph,Array(q).fill(0),split,C.length);
   check(Math.abs(tr.joint-f.best)<1e-7,"original objective");check(known.every(z=>maps[f.key[ph[z.g]%q]][C[z.g]]===z.P),"original anchors");
   predictions.push({mode,skip,q,kind:"original",fixed:r.fixed,one:r.one,free:r.free,key:f.key.map(k=>[1+Math.floor(k/N),k%N]),trainMean:tr.mean,holdMean:ho.mean,rawHoldMean:ra.mean,heldN:ho.out.length,holdPreview:ho.out.slice(0,120).map(x=>c.translit[x]).join(""),heldOutput:ho.out});
  }
  for(let d=0;d<plain.length;d++)if(caseFilter==="all"||caseFilter===String(d)){
   let seed=(0x1a62f931^q^(skip?0x12345678:0)^(mode==="chapter"?0xabcdef01:0)^d)>>>0;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
   const P=plain[d],trueKey=Array.from({length:q},()=>rand()%M),cipher=P.map((p,i)=>ph[i]<0?p:enc(p,trueKey[ph[i]%q])),anchors=known.map(z=>({g:z.g,P:P[z.g]})),D=domains(cipher,anchors,ph,q);check(D.every((v,i)=>v.includes(trueKey[i])),"plant support");
   const F=fit(cipher,ph,q,D,split),G=grade(cipher,ph,F.key,split,C.length),T=grade(cipher,ph,trueKey,split,C.length);check(Math.abs(grade(cipher,ph,F.key,0,split).joint-F.best)<1e-7,"plant objective");
   predictions.push({mode,skip,q,kind:"plant",donor:d,keyMatches:F.key.filter((k,i)=>k===trueKey[i]).length,heldMatches:G.out.filter((p,i)=>p===T.out[i]).length,heldN:T.out.length,heldMean:G.mean,trueMean:T.mean});
  }
 }
 return {split,knownN:known.length,scans,predictions,pageContradictions,tests:{edgeFactorization:true,tinyExhaustiveMAP:true}};
}
const paths=["resources/liber-primus/lp2-corpus.json","im-results/lp2-p6-corridor-allsecret-filter-affine-output.json","resources/control/gibran_prophet_58585.txt","resources/control/shakespeare_first300k.txt","resources/control/emerson_essays_2944.txt"];
if(require.main===module)console.log(JSON.stringify(calc(paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')),...process.argv.slice(2)),null,2));
module.exports={calc,paths};
