'use strict';
// Exact p4–p7 to p50 row bridge and candidate polynomial inverse.
const Q=29,R=32,C=29,W=R*C,mod=x=>(x%Q+Q)%Q;
const inv=Array.from({length:Q},(_,x)=>Array.from({length:Q},(_,y)=>y).find(y=>mod(x*y)===1));
function transpose(A){return A[0].map((_,j)=>A.map(r=>r[j]))}
function dot(a,b){return mod(a.reduce((s,x,i)=>s+x*b[i],0))}
function rref(A){A=A.map(r=>r.map(mod));const piv=[];let k=0;for(let c=0;c<A[0].length&&k<A.length;c++){let z=k;while(z<A.length&&!A[z][c])z++;if(z===A.length)continue;[A[k],A[z]]=[A[z],A[k]];const u=inv[A[k][c]];A[k]=A[k].map(x=>mod(x*u));for(let i=0;i<A.length;i++)if(i!==k&&A[i][c]){let f=A[i][c];A[i]=A[i].map((x,j)=>mod(x-f*A[k][j]))}piv.push(c);k++}return {A,piv}}
function rank(A){return rref(A).piv.length}
function nullspace(A){const {A:M,piv}=rref(A),out=[];for(let j=0;j<M[0].length;j++)if(!piv.includes(j)){let v=Array(M[0].length).fill(0);v[j]=1;for(let i=0;i<piv.length;i++)v[piv[i]]=mod(-M[i][j]);out.push(v)}return out}
function evaluate(a,x){let z=0;for(let j=a.length-1;j>=0;j--)z=mod(z*x+a[j]);return z}
function interpolate(y,x){let s=0;for(let i=0;i<y.length;i++){let n=1,d=1;for(let j=0;j<y.length;j++)if(i!==j){n=mod(n*(x-j));d=mod(d*(i-j))}s=mod(s+y[i]*n*inv[d])}return s}
function rowset(grid,radix,kind){const A=radix===59?grid.alphabet.replace('f',''):grid.alphabet;
 const v=grid.pages.flatMap(p=>p.tokens).map(t=>radix*A.indexOf(t[0])+A.indexOf(t[1]));
 if(v.length!==256||v.some(x=>x<0||x>255))throw Error("invalid grid");
 return Array.from({length:R},(_,i)=>{const w=v.slice(8*i,8*i+8);return kind==='low'?w.map(x=>x%Q):kind==='high'?w.map(x=>Math.floor(x/Q)):w.flatMap(x=>[Math.floor(x/Q),x%Q])})}
