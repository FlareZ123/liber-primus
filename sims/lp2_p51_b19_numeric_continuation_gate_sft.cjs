'use strict';
// Director #3531. No path search; frozen terminal and literal one-step restart.
const fs=require('node:fs');const path=require('node:path');
function audit(grid,signed){
 const text=signed.split("-----BEGIN PGP SIGNATURE-----")[0].slice(signed.indexOf("Hello."));
 const words=text.split(/[^A-Za-z0-9]+/).filter(x=>/^[A-Za-z]+$/.test(x)).map(x=>x.toUpperCase());
 const tokens=grid.pages.flatMap(p=>p.tokens);
 const a60=grid.alphabet,a59=a60.replace("f","");
 const P=alpha=>tokens.map(t=>alpha.length*alpha.indexOf(t[0])+alpha.indexOf(t[1]));
 const p=P(a60),q=P(a59);
 const dirs=["N","E","S","W"];
 function move(cell,token,heading,mode){
  const match=/^([1-9])([NSEWLRUD])$/iu.exec(token);
  if(!match)return null;
  const n=Number(match[1]),op=match[2].toUpperCase();
  const d=op==="L"?(mode==="relative"?dirs[(dirs.indexOf(heading)+3)%4]:"W"):op==="R"?(mode==="relative"?dirs[(dirs.indexOf(heading)+1)%4]:"E"):op==="U"?"N":op==="D"?"S":op;
  const row=Math.floor(cell/8)+n*(d==="S"?1:d==="N"?-1:0),col=cell%8+n*(d==="E"?1:d==="W"?-1:0);
  return row>=0&&row<32&&col>=0&&col<8?{cell:row*8+col,heading:d}:null;
 }
 if(words.length!==43||words.slice(26,30).join(" ")!=="NUMBERS ARE THE DIRECTION")throw Error("source register changed");
 const traces=["relative","absolute"].map(mode=>{
  let state={cell:195,heading:"N"},path=[state.cell];
  let next=move(state.cell,tokens[24],state.heading,mode);
  while(next){state=next;path.push(state.cell);if(path.length>8)throw Error("unexpected loop");next=move(state.cell,tokens[state.cell],state.heading,mode)}
  const endpoint=p[state.cell],restart=move(state.cell,tokens[endpoint],state.heading,mode);
  if(path.join(",")!=="195,187,186"||endpoint!==19||restart!==null)throw Error("movement premise changed");
  return{mode,path,terminal:state,terminalToken:tokens[state.cell],terminalState:endpoint,restartToken:tokens[endpoint],restart};
 });
 const alias=[19,25].map(i=>({i,word:words[i],token:tokens[i],map60:p[i],map59:q[i],preimages60:p.flatMap((v,j)=>v===i?[j]:[]),preimages59:q.flatMap((v,j)=>v===i?[j]:[])}));
 const geometry={p51Start:grid.pages.slice(0,2).reduce((s,p)=>s+p.tokens.length,0),terminalLocalRow:Math.floor((186-184)/8),terminalLocalCol:(186-184)%8,printedRows:grid.pages[2].rows};
 if(alias[0].word!=="THEIR"||alias[1].word!=="THEIR"||p[19]!==33||p[25]!==198||p[p[29]]!==25||p[27]!==25||geometry.p51Start!==184)throw Error("alias/geometry premise changed");
 return{lockedTarget:{indices:[26,27,28,29],words:words.slice(26,30)},traces,geometry,alias,oneMapStepFromActual:{address:19,value:p[19],word:words[p[19]]},existingClosures:{prefix:[27,p[27]],clause:[29,p[29],p[p[29]]]},conclusion:"No successor in frozen movement grammar. State B19 has no numeric occurrence25 repair; one MAP step yields 33/WILL."};
}
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
console.log(JSON.stringify(audit(JSON.parse(read('resources/liber-primus/lp2-grid-256.json')),read('resources/historical/cicada2016-4gq25-outguess.asc')),null,2));
