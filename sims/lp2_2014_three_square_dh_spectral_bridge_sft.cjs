'use strict';
/** Source-first 2014 three-square GF29 spectral / determinant bridge.
 * No LP2 unknown ciphertext or source-fitted plaintext.
 * node sims/lp2_2014_three_square_dh_spectral_bridge_sft.cjs
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'resources/cicada2014-openpuff-magic-squares.txt'),'utf8');
const squares=source.trim().split(/\r?\n\s*\r?\n/).map(part=>part.trim().split(/\r?\n/).map(line=>line.trim().split(/\s+/).map(Number)));
const expectedSums=[3301,1033,1033];
assert.deepEqual(squares.map(A=>A.length),[5,7,5]);
for(let i=0;i<3;i++){
  const A=squares[i],n=A.length,k=expectedSums[i];
  assert.ok(A.every(row=>row.length===n&&row.reduce((a,b)=>a+b,0)===k));
  assert.ok(Array.from({length:n},(_,j)=>A.reduce((a,row)=>a+row[j],0)).every(v=>v===k));
  assert.equal(A.reduce((a,row,j)=>a+row[j],0),k);
  assert.equal(A.reduce((a,row,j)=>a+row[n-1-j],0),k);
}
const q=29,mod=x=>((x%q)+q)%q;
function inv(x){for(let v=1;v<q;v++)if(mod(v*x)===1)return v;throw Error('nonunit');}
function det(input){const A=input.map(row=>row.map(mod)),n=A.length;let out=1;
  for(let col=0;col<n;col++){
    let p=col;while(p<n&&!A[p][col])p++;
    if(p===n)return 0;
    if(p!==col){[A[p],A[col]]=[A[col],A[p]];out=mod(-out);}
    const pivot=A[col][col];out=mod(out*pivot);
    const unit=inv(pivot);
    for(let row=col+1;row<n;row++){
      const factor=mod(A[row][col]*unit);
      for(let j=col;j<n;j++)A[row][j]=mod(A[row][j]-factor*A[col][j]);
    }
  }
  return out;
}
const shift=(A,s)=>A.map((r,i)=>r.map((v,j)=>mod(v-(i===j?s:0))));
const roots=A=>Array.from({length:q},(_,i)=>i).filter(i=>det(shift(A,i))===0);
const mul=(A,B)=>A.map(row=>B[0].map((_,j)=>mod(row.reduce((a,b,k)=>a+b*B[k][j],0))));
function charPoly(A){
  const n=A.length,m=A.map(r=>r.map(mod));let current=m,trace=[null],coeffs=[1];
  for(let k=1;k<=n;k++){
    trace[k]=mod(current.reduce((a,row,i)=>a+row[i],0));
    current=mul(current,m);
  }
  for(let k=1;k<=n;k++){
    let total=0;for(let i=1;i<=k;i++)total=mod(total+coeffs[k-i]*trace[i]);
    coeffs.push(mod(-total*inv(k)));
  }
  return coeffs.reverse(); // polynomial coefficients lowest to highest
}
const trim=A=>{const a=A.map(mod);while(a.length>1&&!a.at(-1))a.pop();return a;};
function remain(a,b){const B=trim(b),R=trim(a);
  while(R.length>=B.length&&R.some(x=>x)){
    const off=R.length-B.length,k=mod(R.at(-1)*inv(B.at(-1)));
    for(let i=0;i<B.length;i++)R[i+off]=mod(R[i+off]-k*B[i]);
    while(R.length>1&&!R.at(-1))R.pop();
  }
  return R;
}
function gcd(a,b){let A=trim(a),B=trim(b);while(B.some(x=>x)){const C=remain(A,B);A=B;B=C;}
  const s=inv(A.at(-1));return trim(A.map(x=>mod(x*s)));
}
const determinants=squares.map(det),eigenRoots=squares.map(roots),characteristicPolynomials=squares.map(charPoly);
assert.deepEqual(determinants,[10,2,3]);
assert.deepEqual(eigenRoots,[[3,24,26],[8,18,24],[5,8,18,21,24]]);
assert.deepEqual(characteristicPolynomials,[[19,27,27,17,5,1],[27,18,16,13,26,22,11,1],[26,5,7,27,11,1]]);
const common=gcd(gcd(characteristicPolynomials[0],characteristicPolynomials[1]),characteristicPolynomials[2]);
const pair1033=gcd(characteristicPolynomials[1],characteristicPolynomials[2]);
assert.deepEqual(common,[5,1]);
assert.deepEqual(pair1033,[24,14,8,1]);
const gFromSum=mod(-3301),aFromSums=mod(3301-1033),gFromDet=mod(determinants[0]*inv(determinants[1]));
const powMod=(a,n,p)=>{let v=1;for(let i=0;i<n;i++)v=v*a%p;return v;};
const borrowedDhPrime=23,borrowedRomanB=19; // p15 and p8 external input, NOT selected by these squares
const AFromGAndA=powMod(gFromSum,aFromSums,borrowedDhPrime);
const KFromB=powMod(borrowedRomanB,aFromSums,borrowedDhPrime);
// Conditional complete dual-private-exponent reconstruction using ONLY
// the same three original square determinants and 3301/1033 source sums.
// The scalar b=(det1/det2)*det3 was NOT explicitly requested by the 2014
// puzzle; it is a single finite proposed role equation whose B prediction
// is independently checkable against authenticated 2013 DH transcript.
const bFromThreeDeterminants=mod(determinants[0]*determinants[2]*inv(determinants[1]));
const gFromThreeDeterminants=mod(determinants[0]*inv(determinants[1]));
const outerDhTranscript={p:borrowedDhPrime,g:gFromThreeDeterminants,
  a:aFromSums,b:bFromThreeDeterminants,
  A:powMod(gFromThreeDeterminants,aFromSums,borrowedDhPrime),
  B:powMod(gFromThreeDeterminants,bFromThreeDeterminants,borrowedDhPrime),
};
outerDhTranscript.K=powMod(outerDhTranscript.A,outerDhTranscript.b,borrowedDhPrime);
assert.deepEqual(outerDhTranscript,{p:23,g:5,a:6,b:15,A:8,B:19,K:2});
// Candidate AUTHENTICALLY SOURCE-NUMERIC p extraction: 3301 and 1033
// themselves are prime; Euler phi is used explicitly in solved Cicada
// stages. This one proposed numerical role makes the 2014 construction
// entirely self-contained in GF29, without borrowing the 2013 p=23.
const eulerPhi=n=>{
  let result=n,remaining=n;
  for(let d=2;d*d<=remaining;d++)if(remaining%d===0){
    while(remaining%d===0)remaining/=d;
    result-=result/d;
  }
  if(remaining>1)result-=result/remaining;
  return result;
};
const sourceTotients=expectedSums.slice(0,2).map(eulerPhi);
assert.deepEqual(sourceTotients,[3300,1032]);
const sourcePrimeFromTotient=mod(sourceTotients[0]);
const sourceOtherTotientResidue=mod(sourceTotients[1]);
assert.deepEqual([sourcePrimeFromTotient,sourceOtherTotientResidue],[23,17]);
const allSourceDh={p:sourcePrimeFromTotient,g:gFromThreeDeterminants,
  a:aFromSums,b:bFromThreeDeterminants,
  A:powMod(gFromThreeDeterminants,aFromSums,sourcePrimeFromTotient),
  B:powMod(gFromThreeDeterminants,bFromThreeDeterminants,sourcePrimeFromTotient),
};
allSourceDh.K=powMod(allSourceDh.A,allSourceDh.b,allSourceDh.p);
assert.deepEqual(allSourceDh,{p:23,g:5,a:6,b:15,A:8,B:19,K:2});
// Prefer the standard 2013 DH-state inverse semantics for the original
// final 2014 square determinant e=3: b = e^-1 mod phi(p), not fitted g*e.
// This derives b=15 with the same original source inputs, and the earlier
// g*e=15 becomes an extra exact identity, not the definition of b.
const sourceE=determinants[2],dhGroupOrder=eulerPhi(sourcePrimeFromTotient);
const inverseInGroup=Array.from({length:dhGroupOrder-1},(_,i)=>i+1)
  .find(k=>(sourceE*k)%dhGroupOrder===1);
assert.deepEqual([sourceE,dhGroupOrder,inverseInGroup],[3,22,15]);
assert.equal(inverseInGroup,bFromThreeDeterminants);
assert.equal(mod(gFromThreeDeterminants*sourceE),inverseInGroup);
assert.equal((gFromThreeDeterminants*sourceE*sourceE)%dhGroupOrder,1);
// Feed the candidate wholly-source-derived DH tuple into the ALREADY
// INDEPENDENTLY reproduced original LP2 p7 -> chapter typed transition:
// sims/lp2_p7_signed2013_chapter_state_transition_sft.cjs. This source
// schedule does not read its authenticated 2013 input, nor re-fit chapter
// records; the downstream original script separately verifies exact p7
// inverse orientation and raw chapter word SUM->PRODUCT navigation.
const stage7PredictedP7Row=[allSourceDh.p,allSourceDh.K,allSourceDh.g,allSourceDh.K,allSourceDh.B];
const stage7PredictedChapterOut=[allSourceDh.K,allSourceDh.B,sourceE,allSourceDh.B,mod(-allSourceDh.K)];
assert.deepEqual(stage7PredictedP7Row,[23,2,5,2,19]);
assert.deepEqual(stage7PredictedChapterOut,[2,19,3,19,27]);
const stage7ToP7Chapter={
  candidateSourceInputState:stage7PredictedP7Row,
  independentlyOriginalP7InverseRow:[23,2,5,2,19],
  independentlyOriginalChapterSelectedPages:[8,27,33,27,54],
  candidateSourcePredictedOutState:stage7PredictedChapterOut,
  independentlyOriginalChapterOutState:[2,19,3,19,27],
  originalReproducer:'sims/lp2_p7_signed2013_chapter_state_transition_sft.cjs',
  originalDecisionReport:'im-results/lp2-p7-signed2013-chapter-state-transition.md',
  warning:'These downstream original values predated this proposed 2014 formula and are an interpreted match, not prospectively held-out plaintext.'
};


// Warn against counting these as independent numerical successes:
// both totient residues equal their prime row-sum minus one mod29.
assert.equal(sourcePrimeFromTotient,mod(expectedSums[0]-1));
assert.equal(sourceOtherTotientResidue,mod(expectedSums[1]-1));


assert.deepEqual([gFromSum,aFromSums,gFromDet,AFromGAndA,KFromB], [5,6,5,8,2]);
assert.equal(determinants[1],KFromB);assert.equal(determinants[0],mod(gFromSum*KFromB));
assert.equal(mod(-gFromSum),24);
const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
assert.equal(corpus.pages.find(p=>p.page===8).indices.slice(0,3).map(i=>corpus.translit[i]).join(''),'XIX');

// Director #3583: freeze the 2013 integer BASE29 syntax on its signed 3301
// vector, then test the next independently known 2014 square operand 1033.
// The participant CODE handler is secondary evidence; the signed source
// authenticates the 3301 vector and command, not that handler source.
const tcpVectors=JSON.parse(fs.readFileSync(path.join(root,'resources/external/2013-tcp-live-test-vectors.json'),'utf8'));
const base29Alphabet=tcpVectors.base29Framing.alphabet;
assert.equal(base29Alphabet,'0123456789ABCDEFGHIJKLMNOPQRS');
assert.equal(base29Alphabet.length,29);
function historicalBase29(n){
  assert.ok(Number.isSafeInteger(n)&&n>=0);
  if(n===0)return '0';
  let out='';
  while(n>0){out=base29Alphabet[n%29]+out;n=Math.floor(n/29);}
  return out;
}
const historicalBase29Digits=n=>[...historicalBase29(n)].map(ch=>base29Alphabet.indexOf(ch));
const sortedNumbers=a=>a.slice().sort((x,y)=>x-y);
function setComparison(a,b){
  const left=[...new Set(a)],right=[...new Set(b)];
  const intersection=sortedNumbers(left.filter(x=>right.includes(x)));
  const union=sortedNumbers([...new Set([...left,...right])]);
  return {intersection,union,jaccard:intersection.length/union.length};
}
const signed3301=tcpVectors.base29Framing.signedProtocolVector;
const participant1033=tcpVectors.base29Framing.participantVectors.find(v=>v.input===1033);
const participant30=tcpVectors.base29Framing.participantVectors.find(v=>v.input===30);
assert.ok(participant1033&&participant30);
assert.equal(historicalBase29(3301),signed3301.output);
assert.equal(historicalBase29(1033),participant1033.output);
assert.equal(historicalBase29(30),participant30.output);
const digits3301=historicalBase29Digits(3301),digits1033=historicalBase29Digits(1033);
const base29SpectrumTransfer={
  signed3301:{
    input:3301,output:historicalBase29(3301),digits:digits3301,
    gpPositionalTranslit:digits3301.map(i=>corpus.translit[i]),
    squareEigenRoots:eigenRoots[0],
    unorderedSetComparison:setComparison(digits3301,eigenRoots[0]),
    orderedSequenceMatch:digits3301.every((v,i)=>v===eigenRoots[0][i])
  },
  heldOut1033Order7:{
    input:1033,output:historicalBase29(1033),digits:digits1033,
    gpPositionalTranslit:digits1033.map(i=>corpus.translit[i]),
    squareEigenRoots:eigenRoots[1],
    unorderedSetComparison:setComparison(digits1033,eigenRoots[1])
  },
  second1033Order5:{
    input:1033,output:historicalBase29(1033),digits:digits1033,
    squareEigenRoots:eigenRoots[2],
    unorderedSetComparison:setComparison(digits1033,eigenRoots[2])
  },
  oneBasedHeldOut1033:{
    digits:digits1033.map(i=>mod(i-1)),
    squareEigenRoots:eigenRoots[1],
    unorderedSetComparison:setComparison(digits1033.map(i=>mod(i-1)),eigenRoots[1])
  },
  sourceLimit:'BASE29 converts an integer to positional digits. No first-party source maps those digit positions to GP rune positions or orders a matrix spectrum as a receiver.'
};
assert.deepEqual(digits3301,[3,26,24]);
assert.deepEqual(digits1033,[1,6,18]);
assert.deepEqual(base29SpectrumTransfer.signed3301.unorderedSetComparison.intersection,[3,24,26]);
assert.equal(base29SpectrumTransfer.signed3301.unorderedSetComparison.jaccard,1);
assert.equal(base29SpectrumTransfer.signed3301.orderedSequenceMatch,false);
assert.deepEqual(base29SpectrumTransfer.heldOut1033Order7.unorderedSetComparison.intersection,[18]);
assert.equal(base29SpectrumTransfer.heldOut1033Order7.unorderedSetComparison.jaccard,1/5);
assert.deepEqual(base29SpectrumTransfer.second1033Order5.unorderedSetComparison.intersection,[18]);
assert.equal(base29SpectrumTransfer.second1033Order5.unorderedSetComparison.jaccard,1/7);
assert.deepEqual(base29SpectrumTransfer.oneBasedHeldOut1033.unorderedSetComparison.intersection,[]);

// The 2014 LP1 Wisdom word->GP-prime-sum operation is not invertible:
// original rune cells SHADOWS and CABAL both sum to 341.
const wisdomSourceText=fs.readFileSync(path.join(root,'resources/external/2013-0-wisdom-source.md'),'utf8');
const wisdomWords={SHADOWS:'ᛋᚻᚪᛞᚩᚹᛋ',CABAL:'ᚳᚪᛒᚪᛚ'};
const wisdomPrimeSum=word=>[...word].reduce((sum,rune)=>{
  const index=corpus.runes.indexOf(rune);
  assert.ok(index>=0,'unknown source rune '+rune);
  return sum+corpus.prime[index];
},0);
for(const runeWord of Object.values(wisdomWords))assert.ok(wisdomSourceText.includes(runeWord));
const wisdomSums=Object.fromEntries(Object.entries(wisdomWords).map(([word,runes])=>[word,wisdomPrimeSum(runes)]));
assert.deepEqual(wisdomSums,{SHADOWS:341,CABAL:341});
const base29For341=historicalBase29(341);
assert.equal(base29For341,'BM');
const wisdomPrimeSumCollision={
  runeWords:wisdomWords,primeSums:wisdomSums,
  base29OfSharedSum:base29For341,
  positionalGpIndices:historicalBase29Digits(341),
  positionalGpTranslit:historicalBase29Digits(341).map(i=>corpus.translit[i]),
  conclusion:'The printed prime-sum relation is many-to-one; neither it nor BASE29 supplies a unique numeral-to-rune inverse.'
};

// Direct BASE29 syntax is tested on the exact adjudicated 256 source tokens,
// both in printed order and after the source-selected horizontal c->7-c
// reflection. Reflection changes only cell order, not token spelling.
const grid256=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-grid-256.json'),'utf8'));
const p50Tokens=grid256.pages.flatMap(page=>page.tokens);
const p50ReflectedTokens=[];
for(const page of grid256.pages)for(let row=0;row<page.rows;row++)
  p50ReflectedTokens.push(...page.tokens.slice(row*page.cols,(row+1)*page.cols).reverse());
const p50TokenStats=tokens=>{
  const invalid=tokens.filter(token=>[...token].some(ch=>!base29Alphabet.includes(ch)));
  return {
    tokenCount:tokens.length,
    distinctTokens:new Set(tokens).size,
    validBase29Tokens:tokens.length-invalid.length,
    invalidBase29Tokens:invalid.length,
    invalidCharacters:[...new Set(invalid.flatMap(token=>[...token].filter(ch=>!base29Alphabet.includes(ch))))].sort(),
    leadingZeroTokens:tokens.filter(token=>token[0]==='0').length,
    lowercaseLTokens:tokens.filter(token=>token.includes('l')).length,
    uppercaseITokens:tokens.filter(token=>token.includes('I')).length,
    fixedWidthTwo:tokens.every(token=>[...token].length===2)
  };
};
const p50Base29Syntax={
  printed:p50TokenStats(p50Tokens),
  horizontalReflection:p50TokenStats(p50ReflectedTokens),
  minimalWidthControl:{input:30,output:historicalBase29(30),participantOutput:participant30.output},
  conclusion:'A direct BASE29 token parser is not compatible with the original two-character table; a base59/60 decode followed by BASE29 would be an additional, unselected conversion.'
};
const expectedP50Syntax={
  tokenCount:256,distinctTokens:161,validBase29Tokens:132,invalidBase29Tokens:124,
  invalidCharacters:['T','U','V','W','X','Y','Z','a','b','c','d','e','g','h','i','j','k','l','m','n','o','p','q','r','s','t','u','v','w','x'],
  leadingZeroTokens:60,lowercaseLTokens:5,uppercaseITokens:5,fixedWidthTwo:true
};
assert.deepEqual(p50Base29Syntax.printed,expectedP50Syntax);
assert.deepEqual(p50Base29Syntax.horizontalReflection,expectedP50Syntax);
const glyphAudit=fs.readFileSync(path.join(root,'im-results/lp2-grid-11-original-glyph-adjudication.md'),'utf8');
assert.ok(glyphAudit.includes('cell **90** has that exact mask'));
assert.ok(glyphAudit.includes('3l')&&glyphAudit.includes('3I'));
// Independently source-directed by the authentic solved p57 injunction
// to shed circumferences: strip one full outer border from EACH of the
// original 5x5,7x7,5x5 Stage7 matrices, preserving source order.
const cores=squares.map(A=>A.slice(1,-1).map(row=>row.slice(1,-1)));
assert.deepEqual(cores.map(A=>A.length),[3,5,3]);
const coreDeterminants=cores.map(det),coreRoots=cores.map(roots);

/* The two source 3x3 corners have a human-executable matrix invariant.
 * Under original central reflection, [1,0,-1] is an exact 3x3 right
 * eigenvector, so its eigenroot is simply top-left - top-right.
 * No 7x7 determinant, characteristic polynomial or solution fit is needed.
 */
