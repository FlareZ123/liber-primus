"use strict";
/** Sparse known-source p6 corridor -> all-secret GF(29^2) affine state receiver.
 * Field u^2=3u+8, primitive Q=17+24u from p3/p15/p57.
 * Exact all-secret affine recurrence; optional fixed p50 forcing.
 * Candidate source words are not authenticated LP2 plaintext.
 */
const N=841,M=29,mod=x=>((x%M)+M)%M,encode=(x,y)=>mod(x)+M*mod(y);
function field(){
 const add=new Uint16Array(N*N),sub=new Uint16Array(N*N),mul=new Uint16Array(N*N),inv=new Uint16Array(N);
 for(let a=0;a<N;a++){const x=a%M,y=Math.floor(a/M);for(let b=0;b<N;b++){const z=b%M,w=Math.floor(b/M),i=a*N+b;add[i]=encode(x+z,y+w);sub[i]=encode(x-z,y-w);mul[i]=encode(x*z+8*y*w,x*w+y*z+3*y*w);if(mul[i]===1)inv[a]=b;}}
 const A=(x,y)=>add[x*N+y],S=(x,y)=>sub[x*N+y],P=(x,y)=>mul[x*N+y];
 const Q=encode(17,24),log=new Int16Array(N).fill(-1);let v=1;for(let i=0;i<840;i++){if(log[v]>=0)throw Error("Q not primitive");log[v]=i;v=P(v,Q);}if(v!==1)throw Error("Q closure");
 const out={x:Array.from({length:N},(_,x)=>x%M),y:Array.from({length:N},(_,x)=>Math.floor(x/M)),trace:[],norm:[],log:[]};
 for(let s=0;s<N;s++){const x=s%M,y=Math.floor(s/M);out.trace.push(mod(2*x+3*y));out.norm.push(mod(x*x+3*x*y-8*y*y));out.log.push(s?log[s]%M:0);}
 return {A,S,P,inv,out};
}
function parse(gp,signed){
 const words=signed.split("\n\n").slice(1).join("\n\n").split("-----BEGIN PGP SIGNATURE-----")[0].split(/7A35090F/i)[0].match(/[A-Za-z]+/g).map(x=>x.toUpperCase());
 if(words.length!==43||words[30]!=="SEEK"||words[42]!=="OPENPGP")throw Error("source register");
 const tok=gp.translit.map((t,i)=>({t,i})).sort((a,b)=>b.t.length-a.t.length);
 function native(w){w=w.replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");const a=[];for(let i=0;i<w.length;){const t=w.startsWith("ING",i)?{t:"ING",i:21}:w.startsWith("IO",i)?{t:"IO",i:27}:tok.find(t=>w.startsWith(t.t,i));if(!t)throw Error(w);a.push(t.i);i+=t.t.length;}return a;}
 const starts=[112,126,30,132,4,25,169,146,57,132,71,178,211],remove={36:2,41:3,42:1},tape=gp.pages.slice(0,56).flatMap(p=>p.indices),offset=[0];for(const p of gp.pages.slice(0,56))offset.push(offset.at(-1)+p.indices.length);
 const points=[],rows=[];
 for(let page=30;page<=42;page++){
  const p=native(words[page]),start=starts[page-30],r=remove[page],C=gp.pages[page].indices.slice(start,start+p.length+(r===undefined?0:1)),row=[];
  if(r!==undefined&&C[r]!==({36:4,41:0,42:0})[page])throw Error("marker");
  for(let j=0,k=0;j<C.length;j++)if(j!==r){const key=mod(C[j]-p[k]),raw=offset[page]+start+j;row.push(key);points.push({page,raw,packed:points.length,key,c:C[j],p:p[k++]});}
  rows.push({page,word:words[page],key:row,rawStart:offset[page]+start});
 }
 if(points.length!==57||rows[3].key.join(",")!=="25,5,26,2"||rows[12].key.join(",")!=="7,1,12,23,13,2,18")throw Error("corridor drift");
 return {points,rows,tape};
}
function forceTable(grid,mode){
 const bytes=grid.pages.flatMap(p=>p.bytes),t=grid.pages.flatMap(p=>p.tokens),alpha=grid.alphabet;
 if(bytes.length!==256)throw Error("grid");
 if(mode==="none")return [0];
 if(mode==="byte")return bytes.map(x=>encode(x%M,Math.floor(x/M)));
 if(mode==="digits")return t.map(x=>encode(alpha.indexOf(x[0]),alpha.indexOf(x[1])));
 throw Error("force");
}
function observations(points,opt,F){
 const by=new Map(),pair=opt.output==="pair";
 for(const p of points){
  const j=p[opt.clock],t=pair?Math.floor((j+opt.origin)/2):j,axis=pair?(j+opt.origin)%2:0;
  if(!by.has(t))by.set(t,[]);
  by.get(t).push({key:p.key,axis:opt.reverse?1-axis:axis,page:p.page});
 }
 const rows=[];
 for(const [t,obs] of by){const allowed=[];for(let s=0;s<N;s++){const ok=obs.every(x=>pair?(x.axis?s>=0&&Math.floor(s/M)===x.key:s%M===x.key):F.out[opt.output][s]===x.key);if(ok)allowed.push(s);}
  rows.push({t,obs,allowed,mask:Uint8Array.from({length:N},(_,s)=>allowed.includes(s)?1:0),train:obs.every(x=>x.page>=32&&x.page<=39)});}
 return rows.sort((a,b)=>a.t-b.t);
}
function solver(points,opt,F,force,control=null){
 const rows=observations(points,opt,F),train=rows.filter(x=>x.train),hold=rows.filter(x=>!x.train),by=new Map(train.map(x=>[x.t,x]));
 const pairs=train.filter(x=>by.has(x.t+1)).map(x=>[x,by.get(x.t+1)]).sort((x,y)=>x[0].allowed.length*x[1].allowed.length-y[0].allowed.length*y[1].allowed.length||x[0].t-y[0].t);
 if(!pairs.length)throw Error("no consecutive anchors");
 const [r0,r1]=pairs[0],t0=r0.t,max=rows.at(-1).t,{A,S,P,inv}=F;
 const tests=train.filter(x=>x!==r0&&x!==r1).sort((a,b)=>Math.min(Math.abs(a.t-t0),10000)-Math.min(Math.abs(b.t-t0),10000)||a.allowed.length-b.allowed.length);
 let total=0,fit=0,held=0;const passes=new Uint32Array(tests.length+1),survivors=[];
 for(let a=1;a<N;a++){
  const pow=new Uint16Array(max+1),g=new Uint16Array(max+1),z=new Uint16Array(max+1);pow[0]=1;
  for(let t=0;t<max;t++){pow[t+1]=P(a,pow[t]);g[t+1]=A(P(a,g[t]),1);z[t+1]=A(P(a,z[t]),force[t%force.length]);}
  const ainv=inv[pow[t0]];
  for(const s of r0.allowed)for(const u of r1.allowed){
   total++;const b=S(S(u,P(a,s)),force[t0%force.length]),seed=P(ainv,S(S(s,P(g[t0],b)),z[t0]));
   function at(t){return A(A(P(pow[t],seed),P(g[t],b)),z[t]);}
   passes[0]++;let j=0;for(;j<tests.length;j++){const r=tests[j];if(!r.mask[at(r.t)])break;passes[j+1]++;}
   if(j<tests.length)continue;
   fit++;const fail=hold.reduce((n,r)=>n+r.obs.filter(x=>opt.output==="pair"?(x.axis?Math.floor(at(r.t)/M)!==x.key:at(r.t)%M!==x.key):F.out[opt.output][at(r.t)]!==x.key).length,0);
   if(!fail)held++;
   if(survivors.length<100)survivors.push({a,b,seed,fail});
  }
 }
 return {opt,anchor:[r0.t,r1.t],anchorSizes:[r0.allowed.length,r1.allowed.length],trainPoints:train.reduce((n,r)=>n+r.obs.length,0),heldPoints:hold.reduce((n,r)=>n+r.obs.length,0),total,fit,held,passes:Array.from(passes),survivors,control:control?{...control,found:survivors.some(x=>x.a===control.a&&x.b===control.b&&x.seed===control.seed)}:undefined};
}
function generate(F,force,opt,param,length){
 const {a,b,seed}=param,{A,P}=F;let s=seed,keys=[];
 for(let t=0;keys.length<length+2;t++){
  if(opt.output==="pair"){const p=[s%M,Math.floor(s/M)];if(opt.reverse)p.reverse();keys.push(...p);}else keys.push(F.out[opt.output][s]);
  s=A(A(P(a,s),b),force[t%force.length]);
 }
 return opt.output==="pair"?keys.slice(opt.origin,opt.origin+length):keys.slice(0,length);
}
function run(gp,grid,signed,opt){
 const F=field(),data=parse(gp,signed),force=forceTable(grid,opt.force),original=solver(data.points,opt,F,force),len=opt.clock==="raw"?data.tape.length:data.points.length;
 const param={a:encode(11,7),b:encode(3,19),seed:encode(21,9)},trueK=generate(F,force,opt,param,len);
 const planted=data.points.map(p=>({...p,key:trueK[p[opt.clock]]})),control=solver(planted,opt,F,force,param);
 if(!control.fit||!control.held)throw Error("lost positive");
 const same=control.survivors.filter(x=>x.fail===0).map(x=>generate(F,force,opt,x,len).every((v,i)=>v===trueK[i]));
 return {rows:data.rows,original,control:{...control,predictionAgreement:same.every(Boolean),completeSurvivors:control.survivors.length===control.fit}};
}
if(typeof module!=="undefined")module.exports={run,field,parse,solver,generate,forceTable};
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),read=p=>fs.readFileSync("resources/"+p,"utf8");const gp=JSON.parse(read("liber-primus/lp2-corpus.json")),grid=JSON.parse(read("liber-primus/lp2-grid-256.json")),signed=read("historical/cicada2016-4gq25-outguess.asc");console.log(JSON.stringify(run(gp,grid,signed,JSON.parse(process.argv[2]||'{"clock":"raw","output":"pair","origin":0,"reverse":false,"force":"none"}')),null,2));}
