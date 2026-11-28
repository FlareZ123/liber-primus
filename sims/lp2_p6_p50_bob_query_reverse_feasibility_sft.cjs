"use strict";
// Agent11, 28 Nov 2026: exact reverse feasibility of the frozen p6/p50 Bob query.
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
function experiment(grid,corpus){
  const M=x=>((x%29)+29)%29, inv2=15;
  const tokens=grid.pages.flatMap(p=>p.tokens),alphabet59=grid.alphabet.replace("f","");
  if(tokens.length!==256)throw Error("grid");
  const configurations=[];
  for(const radix of [59,60])for(let col=0;col<8;col++){
    const T=Array.from({length:29},(_,row)=>{
      const i=8*row+col,t=tokens[i];
      return M(radix===60?grid.bytes[i]:59*alphabet59.indexOf(t[0])+alphabet59.indexOf(t[1]));
    });
    configurations.push({radix,col,T});
  }
  function inverse(T,b,B,s){
    const pre=v=>T.flatMap((q,i)=>q===v?[i]:[]);
    // Inner H difference d and sum h must add to 2*B; thus no free
    // title input remains. Outer pair is inverted over GF(29).
    const inner=pre(b).flatMap(d=>pre(s).filter(h=>M(d+h)===M(2*B)).map(h=>M(inv2*(h-d))));
    const outer=pre(s).flatMap(d=>pre(B).map(h=>[M(inv2*(h+d)),M(inv2*(h-d))]));
    inner.sort((a,b)=>a-b);outer.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const triples=outer.flatMap(([x,z])=>inner.map(y=>[x,y,z]));
    for(const [x,y,z] of triples){
      if(T[M(x-z)]!==s||T[M(x+z)]!==B||T[M(B-y)]!==b||T[M(B+y)]!==s)throw Error("forward invariant");
    }
    return {inner,outer,triples};
  }
  function enumerate(b,B,s){
    return configurations.flatMap(({radix,col,T})=>{const v=inverse(T,b,B,s);return v.triples.length?[{radix,col,...v}]:[];});
  }
  // Independently established DH23 packet, not inferred from title endings.
  const b=15,B=19,s=28;
  const selected=enumerate(b,B,s);
  const relaxed=Array.from({length:29},(_,s)=>enumerate(b,B,s).map(x=>({s,...x}))).flat();
  const dh=[];let pub=1;
  for(let priv=1;priv<=22;priv++){pub=(5*pub)%23;dh.push({priv,pub,survivors:enumerate(priv,pub,s)});}
  // Plant and recover every chosen original triple by the exact inverse.
  const plant=Array.from({length:29},(_,i)=>i);
  plant[3]=28;plant[11]=19;plant[2]=15;plant[7]=28;
  // x=7,z=4 -> H=(3,11); y=17 -> H(B,y)=(2,7).
  const planted=inverse(plant,15,19,28);
  if(!planted.triples.some(v=>v.join(",")==="7,17,4"))throw Error("plant");
  // Reveal p6 endings only after computing the complete candidate set.
  const page=corpus.pages[6].indices,actual=[page[74],page[79],page[81]];
  const conditional=selected[0].triples.filter(v=>v[0]===actual[0]);
  const out={selected,relaxedConfigurations:relaxed.length,relaxedTriples:relaxed.reduce((n,v)=>n+v.triples.length,0),
    relaxedRadixColumns:[...new Set(relaxed.map(v=>`${v.radix}/${v.col}`))].length,
    dhPairsPassing:dh.filter(v=>v.survivors.length).length,
    dhConfigPairs:dh.reduce((n,v)=>n+v.survivors.length,0),
    fixedColumnDHPairs:dh.filter(v=>v.survivors.some(x=>x.radix===59&&x.col===2)).map(v=>[v.priv,v.pub]),
    alice:dh[5].survivors,actual,conditional,actualStateRunes:[page[75],page[78]],relaxed,dh};
  if(selected.length!==1||selected[0].radix!==59||selected[0].col!==2||
    selected[0].inner.join(",")!=="17"||selected[0].triples.length!==6||
    conditional.length!==1||conditional[0].join(",")!==actual.join(",")||
    out.relaxedConfigurations!==19||out.relaxedTriples!==60||
    out.dhPairsPassing!==11||out.dhConfigPairs!==13||
    out.alice.length!==0||out.fixedColumnDHPairs.map(v=>v.join(",")).join(";")!=="14,13;15,19"||
    out.actualStateRunes.join(",")!=="19,15")throw Error("original expected gate");
  return out;
}
function p40Transfer(grid,corpus,transcription){
  const M=x=>((x%29)+29)%29, idx=new Map(corpus.runes.map((r,i)=>[r,i]));
  let cur=[],sp=-1,ep=-1,start=-1;const words=[];
  function flush(){if(cur.length)words.push({page:sp,endPage:ep,start,values:cur});cur=[];}
  const parts=transcription.replace(/\r/g,"").split(/^\s*%\s*$/m).slice(0,55);
  for(let j=0;j<parts.length;j++){
    const page=j>=50?j+1:j;let offset=0;
    for(const ch of parts[j]){const v=idx.get(ch);if(v!==undefined){if(!cur.length){sp=page;start=offset;}ep=page;cur.push(v);offset++;}else if(!/[\s/]/u.test(ch))flush();}
  }
  flush();const p40=words.filter(w=>w.page===40&&w.endPage===40);
  const a=grid.alphabet.replace("f",""),ts=grid.pages.flatMap(p=>p.tokens);
  const survivors=[];
  for(const radix of [59,60])for(let col=0;col<8;col++){
    const T=Array.from({length:29},(_,row)=>M(radix===60?grid.bytes[8*row+col]:59*a.indexOf(ts[8*row+col][0])+a.indexOf(ts[8*row+col][1])));
    for(let s=0;s<29;s++){
      if(!T.includes(s)||!T.includes(19))continue;
      for(let y=0;y<29;y++)if(T[M(19-y)]===15&&T[M(19+y)]===s)survivors.push({radix,col,s,y});
    }
  }
  // Already published visual/signed-tail key. Its source selection is not
  // rediscovered here; no title-rune value is used to construct this key.
  const q=4,g=5,aSecret=6,K=2,key=[q*g,q*g,aSecret*K,aSecret];
  const records=survivors.map(z=>{
    const word=p40[z.y-1];
    const output=word?.values.length===4?word.values.map((v,i)=>M(v-key[i])):null;
    if(output&&output.map((v,i)=>M(v+key[i])).join(",")!==word.values.join(","))throw Error("round trip");
    return {...z,start:word?.start??null,arity:word?.values.length??null,output};
  });
  const exact=records.filter(x=>x.s===28),paths=records.filter(x=>x.output?.join(",")==="13,24,2,15");
  if(exact.length!==1||exact[0].radix!==59||exact[0].col!==2||exact[0].y!==17||exact[0].start!==71||
    exact[0].output.join(",")!=="13,24,2,15"||records.length!==22||paths.length!==3)throw Error("p40 transfer");
  return {key,p40Words:p40.length,exact,relaxedLabels:records.length,paths,records};
}
const grid=read("resources/liber-primus/lp2-grid-256.json"),corpus=read("resources/liber-primus/lp2-corpus.json");
const transcription=fs.readFileSync(path.join(root,"resources/transcriptions/lp2-image-corrected.txt"),"utf8");
console.log(JSON.stringify({reverse:experiment(grid,corpus),transfer:p40Transfer(grid,corpus,transcription)},null,2));