const ends=[cores[0],cores[2]];
assert.ok(ends.every(A=>A.length===3&&A.every((row,i)=>row.every((value,j)=>value===A[2-i][2-j]))));
const reflectedCornerPairs=ends.map(A=>({
  topLeft:A[0][0],topRight:A[0][2],
  rawTopDifference:A[0][0]-A[0][2],
  gp29TopDifference:mod(A[0][0]-A[0][2]),
  middleRowDifference:A[1][0]-A[1][2],
  bottomDifference:A[2][0]-A[2][2],
}));
assert.deepEqual(reflectedCornerPairs,[
  {topLeft:812,topRight:280,rawTopDifference:532,gp29TopDifference:10,middleRowDifference:0,bottomDifference:-532},
  {topLeft:199,topRight:320,rawTopDifference:-121,gp29TopDifference:24,middleRowDifference:0,bottomDifference:121},
]);
// Use one frozen H(a,b)=[a-b,a+b] mod29 on the two printed top
// corners of each original square, both before and after p57's perimeter
// operation. No hand-selected alternative cells, dimension-specific signs,
// or privileged output positions are used in constructing these tapes.
const H=(x,y)=>[mod(x-y),mod(x+y)];
const topCorners=A=>[A[0][0],A[0][A.length-1]];
const sixPairs=squares.map((A,i)=>({sourceIndex:i,
  outerCorners:topCorners(A),outerH:H(...topCorners(A)),
  innerCorners:topCorners(cores[i]),innerH:H(...topCorners(cores[i])),
}));
assert.deepEqual(sixPairs.map(p=>p.outerH),[[19,8],[0,14],[5,17]]);
assert.deepEqual(sixPairs.map(p=>p.innerH),[[10,19],[9,2],[24,26]]);
const innerHSequence=sixPairs.flatMap(p=>p.innerH);
// Minimal original-source geometric equalization: the historical printed
// square dimensions are 5x5,7x7,5x5. Shed just ONE circumference of the
// middle 7x7 square to obtain three 5x5 matrices, without needing to choose
// a different receiving depth for each 5x5 original.
const equalizedFiveH=[sixPairs[0].outerH,sixPairs[1].innerH,sixPairs[2].outerH];
assert.deepEqual(equalizedFiveH,[[19,8],[9,2],[5,17]]);
const alignedState={
  B:equalizedFiveH[0][0],A:equalizedFiveH[0][1],
  eSquared:equalizedFiveH[1][0],K:equalizedFiveH[1][1],
  g:equalizedFiveH[2][0],minusATimesK:equalizedFiveH[2][1],
};
assert.deepEqual(alignedState,{B:19,A:8,eSquared:9,K:2,g:5,minusATimesK:17});
assert.equal(alignedState.minusATimesK,sourceOtherTotientResidue);
assert.equal(alignedState.eSquared,mod(allSourceDh.b-allSourceDh.a));

