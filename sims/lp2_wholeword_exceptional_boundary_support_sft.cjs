"use strict";
/** Director #3564. Bound changes supported only on visible exceptional boundary sites. */
const paths=[
  "resources/transcriptions/lp2-image-corrected.txt",
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-quote-punctuation-spans.json",
  "resources/liber-primus/lp2-ink-annotations.json",
  "resources/liber-primus/lp2-punctuation-identity.json",
  "im-results/lp2-wholeword-separator-variable-count-output.json"
];
function analyze(raw){const [trans,corpus,q,ink,punc,bound]=[raw[0],...raw.slice(1).map(JSON.parse)];const R=new Set(corpus.runes),assert=(b,m)=>{if(!b)throw Error(m)};let page=0,offset=0,events=new Map(),pageTape={};for(const c of trans){if(page>=55)break;if(R.has(c)){(pageTape[page+(page>=50?1:0)]??=[]).push(corpus.runes.indexOf(c));offset++;continue;}if(!events.has(offset))events.set(offset,"");events.set(offset,events.get(offset)+c);if(c==="%")page++}assert(offset===12956,"runes");for(const p of corpus.pages.filter(p=>p.page<56))assert(JSON.stringify(pageTape[p.page]||[])===JSON.stringify(p.indices),"page "+p.page);
 const internal=i=>i>0&&i<offset;const nonSimple=new Set(),layout=new Set(),cut=new Set(),simple=new Set();for(const [i,e0] of events){if(!internal(i))continue;const e=e0.replace(/\s/g,"");if(!e)continue;if(e==="-")simple.add(i);else nonSimple.add(i);if(/[/%]/.test(e))layout.add(i);if(e.replace(/[/ %]/g,""))cut.add(i);}
 assert(cut.size===2895,"original cuts "+cut.size);assert(nonSimple.size===729&&simple.size===2586,"special counts");
 const offsets={};let z=0;for(const p of corpus.pages){offsets[p.page]=z;z+=p.indices.length}
 const quote=new Set(q.quotes.flatMap(x=>[x.start,x.end]).filter(internal));const apost=new Set(q.apostrophes_before_rune.filter(internal));const redEdge=new Set(),redScope=new Set(),quoteScope=new Set();for(const p of ink.pages.filter(p=>p.page<56)){for(const s of p.red_spans||[]){const i=offsets[p.page]+s.start,j=i+s.length;for(const k of [i,j])if(internal(k))redEdge.add(k);for(let k=i;k<=j;k++)if(internal(k))redScope.add(k)}}
 for(const s of q.quotes)for(let k=s.start;k<=s.end;k++)if(internal(k))quoteScope.add(k);
 const puncGap=new Set(punc.events.map(x=>x.rune_offset).filter(internal));const union=(...s)=>new Set(s.flatMap(x=>[...x]));const edge=union(nonSimple,quote,apost,redEdge,puncGap),wide=union(edge,redScope),wider=union(wide,quoteScope);const b=bound.rows.find(x=>x.name==="all");assert(b.refinedVariableBound===1150&&b.fixedBound===1520&&b.nonincreaseBound===1519,"upstream bounds");
 function limits(s){let c=0;for(const k of s)if(cut.has(k))c++;const a=s.size-c;return {sites:s.size,originalCuts:c,originalUncut:a,arbitraryToggleMax:s.size,nonincreaseToggleMax:c+Math.min(a,c),fixedCountToggleMax:2*Math.min(a,c),variableDeficit:b.refinedVariableBound-s.size,fixedDeficit:b.fixedBound-2*Math.min(a,c)}}
 return {runes:offset,originalCuts:cut.size,singleDotOnlyGaps:simple.size,allNonSimpleGaps:nonSimple.size,layoutGaps:layout.size,quoteEdgeCandidates:quote.size,apostropheGaps:apost.size,redEdgeGaps:redEdge.size,redScopeGaps:redScope.size,quoteScopeGaps:quoteScope.size,derivativePunctuationGaps:puncGap.size,exceptionalEdges:limits(edge),exceptionalAndRedInterior:limits(wide),exceptionalAndRedAndQuoteInterior:limits(wider),upstream:{variable:b.refinedVariableBound,fixed:b.fixedBound,nonincrease:b.nonincreaseBound},maxFixedCountEditsFromOneMovePerExceptionalEdge:2*edge.size,fixedCountMoveDeficit:b.fixedBound-2*edge.size};
}
module.exports={analyze,paths};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"); console.log(JSON.stringify(analyze(paths.map(p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"))),null,2));}
