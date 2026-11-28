// Exact support certificate; run from repository root with Node.js.
// Outer interval DP certifies lower bound; inner DP certifies attainability.
"use strict";
const fs=require("node:fs");
function analyze(corpus,grid){
  const N=12956, Q=1000000000n,D=1000000000000000n,P=460664260759037n,E=100n;
  const tokens=grid.rows.flat(), tape=corpus.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
  const events=tape.flatMap((v,i)=>i+1<tape.length&&v===tape[i+1]?[i]:[]);
  const small=new Set(events.filter(i=>/^0[0-9]$/.test(tokens[i%256]))),broad=new Set(events.filter(i=>tokens[i%256][0]==="0"));
  if(tape.length!==N||events.length!==86||small.size!==10||broad.size!==33)throw Error("source mismatch");
  const floor=(x,y)=>x>=0n?x/y:-((-x+y-1n)/y);
  const ceil=(x,y)=>-floor(-x,y);
  const max=(a,b)=>a>b?a:b;
  const min=(a,b)=>a<b?a:b;
  function union(a){
    a.sort((x,y)=>x[0]<y[0]?-1:x[0]>y[0]?1:0);
    const out=[];
    for(const [lo,hi] of a){
      const last=out.at(-1);
      if(last&&lo<=last[1])last[1]=max(hi,last[1]);else out.push([lo,hi]);
    }
    return out;
  }
  function solve(e,opt,budget,outer){
    const n=e.length,pref=[0];
    for(const x of e)pref.push(pref.at(-1)+Number(!opt.has(x)));
    const dp=Array.from({length:n},()=>Array.from({length:budget+1},()=>[]));
    const lower=outer?0n:E, pLo=outer?P-1000n:P,pHi=outer?P+1000n:P;
    function bounds(g){return [g===1?0n:BigInt(g)*Q-Q/2n+(outer?-E:E),BigInt(g)*Q+Q/2n+(outer?E:-E)];}
    for(let j=0;j<n;j++){
      if(pref[j]<=budget){
        const b=bounds(e[j])[1];
        const hi=outer?ceil((b*D-lower*pLo),D):floor(b*D-lower*P,D);
        if(hi>=lower)dp[j][pref[j]].push([lower,hi]);
      }
      for(let i=j-1;i>=0;i--){
        const skipped=pref[j]-pref[i+1];
        if(skipped>budget)break;
        const [a,b]=bounds(e[j]-e[i]);
        for(let k=0;k+skipped<=budget;k++)for(const [l,h] of dp[i][k]){
          const lo=max(lower,outer?floor(a*D-h*pHi,D):ceil(a*D-h*P,D));
          const hi=outer?ceil(b*D-l*pLo,D):floor(b*D-l*P,D);
          if(lo<=hi)dp[j][k+skipped].push([lo,hi]);
        }
      }
      for(let k=0;k<=budget;k++)dp[j][k]=union(dp[j][k]);
    }
    let best=Infinity;
    for(let j=0;j<n;j++)for(let k=0;k<=budget;k++)if(dp[j][k].length)best=Math.min(best,k+pref[n]-pref[j+1]);
    return best<=budget?best:null;
  }
  function witness(opt,reverse){
    let best=null;
    for(let i=0;i+3<events.length;i++){
      const sites=events.slice(i,i+4);if(sites.some(x=>opt.has(x)))continue;
      const gs=sites.slice(1).map((x,j)=>x-sites[j]);if(reverse)gs.reverse();
      if(Math.min(...gs)<=1)continue;
      const [x,y,z]=gs, num=BigInt(2*z+1)*D*D-P*BigInt(2*y-1)*D+P*P*BigInt(2*x+1);
      if(!best||num<best.num)best={sites,gaps:gs,num};
    }
    return {sites:best.sites,gaps:best.gaps,upper_bound:Number(best.num)/Number(2n*D*D),negative:best.num<0n};
  }
  const models={};
  for(const [name,mask,budgets] of [["0D",small,[16,14]],["leading_zero",broad,[9,7]]]){
    for(const reverse of [false,true]){
      const e=reverse?events.map(i=>N-1-i).reverse():events;
      const opt=reverse?new Set([...mask].map(i=>N-1-i)):mask;
      const budget=budgets[Number(reverse)];
      const outer=solve(e,opt,budget,true),inner=solve(e,opt,budget,false);
      if(outer!==budget||inner!==budget)throw Error(`bound mismatch ${name} ${reverse} ${outer} ${inner}`);
      models[`${name}_${reverse?"reverse":"forward"}`]={outer,inner,witness:witness(mask,reverse)};
    }
  }
  const controls=[];
  for(const seed of [3301,2014,2016,29]){
    let s=seed>>>0;const rnd=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s>>>0;};
    let prev=1+rnd()%300,pos=0;const set=new Set();
    while(true){const u=1+rnd()%300;pos+=Math.max(1,Math.round(u+Number(P)/Number(D)*prev));if(pos>=N-1)break;set.add(pos);prev=u;}
    for(let i=1;i<N-1;i++)if(/^0[0-9]$/.test(tokens[i%256])&&rnd()%29===0)set.add(i);
    const e=[...set].sort((a,b)=>a-b),opt=new Set(e.filter(i=>/^0[0-9]$/.test(tokens[i%256])));
    const result=solve(e,opt,0,false);if(result!==0)throw Error("control failed");
    controls.push({seed,event_count:e.length,gate_count:opt.size,min_cost:result});
  }
  return {theta:"0.460664260759037",outer_theta_radius:1e-12,rounding_extra:1e-7,events,small:[...small],broad:[...broad],models,controls};
}
const corpus=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));
const grid=JSON.parse(fs.readFileSync("resources/liber-primus/base60-grid.json","utf8"));
console.log(JSON.stringify(analyze(corpus,grid),null,2));