assert.equal(alignedState.eSquared,mod(determinants[2]*determinants[2]));
assert.equal(alignedState.minusATimesK,mod(-aFromSums*alignedState.K));
assert.equal(alignedState.A,powMod(alignedState.g,aFromSums,borrowedDhPrime));
assert.equal(alignedState.K,powMod(alignedState.B,aFromSums,borrowedDhPrime));
// A second intact-original, source-selected inverse: the authentic two-ring
// mirror H operation on ORIGINAL p55's 43 strict interior runes, reshaped
// 3x3/5x5/3x3 by p57's perimeter instruction and the 2014 cores. The
// 2014 original matrices are centrosymmetric under 180-degree reversal.
// Test both possible output directions and the forward/inverse H convention
// without fitting a reading order, hidden rune, key shift, phase or language.
const transcription=fs.readFileSync(path.join(root,'resources/liber-primus/lp2-transcription.txt'),'utf8').replace(/\r/g,'');
const word55=()=>{
  const raw=transcription.split(/\n%\n/)[54];
  const index=new Map(corpus.runes.map((symbol,i)=>[symbol,i]));
  const words=[],word=[];
  const flush=()=>{if(word.length){words.push(word.splice(0));}};
  for(const ch of raw){
    if(index.has(ch))word.push(index.get(ch));
    else if(ch==='/'||/\s/u.test(ch))continue;
    else flush();
  }
  flush();return words;
};
const words55=word55(),inner55=words55.flatMap(w=>w.slice(1,-1));
assert.equal(words55.length,17);assert.equal(inner55.length,43);
assert.deepEqual(inner55.length,cores.reduce((sum,A)=>sum+A.length*A.length,0));
const insideChunks=[inner55.slice(0,9),inner55.slice(9,34),inner55.slice(34)];
const mirrorH=(items,mode)=>{
  const n=items.length,output=Array(n).fill(0);
  for(let i=0;i<Math.floor(n/2);i++){
    const x=items[i],y=items[n-1-i];let a,b;
    if(mode==='H'){a=mod(x-y);b=mod(x+y);}
    else if(mode==='reverseH'){a=mod(x+y);b=mod(x-y);}
    else if(mode==='inverseH'){a=mod(15*(x+y));b=mod(15*(y-x));}
    else if(mode==='inverseReverseH'){a=mod(15*(x+y));b=mod(15*(x-y));}
    else throw Error('invalid frozen H direction');
    output[i]=a;output[n-1-i]=b;
  }
  output[Math.floor(n/2)]=items[Math.floor(n/2)];
  return output;
};
const ioc29=values=>{
  const n=values.length,count=Array(29).fill(0);
  for(const x of values)count[x]++;
  return count.reduce((sum,n)=>sum+n*(n-1),0)/(values.length*(values.length-1));
};
const p55GeometryH={input43Ioc:ioc29(inner55)};
for(const mode of ['H','reverseH','inverseH','inverseReverseH']){
  const values=insideChunks.flatMap(chunk=>mirrorH(chunk,mode));
  p55GeometryH[mode]={ioc:ioc29(values),runes:values};
}
assert.ok(Math.abs(p55GeometryH.H.ioc-0.028792912513842746)<1e-14);
assert.ok(Math.abs(p55GeometryH.reverseH.ioc-0.028792912513842746)<1e-14);
assert.ok(Math.abs(p55GeometryH.inverseH.ioc-0.035437430786267994)<1e-14);
assert.ok(Math.abs(p55GeometryH.inverseReverseH.ioc-0.02768549280177187)<1e-14);
for(const chunk of insideChunks){
  assert.deepEqual(mirrorH(mirrorH(chunk,'H'),'inverseH'),chunk);
  assert.deepEqual(mirrorH(mirrorH(chunk,'reverseH'),'inverseReverseH'),chunk);
}
// Direct source-matrix 2-sided similarity, distinct from the previously
// rejected 1-sided Hill K^-1*C and C*K^-1. The actual inner source matrices
// are invertible GF29, and all source/plaintext directions fully roundtrip.
const matrixInverse=A=>{
  const n=A.length,eye=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
  const R=A.map((row,i)=>row.map(mod).concat(eye[i]));
  for(let j=0;j<n;j++){
    let pivot=j;while(pivot<n&&!R[pivot][j])pivot++;
    assert.notEqual(pivot,n,'noninvertible original core');
    [R[pivot],R[j]]=[R[j],R[pivot]];
    const scale=inv(R[j][j]);R[j]=R[j].map(v=>mod(v*scale));
    for(let k=0;k<n;k++)if(k!==j){const t=R[k][j];R[k]=R[k].map((v,i)=>mod(v-t*R[j][i]));}
  }
  return R.map(row=>row.slice(n));
};
const matrixSimilarGate={};
for(const side of ['inverseLeft','inverseRight']){
  const output=insideChunks.map((chunk,i)=>{
    const n=cores[i].length,C=Array.from({length:n},(_,j)=>chunk.slice(n*j,n*(j+1)));
    const K=cores[i].map(row=>row.map(mod)),IK=matrixInverse(K);
    const P=side==='inverseLeft'?mul(mul(IK,C),K):mul(mul(K,C),IK);
    const forward=side==='inverseLeft'?mul(mul(K,P),IK):mul(mul(IK,P),K);
    assert.deepEqual(forward,C);
    return P.flat();
  }).flat();
  matrixSimilarGate[side]={ioc:ioc29(output),runes:output};
}
assert.ok(Math.abs(matrixSimilarGate.inverseLeft.ioc-0.03322259136212625)<1e-14);
assert.ok(Math.abs(matrixSimilarGate.inverseRight.ioc-0.031007751937984496)<1e-14);

