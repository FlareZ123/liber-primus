'use strict';
/** Offline source-type and necessary-support test. No fitted clock. */
function experiment(gp, grid, log, script) {
  const blocks=[];
  let active=null;
  for(const line of log.split(/\r?\n/)) {
    const req=line.match(/Received line: 'RAND (\d+)/);
    if(req) { if(active) throw Error('unfinished RAND'); active={n:+req[1],values:[],ok:false}; continue; }
    if(!active) continue;
    const response=line.match(/Sending line: '([^']+)'/);
    if(!response) continue;
    if(response[1]==='01 OK') active.ok=true;
    else if(response[1]==='.') { blocks.push(active); active=null; }
    else if(/^\d+$/.test(response[1])) active.values.push(+response[1]);
    else throw Error('unexpected RAND response');
  }
  if(active||blocks.length!==4||!blocks.every(x=>x.ok&&x.n===x.values.length&&x.values.every(v=>v>=0&&v<=255))) throw Error('RAND evidence mismatch');
  const emitted=x=>x.filter(v=>v<256);
  const a=blocks[0].values, b=[256,...a];
  if(JSON.stringify(emitted(a))!==JSON.stringify(emitted(b))) throw Error('raw-count witness mismatch');
  const primes=[...script.matchAll(/echo\s+(?:-n\s+)?"(\d+)\t"/g)].map(m=>+m[1]);
  const expected=[];
  for(let n=2;n<=3301;n++){let prime=true;for(let d=2;d*d<=n;d++)if(n%d===0){prime=false;break;}if(prime)expected.push(n);}
  if(JSON.stringify(primes)!==JSON.stringify(expected))throw Error('prime script mismatch');
  const p55=gp.pages.find(p=>p.page===55);
  const repeats=p55.indices.flatMap((x,i)=>i>0&&x===p55.indices[i-1]?[{second_offset:i,index:x,rune:gp.runes[x]}]:[]);
  const rows=grid.rows.length, cols=grid.rows[0].length, outer=2*(rows+cols)-4, inner=(rows-2)*(cols-2);
  if(rows!==32||cols!==8||outer!==p55.indices.length||repeats.length!==1)throw Error('terminal geometry mismatch');
  return {rand:{blocks,raw_count_counterexample:{a,b,output:emitted(a)}},prime:{count:primes.length,rank1033:primes.indexOf(1033)+1,rank3301:primes.indexOf(3301)+1,p15_terminal_rank:988},terminal:{rows,cols,outer,inner,retained:p55.indices.length,repeats,minAccepted:p55.indices.length+repeats.length,forcedOuterHorizonFeasible:false},decision:'No source-typed hidden horizon; conditional strict-nonrepeat outer=accepted hypothesis impossible.'};
}
module.exports={experiment};
if(require.main===module){
  const fs=require('node:fs'),path=require('node:path');
  const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
  console.log(JSON.stringify(experiment(JSON.parse(read('resources/liber-primus/lp2-corpus.json')),JSON.parse(read('resources/liber-primus/base60-grid.json')),read('resources/historical/cicada2013-clientlog-1362290293-9.txt'),read('resources/historical/cicada2013-os-original-prime-echo.sh')),null,2));
}
