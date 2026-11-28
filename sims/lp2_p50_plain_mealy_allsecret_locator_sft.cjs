'use strict';
// Agent1: exact candidate-source locator for latent plaintext-row p50 Mealy state.
// Each context has an arbitrary 29-symbol bijection; no additive assumption.
function experiment(raw,opt={}){
  const [corpus,grid,...books]=raw;
  const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
  const C=Uint8Array.from(pages.flatMap(p=>p.indices));
  const M=29,K=232*M,ALL=(1<<29)-1;
  if(C.length!==12956||pages.length!==55||grid.bytes.length!==256)throw Error('source dimensions');
  const names=['Gibran','Shakespeare','Emerson','Latin','Crowley I','Crowley II','Crowley III','Blake'];
  const tokens=corpus.translit.map((s,i)=>({s,i})).sort((x,y)=>y.s.length-x.s.length);
  function native(s){
    let out=[];
    for(const w of s.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').match(/[A-Z]+/g)||[]){
      for(let i=0;i<w.length;){
        if(w.startsWith('ING',i)){out.push(21);i+=3;}
        else if(w.startsWith('IO',i)){out.push(27);i+=2;}
        else {let t=tokens.find(t=>w.startsWith(t.s,i));if(!t)throw Error(w.slice(i));out.push(t.i);i+=t.s.length;}
      }
    }
    return Uint8Array.from(out);
  }
  const D=books.map((b,j)=>j!==3?native(b):Uint8Array.from(b.split(/\r?\n/).filter(s=>s.trim()&&!s.trim().startsWith('#')).join('').replace(/\s/g,'').split('').map(c=>'0123456789ABCDEFGHIJKLMNOPQRS'.indexOf(c))));
  if(D.some(d=>d.some(x=>x>28))||D.slice(0,4).some((d,j)=>d.length!==[62492,217106,321327,204802][j]))throw Error('donor registration');
  // Historic short chapters can be evaluated independently and as a concatenation.
  D.push(Uint8Array.from([...D[4],...D[5],...D[6]]));names.push('Crowley I–III joined');
  const radix=opt.radix??60,pack=opt.pack??0,clock=opt.clock??'global';
  const alphabet=radix===59?grid.alphabet.replace('f',''):grid.alphabet;
  const bytes=radix===60?grid.bytes:grid.pages.flatMap(p=>p.tokens.map(t=>radix*alphabet.indexOf(t[0])+alphabet.indexOf(t[1])));
  if(bytes.length!==256||bytes.some(x=>x<0||x>255)||radix===59&&grid.pages.some(p=>p.tokens.some(t=>t.includes('f'))))throw Error('table value');
  const next=Uint8Array.from(bytes,b=>pack===0?b>>>5:b&7);
  const pageStarts=new Uint8Array(C.length);let off=0;
  for(const p of pages){pageStarts[off]=1;off+=p.indices.length;}
  let seed=0x1a50b17;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  // For a fixed candidate source and seed, each chart constraint is a partial
  // injection. It extends to a full permutation iff both directions agree.
  // No chart fitting or language scoring can rescue a contradiction.
  function scan(c,starts,fit=c.length,which=D.map((_,i)=>i)){
    const fs=new Uint32Array(K),bs=new Uint32Array(K),f=new Uint8Array(K),b=new Uint8Array(K);
    const exempt=Uint8Array.from(c,(v,i)=>+(i>0&&v===c[i-1]));
    let stamp=0;
    return which.map(book=>{
      const d=D[book],windows=Math.max(0,d.length-c.length+1),bySeed=[];
      for(let init=0;init<8;init++){
        let survive=0,strict=0,maxChecked=0,examples=[];
        for(let o=0;o<windows;o++){
          stamp++;let state=init,prev=0,i=0;
          for(;i<fit;i++){
            if(clock==='page'&&starts[i]){state=init;prev=0;}
            const ctx=prev*8+state,p=d[o+i],y=c[i];
            state=next[ctx];prev=p;
            if(exempt[i])continue;
            const a=ctx*M+p,z=ctx*M+y;
            if((fs[a]===stamp&&f[a]!==y)||(bs[z]===stamp&&b[z]!==p))break;
            fs[a]=bs[z]=stamp;f[a]=y;b[z]=p;
          }
          if(i>maxChecked)maxChecked=i;
          if(i===fit){
            survive++;
            // Strict is a subset. Recheck complete relaxed survivors with all symbols.
            stamp++;state=init;prev=0;
            for(i=0;i<fit;i++){
              if(clock==='page'&&starts[i]){state=init;prev=0;}
              const ctx=prev*8+state,p=d[o+i],y=c[i],a=ctx*M+p,z=ctx*M+y;
              state=next[ctx];prev=p;
              if((fs[a]===stamp&&f[a]!==y)||(bs[z]===stamp&&b[z]!==p))break;
              fs[a]=bs[z]=stamp;f[a]=y;b[z]=p;
            }
            const exact=i===fit;if(exact)strict++;
            if(examples.length<20)examples.push({offset:o,strict:exact});
          }
        }
        bySeed.push({init,windows,survive,strict,maxChecked,examples});
      }
      return {book:names[book],length:d.length,bySeed};
    });
  }
  function contexts(p,starts,init){
    let state=init,prev=0;
    return Uint16Array.from(p,(x,i)=>{
      if(clock==='page'&&starts[i]){state=init;prev=0;}
      const ctx=prev*8+state;state=next[ctx];prev=x;return ctx;
    });
  }
  function plant(book,o,init){
    const p=D[book].slice(o,o+C.length),ctx=contexts(p,pageStarts,init);
    if(p.length!==C.length)throw Error('plant length');
    const chart=Array.from({length:232},()=>shuffle(Array.from({length:29},(_,i)=>i)));
    const c=Uint8Array.from(p,(x,i)=>chart[ctx[i]][x]);
    const fit=Math.floor(c.length*.75),located=scan(c,pageStarts,fit,[book])[0];
    if(!located.bySeed[init].examples.some(x=>x.offset===o&&x.strict))throw Error('true source missed');
    // Source locator is tested on the held suffix without fitting it:
    // complete original chart constraints with the proposed source, then check
    // held compatibility and exact replay with a constructed stationary chart.
    const f=Array.from({length:232},()=>Array(29).fill(-1)),b=Array.from({length:232},()=>Array(29).fill(-1));
    for(let i=0;i<fit;i++){const r=ctx[i],x=p[i],y=c[i];f[r][x]=y;b[r][y]=x;}
    const learned=f.reduce((a,row)=>a+row.filter(x=>x>=0).length,0);
    let knownHeld=0,newHeld=0;
    for(let i=fit;i<p.length;i++){
      const r=ctx[i],x=p[i],y=c[i];if(f[r][x]>=0){if(f[r][x]!==y)throw Error('held conflict');knownHeld++;}
      else {if(b[r][y]>=0)throw Error('held inverse conflict');newHeld++;f[r][x]=y;b[r][y]=x;}
    }
    for(let r=0;r<232;r++){
      const unused=Array.from({length:29},(_,i)=>i).filter(i=>b[r][i]<0);let j=0;
      for(let x=0;x<29;x++)if(f[r][x]<0)f[r][x]=unused[j++];
    }
    if(!p.every((x,i)=>f[ctx[i]][x]===c[i]))throw Error('replay');
    // True blind held decoding with frozen prefix chart: propagate possible
    // (prevPlain,state) contexts through unseen inverse entries, relaxing
    // repeated unseen-entry stationarity. Singletons certify plaintext.
    const inv=Array.from({length:232},()=>Array(29).fill(-1));
    for(let i=0;i<fit;i++)inv[ctx[i]][c[i]]=p[i];
    const used=inv.map(row=>row.reduce((s,x)=>x<0?s:s|(1<<x),0));
    let possible=new Set([ctx[fit]]),certified=0,domainSum=0,firstAmbiguous=null;
    const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n;};
    for(let i=fit;i<p.length;i++){
      if(clock==='page'&&pageStarts[i])possible=new Set([init]);
      let out=0;const successor=new Set();
      for(const r of possible){
        const v=inv[r][c[i]],mask=v>=0?1<<v:ALL^used[r];
        out|=mask;
        for(let x=0;x<29;x++)if(mask&(1<<x))successor.add(x*8+next[r]);
      }
      if(!(out&(1<<p[i])))throw Error('held domain lost');
      if(pop(out)===1)certified++;else if(firstAmbiguous===null)firstAmbiguous=i;
      domainSum+=pop(out);possible=successor;
    }
    return {book:names[book],offset:o,init,fit,located,learnedChartEntries:learned,held:p.length-fit,knownOrPreviouslyLearnedHeld:knownHeld,newHeld,certifiedBlindHeld:certified,firstAmbiguous,meanBlindDomain:domainSum/(p.length-fit),exactReplay:p.length};
  }
  const base={radix,pack,clock,donors:D.map((d,i)=>({name:names[i],length:d.length})),runicCount:C.length,repeatSites:C.reduce((s,x,i)=>s+(i>0&&x===C[i-1]),0)};
  if(opt.mode==='control')return {...base,plants:[plant(0,18000,3),plant(2,40000,6)]};
  if(opt.mode==='chapter'){
    const cuts=[0,729,1874,3603,5506,6527,7960,9640,12648,12956],j=opt.chapter??0;
    return {...base,chapter:j,start:cuts[j],end:cuts[j+1],results:scan(C.slice(cuts[j],cuts[j+1]),pageStarts.slice(cuts[j],cuts[j+1]))};
  }
  return {...base,results:scan(C,pageStarts)};
}
module.exports={experiment};
if(require.main===module){
  const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
  const files=['resources/liber-primus/lp2-corpus.json','resources/liber-primus/lp2-grid-256.json','resources/control/gibran_prophet_58585.txt','resources/control/shakespeare_first300k.txt','resources/control/emerson_essays_2944.txt','resources/control/latin-vulgate-gp-wholewords.txt','resources/external/2013-book-of-law-I.txt','resources/external/2013-book-of-law-II.txt','resources/external/2013-book-of-law-III.txt','resources/external/cicada2012-blake-marriage-gutenberg45315.txt'];
  const raw=files.map((p,i)=>{const s=fs.readFileSync(path.join(root,p),'utf8');return i<2?JSON.parse(s):s;});
  console.log('MEALY_RESULT '+JSON.stringify(experiment(raw,JSON.parse(process.argv[2]||'{}'))));
}