// A no-tuning actual encrypted-register gate: all 12 outer+inner H values
// as a full 12-symbol additive key on the original p8 12-rune red header.
// Four author-natural orderings and both signs; no word resegmentation,
// index skip, phase shift, invented source data or candidate selection.
const page8title=corpus.pages.find(p=>p.page===8).indices.slice(0,12);
assert.deepEqual(page8title,[14,10,14,19,1,14,19,5,2,13,3,17]);
const keyForms={
  shellFirst:sixPairs.flatMap(p=>p.outerH).concat(sixPairs.flatMap(p=>p.innerH)),
  innerFirst:sixPairs.flatMap(p=>p.innerH).concat(sixPairs.flatMap(p=>p.outerH)),
  squareShellFirst:sixPairs.flatMap(p=>p.outerH.concat(p.innerH)),
  squareInnerFirst:sixPairs.flatMap(p=>p.innerH.concat(p.outerH)),
};
const title12AdditiveGate={};
for(const [schema,key] of Object.entries(keyForms))for(const sign of [-1,1]){
  const plain=page8title.map((v,i)=>mod(v+sign*key[i]));
  assert.deepEqual(plain.map((v,i)=>mod(v-sign*key[i])),page8title);
  title12AdditiveGate[schema+(sign<0?'Minus':'Plus')]=plain;
}

