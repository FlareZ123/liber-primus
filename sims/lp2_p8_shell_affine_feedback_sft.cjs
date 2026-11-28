'use strict';
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const gp=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const t=read('resources/transcriptions/lp2-image-corrected.txt');
const d=read('resources/control/english_wordfreq_textblob.txt');
const glyphs=new Map(gp.runes.map((x,i)=>[x,i]));
const groups=(t.split('%').slice(0,55).join('').replace(/\/\r?\n/g,'').replace(/[\r\n%]/g,'').match(new RegExp('['+gp.runes.join('')+']+','gu'))||[]).map(w=>[...w].map(x=>glyphs.get(x)));
const tape=gp.pages.filter(p=>p.page<=55).flatMap(p=>p.indices);
assert.equal(groups.length,2896);
assert.equal(tape.length,12956);
assert.deepEqual(groups.flat(),tape);
let offset=0;
const p8Start=gp.pages.filter(p=>p.page<8).reduce((s,p)=>s+p.indices.length,0);
const p8End=p8Start+gp.pages.find(p=>p.page===8).indices.length;
const p8=[];
for(let i=0;i<groups.length;i++){
  const w=groups[i];
  if(offset>=p8Start+12&&offset<p8End)p8.push([i,w]);
  offset+=w.length;
}
assert.equal(p8.length,49);
assert.equal(p8.reduce((s,x)=>s+x[1].length,0),248);
const tokens=gp.translit.map((s,i)=>[s,i]).sort((a,b)=>b[0].length-a[0].length);
const lex=new Map();
for(const line of d.split(/\r?\n/)){
  const m=/^([a-z]+)\s+(\d+)$/i.exec(line.trim());
  if(!m)continue;
  let s=m[1].toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S'),a=[];
  while(s){
    if(s.startsWith('ING')){a.push(21);s=s.slice(3);continue}
    if(s.startsWith('IO')){a.push(27);s=s.slice(2);continue}
    const tok=tokens.find(([v])=>s.startsWith(v));
    if(!tok){a=[];break}
    a.push(tok[1]);s=s.slice(tok[0].length);
  }
  if(a.length&&a.length<30)lex.set(a.join(','),a);
}
assert.equal(lex.size,29060);
const words=[...lex.values()].sort((a,b)=>{
  for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];
  return a.length-b.length;
});
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'lp2-p8-shell-'));
try{
  const input=path.join(temp,'p8data.txt');
  fs.writeFileSync(input,[p8.length,...p8.map(([i,w])=>[i,w.length,...w].join(' ')),words.length,...words.map(w=>[w.length,...w].join(' '))].join('\n')+'\n');
  const exe=path.join(temp,process.platform==='win32'?'shell.exe':'shell');
  execFileSync(process.env.CXX||'g++',['-O3','-std=c++17',path.join(__dirname,'lp2_p8_shell_affine_feedback.cpp'),'-o',exe],{stdio:'inherit'});
  const out=execFileSync(exe,[input],{encoding:'utf8'});
  process.stdout.write(out);
  assert.match(out,/edges=1 partialEdges=0 maxClique=2 clique=418,460, fullKeys=1/);
  assert.match(out,/edges=0 partialEdges=0 maxClique=1 clique=418, fullKeys=0/);
  assert.equal((out.match(/unique planted key exact/g)||[]).length,2);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
