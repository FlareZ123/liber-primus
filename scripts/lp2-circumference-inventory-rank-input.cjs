"use strict";
const fs=require("node:fs");
const c=JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json","utf8"));
const g=JSON.parse(fs.readFileSync("resources/external/relikd-solved-gp29-native-v1.json","utf8"));
const ix=new Map(c.runes.map((r,i)=>[r,i]));
const enc=a=>a.map(x=>x.toString(29)).join("");
const lines=[enc(c.pages[0].indices.slice(13).concat(c.pages[1].indices,c.pages[2].indices)),...[0,1,2,6,7,8].map(i=>enc([...g.sections[i].source_text].filter(r=>ix.has(r)).map(r=>ix.get(r))))];
const expected=[763587076,2197553033,608498894,3748654671,1922165484,1202838147,1168654945];
for(let i=0;i<lines.length;i++){let h=2166136261;for(const ch of lines[i])h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;if(h!==expected[i])throw Error("source mismatch "+i);}
console.log(lines.join("\n"));