const outerHSequence=sixPairs.flatMap(p=>p.outerH);
// The source-extracted DH packet is internally redundant rather than
// relying on a few isolated residues from arbitrary page coordinates.
const BFromFirstInnerSum=sixPairs[0].innerH[1];
const KFromMiddleInnerSum=sixPairs[1].innerH[1];
const gFromLastInnerDifference=mod(-sixPairs[2].innerH[0]);
const firstDifferencePrediction=mod(gFromLastInnerDifference*KFromMiddleInnerSum);
const outerAFromFirstSum=sixPairs[0].outerH[1];
assert.deepEqual([BFromFirstInnerSum,KFromMiddleInnerSum,gFromLastInnerDifference,firstDifferencePrediction,outerAFromFirstSum],[19,2,5,10,8]);
assert.equal(firstDifferencePrediction,sixPairs[0].innerH[0]);
assert.equal(KFromMiddleInnerSum,powMod(BFromFirstInnerSum,aFromSums,borrowedDhPrime));
assert.equal(outerAFromFirstSum,powMod(gFromLastInnerDifference,aFromSums,borrowedDhPrime));

const gFromMirroredCorners=mod(-reflectedCornerPairs[1].gp29TopDifference);
const kFromMirroredCorners=mod(reflectedCornerPairs[0].gp29TopDifference*inv(gFromMirroredCorners));
assert.deepEqual([gFromMirroredCorners,kFromMirroredCorners],[5,2]);
const antisym3=(A)=>[1,0,-1].map((v,i)=>v);
for(const pair of ends){
  const e=[1,0,-1];
  const image=pair.map(row=>mod(row[0]-row[2]));
  const lambda=mod(pair[0][0]-pair[0][2]);
  assert.deepEqual(image,e.map(x=>mod(lambda*x)));
}

