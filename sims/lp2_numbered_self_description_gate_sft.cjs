'use strict';
const fs=require('node:fs');
const path=require('node:path');
function audit(native, signed, transcription) {
  const rune=/[\u16a0-\u16ea]+/gu;
  const words=s=>s.match(rune)||[];
  const codes=["F","U","TH","O","R","C","G","W","H","N","I","J","EO","P","X","S","T","B","E","M","L","ING","OE","D","A","AE","Y","IA","EA"];
  const sec=name=>native.sections.find(x=>x.name===name).source_text.split("\n");
  const vec=w=>[...w].map(x=>native.runes.indexOf(x));
  const label=w=>vec(w).map(x=>codes[x]).join("");
  const locate=(line,token)=>{
    const w=words(line);
    const slots=w.flatMap((s,i)=>label(s)===token?[{wordIndex:i,runeOffset:w.slice(0,i).join("").length,reverseWordIndex:w.length-1-i,vector:vec(s)}]:[]);
    const width=slots[0]?.vector.length;
    return {nWords:w.length,nRunes:w.join("").length,slots,sameLengthSlots:width===undefined?[]:w.flatMap((s,i)=>s.length===width?[i]:[])};
  };
  const loss=sec("0_loss_of_divinity");
  const num=loss.flatMap((s,i)=>/^[12]/.test(s)?[{line:i,label:Number(s[0])}]:[]);
  const two=locate(loss[num[0].line-1],"TWO");
  const three=locate(loss[1],"THREE");
  const table=name=>{
    const s=sec(name),i=s.findIndex(x=>x==="ᚳᚾᚩᚹ•ᚦᛁᛋ⁜");
    return {section:name,prelude:words(s[i]).map(label),rows:s.slice(i+1).length,columns:s.slice(i+1).map(x=>x.trim().split(/\s+/).length)};
  };
  const held=sec("p56_an_end");
  const hash=held.find(x=>/^[0-9a-f]{128}/.test(x));
  const signedBody=signed.split("-----BEGIN PGP SIGNATURE-----")[0];
  const bullets=signedBody.split(/\r?\n/).filter(x=>/^\s+\*\s/.test(x));
  const lead=signedBody.split(/\r?\n/).find(x=>/It should be:/.test(x));
  const pages=transcription.split("%").map(s=>s.trim()).filter(Boolean);
  if(pages.length!==57)throw Error("expected compressed physical page count");
  pages.splice(50,0,"");
  // Inspect only the literal visible Arabic labels, not ciphertext values.
  const labels=pages.slice(33,40).flatMap((p,i)=>p.split("\n").flatMap((s,j)=>/^[1-5]-/.test(s)?[{page:i+33,line:j+1,label:+s[0]}]:[]));
  if(JSON.stringify(labels.map(x=>x.label))!=="[1,2,3,4,5]")throw Error("unexpected physical labels");
  return {development:{labels:num,two,three},held:{p5:table("0_wisdom"),p16:table("jpg229"),p56:{hexDigits:hash.match(/^[0-9a-f]+/)[0].length,article:locate(held[1],"A"),one:locate(held[1],"ONE")},signedBulletList:{count:bullets.length,leadHasFour:/\bfour\b|\b4\b/i.test(lead),lead}},originalLayout:{labels}};
}
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
console.log(JSON.stringify(audit(JSON.parse(read("resources/external/relikd-solved-gp29-native-v1.json")),read("resources/historical/cicada2013-welcome-and-congratulations.asc"),read("resources/liber-primus/lp2-transcription.txt")),null,2));
