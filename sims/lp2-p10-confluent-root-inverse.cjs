// Source-selected Newton/Hermite coordinates. No fitted parameters.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const load=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
function run(corpus,native){
const mod=x=>((x%29)+29)%29;
function check(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error("round trip failed")}
function divide(p,r){if(p.length===1)return [p[0],[]];const q=[p[0]];for(let i=1;i<p.length-1;i++)q.push(mod(p[i]+r*q.at(-1)));return [mod(p.at(-1)+r*q.at(-1)),q]}
function encode(a,roots){let p=[];for(let i=a.length-1;i>=0;i--){const r=roots[i%roots.length];const q=Array(p.length+1).fill(0);for(let j=0;j<p.length;j++){q[j]=mod(q[j]+p[j]);q[j+1]=mod(q[j+1]-r*p[j])}q[q.length-1]=mod(q.at(-1)+a[i]);p=q}return p}
function decode(p,roots){let a=[];for(let i=0;p.length;i++){const [v,q]=divide(p,roots[i%roots.length]);a.push(v);p=q}return a}
function jets(p,r){return decode(p,[r])}
function hermite(p,roots){const j=roots.map(r=>jets(p,r));return p.map((_,i)=>j[i%roots.length][Math.floor(i/roots.length)])}
function fromHermite(a,roots){let basis=[1],p=Array(a.length).fill(0);for(let i=0;i<a.length;i++){const r=roots[i%roots.length],k=Math.floor(i/roots.length);const current=jets(p.slice().reverse(),r)[k];const b=jets(basis.slice().reverse(),r)[k];const inv=Array.from({length:28},(_,x)=>x+1).find(x=>mod(b*x)===1);if(!inv)throw Error("dependent jet");const coeff=mod((a[i]-current)*inv);for(let t=0;t<basis.length;t++)p[t]=mod(p[t]+coeff*basis[t]);const next=Array(basis.length+1).fill(0);for(let t=0;t<basis.length;t++){next[t]=mod(next[t]-r*basis[t]);next[t+1]=mod(next[t+1]+basis[t])}basis=next}return p.reverse()}
const tr=new Map(),bi=new Map();for(const s of native.sections.filter(s=>!s.name.startsWith("p5"))){const a=[...s.source_text].map(x=>corpus.runes.indexOf(x)).filter(x=>x>=0);for(let i=2;i<a.length;i++){const b=a[i-2]*29+a[i-1],t=b*29+a[i];bi.set(b,(bi.get(b)||0)+1);tr.set(t,(tr.get(t)||0)+1)}}
function score(a){let x=0,eq=0;for(let i=2;i<a.length;i++){const b=a[i-2]*29+a[i-1];x+=Math.log((1+(tr.get(b*29+a[i])||0))/(29+(bi.get(b)||0)))}for(let i=1;i<a.length;i++)eq+=a[i]===a[i-1];return {mean:x/(a.length-2),eq,first:a.slice(0,16),text:a.map(i=>corpus.translit[i]).join("")}}
const p57=corpus.pages[57].indices;
const result=[];for(const page of [10,11]){const p=corpus.pages[page].indices,roots=page===10?[7,24]:[24];const z=decode(p,roots);const h=hermite(p,roots);check(encode(z,roots),p);check(fromHermite(h,roots),p);check(z.slice(0,roots.length),roots.map(()=>0));check(h.slice(0,roots.length),roots.map(()=>0));const plant=p.map((_,i)=>p57[i%p57.length]);check(decode(encode(plant,roots),roots),plant);check(hermite(fromHermite(plant,roots),roots),plant);result.push({page,roots,raw:score(p),newton:score(z.slice(roots.length)),hermite:score(h.slice(roots.length))})}
return {result,control:score(p57)};
}
console.log(JSON.stringify(run(load('resources/liber-primus/lp2-corpus.json'),load('resources/external/relikd-solved-gp29-native-v1.json')),null,2));
