"use strict";
const fs=require("node:fs"), path=require("node:path");
const paths=["resources/liber-primus/lp2-corpus.json","resources/control/english_wordfreq_textblob.txt","resources/control/dwyl-english-alpha-gp13-14-only.txt","resources/liber-primus/lp2-transcription.txt","resources/external/relikd-solved-gp29-native-v1.json","im-results/lp2-p27-technical-register-frozen.json"];
function run(raw) {
 const [g, freq, long, tr, native, frozen]=[JSON.parse(raw[0]),raw[1],raw[2],raw[3],JSON.parse(raw[4]),JSON.parse(raw[5])];
 const A=(x,m)=>{if(!x)throw Error(m)}, mod=x=>(x%29+29)%29, chars=x=>x.map(i=>String.fromCharCode(65+i)).join("");
 const norm=s=>s.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
 const pairs=g.translit.map((t,i)=>[t,i]).concat([["ING",21],["IO",27]]).sort((a,b)=>b[0].length-a[0].length);
 function encode(s){s=norm(s);A(/^[A-Z]+$/.test(s),"letters");let a=[];while(s){const p=pairs.find(p=>s.startsWith(p[0]));A(p,"spell");a.push(p[1]);s=s.slice(p[0].length)}return chars(a)}
 function variants(s){s=norm(s);if(!/^[A-Z]+$/.test(s))return [];const res=new Set();function dfs(i,a){if(i===s.length){res.add(chars(a));return}for(const [t,v] of pairs)if(s.startsWith(t,i))dfs(i+t.length,a.concat(v))}dfs(0,[]);return [...res]}
 const by=Array.from({length:64},()=>new Set());
 for(const line of freq.split(/\r?\n/)){const m=/^([a-z]+)\s+\d+$/.exec(line);if(m){const c=encode(m[1]);by[c.length].add(c)}}
 for(const w of long.split(/\s+/))if(/^[a-z]+$/.test(w)){const c=encode(w);if(c.length<64)by[c.length].add(c)}
 A(by[7].size===4776&&by[8].size===4325&&by[12].size===767,"dictionary exact");
 const sourceWords=native.sections.find(x=>x.name==="0_wisdom").source_text.match(new RegExp("["+g.runes.join("")+"]+","gu")).map(w=>chars([...w].map(c=>g.runes.indexOf(c))));
 const fam=Object.fromEntries(Object.entries(frozen.families).map(([k,v])=>[k,new Set(v.flatMap(variants))]));
 // Exact native source witness must be in the declared family spelling domain.
 const nativeTech=frozen.families.PRIME.map(w=>({word:w,forms:variants(w).filter(c=>sourceWords.includes(c))}));
 A(nativeTech.every(x=>x.forms.length>0),"source PRIME spelling mismatch");
 const all=new Set(Object.values(fam).flatMap(s=>[...s]));
 const extra=[...all].filter(c=>!by[c.length].has(c));
 const heldout=Object.entries(fam).map(([name,forms])=>{
  const train=new Set(Object.entries(fam).filter(x=>x[0]!==name).flatMap(x=>[...x[1]]));
  const terms=frozen.families[name].filter(w=>/^[A-Z]+$/.test(w)).map(w=>{const c=name==="PRIME"?nativeTech.find(x=>x.word===w).forms:[encode(w)];return {word:w,base:c.some(x=>by[x.length].has(x)),expanded:c.some(x=>by[x.length].has(x)||train.has(x)),widths:[...new Set(c.map(x=>x.length))]}});
  return {name,terms:terms.length,baseOOV:terms.filter(x=>!x.base).map(x=>x.word),heldOOV:terms.filter(x=>!x.expanded).map(x=>x.word),rescue:terms.filter(x=>!x.base&&x.expanded).map(x=>x.word),forms:forms.size};
 });
 const map=new Map(g.runes.map((r,i)=>[r,i])), allRunes=[],words=[];let start=null;
 for(const ch of tr){if(map.has(ch)){if(start===null)start=allRunes.length;allRunes.push(map.get(ch))}else if("-.:&$".includes(ch)&&start!==null){words.push({start,end:allRunes.length});start=null}}
 if(start!==null)words.push({start,end:allRunes.length});
 A(words.length===2941&&allRunes.join(",")===g.pages.flatMap(p=>p.indices).join(","),"original");
 const pStart=p=>g.pages.slice(0,p).reduce((s,p)=>s+p.indices.length,0);
 const a=pStart(27)+19,b=pStart(54)+9,n=296;
 const ws=k=>words.filter(w=>w.start>=k&&w.end<=k+n).map(w=>({start:w.start-k,end:w.end-k,len:w.end-w.start}));
 const wa=ws(a),wb=ws(b);A(wa.length===66&&wb.length===63&&wa.at(-1).end===n&&wb.at(-1).end===n,"body");
 const diff=allRunes.slice(a,a+n).map((x,i)=>mod(x-allRunes[b+i]));
 const edges=[];for(const [i,x] of wa.entries())for(const [j,y] of wb.entries()){const lo=Math.max(x.start,y.start),hi=Math.min(x.end,y.end);if(lo<hi)edges.push({i,j,lo,hi,aLen:x.len,bLen:y.len,aOff:lo-x.start,bOff:lo-y.start})}
 A(edges.length===115,"edge count");
 function match(e,d,lex){const m=e.hi-e.lo;let keys=new Map();for(const x of lex[e.aLen]){let q="";for(let k=0;k<m;k++)q+=String.fromCharCode(65+mod(x.charCodeAt(e.aOff+k)-65-d[e.lo+k]));keys.set(q,x)}for(const y of lex[e.bLen]){const q=y.slice(e.bOff,e.bOff+m);if(keys.has(q))return [keys.get(q),y]}return null}
 const zero=edges.filter(e=>!match(e,diff,by));A(zero.length===10,"baseline zero");
 const enlarged=by.map(s=>new Set(s));for(const c of extra)enlarged[c.length].add(c);
 const result=zero.map(e=>({...e,after:match(e,diff,enlarged),newA:enlarged[e.aLen].size-by[e.aLen].size,newB:enlarged[e.bLen].size-by[e.bLen].size}));
 const pA=wa.map(w=>[...enlarged[w.len]][0]).join(""),pB=wb.map(w=>[...enlarged[w.len]][0]).join("");
 const pad=Array.from({length:n},(_,i)=>mod(17*i*i+19*i+23));const cA=[...pA].map((c,i)=>mod(c.charCodeAt(0)-65+pad[i])),cB=[...pB].map((c,i)=>mod(c.charCodeAt(0)-65+pad[i]));
 const plantDiff=cA.map((v,i)=>mod(v-cB[i]));A(edges.every(e=>match(e,plantDiff,enlarged)),"plant overlap");
 // Separate source-native F-hold control: use literal source words as targets, never count F as consuming.
 const F=0, k=[23,10,1,10,9,10,16,26];let phase=0;const welcome=native.sections.find(s=>s.name==="0_welcome").source_text.match(new RegExp("["+g.runes.join("")+"]+","gu")).join("");const cipher=[...welcome].map(c=>{const p=map.get(c);if(p===F)return 0;return mod(p+k[phase++%k.length])});A(cipher.length===515,"WELCOME length");
 return {sourceFamilies:heldout,nativeTech,technicalForms:all.size,extraForms:extra.length,extraByWidth:Object.fromEntries([...new Set(extra.map(x=>x.length))].sort((a,b)=>a-b).map(l=>[l,extra.filter(x=>x.length===l).length])),original:{receiver:"black-body common pad, printed rune clock",n,edges:edges.length,baselineZero:zero.length,afterZero:result.filter(e=>e.after===null).length,conflicts:result},plant:{n,allOverlapSupport:true},fHoldSanity:{nativeWelcomeRunes:cipher.length,consuming:phase,notUsedInReceiver:true}};
}
console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));
