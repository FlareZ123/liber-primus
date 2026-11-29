'use strict';
// Offline source grammar gate, #3598. No networking or cipher fit.
// Inputs: pinned Jan26 and Mar3 clientlogs from neuroretransmit/cicada
// at ade9a02889ef8acbc8cde8edbfd0a785c369f4c3, and repository LP1 reference.
// Exact grammar fixed from iBotPeaches/cicada_3301 at 27309e66746e21542f2b908d7f60b906915fe7c6, other/2013_TCP_Server.md.
function analyze(jan,march,lp1){
  const assert=(condition,message)=>{if(!condition)throw Error(message)};
  const numeric=/^[0-9]+$/;
  function prime(n){if(n<2n)return false;for(let d=2n;d*d<=n;d++)if(n%d===0n)return false;return true}
  function powmod(a,b,p){let v=1n;while(b>0n){if(b&1n)v=v*a%p;a=a*a%p;b>>=1n;}return v;}
  function base29(n){const digits="0123456789ABCDEFGHIJKLMNOPQRS";let out="";do{out=digits[Number(n%29n)]+out;n/=29n}while(n);return out}
  function request(line){
    const m=/^(RAND|BASE29|DH) ([0-9]+)$/i.exec(line);
    if(m){const verb=m[1].toUpperCase(),n=BigInt(m[2]);if(verb==="DH"&&!prime(n))return null;return {verb,n}}
    const z=/^(QUINE|CODE|KOAN|NEXT|GOODBYE)$/i.exec(line);
    return z?{verb:z[1].toUpperCase()}:null;
  }
  function events(raw){
    return raw.split(/\r?\n/).flatMap((line,i)=>{
      const m=/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\.\d+ (Received|Sending) line: (.*)$/.exec(line);
      if(!m)return [];
      const q=m[2][0];assert((q==="'"||q==='"')&&m[2].endsWith(q),"Unexpected repr at line "+(i+1));
      let t=m[2].slice(1,-1);if(m[1]==="Received"){assert(t.endsWith("\\r\\n"),"Missing recorded CRLF at "+(i+1));t=t.slice(0,-4)}
      return [{side:m[1]==="Received"?"C":"S",t,line:i+1}];
    })
  }
  function tx(e,start){
    const r=request(e[start].t);assert(e[start].side==="C"&&r,"bad transaction start");
    let i=start+1,payload=0;
    const take=(side,re)=>{const x=e[i++];assert(x&&x.side===side&&re.test(x.t),"Unexpected "+side+" after line "+e[start].line+" at event "+(i-1));return x.t};
    const data=(side)=>{while(i<e.length&&e[i].side===side&&e[i].t!=="."){i++;payload++}take(side,/^\.$/)};
    switch(r.verb){
      case "RAND":take("S",/^01 OK$/i);data("S");assert(BigInt(payload)===r.n,"RAND count");for(const x of e.slice(start+2,i-1))assert(numeric.test(x.t)&&BigInt(x.t)<=255n,"RAND range");break;
      case "QUINE":case "CODE":case "KOAN":take("S",/^01 OK$/i);data("S");break;
      case "BASE29":{const s=take("S",/^01 OK [0-9A-S]+$/i).slice(6).toUpperCase();assert(s===base29(r.n),"wrong BASE29 conversion");break;}
      case "DH":{const s=take("S",/^01 OK [0-9]+[ \t]+[0-9]+$/i).slice(6).split(/[ \t]+/).map(BigInt);const c=BigInt(take("C",numeric));const k=BigInt(take("S",/^03 DATA [0-9]+$/i).slice(8));assert([...s,c,k].every(v=>v<r.n),"DH values outside modulus");break;}
      case "NEXT":take("S",/^01 OK$/i);data("C");take("S",/^01 OK$/i);break;
      case "GOODBYE":take("S",/^99 GOODBYE$/i);break;
    }
    return {verb:r.verb,start:e[start].line,end:e[i-1].line,payload,endIndex:i}
  }
  const results=[];
  for(const [name,raw] of [["Jan26",jan],["Mar3",march]]){
    const e=events(raw), accepted=[], rejected=[];
    for(let i=0;i<e.length;){
      const x=e[i];
      if(x.side==="S"&&/^00 WELCOME /i.test(x.t)){i++;continue}
      if(x.side==="C"&&request(x.t)){
        const t=tx(e,i);accepted.push(t);i=t.endIndex;continue
      }
      if(x.side==="C"&&e[i+1]?.side==="S"&&/^02 /i.test(e[i+1].t)){
        rejected.push({line:x.line,request:x.t,response:e[i+1].t,strictErrorName:/^02 ERROR(?: |$)/i.test(e[i+1].t)});i+=2;continue
      }
      throw Error("Unclassified "+name+" line "+x.line+": "+x.t.slice(0,80));
    }
    results.push({name,accepted,rejected});
  }
  const literalTrain=[["C","BASE29 3301"],["S","01 OK 3QO"],["C","DH 23"],["S","01 OK 5 8"],["C","19"],["S","03 DATA 2"],["C","GOODBYE"],["S","99 GOODBYE"]].map(([side,t],i)=>({side,t,line:i+1}));
  let i=0,training=[];while(i<literalTrain.length){const t=tx(literalTrain,i);training.push(t.verb);i=t.endIndex}
  assert(powmod(5n,6n,23n)===8n&&powmod(19n,6n,23n)===2n,"signed DH arithmetic");
  assert(powmod(2757n,331n,3301n)===1264n&&powmod(2800n,331n,3301n)===1067n,"Mar3 logged DH arithmetic");
  const textLines=lp1.split(/\r?\n/).map(l=>l.trim()).filter(l=>/^[A-Z][A-Z ,;'"!?-]+$/.test(l)&&l.includes(" "));
  const direct=textLines.filter(l=>request(l));
  const arbitrary=textLines.map((t,i)=>({side:"C",t,line:i+3}));
  const wrapped=[{side:"C",t:"NEXT",line:1},{side:"S",t:"01 OK",line:2},...arbitrary,{side:"C",t:".",line:arbitrary.length+3},{side:"S",t:"01 OK",line:arbitrary.length+4}];
  const nextRival=tx(wrapped,0);
  const verbs=["RAND","QUINE","BASE29","CODE","KOAN","DH","NEXT","GOODBYE"];
  const allVerbs=[...new Set(results.flatMap(r=>r.accepted.map(t=>t.verb)))].sort();
  assert(allVerbs.length===8,"missing heldout verb");
  return {training,results,heldoutAccepted:results.reduce((n,r)=>n+r.accepted.length,0),heldoutErrors:results.reduce((n,r)=>n+r.rejected.length,0),allVerbs,lp1MultiwordLineCount:textLines.length,lp1DirectRequests:direct,lp1OpaqueNextLinesAccepted:nextRival.payload,requestLiteralMaxLetters:Math.max(...verbs.map(v=>v.replace(/[0-9]/g,"").length)),physicalItemRunes:[139,91,98,96,129],physicalItemGroups:[30,20,25,19,28]};
}
const fs=require('node:fs');
const [jan,march,lp1]=process.argv.slice(2);
if(!jan||!march||!lp1)throw Error('Supply Jan26 log, Mar3 log, LP1 reference paths');
console.log(JSON.stringify(analyze(...[jan,march,lp1].map(p=>fs.readFileSync(p,'utf8'))),null,2));
