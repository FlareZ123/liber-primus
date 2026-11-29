'use strict';
// #3592. Exact variable-width GP spelling DP, fixed lexical sequence, F-bypass.
const paths=[
 "resources/liber-primus/lp2-corpus.json",
 "resources/transcriptions/lp2-image-corrected.txt",
 "resources/transcriptions/liber_primus_master.txt",
 "resources/external/relikd-solved-gp29-native-v1.json",
 "resources/control/gibran_prophet_58585.txt",
 "resources/control/shakespeare_first300k.txt",
 "resources/control/emerson_essays_2944.txt",
 "resources/external/2013-book-of-law-I.txt",
 "resources/external/2013-book-of-law-II.txt",
 "resources/external/2013-book-of-law-III.txt",
 "resources/external/cicada2012-blake-marriage-gutenberg45315.txt"
];
const A=(x,m)=>{if(!x)throw Error(m)}, mod=x=>(x%29+29)%29;
const N=12956,W=2896,R=86,L=104,O=2105, B=100000000, INF=1e15;
const welcome=[23,10,1,10,9,10,16,26];
function orthography(gp){
 const tokens=new Map(gp.translit.map((x,i)=>[x,i]));tokens.set("ING",21);tokens.set("IO",27);
 const normalize=w=>w.toUpperCase().replace(/QU/g,"CW").replace(/[KQ]/g,"C").replace(/V/g,"U").replace(/Z/g,"S");
 const cache=new Map();
 function make(w){
   w=normalize(w);if(cache.has(w))return cache.get(w);
   const options=[];function walk(i,p){if(i===w.length){options.push(p);return;}for(let n=Math.min(3,w.length-i);n>=1;n--){const t=tokens.get(w.slice(i,i+n));if(t!==undefined)walk(i+n,[...p,t]);}}
   walk(0,[]);
   const unique=[...new Map(options.map(p=>[p.join(","),p])).values()];
   A(unique.length,"empty chart lattice "+w);
   const max=w.length,min=Math.min(...unique.map(p=>p.length)),f=[...w].filter(c=>c==="F").length;
   const widths=new Set(unique.map(p=>p.length));
   A(widths.size===max-min+1&&widths.has(max),"width interval gap "+w);
   A(unique.every(p=>p.filter(x=>x===0).length===f),"F count changed");
   A(unique[0].length===min,"greedy not minimum "+w);
   const rec={w,min,max,f,cap:max-min,variants:unique};
   cache.set(w,rec);return rec;
 }
 return {make,cache};
}
function primePad(n){
 const out=[];for(let p=2;out.length<n;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break;}if(ok)out.push((p-1)%29);}return out;
}
function enc(ws,pad){let j=0;return ws.map(w=>w.map(x=>x===0?0:mod(x+pad(j++))));}
function stats(ws){
 let n=0,r=0,inside=0,seam=0,lag=0,slots=0,last=29;
 for(const w of ws){n+=w.length;if(last===w[0])seam++;last=w.at(-1);for(let j=1;j<w.length;j++){if(w[j]===w[j-1])inside++;if(j>=5){slots++;if(w[j]===w[j-5])lag++;}}}
 r=inside+seam;return {n,groups:ws.length,repeats:r,inside,seam,lag,slots,rateSurplus:O*lag-L*slots};
}
function metric(w,pad,j){
 let first=-1,last=-1,r=0,lag=0;const v=[];
 for(const x of w){const y=x===0?0:mod(x+pad(j++));if(first<0)first=y;if(last===y)r++;last=y;if(v.length>=5&&v[v.length-5]===y)lag++;v.push(y);}
 return {first,last,r,lag,slots:Math.max(0,w.length-5),score:r*B-O*lag+L*Math.max(0,w.length-5)};
}
function prepare(raw){
 const gp=JSON.parse(raw[0]),native=JSON.parse(raw[3]),I=new Map(gp.runes.map((x,i)=>[x,i]));
 const groups=s=>s.replace(/[%/\s]/g,"").split(/[-.$&§]+/).map(w=>[...w].filter(g=>I.has(g)).map(g=>I.get(g))).filter(w=>w.length);
 const orig=groups(raw[1].split("%").slice(0,55).join("%")),target=stats(orig);
 A(orig.flat().join()===gp.pages.slice(0,56).flatMap(p=>p.indices).join(),"original tape");
 A(target.n===N&&target.groups===W&&target.repeats===R&&target.lag===L&&target.slots===O,"original metric");
 const master=raw[2].slice(raw[2].indexOf("\n\n")+2).split(/\s*\$\s*/u).filter(s=>[...s].some(g=>I.has(g))).map(groups);
 const nw=native.sections.map(s=>[...s.source_text].filter(x=>I.has(x)).map(x=>I.get(x)));
 const primes=primePad(N+10000),pads={divinity:j=>welcome[j%8],prime:j=>primes[j]};
 A(enc([nw[1]],pads.divinity).flat().join()===master[1].flat().join(),"WELCOME replay");
 A(enc([nw[7]],pads.prime).flat().join()===gp.pages[56].indices.join(),"p56 replay");
 const {make,cache}=orthography(gp);
 const starts=[/\|Almustafa, the\{7\}/i,/^First Citizen:/,/There is one mind common to all individual men/i];
 const donors=[];
 for(let i=0;i<3;i++){
   const s=raw[i+4],start=s.search(starts[i]);A(start>=0,"donor anchor");
   const end=s.indexOf("*** END",start),body=s.slice(start,end<0?undefined:end).replace(/\{\d+\}/g,"");
   const words=body.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g).map(w=>make(w.replace(/['’]/g,"")));
   donors.push({name:["Gibran","Shakespeare","Emerson"][i],words});
 }
 const blake=raw[10],blakeStart=blake.indexOf("THE ARGUMENT"),blakeEnd=blake.indexOf("*** END OF THIS PROJECT GUTENBERG EBOOK");A(blakeStart>=0&&blakeEnd>blakeStart,"Blake anchor");
 for(const [name,body] of [["Crowley",raw.slice(7,10).join("\n")],["Blake",blake.slice(blakeStart,blakeEnd)]])donors.push({name,words:body.match(/[A-Za-z]+/g).map(make)});
 return {gp,target,pads,donors,types:cache.size,replays:{welcome:nw[1].length,p56:nw[7].length}};
}
function census(words,n=N,w=W){
 let lo=0,hi=0,eligible=0,maxHi=0,minLo=Infinity,maxSlack=-1,maxWindow=null,next=0,selected=[];
 for(let i=0;i<words.length;i++){
   lo+=words[i].min;hi+=words[i].max;if(i>=w){lo-=words[i-w].min;hi-=words[i-w].max;}
   if(i<w-1)continue;
   const start=i-w+1,end=i+1;maxHi=Math.max(maxHi,hi);minLo=Math.min(minLo,lo);
   if(lo>n||hi<n)continue;
   eligible++;
   const v={start,end,lo,hi,contractions:hi-n,expansions:n-lo};
   // Max slack is the maximum min(distance from either length endpoint), i.e.
   // greatest freedom to vary width while preserving the total.
   const slack=Math.min(v.contractions,v.expansions);
   if(slack>maxSlack){maxSlack=slack;maxWindow=v;}
   if(selected.length<3&&start>=next){selected.push(v);next=end;}
 }
 if(maxWindow&&!selected.some(v=>v.start===maxWindow.start))selected.push(maxWindow);
 return {words:words.length,windows:Math.max(0,words.length-w+1),eligible,minLo:Number.isFinite(minLo)?minLo:null,maxHi,selected};
}
function solve(words,pad,n,witness=true){
 const m=words.length,preMax=new Int32Array(m+1),preCap=new Int32Array(m+1),preF=new Int32Array(m+1);
 for(let i=0;i<m;i++){preMax[i+1]=preMax[i]+words[i].max;preCap[i+1]=preCap[i]+words[i].cap;preF[i+1]=preF[i]+words[i].f;}
 const D=preMax[m]-n;if(D<0||D>preCap[m])return null;
 const width=(D+1)*30,idx=(c,last)=>30*c+last;
 const range=i=>[Math.max(0,D-(preCap[m]-preCap[i])),Math.min(D,preCap[i])];
 const empty=()=>{const x=new Float64Array(width);x.fill(INF);return x;};
 let dp=empty();dp[idx(0,29)]=0;
 function step(old,i){
   const out=empty(),[lo,hi]=range(i),[lo2,hi2]=range(i+1),word=words[i];
   for(let c=lo;c<=hi;c++){
     const a=idx(c,0);let best=INF,second=INF,arg=-1;
     for(let last=0;last<30;last++){const v=old[a+last];if(v<best){second=best;best=v;arg=last;}else if(v<second)second=v;}
     if(best===INF)continue;
     const j=preMax[i]-c-preF[i];
     for(const w of word.variants){
       const d=c+word.max-w.length;if(d<lo2||d>hi2)continue;
       const x=metric(w,pad,j),v=Math.min(arg===x.first?second:best,old[a+x.first]+B);
       if(v===INF)continue;
       const dest=idx(d,x.last),s=v+x.score;if(s<out[dest])out[dest]=s;
     }
   }
   return out;
 }
 const block=64,checkpoints=new Map([[0,dp]]);
 for(let i=0;i<m;i++){dp=step(dp,i);if(witness&&(i+1)%block===0)checkpoints.set(i+1,dp);}
 let h=-1,score=INF;
 for(let last=0;last<29;last++)if(dp[idx(D,last)]<score){score=dp[idx(D,last)];h=last;}
 if(score===INF)return null;
 const minR=Math.round(score/B),surplus=minR*B-score;
 A(Math.abs(surplus)<B/2,"score scaling");
 if(!witness)return {minR,surplus};
 const chosen=new Array(m);let c=D;
 for(let end=m;end>0;){
   const start=Math.floor((end-1)/block)*block,seq=[checkpoints.get(start)];
   for(let i=start;i<end;i++)seq.push(step(seq.at(-1),i));
   for(let i=end-1;i>=start;i--){
     const word=words[i],prior=seq[i-start],v=seq[i-start+1][idx(c,h)];let found=null;
     for(const w of word.variants){
       const p=c-word.max+w.length;if(p<0||p>D)continue;
       const x=metric(w,pad,preMax[i]-p-preF[i]);if(x.last!==h)continue;
       for(let last=0;last<30;last++){
         const z=prior[idx(p,last)];if(z!==INF&&z+x.score+Number(last===x.first)*B===v){found={w,p,last};break;}
       }
       if(found)break;
     }
     A(found,"witness backtrack "+i);chosen[i]=found.w;c=found.p;h=found.last;
   }
   end=start;
 }
 A(c===0&&h===29,"witness initial state");
 const C=enc(chosen,pad),s=stats(C);A(s.n===n&&s.repeats===minR&&s.rateSurplus===surplus,"witness replay");
 const expanded=chosen.flatMap((w,i)=>w.join()===words[i].variants[0].join()?[]:[{i,latin:words[i].w,greedy:words[i].variants[0],chosen:w}]);
 let remaining=n-(preMax[m]-preCap[m]),necessaryExpanded=0;
 for(const cap of words.map(w=>w.cap).sort((a,b)=>b-a)){if(remaining<=0)break;remaining-=cap;necessaryExpanded++;}
 return {minR,surplus,metrics:s,expandedCount:expanded.length,necessaryExpanded,contractions:D,expanded,witness:chosen.map(w=>w.join(","))};
}
function checks(gp){
 const {make}=orthography(gp),sets=[["THING","THAT","DEATH","FOLLOWING"],["IO","AE","WEALTH","NOTHING"],["F","AFFECTION","YOURSELF","CIRCUMFERENCE"],["THINGS","FIRE","AETHEREAL","BEING"],["QUESTION","THEN","THE","WAY"]];
 const primes=primePad(100),pads=[j=>welcome[j%8],j=>primes[j]];let count=0;
 for(const words0 of sets){const words=words0.map(make),min=words.reduce((s,w)=>s+w.min,0),max=words.reduce((s,w)=>s+w.max,0);
   for(const pad of pads){const scores=new Map();
     function walk(i,chosen){if(i===words.length){const m=stats(enc(chosen,pad)),s=m.repeats*B-m.rateSurplus;scores.set(m.n,Math.min(scores.get(m.n)??INF,s));return;}
       for(const w of words[i].variants)walk(i+1,[...chosen,w]);
     }walk(0,[]);
     for(let n=min;n<=max;n++){const s=solve(words,pad,n,true);A(s.minR*B-s.surplus===scores.get(n),"tiny exhaustive disagreement");count++;}
   }
 }
 return count;
}
function run(p,d,window,clock){
 const words=p.donors[d].words.slice(window.start,window.end),pad=p.pads[clock];
 const greedy=stats(enc(words.map(w=>w.variants[0]),pad));
 const optimum=solve(words,pad,N,true);A(optimum,"eligible width infeasible");
 return {name:p.donors[d].name,clock,window,greedy,optimum,jointRejected:optimum.minR>R};
}

// Exact lag-rate optimization with a repeat budget. A reverse repeat-distance
// potential makes the forward resource the excess above the global optimum,
// rather than the entire repeat budget; all reduced edge costs are nonnegative.
function solveJoint(words,pad,n,budget,witness=true){
 const m=words.length,preMax=new Int32Array(m+1),preCap=new Int32Array(m+1),preF=new Int32Array(m+1);
 for(let i=0;i<m;i++){preMax[i+1]=preMax[i]+words[i].max;preCap[i+1]=preCap[i]+words[i].cap;preF[i+1]=preF[i]+words[i].f;}
 const D=preMax[m]-n;if(D<0||D>preCap[m])return null;
 const width=(D+1)*30,idx=(c,h)=>30*c+h,range=i=>[Math.max(0,D-(preCap[m]-preCap[i])),Math.min(D,preCap[i])];
 const BIG=65535,reverse=Array.from({length:m+1},()=>{const a=new Uint16Array(width);a.fill(BIG);return a;});
 for(let h=0;h<30;h++)reverse[m][idx(D,h)]=0;
 function options(i,c,fn){
   const word=words[i],[lo,hi]=range(i+1),j=preMax[i]-c-preF[i];
   for(let a=0;a<word.variants.length;a++){
     const w=word.variants[a],d=c+word.max-w.length;if(d<lo||d>hi)continue;
     const x=metric(w,pad,j);fn(w,d,x,a);
   }
 }
 for(let i=m-1;i>=0;i--){
   const dst=reverse[i],next=reverse[i+1],[lo,hi]=range(i);
   for(let c=lo;c<=hi;c++){
     const by=new Uint16Array(29);by.fill(BIG);
     options(i,c,(w,d,x)=>{const z=next[idx(d,x.last)];if(z!==BIG)by[x.first]=Math.min(by[x.first],z+x.r);});
     let best=BIG,second=BIG,arg=-1;
     for(let f=0;f<29;f++){const v=by[f];if(v<best){second=best;best=v;arg=f;}else if(v<second)second=v;}
     if(best===BIG)continue;
     for(let h=0;h<30;h++)dst[idx(c,h)]=Math.min(h===arg?second:best,h<29&&by[h]!==BIG?by[h]+1:BIG);
   }
 }
 const minR=reverse[0][idx(0,29)];if(minR===BIG||minR>budget)return {minR,feasible:false};
 const E=budget-minR,stride=E+1,S=width*stride,BASE=m+1,NEG=-1e15;
 const at=(c,h,e)=>idx(c,h)*stride+e,empty=()=>{const a=new Float64Array(S);a.fill(NEG);return a;};
 let dp=empty();dp[at(0,29,0)]=0;
 function step(old,i){
   const dst=empty(),[lo,hi]=range(i),v=reverse[i],vn=reverse[i+1];
   for(let c=lo;c<=hi;c++){
     let active=false;for(let h=0;h<30&&!active;h++)for(let e=0;e<=E;e++)if(old[at(c,h,e)]!==NEG){active=true;break;}
     if(!active)continue;
     options(i,c,(w,d,x,a)=>{
       const z=vn[idx(d,x.last)];if(z===BIG)return;
       const reward=(O*x.lag-L*x.slots)*BASE-Number(a!==0);
       for(let h=0;h<30;h++){
         const v0=v[idx(c,h)];if(v0===BIG)continue;
         const excess=x.r+Number(h===x.first)+z-v0;
         A(excess>=0,"negative reduced repeat cost");if(excess>E)continue;
         const src=at(c,h,0),dest=at(d,x.last,excess);
         for(let e=0;e<=E-excess;e++){const u=old[src+e];if(u!==NEG&&u+reward>dst[dest+e])dst[dest+e]=u+reward;}
       }
     });
   }
   return dst;
 }
 const block=48,checkpoints=new Map([[0,dp]]);
 for(let i=0;i<m;i++){dp=step(dp,i);if(witness&&(i+1)%block===0)checkpoints.set(i+1,dp);}
 const frontier=[];let best=NEG,h=-1,e=-1;
 for(let q=0;q<=E;q++){
   let z=NEG,hh=-1;for(let k=0;k<29;k++)if(dp[at(D,k,q)]>z){z=dp[at(D,k,q)];hh=k;}
   if(z===NEG){frontier.push({repeats:minR+q,feasible:false});continue;}
   const surplus=Math.ceil(z/BASE);frontier.push({repeats:minR+q,feasible:true,maxRateSurplus:surplus,minChangesAtSurplus:surplus*BASE-z});
   if(z>best){best=z;h=hh;e=q;}
 }
 A(best!==NEG,"reverse reachable but forward empty");
 const surplus=Math.ceil(best/BASE),changes=surplus*BASE-best,R=minR+e;
 if(!witness)return {minR,feasible:true,frontier,maxRateSurplus:surplus,changes,repeats:R};
 const chosen=new Array(m);let c=D;
 for(let end=m;end>0;){
   const start=Math.floor((end-1)/block)*block,seq=[checkpoints.get(start)];
   for(let i=start;i<end;i++)seq.push(step(seq.at(-1),i));
   for(let i=end-1;i>=start;i--){
     const word=words[i],prior=seq[i-start],value=seq[i-start+1][at(c,h,e)];let found=null;
     for(let a=0;a<word.variants.length;a++){
       const w=word.variants[a],p=c-word.max+w.length;if(p<0||p>D)continue;
       const x=metric(w,pad,preMax[i]-p-preF[i]);if(x.last!==h)continue;
       const reward=(O*x.lag-L*x.slots)*BASE-Number(a!==0);
       for(let last=0;last<30;last++){
         const v=reverse[i][idx(p,last)];if(v===BIG)continue;
         const ex=x.r+Number(last===x.first)+reverse[i+1][idx(c,h)]-v;
         if(ex<0||ex>e)continue;
         const z=prior[at(p,last,e-ex)];if(z!==NEG&&z+reward===value){found={w,p,last,e:e-ex};break;}
       }
       if(found)break;
     }
     A(found,"joint witness backtrack "+i);chosen[i]=found.w;c=found.p;h=found.last;e=found.e;
   }
   end=start;
 }
 A(c===0&&h===29&&e===0,"joint witness initial");
 const metrics=stats(enc(chosen,pad)),expanded=chosen.flatMap((w,i)=>w.join()===words[i].variants[0].join()?[]:[{i,latin:words[i].w,greedy:words[i].variants[0],chosen:w}]);
 A(metrics.n===n&&metrics.repeats===R&&metrics.rateSurplus===surplus&&expanded.length===changes,"joint replay");
 return {minR,feasible:true,frontier,maxRateSurplus:surplus,changes,repeats:R,metrics,expanded,witness:chosen.map(w=>w.join(","))};
}
function jointChecks(gp){
 const {make}=orthography(gp),sets=[["THING","THAT","DEATH","FOLLOWING"],["IO","AE","WEALTH","NOTHING"],["F","AFFECTION","YOURSELF","CIRCUMFERENCE"]];
 const primes=primePad(100),pads=[j=>welcome[j%8],j=>primes[j]];let count=0;
 for(const ws of sets){const words=ws.map(make),min=words.reduce((s,w)=>s+w.min,0),max=words.reduce((s,w)=>s+w.max,0);
   for(const pad of pads){const all=[];
     function walk(i,chosen,changes){if(i===words.length){all.push({...stats(enc(chosen,pad)),changes});return;}
       words[i].variants.forEach((w,a)=>walk(i+1,[...chosen,w],changes+Number(a!==0)));
     }walk(0,[],0);
     for(let n=min;n<=max;n++)for(let budget=0;budget<=4;budget++){
       const rows=all.filter(x=>x.n===n&&x.repeats<=budget).sort((a,b)=>b.rateSurplus-a.rateSurplus||a.changes-b.changes);
       const x=solveJoint(words,pad,n,budget,true);
       A(Boolean(rows.length)===x.feasible,"tiny joint feasibility");
       if(rows.length)A(rows[0].rateSurplus===x.maxRateSurplus&&rows[0].changes===x.changes,"tiny joint optimum");
       count++;
     }
   }
 }
 return count;
}
function slotBounds(words,n){
 const max=words.reduce((s,w)=>s+w.max,0),D=max-n;
 const maxSlots=words.reduce((s,w)=>s+Math.max(0,w.max-5),0),minSlots=words.reduce((s,w)=>s+Math.max(0,w.min-5),0);
 return {min:Math.max(minSlots,maxSlots-D),max:Math.min(maxSlots,n),target:O};
}


function slotCensus(words,n=N,w=W,targetSlots=O){
 let lo=0,hi=0,sl=0,sh=0,eligible=0,possible=0,minSlot=Infinity,closest=null;
 for(let i=0;i<words.length;i++){
   const x=words[i];lo+=x.min;hi+=x.max;sl+=Math.max(0,x.min-5);sh+=Math.max(0,x.max-5);
   if(i>=w){const y=words[i-w];lo-=y.min;hi-=y.max;sl-=Math.max(0,y.min-5);sh-=Math.max(0,y.max-5);}
   if(i<w-1||lo>n||hi<n)continue;
   eligible++;
   // A contraction can remove at most one lag-five opportunity. This lower
   // bound is attained: use productive prefix contractions in longer words
   // first, then any remaining contractions after reaching width five.
   const min=Math.max(sl,sh-(hi-n));
   if(min<minSlot){minSlot=min;closest={start:i-w+1,end:i+1,lo,hi,minSlots:min,maxSlots:sh};}
   if(min<=targetSlots&&sh>=targetSlots)possible++;
 }
 return {eligible,necessarySlotCompatible:possible,minSlots:Number.isFinite(minSlot)?minSlot:null,closest};
}

module.exports={paths,orthography,primePad,stats,enc,prepare,census,solve,checks,run,solveJoint,jointChecks,slotBounds,slotCensus};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),p=prepare(paths.map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')));
 const censusResult=p.donors.map(d=>({name:d.name,...census(d.words)})),rows=[];
 for(let d=0;d<p.donors.length;d++)for(const win of censusResult[d].selected)for(const clock of ["divinity","prime"])rows.push(run(p,d,win,clock));
 const joint=rows.filter(r=>!r.jointRejected).map(r=>({name:r.name,clock:r.clock,window:r.window,...solveJoint(p.donors.find(d=>d.name===r.name).words.slice(r.window.start,r.window.end),p.pads[r.clock],N,R,true)}));
 console.log(JSON.stringify({target:p.target,replays:p.replays,checks:checks(p.gp),jointChecks:jointChecks(p.gp),census:censusResult,slotCensus:p.donors.map(d=>({name:d.name,...slotCensus(d.words)})),rows,joint},null,2));
}
