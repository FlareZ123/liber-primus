'use strict';
const assert=require('node:assert/strict');
const fixture=[[27,84,90,[3,5,24,18,26,18,18]],[24,52,59,[6,7,23,10,15,2,27,27]],[35,196,203,[2,10,25,20,15,21,11,11]],[8,142,152,[22,15,6,19,13,18,16,20,9,11,11]],[24,106,117,[3,25,0,1,2,18,23,9,26,27,15,15]],[44,60,71,[10,17,0,10,20,11,27,17,26,19,25,25]],[3,180,203,[25,28,6,28,21,0,16,3,4,23,5,12,0,1,14,28,17,3,14,10,26,6,15,15]],[29,114,140,[12,4,7,11,16,27,5,24,25,3,13,4,27,9,19,10,21,8,7,2,27,2,8,2,14,25,25]]];
function solve(p,c,w,m=29){
 const f=Array(m).fill(-1),rev=Array(m).fill(-1),mod=x=>(x+m)%m;
 if(!p[0])return null;
 const k=mod(c[0]-p[0]);
 function bind(h,v){if(f[h]>=0)return f[h]===v?0:-1;if(rev[v]>=0)return -1;f[h]=v;rev[v]=h;return 1;}
 function undo(h,v,z){if(z===1){f[h]=-1;rev[v]=-1;}}
 function dfs(q,t){
  if(t===p.length)return f.slice();
  const x=p[t],cur=c[t],prev=c[t-1],h=q[0],r=q.findIndex(y=>y!==h);
  if(!x)return cur===0?dfs(q,t+1):null;
  if(cur!==prev||r===-1){const v=mod(cur-x),z=bind(h,v);if(z>=0){const hit=dfs(q.slice(1).concat(x),t+1);undo(h,v,z);if(hit)return hit;}}
  if(r>0&&cur!==prev){const d=q[r],v=mod(prev-x),u=mod(cur-x),z=bind(h,v);if(z>=0){const z2=bind(d,u);if(z2>=0){const hit=dfs(q.slice(r+1).concat(q.slice(0,r),x),t+1);undo(d,u,z2);if(hit){undo(h,v,z);return hit;}}undo(h,v,z);}}
  return null;
 }
 for(let s=0;s<m;s++){const z=bind(s,k);if(z<0)continue;const hit=dfs(Array(w-1).fill(s).concat(p[0]),1);undo(s,k,z);if(hit)return {f:hit,k,p};}
 return null;
}
function encrypt(p,k,f,w,m=f.length){
 let q=Array(w).fill(k),prev=(p[0]+k)%m;const out=[];
 for(const x of p){if(!x){prev=0;out.push(0);continue;}let r=0;if((x+q[0])%m===prev){while(r<w&&q[r]===q[0])r++;if(r===w)r=0;}prev=(x+q[r])%m;out.push(prev);q=q.slice(r+1).concat(q.slice(0,r),f[x]);}return out;
}
function complete(f){const a=f.slice(),u=new Set(f.filter(x=>x>=0));let v=0;for(let i=0;i<a.length;i++)if(a[i]<0){while(u.has(v))v++;a[i]=v;u.add(v);}return a;}
function run(corpus,trans,solved,lex){
 const gp=JSON.parse(corpus),rune=new Map(gp.runes.map((x,i)=>[x,i])),alpha=new Map(gp.translit.map((x,i)=>[x,i]));
 const parse=s=>(s.match(/[\u16a0-\u16ff]+/gu)||[]).map(w=>Array.from(w,c=>rune.get(c)));
 const words=parse(trans.replace(/[\s/%]/g,"")).slice(0,2896);
 assert.deepEqual(words.flat(),gp.pages.slice(0,56).flatMap(x=>x.indices));
 const page=gp.pages[27].indices,offset=gp.pages.slice(0,27).reduce((n,p)=>n+p.indices.length,0);
 let pos=0,word;for(const w of words){if(pos===offset+79){word=w;break;}pos+=w.length;}
 assert.deepEqual(word,[12,4,9,15,3,3,5,24,18,26,18,18]);assert.deepEqual(word,page.slice(79,91));
 for(const [n,a,b,c] of fixture){assert.deepEqual(gp.pages[n].indices.slice(a,b+1),c);assert.equal(gp.pages[n].indices[a-1],c[0]);assert.equal(c.at(-1),c.at(-2));}
 const dict=Array.from({length:40},()=>new Set());
 function add(w){if(w.length&&w.length<40)dict[w.length].add(String.fromCharCode(...w));}
 function variants(w){const s=w.toUpperCase().replace(/QU/g,"CW").replace(/V/g,"U").replace(/[KQ]/g,"C").replace(/Z/g,"S");
  function go(i,p){if(i===s.length){add(p);return;}for(const len of [1,2,3]){const a=s.slice(i,i+len);if(a.length!==len)continue;const v=len===3?(a==="ING"?21:undefined):alpha.get(a);if(v!==undefined)go(i+len,p.concat(v));}}go(0,[]);}
 for(const line of lex.split(/\r?\n/)){const m=/^([a-z]+)\s+(\d+)$/.exec(line);if(m&&m[1].length>=2)variants(m[1]);}
 for(const w of ["A","I","O"])variants(w);
 for(const s of JSON.parse(solved).sections)for(const w of parse(s.source_text))add(w);
 const suffixes=new Map();for(const s of dict[12]){const q=s.slice(-7);suffixes.set(q,(suffixes.get(q)||0)+1);}
 const c=word.slice(-7),out=[];
 for(let w=1;w<=8;w++){let suffixCount=0,wordCount=0;for(const [s,n] of suffixes){const p=Array.from(s,x=>x.charCodeAt(0)),hit=solve(p,c,w);if(hit){assert.deepEqual(encrypt(p,hit.k,complete(hit.f),w),c);suffixCount++;wordCount+=n;}}out.push({w,suffixCount,wordCount});}
 let tinyChecks=0;
 const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 for(let w=1;w<=4;w++)for(let a=1;a<3;a++)for(let n=0;n<81;n++){let v=n,p=[a];for(let i=0;i<4;i++){p.push(v%3);v=Math.floor(v/3);}const possible=new Set();for(const f of perms)for(let k=0;k<3;k++)if((a+k)%3!==0)possible.add(encrypt(p,k,f,w).join(','));
 for(let z=0;z<243;z++){let q=z,cc=[];for(let i=0;i<5;i++){cc.push(q%3);q=Math.floor(q/3);}if(!cc[0])continue;const hit=solve(p,cc,w,3);assert.equal(Boolean(hit),possible.has(cc.join(',')));if(hit)assert.deepEqual(encrypt(p,hit.k,complete(hit.f),w,3),cc);tinyChecks++;}}
 const total=dict.reduce((n,s)=>n+s.size,0);
 assert.equal(total,38920);assert.equal(dict[12].size,1268);assert.equal(suffixes.size,1045);assert.deepEqual(out.map(x=>[x.suffixCount,x.wordCount]),[[253,288],...[2,3,4,5,6,7,8].map(()=>[0,0])]);
 return {total,word12:dict[12].size,suffixes:suffixes.size,tinyChecks,out,fixture};
}
module.exports={run,solve,encrypt};
if(require.main===module){const fs=require('node:fs');const paths=['resources/liber-primus/lp2-corpus.json','resources/lp2-transcription.txt','resources/external/relikd-solved-gp29-native-v1.json','resources/control/english_wordfreq_textblob.txt'];console.log(JSON.stringify(run(...paths.map(x=>fs.readFileSync(x,'utf8'))),null,2));}
