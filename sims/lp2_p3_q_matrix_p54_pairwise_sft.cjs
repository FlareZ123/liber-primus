'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const Q=29, M=[[17,18],[24,2]], MI=[[22,5],[26,13]];
const mod=x=>((x%Q)+Q)%Q;
const det=A=>mod(A[0][0]*A[1][1]-A[0][1]*A[1][0]);
const mv=(A,v)=>A.map(r=>mod(r[0]*v[0]+r[1]*v[1]));
const mm=(A,B)=>A.map(r=>B[0].map((_,j)=>mod(r[0]*B[0][j]+r[1]*B[1][j])));
function apply(v,A){assert.equal(v.length%2,0);const out=[];for(let i=0;i<v.length;i+=2)out.push(...mv(A,v.slice(i,i+2)));return out;}
function scorer(corpus,native){
 const sections=native.sections.map(s=>[...s.source_text].filter(ch=>corpus.runes.includes(ch)).map(ch=>corpus.runes.indexOf(ch)));
 const u=Array(Q).fill(.5),b=Array.from({length:Q},()=>Array(Q).fill(0));
 for(const s of sections)for(let i=0;i<s.length;i++){u[s[i]]++;if(i)b[s[i-1]][s[i]]++;}
 const total=a=>a.reduce((x,y)=>x+y,0),p=u.map(x=>x/total(u));
 const lu=p.map(x=>Math.log(Q*x)),lb=b.map(row=>row.map((x,j)=>Math.log(Q*(x+12*p[j])/(total(row)+12))));
 return {sections,score:v=>v.reduce((z,x,i)=>z+(i?lb[v[i-1]][x]:lu[x]),0)/v.length};
}
const corpus=JSON.parse(fs.readFileSync(path.join(root,'resources/liber-primus/lp2-corpus.json'),'utf8'));
const native=JSON.parse(fs.readFileSync(path.join(root,'resources/external/relikd-solved-gp29-native-v1.json'),'utf8'));
const page=corpus.pages.find(p=>p.page===54).indices;
assert.equal(page.length,232);assert.equal(page.length/2,116);assert.equal(new Set(page).size,29);
assert.equal(det(M),8);assert.deepEqual(mm(M,MI),[[1,0],[0,1]]);assert.deepEqual(mm(MI,M),[[1,0],[0,1]]);
for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){assert.deepEqual(mv(MI,mv(M,[a,b])),[a,b]);assert.deepEqual(mv(M,mv(MI,[a,b])),[a,b]);}
const dM=apply(page,MI),dMI=apply(page,M);
assert.deepEqual(apply(dM,M),page);assert.deepEqual(apply(dMI,MI),page);
const {sections,score}=scorer(corpus,native),plant=sections.find(s=>s.length>=232).slice(0,232);
assert.deepEqual(apply(apply(plant,M),MI),plant);assert.deepEqual(apply(apply(plant,MI),M),plant);
const windows=[];for(const s of sections)for(let i=0;i+232<=s.length;i++)windows.push(score(s.slice(i,i+232)));
const min=Math.min(...windows),max=Math.max(...windows),sM=score(dM),sMI=score(dMI);
assert.ok(sM<min);assert.ok(sMI<min);
const text=v=>v.map(x=>corpus.translit[x]).join(' ');
const result={schema:1,classification:'bounded negative for direct pairwise use of the p3 Q matrix on the p54 page',
 inputs:{corpus:'resources/liber-primus/lp2-corpus.json',nativeReference:'resources/external/relikd-solved-gp29-native-v1.json',physicalPage:54,pageRunes:page.length,pairStart:0,pairCount:116,includesRedOpener:true,alphabetCoverage:new Set(page).size,indices:page},
 map:{matrix:M,inverse:MI,determinant:det(M),field:'GF(29)',operation:'column-vector multiplication on consecutive printed rune pairs',inverseCertificate:mm(M,MI),exhaustivePairRoundTrips:Q*Q},
 scorer:{model:'pinned solved-native GP29 bigram model; 12-count interpolation',nativeWindowCount:windows.length,nativeScoreRange:[min,max],rawPageScore:score(page)},
 candidates:{ciphertextEqualsMOfPlaintext:{decryptionMap:MI,score:sM,nativeWindowPercentile:windows.filter(x=>x<=sM).length/windows.length,exactReencryption:JSON.stringify(apply(dM,M))===JSON.stringify(page),decodedIndices:dM,decodedTransliteration:text(dM)},ciphertextEqualsMInverseOfPlaintext:{decryptionMap:M,score:sMI,nativeWindowPercentile:windows.filter(x=>x<=sMI).length/windows.length,exactReencryption:JSON.stringify(apply(dMI,MI))===JSON.stringify(page),decodedIndices:dMI,decodedTransliteration:text(dMI)}},
 positiveControls:{nativeTextEncodedWithMThenDecodedWithMInverse:true,nativeTextEncodedWithMInverseThenDecodedWithM:true}};
console.log(JSON.stringify(result,null,2));
