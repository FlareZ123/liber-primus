"use strict";
/** Exact affine + arbitrary row permutation necessary condition over GF(29). */
function experiment(raw){
 const gp=JSON.parse(raw[0]),gold=JSON.parse(raw[1]),q=29,n=7,d=6,m=29,L=174;
 const mod=x=>(x%q+q)%q,iv=Array(q).fill(0),assert=(x,s)=>{if(!x)throw Error(s)};
 for(let i=1;i<q;i++)for(let j=1;j<q;j++)if(i*j%q===1)iv[i]=j;
 const alph=gp.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length),ix=new Map(gp.runes.map((x,i)=>[x,i]));
 function native(t){const out=[];for(const w of t.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S").match(/[A-Z]+/g)||[]){for(let i=0;i<w.length;){if(w.startsWith("ING",i)){out.push(21);i+=3}else if(w.startsWith("IO",i)){out.push(27);i+=2}else{const z=alph.find(a=>w.startsWith(a.s,i));assert(z,"unmapped");out.push(z.i);i+=z.s.length}}}return Uint8Array.from(out)}
 const donors=raw.slice(2).map((x,i)=>({name:["Shakespeare","Gibran","Emerson"][i],a:native(x)})).concat(gold.sections.map(s=>({name:s.name,a:Uint8Array.from([...s.source_text].map(x=>ix.get(x)).filter(x=>x!==undefined))})));
 const C=gp.pages.find(x=>x.page===47).indices.slice(38,212);
 assert(C.length===L&&C.slice(0,6).join()==="1,3,15,4,7,25"&&C.slice(-6).join()==="19,1,10,27,11,3","rectangle");
 assert(donors.reduce((s,x)=>s+Math.max(0,x.a.length-L+1),0)===602094,"native registration");
 const G=new Int32Array(n*n),A=new Int32Array(n*2*n),x=new Int32Array(n),y=new Int32Array(n);
 function row(a,o,v){v[0]=1;for(let i=1;i<n;i++)v[i]=a[o+i-1]}
 function update(a,o,sign){row(a,o,x);for(let i=0;i<n;i++)for(let j=0;j<n;j++)G[i*n+j]+=sign*x[i]*x[j]}
 function inverse(){const w=2*n;for(let i=0;i<n;i++){for(let j=0;j<n;j++){A[i*w+j]=mod(G[i*n+j]);A[i*w+n+j]=+(i===j)}}for(let j=0;j<n;j++){let i=j;while(i<n&&!A[i*w+j])i++;if(i===n)return false;if(i!==j)for(let k=j;k<w;k++){let z=A[i*w+k];A[i*w+k]=A[j*w+k];A[j*w+k]=z}let z=iv[A[j*w+j]];for(let k=j;k<w;k++)A[j*w+k]=A[j*w+k]*z%q;for(i=0;i<n;i++)if(i!==j){let f=A[i*w+j];if(f)for(let k=j;k<w;k++)A[i*w+k]=mod(A[i*w+k]-f*A[j*w+k])}}return true}
 function bilin(v,u){let s=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)s+=v[i]*A[i*2*n+n+j]*u[j];return mod(s)}
 function init(a,o){G.fill(0);for(let i=0;i<m;i++)update(a,o+d*i,1)}
 function diag(a,o){let h=Array(q).fill(0);for(let i=0;i<m;i++){row(a,o+d*i,x);h[bilin(x,x)]++}return h}
 function sig(a,o){let out=[];for(let i=0;i<m;i++){row(a,o+d*i,x);let h=Array(q).fill(0);for(let j=0;j<m;j++){row(a,o+d*j,y);h[bilin(x,y)]++}out.push(bilin(x,x)+":"+h.join(","))}return out.sort().join("|")}
 function target(a){init(a,0);assert(inverse(),"nonsingular Gram");return {hist:diag(a,0),sig:sig(a,0)}}
 function scan(t,ds){let out=[];for(const {name,a} of ds){let singular=0,diagPass=0,fullPass=[],windows=Math.max(0,a.length-L+1);for(let phase=0;phase<d&&phase<windows;phase++){init(a,phase);for(let o=phase;o<windows;o+=d){if(!inverse())singular++;else{let h=t.hist.slice(),ok=true;for(let i=0;i<m;i++){row(a,o+d*i,x);if(--h[bilin(x,x)]<0){ok=false;break}}if(ok){diagPass++;if(sig(a,o)===t.sig)fullPass.push(o)}}if(o+d<windows){update(a,o,-1);update(a,o+L,1)}}}out.push({name,windows,singular,diagPass,fullPass})}return out}
 const orig=target(C);
 let seed=0x473301;function rnd(k){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%k}
 function shuffledPlant(p){let rows=Array.from({length:m},(_,i)=>Array.from(p.slice(d*i,d*i+d))); 
 for(let t=0;t<20;t++){let i=rnd(d),j=(i+1+rnd(d-1))%d,k=1+rnd(q-1);for(const r of rows)r[i]=mod(r[i]+k*r[j])}
 const b=Array.from({length:d},()=>rnd(q));for(const r of rows)for(let i=0;i<d;i++)r[i]=mod(r[i]+b[i]);
 for(let i=m-1;i>0;i--){let j=rnd(i+1);[rows[i],rows[j]]=[rows[j],rows[i]]}return rows.flat()}
 let controls=[];const g=donors[1];for(let k=0;k<12;k++){let off=3301+193*k,p=g.a.slice(off,off+L);init(p,0);if(!inverse()){controls.push({off,skippedSingular:true});continue}let t=target(p),s=target(shuffledPlant(p));assert(t.hist.join()===s.hist.join()&&t.sig===s.sig,"affine+permutation invariant");controls.push({off,invariant:true});}
 let control=controls.find(x=>x.invariant);let planted=scan(target(shuffledPlant(g.a.slice(control.off,control.off+L))),[g]);assert(planted[0].fullPass.includes(control.off),"blind donor recovered");
 return {scope:"p47[38,212), arbitrary invertible affine six-rune map and arbitrary permutation of all 29 rows; no within-row phase or overlap",originalHistogram:orig.hist,controls,planted,original:scan(orig,donors)};
}
module.exports={experiment};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");const files=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"];console.log(JSON.stringify(experiment(files.map(p=>fs.readFileSync(path.join(root,p),"utf8"))),null,2));}