assert.deepEqual(coreDeterminants,[24,8,24]);
assert.deepEqual(coreRoots,[[10],[2],[24]]);
assert.equal(coreRoots[0][0],mod(-coreRoots[1][0]*coreRoots[2][0]));
assert.equal(coreRoots[0][0],determinants[0]);
assert.equal(coreRoots[1][0],determinants[1]);
assert.equal(coreRoots[2][0],mod(-gFromSum));
assert.equal(coreDeterminants[0],mod(-gFromSum));
assert.equal(coreDeterminants[1],AFromGAndA);
assert.equal(coreDeterminants[2],mod(-gFromSum));

// Literal one-step consumer of these exact source-selected inner invariants:
// p55 17 printed words have 43 strict interiors; pair the native 9/25/9
// interior segments to original core dimensions 3x3,5x5,3x3; fixed GP29
// additive sign only, no shift/phase/word resegmentation or scoring fit.

const text55=transcription.split(/\n%\n/)[54],runeMap=new Map(corpus.runes.map((r,i)=>[r,i]));
let words=[],word=[];
const flush=()=>{if(word.length){words.push(word);word=[];}};
for(const ch of text55){
  if(runeMap.has(ch))word.push(runeMap.get(ch));
  else if(ch==='/'||/\s/u.test(ch))continue;
  else flush();
}
flush();assert.equal(words.length,17);
assert.equal(words.reduce((n,w)=>n+w.length,0),76);
const inside55=words.flatMap(w=>w.slice(1,-1));assert.equal(inside55.length,43);
const ioc=values=>{const count=Array(29).fill(0);for(const v of values)count[v]++;
  return count.reduce((n,v)=>n+v*(v-1),0)/(values.length*(values.length-1));};