function ioc(a){let n=Array(Q).fill(0);for(let x of a)n[x]++;return n.reduce((s,x)=>s+x*(x-1),0)/(a.length*(a.length-1))}
function scorer(native){let n=Array.from({length:Q},()=>Array(Q).fill(0.5)),r=Array(Q).fill(Q*0.5);for(let i=1;i<native.length;i++){n[native[i-1]][native[i]]++;r[native[i-1]]++}return a=>{let s=0;for(let i=1;i<a.length;i++)s+=Math.log(n[a[i-1]][a[i]]/r[a[i-1]]);return s/(a.length-1)}}
function run(corpus,grid,native){
 const original=corpus.pages.filter(p=>p.page>=4&&p.page<=7).flatMap(p=>p.indices);
 if(original.length!==W)throw Error("bad raster");
 const ct=Array.from({length:R},(_,i)=>original.slice(i*C,(i+1)*C));
 const score=scorer(native),cut=20*C;
 const metrics=a=>({ioc:ioc(a),train:score(a.slice(0,cut)),held:score(a.slice(cut)),whole:score(a)});
 const bank=[];for(let t=0;t+W<=native.length;t++)bank.push(metrics(native.slice(t,t+W)));
 const minimum=Object.fromEntries(Object.keys(bank[0]).map(k=>[k,Math.min(...bank.map(x=>x[k]))]));
 const direct=[],compat=[],ranks={},centeredRanks={};
 const rankCentered=D=>rank(D.slice(1).map(row=>row.slice(1).map((x,j)=>mod(x-row[0]-D[0][j+1]+D[0][0]))));
 for(let off=0;off+W<=native.length;off++){
   const D=ct.map((row,r)=>row.map((v,j)=>mod(v-native[off+r*C+j])));
   const x=rank(D),y=rankCentered(D);ranks[x]=(ranks[x]||0)+1;centeredRanks[y]=(centeredRanks[y]||0)+1;
 }
 for(let radix of [59,60])for(let kind of ['low','high','both']){
   const B=rowset(grid,radix,kind),X=B.map(r=>[1,...r]),N=nullspace(transpose(X));
   for(let v of N)for(let col of transpose(X))if(dot(v,col)!==0)throw Error("nullspace error");
   let survivors=[],least=Infinity,best=-1;
   for(let off=0;off+W<=native.length;off++){
     let mismatch=0;
     for(let v of N)for(let col=0;col<C;col++){
       let z=0;for(let r=0;r<R;r++)z+=v[r]*(ct[r][col]-native[off+r*C+col]);
       if(mod(z)!==0)mismatch++;
     }
     if(mismatch===0)survivors.push(off);
     if(mismatch<least){least=mismatch;best=off}
   }
   // Independent planted source affine mask, including arbitrary column constants.
   const plant=native.slice(0,W),D=X.map(row=>Array.from({length:C},(_,j)=>mod(row.reduce((s,x,i)=>s+x*mod(11+i*7+j*13+i*j*j+i*i*j),0))));
   const pc=D.map((row,r)=>row.map((x,j)=>mod(x+plant[r*C+j])));
   let control=0;
   for(let v of N)for(let j=0;j<C;j++)if(dot(v,pc.map((row,r)=>row[j]-plant[r*C+j]))===0)control++;
   if(control!==N.length*C||rank(D)>rank(X)||rankCentered(D)>rank(X)-1)throw Error("plant error");
   // Reverse: all affine maps from the ciphertext row to the numeric row.
   const Y=ct.map(r=>[1,...r]),M=nullspace(transpose(Y));
   const reverseResiduals=M.map(v=>transpose(B).map(col=>dot(v,col)));
   compat.push({radix,kind,inputRank:rank(X),constraints:N.length*C,windows:bank.length,survivors,leastMismatch:least,bestOffset:best,plantMatches:control,plantRank:rank(D),plantCenteredRank:rankCentered(D),reverseRank:rank(Y),reverseResiduals});
   for(let type of ['coefficients','evaluations']){
     const key=B.flatMap(w=>Array.from({length:C},(_,j)=>type==='coefficients'?evaluate(w,j):interpolate(w,j)));
     if(type==='evaluations')for(let r=0;r<R;r++)for(let j=0;j<B[r].length;j++)if(key[r*C+j]!==B[r][j])throw Error("interpolation wrong");
     for(let sign of [-1,1]){
       const p=original.map((x,i)=>mod(x+sign*key[i]));
       if(p.some((x,i)=>mod(x-sign*key[i])!==original[i]))throw Error("replay");
       const planted=plant.map((x,i)=>mod(x-sign*key[i]));
       if(planted.some((x,i)=>mod(x+sign*key[i])!==plant[i]))throw Error("plant replay");
       direct.push({radix,kind,type,sign,...metrics(p),plaintext:p.map(x=>corpus.translit[x]).join(' ')});
     }
   }
 }
 direct.sort((a,b)=>b.train-a.train);
 return {bank:{windows:bank.length,minimum},cipher:metrics(original),ranks,centeredRanks,direct,compat};
}
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8'));
 console.log(JSON.stringify(run(read('resources/liber-primus/lp2-corpus.json'),read('resources/liber-primus/lp2-grid-256.json'),read('resources/derived/dukotah-r37-lp1-map-runes.json').key),null,2));
}
module.exports={run};
