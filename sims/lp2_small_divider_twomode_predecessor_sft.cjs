'use strict';
// Source-fixed two-mode predecessor chart: first rune after the original small
// word-divider versus interior. The chart row is (mode, previous ciphertext).
// Physical page starts are free; physical line wraps are NOT word dividers.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

function experiment(raw){
  const [corpus,transcription,...books]=raw;
  const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
  const segments=transcription.split('%').slice(0,55);
  assert.equal(pages.length,55,'55 rune-bearing unresolved pages');
  assert.equal(segments.length,55,'55 transcription segments before solved p56');
  const N=12956;
  const C=Uint8Array.from(pages.flatMap(p=>p.indices));
  assert.equal(C.length,N,'canonical ciphertext length');
  const runeIndex=new Map(corpus.runes.map((r,i)=>[r,i]));
  const pageStarts=new Uint8Array(N);
  const mode=new Uint8Array(N);
  const pageOffsets=[];
  const pageEnds=[];
  const pageLengths=[];
  const pageModeCounts=[];
  let offset=0,hyphens=0,modeOn=0,otherMarks=0,wordCount=0;
  for(let si=0;si<55;si++){
    const pageNumber=si<50?si:si+1;
    const page=pages[si];
    assert.equal(page.page,pageNumber,'transcription-to-physical-page mapping');
    const segment=segments[si];
    const encoded=[...segment].filter(ch=>runeIndex.has(ch)).map(ch=>runeIndex.get(ch));
    assert.deepEqual(encoded,page.indices,'image-corrected transcription/corpus mismatch p'+pageNumber);
    pageOffsets.push(offset);
    pageStarts[offset]=1;
    let local=0,pendingSmall=false,smallOnPage=0;
    for(const ch of segment){
      if(runeIndex.has(ch)){
        if(local>0&&pendingSmall){mode[offset+local]=1;smallOnPage++;modeOn++;}
        local++;
        pendingSmall=false;
      }else if(ch==='-'){
        hyphens++;
        pendingSmall=true;
      }else if('.&$§'.includes(ch)){
        otherMarks++;
      }
    }
    assert.equal(local,page.indices.length,'page rune count p'+pageNumber);
    pageLengths.push(local);
    pageEnds.push(offset+local);
    pageModeCounts.push({page:pageNumber,runes:local,smallDividerTransitions:smallOnPage});
    offset+=local;
  }
  assert.equal(offset,N,'flattened page length');
  assert.equal(hyphens,2729,'image-corrected small-divider transcription count');
  assert.equal(modeOn,2715,'small dividers with a following rune on the same physical page');
  const words=segments.join('%').split(/[-.&$§]+/).filter(s=>[...s].some(ch=>runeIndex.has(ch)));
  wordCount=words.length;
  assert.equal(wordCount,2896,'source-aware word count; line/page wraps are joined');
  const repeatMask=new Uint8Array(N);
  const repeatPositions=[];
  for(let i=1;i<N;i++){
    if(pageStarts[i])continue;
    if(C[i]===C[i-1]){repeatMask[i]=1;repeatPositions.push(i);}
  }
  assert.equal(repeatPositions.length,86,'all 86 within-page repeated-ciphertext exceptions');

  // Pre-register a wrong-boundary rival by shuffling the mode labels within
  // each physical page while preserving each page's divider count. In the
  // relaxed variant, shuffle only the non-exempt transitions.
  function rng(seed){
    let state=seed>>>0;
    return n=>{
      state^=state<<13;state^=state>>>17;state^=state<<5;
      return (state>>>0)%n;
    };
  }
  function shuffle(a,rand){
    for(let i=a.length-1;i>0;i--){
      const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];
    }
  }
  function rivalMask(exempt,seed){
    const r=mode.slice(),rand=rng(seed);
    for(let p=0;p<pageOffsets.length;p++){
      const positions=[];
      for(let i=pageOffsets[p]+1;i<pageEnds[p];i++){
        if(!exempt||!exempt[i])positions.push(i);
      }
      const values=positions.map(i=>r[i]);
      shuffle(values,rand);
      positions.forEach((i,j)=>{r[i]=values[j];});
    }
    return r;
  }
  const strictRival=rivalMask(null,0x3554a1);
  const relaxedRival=rivalMask(repeatMask,0x3554a2);

  const tokens=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  function native(s){
    const out=[];
    for(const w of s.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S').match(/[A-Z]+/g)||[]){
      for(let i=0;i<w.length;){
        if(w.startsWith('ING',i)){out.push(21);i+=3;}
        else if(w.startsWith('IO',i)){out.push(27);i+=2;}
        else{
          const t=tokens.find(t=>w.startsWith(t.s,i));
          if(!t)throw Error('unmapped native text: '+w.slice(i));
          out.push(t.i);i+=t.s.length;
        }
      }
    }
    return Uint8Array.from(out);
  }
  const D=books.map((b,j)=>j!==3?native(b):Uint8Array.from(
    b.split(/\r?\n/).filter(s=>s.trim()&&!s.trim().startsWith('#')).join('')
     .replace(/\s/g,'').split('').map(ch=>'0123456789ABCDEFGHIJKLMNOPQRS'.indexOf(ch))
  ));
  const names=['Gibran','Shakespeare','Emerson','Latin Vulgate'];
  const expected=[62492,217106,321327,204802];
  assert.equal(D.length,4,'four pinned native donor registers');
  for(let j=0;j<4;j++){
    assert.equal(D[j].length,expected[j],names[j]+' donor length');
    assert.ok(D[j].every(x=>x<=28),names[j]+' GP29 alphabet');
  }
  const totalWindows=D.reduce((s,d)=>s+d.length-N+1,0);
  assert.equal(totalWindows,753907,'pinned donor window count');

  function constraints(cipher,m,exempt,fit){
    const rows=[],counts=Array.from({length:58},()=>Array(29).fill(0));
    let free=0;
    for(let i=0;i<fit;i++){
      if(pageStarts[i]||(exempt&&exempt[i])){free++;continue;}
      const row=29*m[i]+cipher[i-1];
      rows.push([i,row,cipher[i]]);
      counts[row][cipher[i]]++;
    }
    const freq=counts.map(a=>a.reduce((s,x)=>s+x,0));
    rows.sort((a,b)=>freq[b[1]]-freq[a[1]]||a[1]-b[1]||a[0]-b[0]);
    const bounds=[1,2,3,5].map(k=>counts.reduce((s,a)=>s+a.slice().sort((x,y)=>y-x).slice(0,k).reduce((u,v)=>u+v,0),free));
    return {rows,bounds,free,observed:rows.length,rowCounts:freq};
  }
  function scan(cipher,m,exempt,fit,targetBook=-1,targetOffset=-1){
    const co=constraints(cipher,m,exempt,fit);
    const N=cipher.length;
    const pos=Int32Array.from(co.rows,r=>r[0]);
    const base=Int32Array.from(co.rows,r=>29*r[1]);
    const out=Uint8Array.from(co.rows,r=>r[2]);
    const seenIn=new Uint32Array(1682),seenOut=new Uint32Array(1682);
    const mapOut=new Uint8Array(1682),mapIn=new Uint8Array(1682);
    let stamp=0;
    const results=D.map((d,book)=>{
      const tests=d.length-N+1;
      let survive=0,fullSurvive=0,maximum=0;
      const examples=[];
      let target=null;
      for(let off=0;off<tests;off++){
        const mark=++stamp;
        let j=0;
        for(;j<pos.length;j++){
          const p=d[off+pos[j]],y=out[j],a=base[j]+p,z=base[j]+y;
          if((seenIn[a]===mark&&mapOut[a]!==y)||(seenOut[z]===mark&&mapIn[z]!==p))break;
          seenIn[a]=seenOut[z]=mark;
          mapOut[a]=y;mapIn[z]=p;
        }
        maximum=Math.max(maximum,j);
        if(j!==pos.length){
          if(book===targetBook&&off===targetOffset)
            target={trainingCompatible:false,failedAtConstraint:j,sourcePosition:pos[j]};
          continue;
        }
        survive++;
        let known=0,correct=0,held=0,full=true,firstConflict=null;
        for(let k=fit;k<N;k++){
          if(pageStarts[k]||(exempt&&exempt[k]))continue;
          held++;
          const p=d[off+k],y=cipher[k],row=29*m[k]+cipher[k-1],b=29*row;
          const a=b+p,z=b+y;
          if(seenOut[z]===mark){known++;if(mapIn[z]===p)correct++;}
          if((seenIn[a]===mark&&mapOut[a]!==y)||(seenOut[z]===mark&&mapIn[z]!==p)){
            full=false;firstConflict={sourcePosition:k,row,plain:p,cipher:y};break;
          }
          seenIn[a]=seenOut[z]=mark;mapOut[a]=y;mapIn[z]=p;
        }
        if(full)fullSurvive++;
        const rec={offset:off,full,knownHeld:known,correctKnownHeld:correct,heldConstraints:held,
          heldCoverage:held?known/held:null,trainingConstraints:pos.length};
        if(book===targetBook&&off===targetOffset)target={trainingCompatible:true,...rec,firstConflict};
        if(examples.length<8)examples.push(rec);
      }
      return {book:names[book],windows:tests,trainingSurvivors:survive,fullBookSurvivors:fullSurvive,
        maxTrainingConstraintsChecked:maximum,examples,target};
    });
    return {fit,trainingConstraints:pos.length,freeTrainingPositions:co.free,
      rowCounts:{used:co.rowCounts.filter(x=>x>0).length,min:Math.min(...co.rowCounts.filter(x=>x>0)),
        max:Math.max(...co.rowCounts),total:co.observed},
      necessaryCapacityBounds:co.bounds,results};
  }

  function plant(book,offset,seed,exceptions){
    const P=D[book].slice(offset,offset+N);
    assert.equal(P.length,N,'plant donor slice');
    const rand=rng(seed);
    const tables=Array.from({length:58},()=>{
      const a=Array.from({length:29},(_,i)=>i);
      shuffle(a,rand);
      return a;
    });
    const cipher=new Uint8Array(N);
    for(let i=0;i<N;i++){
      if(pageStarts[i]){cipher[i]=P[i];continue;}
      if(exceptions&&exceptions[i]){cipher[i]=cipher[i-1];continue;}
      const row=29*mode[i]+cipher[i-1];
      cipher[i]=tables[row][P[i]];
    }
    return {cipher,plain:P,repeatCount:repeatPositions.length,
      plantedRepeats:Array.from(cipher).reduce((s,x,i)=>s+(i>0&&!pageStarts[i]&&x===cipher[i-1]?1:0),0)};
  }
  const fit=Math.floor(N*0.75);
  const original={
    strict:scan(C,mode,null,N),
    relaxed86:scan(C,mode,repeatMask,N),
    relaxed86_wrongBoundary:scan(C,relaxedRival,repeatMask,N)
  };
  const strictPlant=plant(1,55000,0x3554c01,null);
  const strictControls={
    correctBoundary:scan(strictPlant.cipher,mode,null,fit,1,55000),
    shuffledBoundary:scan(strictPlant.cipher,strictRival,null,fit,1,55000)
  };
  const relaxedPlant=plant(3,120000,0x3554c02,repeatMask);
  const relaxedControls={
    correctBoundary:scan(relaxedPlant.cipher,mode,repeatMask,fit,3,120000),
    shuffledBoundary:scan(relaxedPlant.cipher,relaxedRival,repeatMask,fit,3,120000)
  };
  return {
    title:'Source-fixed small-divider two-mode predecessor chart',
    source:{corpus:'resources/liber-primus/lp2-corpus.json',
      transcription:'resources/transcriptions/lp2-image-corrected.txt',
      corpusRunes:12956,physicalPages:55,wordCount,hyphens,smallDividerTransitions:modeOn,
      otherPunctuationDelimiters:otherMarks,physicalPageInitializers:55,
      withinPageTransitions:12901,repeatExceptions:repeatPositions.length,
      modeDefinition:'1 iff the immediately preceding transcription separator is the image-corrected small word divider (-); 0 otherwise. Slash/newline are carries, not word boundaries. Period/&/$/§ are not treated as small dividers.',
      pageLengths,pageModeCounts,repeatPositions},
    chart:{operation:'C[i] = S[mode[i], C[i-1]](P[i])',
      rows:58,rowDefinition:'(visible small-divider mode, previous published ciphertext rune)',
      eachRow:'arbitrary bijection on GP29; shared across all 55 rune-bearing physical pages',
      pageReset:'first rune of each physical page is a free initializer; no cross-page transition'},
    donorRegister:{names,lengths:D.map(d=>d.length),totalWindows},
    rival:{method:'fixed seed per-page shuffle of mode labels; preserves each page mode count and page resets',
      strictSeed:'0x3554a1',relaxedSeed:'0x3554a2'},
    original,controls:{
      fitPrefixRunes:fit,holdoutRunes:N-fit,
      strictPlant:{source:names[1],offset:55000,repeatCount:strictPlant.repeatCount,
        plantedRepeatCount:strictPlant.plantedRepeats,...strictControls},
      relaxedPlant:{source:names[3],offset:120000,repeatCount:relaxedPlant.repeatCount,
        plantedRepeatCount:relaxedPlant.plantedRepeats,...relaxedControls}
    }
  };
}
module.exports={experiment};
if(require.main===module){
  const root=path.join(__dirname,'..');
  const read=p=>fs.readFileSync(path.join(root,p),'utf8');
  const files=[
    'resources/liber-primus/lp2-corpus.json',
    'resources/transcriptions/lp2-image-corrected.txt',
    'resources/control/gibran_prophet_58585.txt',
    'resources/control/shakespeare_first300k.txt',
    'resources/control/emerson_essays_2944.txt',
    'resources/control/latin-vulgate-gp-wholewords.txt'
  ];
  const raw=files.map((p,i)=>i===0?JSON.parse(read(p)):read(p));
  console.log(JSON.stringify(experiment(raw),null,2));
}
