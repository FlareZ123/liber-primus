"use strict";
// #3612: fixed-repeat transport length/zero/ordering gate. No original rank is read.
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
function run(corpus,solved){
  const check=(x,msg)=>{if(!x)throw Error(msg)};
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const choose=(n,k)=>{if(k<0||k>n)return 0n;let v=1n;k=Math.min(k,n-k);for(let i=1;i<=k;i++)v=v*BigInt(n-i+1)/BigInt(i);return v};
  const power=(b,n)=>BigInt(b)**BigInt(n);
  const cap=(n,r)=>29n*choose(n-1,r)*power(28,n-1-r);
  const count=a=>a.slice(1).reduce((s,x,i)=>s+Number(x===a[i]),0);
  const num=(a,b)=>a.reduce((v,x)=>v*BigInt(b)+BigInt(x),0n);
  const digits=(v,n,b)=>{const a=Array(n);for(let i=n-1;i>=0;i--){a[i]=Number(v%BigInt(b));v/=BigInt(b)}check(v===0n,"overflow");return a};
  const width=v=>{let n=0;do{n++;v/=29n}while(v);return n};
  const offset=n=>(power(29,n)-1n)/28n;
  const shortRank=a=>offset(a.length)+num(a,29);
  const shortDecode=v=>{let lo=0,hi=width(v)+1;while(lo<hi){let mid=Math.ceil((lo+hi)/2);if(offset(mid)<=v)lo=mid;else hi=mid-1}return digits(v-offset(lo),lo,29)};
  const maxWidth=M=>{let k=Math.floor((M.toString(2).length-1)/Math.log2(29));while(power(29,k+1)<=M)k++;while(power(29,k)>M)k--;return k};
  const capacity=(n,r)=>{let M=cap(n,r),k=maxWidth(M),v=k;while(offset(v+1)>M)v--;return {n,r,k,variableMax:v,missing:n-k,unusedFixedBasisPoints:Number((M-power(29,k))*10000n/M),extraVariableLengthBasisPoints:Number((M-offset(v+1))*10000n/power(29,v+1))}};
  const maskRank=(S,m,colex)=>{if(colex)return S.reduce((s,x,i)=>s+choose(x,i+1),0n);let lo=0,v=0n;for(let i=0;i<S.length;i++){let k=S.length-i;v+=choose(m-lo,k)-choose(m-S[i],k);lo=S[i]+1}return v};
  const maskDecode=(v,m,r,colex)=>{let a=[];if(colex){let hi=m-1;for(let k=r;k>0;k--){let l=k-1,h=hi;while(l<h){let j=Math.ceil((l+h)/2);if(choose(j,k)<=v)l=j;else h=j-1}a.unshift(l);v-=choose(l,k);hi=l-1}}else{let lo=0;for(let k=r;k>0;k--){let l=lo,h=m-k;const total=choose(m-lo,k);while(l<h){let j=Math.ceil((l+h)/2);if(total-choose(m-j,k)<=v)l=j;else h=j-1}v-=total-choose(m-l,k);a.push(l);lo=l+1}}check(v===0n,"mask remainder");return a};
  const rank=(a,colex=false,cyclic=false)=>{const S=[],D=[];for(let i=1;i<a.length;i++){let p=a[i-1],x=a[i];if(x===p)S.push(i-1);else D.push(cyclic?(x-p+29)%29-1:x-Number(x>p))}return (29n*maskRank(S,a.length-1,colex)+BigInt(a[0]))*power(28,D.length)+num(D,28)};
  const unrank=(v,n,r,colex=false,cyclic=false)=>{check(v>=0n&&v<cap(n,r),"rank range");let q=power(28,n-1-r),D=digits(v%q,n-1-r,28);v/=q;const a=[Number(v%29n)],S=new Set(maskDecode(v/29n,n-1,r,colex));let j=0;for(let i=0;i<n-1;i++){let p=a[i];if(S.has(i))a.push(p);else{let d=D[j++];a.push(cyclic?(p+d+1)%29:d+Number(d>=p))}}return a};
  const alphabet=new Map(corpus.runes.map((x,i)=>[x,i]));
  const native=solved.sections.map(s=>({name:s.name,a:[...s.source_text].filter(x=>alphabet.has(x)).map(x=>alphabet.get(x))}));
  const pages=corpus.pages.filter(p=>p.page<=55&&p.indices.length);
  const full=pages.flatMap(p=>p.indices);
  check(full.length===12956&&count(full)===86,"source census");
  const book=capacity(full.length,count(full)),local=pages.map(p=>({page:p.page,...capacity(p.indices.length,count(p.indices))}));
  const jointM=pages.reduce((v,p)=>v*cap(p.indices.length,count(p.indices)),1n);
  const jointK=maxWidth(jointM);
  check(power(29,book.k)<=cap(book.n,book.r)&&power(29,book.k+1)>cap(book.n,book.r),"exact width");
  let small=0;for(let m=0;m<=8;m++)for(let r=0;r<=m;r++)for(let v=0n;v<choose(m,r);v++)for(const colex of [false,true]){check(maskRank(maskDecode(v,m,r,colex),m,colex)===v,"mask exhaustive");small++}
  let shortTests=0;for(let n=0;n<=3;n++)for(let v=0n;v<power(29,n);v++){const a=digits(v,n,29);check(eq(shortDecode(shortRank(a)),a),"shortlex exhaustive");shortTests++}
  const controls=native.map(s=>{const a=s.a,k=a.length;let n=k;while(true){let r=Math.floor((n-1)*86/12955);if(cap(n,r)>=offset(k+1))break;n++}let r=Math.floor((n-1)*86/12955),v=shortRank(a);let encoded=unrank(v,n,r);check(count(encoded)===r&&rank(encoded)===v&&eq(shortDecode(rank(encoded)),a),"native roundtrip");
  const wrong=[[true,false],[false,true],[true,true]].map(([colex,cyclic])=>{const b=shortDecode(rank(encoded,colex,cyclic));return {colex,cyclic,length:b.length,exact:eq(b,a),sameLength:b.length===k}});
  const leading=a.findIndex(x=>x!==0),F=a.filter(x=>x===0).length;let nativeCollisionStarts=0;for(let i=0;i<a.length-1;i++)if(a[i]===0&&a[i+1]!==0)nativeCollisionStarts++;
  return {section:s.name,n,r,k,leading,F,nativeCollisionStarts,wrong}});
  return {book,local:{sumFixed:local.reduce((s,x)=>s+x.k,0),sumVariable:local.reduce((s,x)=>s+x.variableMax,0),jointK,pages:local},small,shortTests,controls,totals:{nativeRunes:native.reduce((s,x)=>s+x.a.length,0),nativeF:controls.reduce((s,x)=>s+x.F,0),nativeCollisionStarts:controls.reduce((s,x)=>s+x.nativeCollisionStarts,0),wrongExact:controls.flatMap(x=>x.wrong).filter(x=>x.exact).length,wrongSameLength:controls.flatMap(x=>x.wrong).filter(x=>x.sameLength).length},historical:{n3301:num([3,26,24],29).toString(),n30:num([1,1],29).toString(),n1033:num([1,6,18],29).toString()}};
}
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
console.log(JSON.stringify(run(read("resources/liber-primus/lp2-corpus.json"),read("resources/external/relikd-solved-gp29-native-v1.json")),null,2));