const keySets={innerDet:coreDeterminants,innerRoot:coreRoots.map(x=>x[0])};
const p55DirectGate={originalIoc:ioc(inside55)};
for(const [name,coeffs] of Object.entries(keySets)){
  const k=[...Array(9).fill(coeffs[0]),...Array(25).fill(coeffs[1]),...Array(9).fill(coeffs[2])];
  for(const sign of [-1,1]){
    const output=inside55.map((v,i)=>mod(v+sign*k[i]));
    assert.deepEqual(output.map((v,i)=>mod(v-sign*k[i])),inside55);
    p55DirectGate[name+(sign<0?'Minus':'Plus')]={ioc:ioc(output),runes:output};
  }
}
assert.ok(Math.abs(p55DirectGate.innerDetMinus.ioc-0.03211517165005537)<1e-14);
assert.ok(Math.abs(p55DirectGate.innerDetPlus.ioc-0.03765227021040975)<1e-14);
assert.ok(Math.abs(p55DirectGate.innerRootMinus.ioc-0.024363233665559248)<1e-14);
assert.ok(Math.abs(p55DirectGate.innerRootPlus.ioc-0.02768549280177187)<1e-14);

// A distinct literal source-tape gate: preserve all 43 original 2014
// interior cells in their printed 3x3/5x5/3x3 order, and align them once
// with the 43 p55 strict word interiors. This tests the actual entries,
// not just the three determinant/eigenvalue scalar summaries. No data-fitted
// shift, alphabet, page clock, transposition or lexical crib is allowed.
const p55CoreCellGate={originalIoc:ioc(inside55),sourceKey:cores.flatMap(A=>A.flat().map(mod))};
assert.equal(p55CoreCellGate.sourceKey.length,43);
for(const sign of [-1,1]){
  const output=inside55.map((v,i)=>mod(v+sign*p55CoreCellGate.sourceKey[i]));
  assert.deepEqual(output.map((v,i)=>mod(v-sign*p55CoreCellGate.sourceKey[i])),inside55);
  p55CoreCellGate[sign<0?'minus':'plus']={ioc:ioc(output),runes:output};
}
assert.ok(Math.abs(p55CoreCellGate.minus.ioc-0.04318936877076412)<1e-14);
assert.ok(Math.abs(p55CoreCellGate.plus.ioc-0.03875968992248062)<1e-14);


