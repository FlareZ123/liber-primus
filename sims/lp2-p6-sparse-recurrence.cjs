'use strict';
/** Exact GF(29) sparse crib recurrence test; all finite coefficient vectors, not a score search. */
function run(gp,signedText){
 const P=29,mod=x=>(x%P+P)%P,inv=x=>{for(let i=1;i<P;i++)if(mod(x*i)===1)return i;throw Error("noninvertible")};
 const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
 function spell(w){let s=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S"),a=[];while(s){if(s.startsWith("ING")){a.push(21);s=s.slice(3);continue}if(s.startsWith("IO")){a.push(27);s=s.slice(2);continue}const t=tokens.find(([v])=>s.startsWith(v));if(!t)throw Error(s);a.push(t[1]);s=s.slice(t[0].length)}return a}
 const clear=signedText.split("-----BEGIN PGP SIGNATURE-----")[0],words=clear.slice(clear.indexOf("Hello.")).split(/[^A-Za-z0-9]+/).filter(w=>/^[A-Za-z]+$/.test(w));
 const specs=[[30,112,4],[31,126,3],[32,30,3],[33,132,4],[34,4,2],[35,25,5],[36,169,5,2],[37,146,4],[38,57,6],[39,132,5],[40,71,4],[41,178,7,3],[42,211,8,1]];
 let start=0,rows=[],markers=[],cipher=[];
 for(const [page,offset,len,drop] of specs){const all=gp.pages.find(p=>p.page===page).indices,c=all.slice(offset,offset+len),p=spell(words[page]),positions=Array.from({length:len},(_,j)=>j).filter(j=>j!==drop);if(positions.length!==p.length)throw Error(page);if(drop!==undefined)markers.push(start+offset+drop);rows.push({page,word:words[page],clock:positions.map(j=>start+offset+j),k:positions.map((j,i)=>mod(c[j]-p[i]))});cipher.push(...all);start+=all.length;}
 function obsFor(skip,through){return rows.filter(r=>r.page<=through).flatMap(r=>r.clock.map((t,i)=>[t-(skip?markers.filter(m=>m<t).length:0),r.k[i]]))}
 function rref(A,m){let row=0,piv=[];for(let j=0;j<m;j++){let k=A.findIndex((v,i)=>i>=row&&v[j]);if(k<0)continue;[A[row],A[k]]=[A[k],A[row]];let z=inv(A[row][j]);A[row]=A[row].map(v=>mod(v*z));for(let i=0;i<A.length;i++)if(i!==row&&A[i][j]){let f=A[i][j];A[i]=A[i].map((v,k)=>mod(v-f*A[row][k]))}piv.push(j);row++}return{A,piv,bad:A.some(v=>v.slice(0,m).every(x=>!x)&&v[m])}}
 function solve(obs,d,hold=[]){
  const M=new Map(obs),m=d+1;
  const local=obs.filter(([t])=>Array.from({length:d},(_,i)=>M.has(t-i-1)).every(Boolean)).map(([t,v])=>[...Array.from({length:d},(_,i)=>M.get(t-i-1)),1,v]);
  const {A,piv,bad}=rref(local,m),free=Array.from({length:m},(_,i)=>i).filter(i=>!piv.includes(i));let tested=0,matched=0,homogeneous=0,firstPass=0,solutions=[];
  if(bad)return {d,local:local.length,rank:piv.length,bad,tested,matched,homogeneous,firstPass,solutions};
  let anchors=obs.map(([t])=>t).filter(t=>Array.from({length:d},(_,j)=>M.has(t+j)).every(Boolean));
  function nearest(t){return Math.min(...obs.filter(([x])=>x<t||x>=t+d).map(([x])=>x<t?t-x:x-t-d+1))}
  anchors.sort((a,b)=>nearest(a)-nearest(b));
  const anchor=anchors[0];if(anchor===undefined)throw Error("no anchor");
  const first=obs[0][0],last=obs.at(-1)[0],seed=Array.from({length:d},(_,i)=>M.get(anchor+i)),left=obs.filter(([x])=>x<anchor).reverse(),right=obs.filter(([x])=>x>=anchor+d);
  const reverseFirst=(left[0]&&(!right[0]||anchor-left[0][0]<=right[0][0]-anchor-d+1));
  const c=new Array(m).fill(0),state=new Int16Array(d),reverse=new Int16Array(d),seq=new Int16Array(Math.max(last,...hold.map(x=>x[0]))+1);
  function check(back){
   state.set(seed);let pos=back?anchor:anchor+d-1,targets=back?left:right;
   if(back){let z=inv(c[d-1]);for(let j=0;j<d-1;j++)reverse[j]=mod(-c[d-2-j]*z);reverse[d-1]=z;const cc=mod(-c[d]*z);
    for(const [t,v] of targets){while(pos>t){let z=cc;for(let j=0;j<d;j++)z+=reverse[j]*state[j];for(let j=d-1;j>0;j--)state[j]=state[j-1];state[0]=z%P;pos--}if(state[0]!==v)return false}
   }else{for(const [t,v] of targets){while(pos<t){let z=c[d];for(let j=0;j<d;j++)z+=c[j]*state[d-1-j];for(let j=0;j<d-1;j++)state[j]=state[j+1];state[d-1]=z%P;pos++}if(state[d-1]!==v)return false}}
   return true;
  }
  function test(){for(let i=0;i<piv.length;i++){let v=A[i][m];for(const j of free)v-=A[i][j]*c[j];c[piv[i]]=mod(v)}if(!c[d-1])return;tested++;if(!check(reverseFirst))return;firstPass++;if(!check(!reverseFirst))return;matched++;if(c[d]===0)homogeneous++;
   seq.set(seed,anchor);for(let t=anchor+d;t<seq.length;t++){let v=c[d];for(let j=0;j<d;j++)v+=c[j]*seq[t-j-1];seq[t]=mod(v)}
   let z=inv(c[d-1]);for(let t=anchor-1;t>=0;t--){let v=seq[t+d]-c[d];for(let j=0;j<d-1;j++)v-=c[j]*seq[t+d-j-1];seq[t]=mod(z*v)}
   if(!obs.every(([t,v])=>seq[t]===v))throw Error("replay");
   if(solutions.length<20)solutions.push({coefficients:[...c],initial:Array.from(seq.slice(0,d)),holdMatches:hold.filter(([t,v])=>seq[t]===v).length,holdTotal:hold.length})
  }
  function visit(i){if(i===free.length){test();return}for(let v=0;v<P;v++){c[free[i]]=v;visit(i+1)}}
  visit(0);return{d,local:local.length,rank:piv.length,bad,tested,matched,homogeneous,firstPass,anchor,solutions}
 }
 const results=[];for(const skip of [false,true]){const all=obsFor(skip,42),train=obsFor(skip,38),hold=all.slice(train.length);for(let d=1;d<=5;d++)results.push({clock:skip?"marker-skipped":"physical",scope:"full",...solve(all,d)});results.push({clock:skip?"marker-skipped":"physical",scope:"train",...solve(train,4,hold)})}
 const p=[2,3,5,8,11],seed=[4,17,9,21],stream=[...seed];for(let t=4;t<3109;t++){let v=p[4];for(let j=0;j<4;j++)v+=p[j]*stream[t-j-1];stream.push(mod(v))}
 const train=obsFor(false,38).map(([t])=>[t,stream[t]]),hold=obsFor(false,42).slice(train.length).map(([t])=>[t,stream[t]]);
 const plant=solve(train,4,hold);
 if(!plant.solutions.some(s=>s.coefficients.every((v,i)=>v===p[i])&&s.initial.every((v,i)=>v===seed[i])&&s.holdMatches===hold.length))throw Error("plant failed");
 return {observations:rows,markers,length:cipher.length,results,plant}
}
if(require.main===module){const fs=require('node:fs');const root=require('node:path').resolve(__dirname,'..');const read=p=>fs.readFileSync(require('node:path').join(root,p),'utf8');console.log(JSON.stringify(run(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),read('resources/historical/cicada2016-4gq25-outguess.asc')),null,2));}
module.exports={run};
