"use strict";
const fs=require("node:fs");
function experiment(inputs) {
  const c=JSON.parse(inputs[0]), g=JSON.parse(inputs[1]), ix=new Map(c.runes.map((r,i)=>[r,i]));
  const extract=s=>[...s].filter(r=>ix.has(r)).map(r=>ix.get(r));
  const mod=x=>(x+29)%29, key=[0,10,4,0,1,19,0,18,4,18,9,0,18], planted=[18,0,4,1,18,0,10,9,0,19,4,0,18];
  const encode=(p,k)=>{let j=0;return p.map(x=>x===0?0:(x+k[j++%k.length])%29)};
  const truth=extract(g.sections[5].source_text), cipher=extract(inputs[2].split("$")[5]);
  if(JSON.stringify(encode(truth,key))!==JSON.stringify(cipher))throw Error("historic cipher mismatch");
  const uni=Array(29).fill(.5), bi=Array.from({length:29},()=>Array(29).fill(.5));
  for(const s of [0,1,2,6,7,8]){const p=extract(g.sections[s].source_text);for(let i=0;i<p.length;i++){uni[p[i]]++;if(i)bi[p[i-1]][p[i]]++}}
  const lognorm=a=>{const sum=a.reduce((x,y)=>x+y);return a.map(v=>Math.log(v/sum))};
  const u=lognorm(uni),b=bi.map(lognorm);
  const score=p=>p.reduce((s,x,i)=>s+(i?b[p[i-1]][x]:u[x]),0);
  function solve(C,inventory){
    const q=inventory.length,v=[...new Set(inventory)].sort((a,b)=>a-b),m=v.length,lim=v.map(x=>inventory.filter(y=>x===y).length);
    const stride=[];let S=1;for(const n of lim){stride.push(S);S*=n+1}
    const depth=new Uint8Array(S),used=new Uint8Array(S*m);
    for(let s=0;s<S;s++)for(let k=0;k<m;k++){const n=Math.floor(s/stride[k])%(lim[k]+1);used[s*m+k]=n;depth[s]+=n}
    const zero=C.reduce((a,x,i)=>(x===0&&a.push(i),a),[]);
    if(zero.length>20)throw Error("hold mask limit");
    let best=null,legalPairs=0,feasibleMasks=0;
    for(let mask=0;mask<2**zero.length;mask++){
      const holds=new Set(zero.filter((_,i)=>(mask>>i)&1)), phase=[],allowed=new Uint8Array(q*m).fill(1),U=new Float64Array(q*m),E=new Float64Array(q*m*m);
      let j=0,constant=0;
      for(let i=0;i<C.length;i++){
        if(holds.has(i))phase.push(-1);else{phase.push(j);for(let k=0;k<m;k++)if(C[i]===v[k])allowed[j*m+k]=0;j=(j+1)%q}
      }
      if(Array.from({length:q},(_,j)=>allowed.subarray(j*m,(j+1)*m).some(Boolean)).some(x=>!x))continue;
      for(let i=0;i<C.length;i++){
        const p=phase[i],prev=i?phase[i-1]:-2;
        if(p<0){if(!i)constant+=u[0];else if(prev<0)constant+=b[0][0];else for(let k=0;k<m;k++)U[prev*m+k]+=b[mod(C[i-1]-v[k])][0]}
        else if(!i){for(let k=0;k<m;k++)U[p*m+k]+=u[mod(C[i]-v[k])]}
        else if(prev<0){for(let k=0;k<m;k++)U[p*m+k]+=b[0][mod(C[i]-v[k])]}
        else{if(p!==(prev+1)%q)throw Error("phase");for(let a=0;a<m;a++)for(let k=0;k<m;k++)E[(prev*m+a)*m+k]+=b[mod(C[i-1]-v[a])][mod(C[i]-v[k])]}
      }
      let maskPairs=0;
      for(let f=0;f<m;f++){
        if(!allowed[f])continue;
        const dp=new Float64Array(S*m).fill(-Infinity),ways=new Float64Array(S*m),parent=new Int8Array(S*m).fill(-1);
        dp[stride[f]*m+f]=U[f];ways[stride[f]*m+f]=1;
        for(let s=1;s<S-1;s++){
          const d=depth[s];if(!d||d>=q)continue;
          for(let a=0;a<m;a++){
            const at=s*m+a;if(!ways[at])continue;
            for(let k=0;k<m;k++){
              if(used[s*m+k]===lim[k]||!allowed[d*m+k])continue;
              const to=(s+stride[k])*m+k;ways[to]+=ways[at];
              const val=dp[at]+U[d*m+k]+E[((d-1)*m+a)*m+k];
              if(val>dp[to]){dp[to]=val;parent[to]=a}
            }
          }
        }
        for(let a=0;a<m;a++){
          const at=(S-1)*m+a;maskPairs+=ways[at];if(!ways[at])continue;
          const val=dp[at]+E[((q-1)*m+a)*m+f]+constant;
          if(!best||val>best.score){
            const order=[];let s=S-1,k=a;
            while(s){order.push(v[k]);const old=k;k=parent[s*m+k];s-=stride[old]}
            order.reverse();
            const plain=C.map((x,i)=>phase[i]<0?0:mod(x-order[phase[i]]));
            if(Math.abs(score(plain)-val)>1e-8||JSON.stringify(encode(plain,order))!==JSON.stringify(C))throw Error("DP replay");
            best={score:val,key:order,plain,holdPositions:[...holds],endPhase:j};
          }
        }
      }
      if(maskPairs)feasibleMasks++;
      legalPairs+=maskPairs;
    }
    return {best,legalPairs,feasibleMasks,masks:2**zero.length,states:S,zeros:zero.length};
  }
  function continuation(C,k,start,prev){
    let states=new Map([[start*29+prev,{score:0,phase:start,last:prev,parent:null}]]);
    const getBest=()=>[...states.values()].reduce((a,x)=>!a||x.score>a.score?x:a,null);
    let processed=0;
    for(const x of C){
      const next=new Map();
      const add=(old,p,j)=>{const s=old.score+b[old.last][p],id=j*29+p;if(!next.has(id)||s>next.get(id).score)next.set(id,{score:s,phase:j,last:p,parent:old})};
      for(const old of states.values()){if(x===0)add(old,0,old.phase);const p=mod(x-k[old.phase]);if(p!==0)add(old,p,(old.phase+1)%k.length)}
      if(!next.size)break;states=next;processed++;
    }
    let best=getBest(),plain=[];const s=best.score;while(best.parent){plain.push(best.last);best=best.parent}plain.reverse();
    return {processed,complete:processed===C.length,score:s,plain};
  }
  function run(C,P,inventory,label){
    const n=160,train=solve(C.slice(0,n),inventory);
    if(!train.best)return {label,n,total:C.length,train};
    const t=train.best,held=continuation(C.slice(n),t.key,t.endPhase,t.plain.at(-1));
    const all=t.plain.concat(held.plain);
    if(JSON.stringify(encode(all,t.key))!==JSON.stringify(C.slice(0,all.length)))throw Error("full replay");
    return {label,n,total:C.length,train,held,trainMean:t.score/n,heldMean:held.processed?held.score/held.processed:null,trainCorrect:P?t.plain.filter((x,i)=>x===P[i]).length:null,heldCorrect:P?held.plain.filter((x,i)=>x===P[n+i]).length:null,preview:all.slice(0,100).map(x=>c.translit[x]).join("")};
  }
  // Tiny independent exhaustive key/mask check.
  const tinyKey=[0,2,2,5],tinyP=[1,0,5,0,27,3,0,8,4,6,1],tinyC=encode(tinyP,tinyKey),tiny=solve(tinyC,tinyKey);
  let brute=-Infinity,bruteCount=0;
  function enumerate(prefix,left){if(!left.length){function dfs(i,j,p){if(i===tinyC.length){brute=Math.max(brute,score(p));bruteCount++;return}const x=tinyC[i];if(!x)dfs(i+1,j,p.concat(0));const a=mod(x-prefix[j]);if(a)dfs(i+1,(j+1)%prefix.length,p.concat(a))}dfs(0,0,[]);return}for(const x of new Set(left)){const a=left.slice();a.splice(a.indexOf(x),1);enumerate(prefix.concat(x),a)}}
  enumerate([],tinyKey);
  if(Math.abs(brute-tiny.best.score)>1e-8||bruteCount!==tiny.legalPairs)throw Error("brute disagreement");
  const plantP=extract(g.sections[4].source_text);
  const hist=run(cipher,truth,key,"LP1 second KOAN"),plant=run(encode(plantP,planted),plantP,key,"shuffled LP1 LOSS OF DIVINITY");
  const controlPass=JSON.stringify(hist.train.best?.key)===JSON.stringify(key)&&JSON.stringify(plant.train.best?.key)===JSON.stringify(planted);
  const originalC=c.pages[0].indices.slice(13).concat(c.pages[1].indices,c.pages[2].indices);
  const original=controlPass?run(originalC,null,key,"LP2 p0 black body through p2"):null;
  return {inventory:key,planted,controlPass,tiny:{brute,bruteCount,dp:tiny.best.score,dpCount:tiny.legalPairs},hist,plant,original};
}
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/transcriptions/lp1_wulfic_canonical.txt"];
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,"utf8"))),null,2));
