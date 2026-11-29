// Agent15: 2012 signed chorus terminal line, native GP sum 1033, direct p34–39 header-reset candidate.
const fs=require('node:fs'),path=require('node:path');
function run(raw){const [g,master,asc,sol]=[JSON.parse(raw[0]),raw[1],raw[2],JSON.parse(raw[3])];const I=new Map(g.runes.map((r,i)=>[r,i]));const tokens=new Map(g.translit.map((t,i)=>[t,i]));tokens.set("ING",21);tokens.set("IO",27);function adapt(w){w=w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");const p=[];while(w.length){for(let n=Math.min(3,w.length);n>0;n--){let x=tokens.get(w.slice(0,n));if(x!==undefined){p.push(x);w=w.slice(n);break}if(n===1)throw Error(w)}}return p}const q=asc.match(/For every thing that lives is Holy\./i)[0];const words=q.match(/[A-Za-z]+/g).map(adapt);const key=words.flat();const sum=a=>a.reduce((s,x)=>s+g.prime[x],0);if(sum(key)!==1033||key.length!==24)throw Error("key");const page=n=>g.pages.find(p=>p.page===n).indices;const mod=x=>(x%29+29)%29;
function encode(p,sign,hold,phase=0){return p.map(x=>hold&&x===0?0:mod(x+sign*key[(phase++)%key.length]))}
function gate(c,sign,phase=0){let states=new Set([phase]);for(let i=0;i<c.length;i++){const next=new Set();for(const j of states){if(c[i]===0)next.add(j);const p=mod(c[i]-sign*key[j%key.length]);if(p!==0)next.add(j+1)}if(!next.size)return {prefix:i,complete:false};states=next}return {prefix:c.length,complete:true,states:[...states]}}
const control=sol.sections.map(s=>({name:s.name,p:[...s.source_text].filter(x=>I.has(x)).map(x=>I.get(x))})).filter(x=>x.p.length>0);let replay=0;for(const s of control)for(const sign of [-1,1]){const c=encode(s.p,sign,true),v=gate(c,sign);if(!v.complete||!v.states.includes(s.p.filter(x=>x!==0).length))throw Error("control");replay+=s.p.length}
const ioc=a=>{const h=Array(29).fill(0);for(const x of a)h[x]++;return h.reduce((s,n)=>s+n*(n-1),0)/(a.length*(a.length-1))};
const pageRuns=[];for(let n=34;n<=39;n++){const c=page(n);for(const sign of [1,-1]){const hold=gate(c,sign),p=c.map((x,i)=>mod(x-sign*key[i%key.length]));if(encode(p,sign,false).join()!==c.join())throw Error("replay");pageRuns.push({n,sign,hold,ordinary:{ioc:ioc(p),first60:p.slice(0,60).map(x=>g.translit[x]).join("")}})}}
const rows=master.slice(master.indexOf("\n\n")+2).split(/\s*%\s*/u).filter(s=>[...s].some(c=>I.has(c)));const row=n=>rows.find(s=>[...s].filter(c=>I.has(c)).map(c=>I.get(c)).join()===page(n).join());const w33=row(33).replace(/[\/\s]+/gu,"").split(/[-.&§$]+/u).map(w=>[...w].filter(c=>I.has(c))).filter(w=>w.length);const w34=row(34).replace(/[\/\s]+/gu,"").split(/[-.&§$]+/u).map(w=>[...w].filter(c=>I.has(c))).filter(w=>w.length);const clauses34=row(34).replace(/[\/\s]+/gu,"").split(/[.&§$]+/u).map(c=>c.split("-").map(w=>[...w].filter(c=>I.has(c))).filter(w=>w.length)).filter(a=>a.length);return {key,keyGlyph:key.map(x=>g.runes[x]).join(""),sum:sum(key),wordLengths:words.map(w=>w.length),footer33:last(w33,7),header34:w34.slice(0,7).map(w=>w.length),firstClause34:clauses34[0].map(w=>w.length),control:control.length,plantRunes:replay,pageRuns};
function last(a,n){return a.slice(-n).map(w=>w.length)}
}
const paths=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/transcriptions/liber_primus_master.txt",
  "resources/historical/cicada2012-song-is-your-own-path.asc",
  "resources/external/relikd-solved-gp29-native-v1.json"
];
console.log(JSON.stringify(run(paths.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'))),null,2));
