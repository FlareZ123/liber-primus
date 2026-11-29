"use strict";
const fs=require("node:fs");
const paths=["resources/liber-primus/lp2-corpus.json","resources/external/relikd-solved-gp29-native-v1.json","resources/transcriptions/lp2-image-corrected.txt","resources/historical/cicada2012-song-is-your-own-path.asc"];
const experiment=function experiment(raw){
 const [g,solved,trans,blake]=[JSON.parse(raw[0]),JSON.parse(raw[1]),raw[2],raw[3]], A=(x,m)=>{if(!x)throw Error(m)},ri=new Map(g.runes.map((x,i)=>[x,i])),pairs=g.translit.map((x,i)=>[x,i]).concat([["ING",21],["IO",27]]).sort((a,b)=>b[0].length-a[0].length);
 function encode(s){let a=[];s=s.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");while(s){let p=pairs.find(x=>s.startsWith(x[0]));A(p,"chart");a.push(p[1]);s=s.slice(p[0].length)}return a}
 function tape(s){return [...s].filter(x=>ri.has(x)).map(x=>ri.get(x))}
 const source=String.raw`Like the instar, tunneling to the surface\nWe must shed our own circumferences;\nFind the divinity within and emerge.`;
 const title="Parable",checksum=1595277641;
 function render(s){const lines=s.replace(/\\n/g,"\n").split(/\r?\n/).map(x=>(x.match(/[A-Za-z]+/g)||[]).map(encode));return {words:lines.map(x=>x.map(y=>y.length)),runes:lines.map(x=>x.flat()),marks:["small","small","terminal"],sum:lines.map(x=>x.flat().reduce((z,i)=>z+g.prime[i],0))}}
 const expected=render(source),n=solved.sections.find(x=>x.name==="p57_parable").source_text,sections=n.trim().split(/\r?\n/);A(sections.length===4,"sections");A(JSON.stringify(expected.runes)===JSON.stringify(sections.slice(1).map(tape)),"p57 exact");A(expected.sum.reduce((a,b)=>a*b,1)===checksum,"product");A(JSON.stringify(encode(title).concat(expected.runes.flat()))===JSON.stringify(g.pages[57].indices),"original tape");
 const phys=trans.split("%").at(-1).split("/").map(tape).filter(x=>x.length),flat=phys.flat();A(flat.join()===g.pages[57].indices.join(),"physical line map");
 const breaks=phys.map((_,i)=>phys.slice(0,i+1).flat().length),clauseEnds=[7,37,67,95];
 const variants=[];for(const comma of ["",","])for(const semi of ["",";"])for(const sep1 of [String.raw`\n`,"\n"])for(const sep2 of [String.raw`\n`,"\n"]){const x=`Like the instar${comma} tunneling to the surface${sep1}We must shed our own circumferences${semi}${sep2}Find the divinity within and emerge.`;const rr=render(x);A(JSON.stringify(rr)===JSON.stringify(expected),"variant");variants.push({raw:x,hasLiteralEscapes:[sep1,sep2].filter(y=>y===String.raw`\n`).length})}
 A(new Set(variants.map(x=>x.raw)).size===16,"unique source representations");
 const line="For every thing that lives is Holy.";A(blake.toLowerCase().includes(line.toLowerCase()),"signed source line");
 const sourceLine=line.match(/[A-Za-z]+/g).map(encode),targetLine="For all that lives is Holy.".match(/[A-Za-z]+/g).map(encode);
 const w=solved.sections.find(x=>x.name==="0_welcome").source_text;
 const native=tape(w),needle=targetLine.flat(),loc=native.findIndex((_,i)=>needle.every((x,j)=>native[i+j]===x));A(loc>=0,"actual rewrite");
 A(!native.some((_,i)=>sourceLine.flat().every((x,j)=>native[i+j]===x)),"literal source not present");
 return {source,headingLength:7,sourceClauses:expected.words.map((words,i)=>({words,runeLength:expected.runes[i].length,primeSum:expected.sum[i]})),literalEscapes:[...source.matchAll(/\\n/g)].map(m=>m.index),sourceChecksum:checksum,physicalLineLengths:phys.map(x=>x.length),physicalLineEnds:breaks,clauseAndHeadingEnds:clauseEnds,physicalBreaksCoincident:breaks.slice(0,-1).filter(x=>clauseEnds.includes(x)),sourceVariants:variants.length,variantsWithBothLiteralEscapes:variants.filter(x=>x.hasLiteralEscapes===2).length,distinctRenderedStreams:1,blakeComparison:{sourceWordLengths:sourceLine.map(x=>x.length),targetWordLengths:targetLine.map(x=>x.length),sourceSum:sourceLine.flat().reduce((z,i)=>z+g.prime[i],0),targetSum:targetLine.flat().reduce((z,i)=>z+g.prime[i],0),literalReplay:false,targetSection:"0_welcome",sourceKnownBeforeThisRun:true}}
};
console.log(JSON.stringify(experiment(paths.map(p=>fs.readFileSync(p,"utf8"))),null,2));
