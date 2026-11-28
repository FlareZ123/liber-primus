'use strict';
// Conditional common GP29 recurrence from two p57-derived hypothetical title cribs.
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
function experiment(corpus,transcript,wordfreq){
  const mod=x=>((x%29)+29)%29;
  const pages=[0,33].map(n=>corpus.pages.find(p=>p.page===n).indices);
  const guesses=[[23,10,1,10,9,10,16,26,7,10,2,10,9],[2,18,23,10,1,10,9,10,16,26]];
  const seeds=pages.map((p,j)=>guesses[j].map((v,i)=>mod(p[i]-v)));
  const runeIndex=new Map(corpus.runes.map((v,i)=>[v,i]));
  const targetWords=[0,33].map((n,j)=>{
    const words=transcript.split('%')[n].replace(/[\/\r\n&]/g,'').split(/[-.\s§0-9$]+/g).map(w=>[...w].filter(v=>runeIndex.has(v)).map(v=>runeIndex.get(v))).filter(w=>w.length);
    if(JSON.stringify(words.flat())!==JSON.stringify(pages[j]))throw Error("Page alignment");
    if(words[0].length+words[1].length!==seeds[j].length)throw Error("Title boundary");
    return words.slice(2,6);
  });
  const tokens=corpus.translit.map((s,i)=>({s,i})).sort((a,b)=>b.s.length-a.s.length);
  /** @param {string} s @returns {number[]} */
  function gp(s){
    s=s.toUpperCase().replace(/QU/g,'CW').replace(/V/g,'U').replace(/[KQ]/g,'C').replace(/Z/g,'S');
    const v=[];
    for(let i=0;i<s.length;){
      if(s.startsWith('ING',i)){v.push(21);i+=3;}
      else if(s.startsWith('IO',i)){v.push(27);i+=2;}
      else {const x=tokens.find(t=>s.startsWith(t.s,i));if(!x)return [];v.push(x.i);i+=x.s.length;}
    }return v;
  }
  const lens=new Set(targetWords.flat().map(w=>w.length));
  const dict=new Map([...lens].map(n=>[n,new Set()]));
  const names=new Map();
  for(const line of wordfreq.split(/\r?\n/)){const m=/^([a-z]+)\s+\d+$/.exec(line);if(!m)continue;const v=gp(m[1]);if(dict.has(v.length)){dict.get(v.length).add(v.join(','));if(!names.has(v.join(',')))names.set(v.join(','),m[1]);}}
  /** @param {number} order */
  function solve(order){
    const rows=seeds.flatMap(s=>s.slice(order).map((k,i)=>[...Array.from({length:order},(_,j)=>s[i+order-j-1]),k]));
    const piv=[];
    for(let j=0;j<order;j++){const p=rows.findIndex((row,k)=>k>=piv.length&&row[j]!==0);if(p===-1)continue;const i=piv.length;[rows[i],rows[p]]=[rows[p],rows[i]];const iv=Array.from({length:28},(_,x)=>x+1).find(x=>mod(x*rows[i][j])===1);rows[i]=rows[i].map(x=>mod(x*iv));for(let k=0;k<rows.length;k++){if(k===i)continue;const f=rows[k][j];rows[k]=rows[k].map((x,l)=>mod(x-f*rows[i][l]));}piv.push(j);}
    const bad=rows.some(row=>row.slice(0,order).every(x=>x===0)&&row[order]!==0);
    const free=Array.from({length:order},(_,i)=>i).filter(i=>!piv.includes(i));
    return {rows,piv,free,bad,order};
  }
  /** @param {Int16Array} a @param {number[]} seed @param {number} n */
  function key(a,seed,n){const k=seed.slice();while(k.length<n){let sum=0;for(let j=0;j<a.length;j++)sum+=a[j]*k[k.length-j-1];k.push(mod(sum));}return k;}
  function advance(word,k,paths,hold){
    const out=[];
    for(const state of paths){
      function walk(i,t,p){
        if(i===word.length){const s=p.join(',');if(dict.get(word.length).has(s))out.push({t,words:[...state.words,names.get(s)],gp:[...state.gp,p]});return;}
        const x=word[i],v=mod(x-k[t]);
        if(hold&&x===0)walk(i+1,t,[...p,0]);
        if(!hold||v!==0)walk(i+1,t+1,[...p,v]);
      }
      walk(0,state.t,[]);
    }return out;
  }
  const ranks=Array.from({length:9},(_,i)=>solve(i+1)).map(({order,piv,free,bad})=>({order,rank:piv.length,free:free.length,consistent:!bad}));
  const results=[];
  for(const n of [8,9]){
    const {rows,piv,free,bad,order}=solve(n);
    if(bad)throw Error("Unexpected inconsistent order");
    function coeff(id){const a=new Int16Array(order);for(const j of free){a[j]=id%29;id=Math.floor(id/29);}for(let i=0;i<piv.length;i++)a[piv[i]]=mod(rows[i][order]-free.reduce((v,j)=>v+rows[i][j]*a[j],0));return a;}
    const count=29**free.length;
    const modes=[true,false].map(hold=>({hold,counts:[[0,0,0,0],[0,0,0,0]],survivors:[[],[]],joint:[]}));
    for(let id=0;id<count;id++){
      const a=coeff(id);
      // Independently validate original key equations for every enumerated coefficient vector.
      for(const seed of seeds){
        for(let i=order;i<seed.length;i++){let sum=0;for(let j=0;j<order;j++)sum+=a[j]*seed[i-j-1];if(mod(sum)!==seed[i])throw Error("Invalid recurrence");}
      }
      const keys=seeds.map((s,j)=>key(a,s,s.length+targetWords[j].reduce((t,w)=>t+w.length,0)));
      for(const mode of modes){
        const both=[];
        for(let j=0;j<2;j++){
          let states=[{t:seeds[j].length,words:[],gp:[]}];
          for(let w=0;w<4;w++){
            states=advance(targetWords[j][w],keys[j],states,mode.hold);
            if(!states.length)break;
            mode.counts[j][w]++;
          }
          if(states.length){mode.survivors[j].push({id,coeff:[...a],states});both.push(j);}
        }
        if(both.length===2)mode.joint.push(id);
      }
    }
    // Independent authentic GP spelling plant: the same recurrence, separate
    // initial states, original word widths, both clock conventions and exact replay.
    const planted=[];
    const a=coeff(count-1);
    const controlWords=[['TIME','FOR','ALL','ENCOUNTERED'],['OF','KNOWLEDGE','SACRED','ALL']];
    for(const mode of modes){
      for(let j=0;j<2;j++){
        const k=key(a,seeds[j],seeds[j].length+targetWords[j].reduce((s,w)=>s+w.length,0));
        const plain=controlWords[j].map(gp);
        if(plain.some((w,i)=>w.length!==targetWords[j][i].length||!dict.get(w.length).has(w.join(','))))throw Error("Plant vocabulary or length");
        let t=seeds[j].length;
        const enc=plain.map(w=>w.map(x=>mode.hold&&x===0?0:mod(x+k[t++])));
        let states=[{t:seeds[j].length,words:[],gp:[]}];
        for(const w of enc)states=advance(w,k,states,mode.hold);
        const truth=states.find(p=>JSON.stringify(p.gp)===JSON.stringify(plain)&&p.t===t);
        if(!truth)throw Error('Plant recovery failed');
        let clock=seeds[j].length;
        const replay=truth.gp.map(w=>w.map(x=>mode.hold&&x===0?0:mod(x+k[clock++])));
        if(JSON.stringify(replay)!==JSON.stringify(enc))throw Error("Replay mismatch");
        planted.push({page:[0,33][j],hold:mode.hold,words:controlWords[j],clock:t,paths:states.length});
      }
    }
    results.push({order,count,modes,planted});
  }
  return {seeds,targetWords,lengths:targetWords.map(w=>w.map(v=>v.length)),dictSizes:[...dict].map(([n,s])=>[n,s.size]),ranks,results};
}
const data = experiment(JSON.parse(read("resources/liber-primus/lp2-corpus.json")), read("resources/liber-primus/lp2-transcription.txt"), read("resources/control/english_wordfreq_textblob.txt"));
console.log(JSON.stringify(data, null, 2));