function* perms(a,pos=0){if(pos===a.length){yield a.slice();return;}
  for(let i=pos;i<a.length;i++){
    [a[pos],a[i]]=[a[i],a[pos]];yield* perms(a,pos+1);[a[pos],a[i]]=[a[i],a[pos]];
  }
}
function columnDiagnostic(A){const n=A.length,c={n:0,root8:0,root18:0,root24:0,both8and24:0};
  for(const p of perms(Array.from({length:n},(_,i)=>i))){
    const X=A.map(row=>p.map(j=>row[j]));
    const a=det(shift(X,8))===0,b=det(shift(X,18))===0,d=det(shift(X,24))===0;
    c.n++;c.root8+=Number(a);c.root18+=Number(b);c.root24+=Number(d);c.both8and24+=Number(a&&d);
  }
  return c;
}
const columnDiagnostics=squares.map(columnDiagnostic);
assert.deepEqual(columnDiagnostics,[
  {n:120,root8:3,root18:2,root24:120,both8and24:3},
  {n:5040,root8:197,root18:5040,root24:229,both8and24:9},
  {n:120,root8:7,root18:120,root24:19,both8and24:3}
]);
const sftResult={status:'PASS',sources:['resources/cicada2014-openpuff-magic-squares.txt','resources/liber-primus/lp2-corpus.json','resources/external/2013-tcp-live-test-vectors.json','resources/liber-primus/lp2-grid-256.json','resources/external/2013-0-wisdom-source.md','im-results/lp2-grid-11-original-glyph-adjudication.md'],modulus:q,expectedSums,determinants,eigenRoots,characteristicPolynomials,base29SpectrumTransfer,p50Base29Syntax,wisdomPrimeSumCollision,coreDeterminants,coreRoots,reflectedCornerPairs,gFromMirroredCorners,kFromMirroredCorners,sixPairs,equalizedFiveH,alignedState,innerHSequence,outerHSequence,title12AdditiveGate,p55GeometryH,matrixSimilarGate,sourceHChecks:{BFromFirstInnerSum,KFromMiddleInnerSum,gFromLastInnerDifference,firstDifferencePrediction,outerAFromFirstSum},p55DirectGate,p55CoreCellGate,commonGcdAscending:common,commonOf1033SquaresAscending:pair1033,sourceOnly:gFromSum===gFromDet?{gFromSum,gFromDet,aFromSums,firstDetAsGTimesSecond:mod(gFromSum*determinants[1]),thirdDet:determinants[2],sharedEigenvalue:24}:null,borrowedExternalChecks:{p15Prime:borrowedDhPrime,p8RomanB:borrowedRomanB,AFromGAndA,KFromB},outerDhTranscript,sourceTotients,sourcePrimeFromTotient,sourceOtherTotientResidue,allSourceDh,stage7ToP7Chapter,inverseCandidate:{sourceE,dhGroupOrder,inverseInGroup,geMod29:mod(gFromThreeDeterminants*sourceE),ge2ModOrder:(gFromThreeDeterminants*sourceE*sourceE)%dhGroupOrder},columnDiagnostics,classification:'exact three-square arithmetic; BASE29 spectral-coordinate transfer fails the held-out 1033 squares; no source-selected p50 receiver or unknown LP2 plaintext'};
const sftOutput=JSON.stringify(sftResult,null,2);
console.log(sftOutput);
if(process.env.RUNNER_TEMP){
  fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'source-test-output.json'),sftOutput+'\n');
}
