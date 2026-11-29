// Agent8 #3600: exact losslessness obstruction for fixed-width feedback.
const fs=require("node:fs");
const experiment=function experiment(corpus){
 const assert=(v,s)=>{if(!v)throw Error(s)};const mod=(n,q)=>(n%q+q)%q;
 function* maps(q,perm){const f=Array(q).fill(0);function* go(i,mask){if(i===q){yield f.slice();return}for(let j=0;j<q;j++){if(perm&&(mask>>j&1))continue;f[i]=j;yield*go(i+1,mask|(1<<j))}}yield*go(0,0)}
 function send(p,Q,prev,f,q){if(!p)return [0,Q];let c=mod(p+Q[0],q),j=0;if(c===prev){const k=Q.findIndex(x=>x!==Q[0]);if(k>0){j=k;c=mod(p+Q[j],q)}}return [c,Q.slice(j+1).concat(Q.slice(0,j),f[p])]}
 function support(C,w,f,q){let states=[];for(let k=0;k<q;k++){let p=mod(C[0]-k,q);if(p)states.push(Array(w-1).fill(k).concat(f[p]))}for(let t=1;t<C.length;t++){const ns=new Map;for(const Q of states){for(let p=0;p<q;p++){const [c,R]=send(p,Q,C[t-1],f,q);if(c===C[t])ns.set(R.join(","),R)}}states=[...ns.values()];if(!states.length)break}return states.length>0}
 let bijChecks=0,fnChecks=0,constantControls=0;
 for(const q of [3,5,7])for(const f of maps(q,true))for(const w of [2,3,4,8,13])for(let a=1;a<q;a++)for(let b=1;b<q;b++)if(a!==b){assert(!support([a,b,b],w,f,q),"aabb support");bijChecks++}
 for(const q of [3,5])for(const f of maps(q,false))for(const w of [2,3,4,8,13]){
   const C=[1,1];for(let a=2;a<q;a++)C.push(a,a); // first 1 is already the second symbol of the initial triple.
   const constant=f.slice(1).every(x=>x===0);
   assert(support(C,w,f,q)===constant,"nonbijective family");fnChecks++;if(constant)constantControls++;
 }
 function counts(q,N){let R=1n,S=0n,D=0n,T=0n;for(let i=0;i<N;i++){[R,S,D,T]=[R+S+D+T,BigInt(q-1)*R+BigInt(q-2)*(S+T),S+D,BigInt(q-2)*D]}return [R,S,D,T]}
 let dfaChecks=0;for(const q of [3,5])for(let n=0;n<=7;n++){let good=0;function dfs(a){if(a.length===n){good++;return}for(let c=0;c<q;c++){const [x,y,z]=a.slice(-3);if(a.length>=3&&x!==0&&z!==0&&x===y&&z!==y&&z===c)continue;dfs(a.concat(c))}}dfs([]);assert(counts(q,n).reduce((a,b)=>a+b,0n)===BigInt(good),"DFA");dfaChecks++}
 const C=corpus.pages.slice(0,56).flatMap(x=>x.indices),N=C.length;assert(N===12956,"original count");let forbidden=[];for(let i=0;i+3<N;i++){const [a,b,c,d]=C.slice(i,i+4);if(a&&c&&a===b&&c===d&&a!==c)forbidden.push(i)}
 const q=29n,ws=[2,3,4,5,8,13],caps={};for(const w of ws)caps[w]={firstTerminal:null,firstDraws:null};
 function log2int(x){const s=x.toString(2),k=Math.min(s.length,52);return s.length-k+Math.log2(parseInt(s.slice(0,k),2))}
 const outputs=[];let R=1n,S=0n,D=0n,T=0n,total=1n;
 for(let n=1;n<=70000;n++){
   [R,S,D,T]=[R+S+D+T,28n*R+27n*(S+T),S+D,27n*D];total*=q;
   for(const w of ws){const k=q**BigInt(w),upper=(R+S)*k+D*28n+T*56n,draws=upper*BigInt(n*w+1);
    if(caps[w].firstTerminal===null&&upper<total)caps[w].firstTerminal=n;
    if(caps[w].firstDraws===null&&draws<total)caps[w].firstDraws=n;
    if(n===N||n===30000){const multiplicity=(total+upper-1n)/upper,drawMultiplicity=(total+draws-1n)/draws;outputs.push({n,w,terminalCollision:upper<total,terminalAndDrawCollision:draws<total,multiplicityLower:multiplicity.toString(),drawMultiplicityLower:drawMultiplicity.toString(),log2TerminalRatio:log2int(total)-log2int(upper),log2DrawRatio:log2int(total)-log2int(draws)})}
   }
   if(n>=30000&&ws.every(w=>caps[w].firstTerminal!==null&&caps[w].firstDraws!==null))break;
 }
 return {sourceRunes:N,forbiddenOriginalOffsets:forbidden,bijChecks,fnChecks,constantControls,dfaChecks,caps,outputs}
};
const corpus=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));
console.log(JSON.stringify(experiment(corpus),null,2));
