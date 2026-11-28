'use strict';
const fs = require('node:fs');
const path = require('node:path');
/** @param {{pages: {page:number,indices:number[]}[]}} corpus */
function analyze(corpus) {
  const mod=x=>(x%29+29)%29;
  const check=(x,msg)=>{if(!x)throw Error(msg)};
  const rows=Array.from({length:29},(_,i)=>corpus.pages.find(p=>p.page===47).indices.slice(38+6*i,44+6*i));
  const matrix=(a,b)=>[mod(22*a+25*b),mod(25*a+22*b)];
  const products=(a,b)=>mod(a*b);
  const nested=row=>{
    let s=0,p=1,t=1,u=0;
    return [2,1,0].map(j=>{
      const a=row[j],b=row[5-j], [x,y]=matrix(a,b);
      s=mod(s+a+b);p=mod(p*a*b);u=mod(u+x+y);t=mod(t*x*y);
      return [s,p,u,t];
    });
  };
  for(let a=0;a<29;a++)for(let b=0;b<29;b++){
    const [x,y]=matrix(a,b), s=mod(a+b),p=products(a,b);
    check(mod(x+y)===mod(18*s),"sum identity");
    check(products(x,y)===mod(9*p-s*s),"product identity");
  }
  const results=rows.map((row,i)=>{
    const d=nested(row), sums=d.map((v,k)=>mod(v[0]-(k?d[k-1][0]:0)));
    let raw=0,joint=0,transformed=0,witness=null;
    const distinct=new Set(),rawOrbits=new Set(),jointOrbits=new Set();
    const same=(x,y)=>x.every((v,k)=>v===y[k]);
    const pairsKey=row=>[2,1,0].map(j=>[row[j],row[5-j]].sort((a,b)=>a-b).join(",")).join(";");
    for(let a=0;a<29;a++)for(let b=0;b<29;b++)for(let c=0;c<29;c++){
      const candidate=[c,b,a,mod(sums[0]-a),mod(sums[1]-b),mod(sums[2]-c)];
      const z=nested(candidate);
      const rawMatch=z.every((v,k)=>v[0]===d[k][0]&&v[1]===d[k][1]);
      const tMatch=z.every((v,k)=>v[2]===d[k][2]&&v[3]===d[k][3]);
      if(tMatch)transformed++;
      if(!rawMatch)continue;
      raw++;
      distinct.add(z.map(v=>v[3]).join(","));
      rawOrbits.add(pairsKey(candidate));
      if(tMatch){
        joint++;jointOrbits.add(pairsKey(candidate));
        if(pairsKey(candidate)!==pairsKey(row)&&!witness)witness=candidate;
      }
    }
    check(raw>0&&joint>0&&transformed>0,"original membership");
    if(witness)check(nested(witness).every((v,k)=>same(v,d[k])),"witness replay");
    return {i,row,descriptor:d,raw,transformed,joint,rawOrbits:rawOrbits.size,jointOrbits:jointOrbits.size,distinctTransformed:distinct.size,witness};
  });
  const product=key=>results.reduce((p,x)=>p*BigInt(x[key]),1n);
  const raw=product("raw"),transformed=product("transformed"),joint=product("joint");
  const conditionalRows=results.filter(x=>x.distinctTransformed>1).map(x=>x.i);
  check(raw===1096128958696656263762586607428829184n,"raw exact count");
  check(transformed===719097270865820665882216807530496n,"transformed exact count");
  check(joint===8133652914367225087423152128n,"joint exact count");
  check(conditionalRows.join(",")==="3,4,12,16,27","exception rows");
  return {raw:raw.toString(),transformed:transformed.toString(),joint:joint.toString(),rawBits:Math.log2(Number(raw)),transformedBits:Math.log2(Number(transformed)),jointBits:Math.log2(Number(joint)),conditionalRows,results};
}
const corpus = JSON.parse(fs.readFileSync(path.join(__dirname,'../resources/liber-primus/lp2-corpus.json'),'utf8'));
console.log(JSON.stringify(analyze(corpus),null,2));
