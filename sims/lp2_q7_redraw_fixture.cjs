"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const load = p => JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const corpus = load("resources/liber-primus/lp2-corpus.json");
const native = load("resources/external/relikd-solved-gp29-native-v1.json");
const alphabet = "0123456789abcdefghijklmnopqrs";
/** @param {number[]} a @returns {string} */
const compact = a => a.map(i => alphabet[i]).join("");
/** @param {string} s @returns {string} */
function hash(s) {
  let h = 14695981039346656037n;
  for(const x of s) h=BigInt.asUintN(64,(h^BigInt(x.charCodeAt(0)))*1099511628211n);
  return h.toString(16);
}
const original=compact(corpus.pages.slice(8,15).flatMap(p=>p.indices));
const sections=native.sections.map(s=>[s.name,compact([...s.source_text].map(x=>corpus.runes.indexOf(x)).filter(i=>i>=0))]);
const expected=["9e34482706ad8de9","f8a723be4ec01dee","8340c138263d42cf","6c0387d3e6c99443","f52e5a57d37f1804","830a81e8ddb3479","a258a74448b70ec","8d5c2a77d6574b83","6fa9a26c2c3e73c1"];
if(original.length!==1729||hash(original)!=="bdbd88b6dbe4f840"||sections.some((s,i)=>hash(s[1])!==expected[i])) throw Error("unexpected source fixture");
const out=process.argv[2]||".";
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"lp2-p8-14.txt"),original+"\n");
fs.writeFileSync(path.join(out,"nativegp.txt"),sections.map(s=>s.join(" ")).join("\n")+"\n");
console.log("Wrote 1729 original runes and nine exact solved-native sections.");
