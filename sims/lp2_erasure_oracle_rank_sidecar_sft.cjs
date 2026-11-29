"use strict";
// Conditional lossless rank codec. Oracle key, mask and accepted raw indices
// are supplied externally. This does not claim an authored p50 codec.
const A=(x,m)=>{if(!x)throw Error(m)};
function lattice(events,K,m,oracle){
 const cs=events.map(e=>oracle.choices(e,K,m)),suffix=Array.from({length:events.length},()=>Array(m.mod).fill(0n));
 for(const x of cs.at(-1))suffix.at(-1)[x.c]=1n;
 const allowed=(t,y,x)=>t===0||oracle.edge(y.c,x,K,m,events[t-1].j,events[t].j);
 for(let t=events.length-2;t>=0;t--)for(const y of cs[t])for(const x of cs[t+1])if(allowed(t+1,y,x))suffix[t][y.c]+=suffix[t+1][x.c];
 const total=cs[0].reduce((a,x)=>a+suffix[0][x.c],0n);A(total>0n,"empty lattice");
 const bits=total===1n?0:(total-1n).toString(2).length;
 function rank(truth){
   A(truth.length===events.length,"rank length");
   let result=0n,y=null;
   for(let t=0;t<cs.length;t++){
     let chosen=null;
     for(const x of cs[t]){if(!allowed(t,y,x)||!suffix[t][x.c])continue;
       if(x.c===truth[t].c&&x.p===truth[t].p){chosen=x;break;}
       result+=suffix[t][x.c];
     }
     A(chosen,"truth not in lattice at "+t);y=chosen;
   }
   A(result<total,"rank range");return result;
 }
 function unrank(value){
   A(value>=0n&&value<total,"rank range");const out=[];let y=null;
   for(let t=0;t<cs.length;t++){
     let chosen=null;
     for(const x of cs[t]){if(!allowed(t,y,x))continue;const w=suffix[t][x.c];
       if(value<w){chosen=x;break;}value-=w;
     }
     A(chosen,"unrank failed "+t);out.push({...chosen,j:events[t].j,keep:events[t].keep});y=chosen;
   }
   A(value===0n,"unrank residual");return out;
 }
 return {total,bits,rank,unrank};
}
function test(raw,base,oracle,config){
 const nums=[3299,3298,3296,3294,3288,3278,3258,3222,3152,3038,2838,2472,1820,708,1206,4516],rows=[];
 for(const mode of ["delete","silent"]){
   const m=base.model(raw,mode),K=nums.map(x=>x%m.mod);
   for(const source of ["gibran","emerson","shakespeare"]){
     const offset=config.sourceOffsets[source],seed=config.seeds[source],z=base.sender(m.tests[source].slice(offset),K,m,1883,seed);
     const observations=z.events.map(e=>({j:e.j,keep:e.keep,c:e.keep?e.c:null}));
     const L=lattice(observations,K,m,oracle),rank=L.rank(z.events),hex=rank.toString(16).padStart(512,"0");
     A(L.bits<=2048&&hex.length===512,"fixed panel capacity");
     const decoded=L.unrank(BigInt("0x"+hex));
     A(JSON.stringify(decoded.map(x=>[x.p,x.c,x.j,x.keep]))===JSON.stringify(z.events.map(x=>[x.p,x.c,x.j,x.keep])),"exact plaintext/clock replay");
     const extremes=[0n,L.total-1n,L.total/2n];
     for(const value of extremes)A(L.rank(L.unrank(value))===value,"rank/unrank extremes");
     rows.push({mode,source,offset,seed,visible:1883,hidden:z.events.length-1883,minimumFixedBits:L.bits,minimumWholeBytes:Math.ceil(L.bits/8),rankHex256Bytes:hex,exactReplay:true,extremeRoundtrips:3});
   }
 }
 return rows;
}
module.exports={lattice,test};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
 const raw={gp:read("resources/liber-primus/lp2-corpus.json"),gibran:read("resources/control/gibran_prophet_58585.txt"),emerson:read("resources/control/emerson_essays_2944.txt"),shakespeare:read("resources/control/shakespeare_first300k.txt")};
 console.log(JSON.stringify(test(raw,require("./lp2_alt_periodic_exact_map_sft.cjs"),require("./lp2_erasure_oracle_minentropy_sft.cjs"),JSON.parse(read("im-results/lp2-erasure-oracle-minentropy-config.json"))),null,2));
}
