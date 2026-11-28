"use strict";
// Independent explicit two-emission merge witnesses on the frozen native plants.
function witnesses(native,raw){
  const mod=x=>(x+29)%29,Q=7;
  const sections=native.sections.map(s=>({name:s.name,p:[...s.source_text].map(x=>native.runes.indexOf(x)).filter(x=>x>=0)}));
  const held=new Set(["0_warning","0_koan_1","0_loss_of_divinity","p57_parable"]);
  sections.push({name:"protocol_concat",p:sections.filter(s=>held.has(s.name)).flatMap(s=>s.p).slice(0,1729)});
  function plant(p,k,seed,r){
    let s=seed>>>0;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296};
    let j=Math.floor(rand()*Q),prev=-1;const c=[],phases=[j],consume=[];
    for(const x of p){let y=0,t=0;if(x){y=mod(x+k[j]);j=(j+1)%Q;t=1;if(y===prev&&rand()<r){y=mod(x+k[j]);j=(j+1)%Q;t=2}}c.push(y);phases.push(j);consume.push(t);prev=y;}
    return {c,phases,consume};
  }
  function choices(j,c,b,k){
    const out=[];
    if(c===0)out.push([j,0,0]);
    const p=mod(c-k[j]),j1=(j+1)%Q;if(p)out.push([j1,p,1]);
    if(b>=0&&mod(c-b)===mod(k[j1]-k[j])){const x=mod(b-k[j]);if(x)out.push([(j+2)%Q,x,2]);}
    return out;
  }
  const rows=[];
  for(const x of raw.cases.filter(x=>x.generatorRedraw===.8)){
    const k=raw.keys[x.k],p=sections.find(s=>s.name===x.name).p,g=plant(p,k,x.seed,.8),c=g.c;
    if(g.phases[0]!==x.initial||g.consume.filter(x=>x===2).length!==x.actualRedraws)throw Error("plant mismatch");
    let selected=[],product=1n;
    // Greedy disjoint two-emission witnesses suffice for a rigorous product
    // lower bound, because all choices retain the same endpoint phase and
    // the identical preceding observed ciphertext for the next event.
    for(let i=0;i+1<c.length;i++){
      const pairs=[];
      for(const a of choices(g.phases[i],c[i],i?c[i-1]:-1,k))
        for(const b of choices(a[0],c[i+1],c[i],k))
          if(b[0]===g.phases[i+2])pairs.push({p:[a[1],b[1]],consume:[a[2],b[2]]});
      const unique=[...new Map(pairs.map(x=>[x.p.join(","),x])).values()];
      if(!unique.some(x=>x.p[0]===p[i]&&x.p[1]===p[i+1]))throw Error("truth missing");
      if(unique.length>1){product*=BigInt(unique.length);selected.push({offset:i,start:g.phases[i],end:g.phases[i+2],prev:i?c[i-1]:-1,c:c.slice(i,i+2),truth:p.slice(i,i+2),options:unique});i++;}
    }
    if(product>BigInt(x.known.paths))throw Error("invalid bound");
    rows.push({name:x.name,k:x.k,seed:x.seed,pairWitnesses:selected.length,distinctPlaintextLowerBound:product.toString(),witnesses:selected});
  }
  return {rows};
}
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const read=p=>JSON.parse(fs.readFileSync(path.resolve(__dirname,"..",p),"utf8"));const out=witnesses(read("resources/external/relikd-solved-gp29-native-v1.json"),read("im-results/lp2-q7-redraw-oracle-posterior.json"));const s=JSON.stringify(out,null,2)+"\n";if(process.argv[2])fs.writeFileSync(process.argv[2],s);else process.stdout.write(s);}
module.exports={witnesses};
