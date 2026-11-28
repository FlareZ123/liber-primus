'use strict';

/**
 * Director #3520: p55 terminal SHED codeword "IS MAP".
 * Freeze the already-selected footer and ask whether it supplies anything
 * beyond the pre-existing p50 MAP/ROAD/DIRECTION scaffold.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');

const corpus=JSON.parse(read('resources/liber-primus/lp2-corpus.json'));
const grid=JSON.parse(read('resources/liber-primus/lp2-grid-256.json'));
const signed=read('resources/historical/cicada2016-4gq25-outguess.asc');
const p55=corpus.pages.find(p=>p.page===55);
const footer=p55.indices.slice(-6);
assert.deepEqual(footer,[23,11,1,17,18,10]);
const centers=[footer[1],footer[4]];
assert.deepEqual(centers,[11,18]);

const clear=signed.split('-----BEGIN PGP SIGNATURE-----')[0]
  .split(/\n\n/u).slice(1).join('\n');
const words=clear.split(/[^A-Za-z0-9]+/u)
  .filter(x=>/^[A-Za-z]+$/u.test(x)).map(x=>x.toUpperCase());
assert.equal(words[11],'IS');
assert.equal(words[18],'MAP');
assert.deepEqual(centers.map(v=>words[v]),['IS','MAP']);
assert.deepEqual(centers.map(v=>words[v-1]),['PRIMUS','THE']);

// The already established p50 scaffold contains MAP as the base60 branch
// and IS as the MAP/ROAD support-line intersection. Reconstruct the raw
// numeric facts without treating those English labels as new plaintext.
const tokens=grid.pages.flatMap(p=>p.tokens);
const a60=grid.alphabet;
const a59=a60.replace('f','');
const value=(token,alphabet)=>alphabet.length*alphabet.indexOf(token[0])+alphabet.indexOf(token[1]);
function isPrime(n){if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;}
const primes=[];for(let n=2;primes.length<60;n++)if(isPrime(n))primes.push(n);
const rank=n=>{const i=primes.indexOf(n);return i<0?null:i+1;};

assert.equal(value(tokens[219],a60),59);
assert.equal(value(tokens[211],a60),61);
assert.equal(rank(59),17);
assert.equal(rank(61),18);
assert.equal(words[17],'THE');
assert.equal(words[18],'MAP');
assert.equal(value(tokens[43],a60),73);
assert.equal(rank(73),21);
assert.equal(words[21],'IS');
assert.equal(value(tokens[40],a59),79);
assert.equal(value(tokens[41],a59),83);
assert.equal(rank(79),22);
assert.equal(rank(83),23);
assert.equal(words[22],'THE');
assert.equal(words[23],'ROAD');

// If the two center numbers themselves are additionally treated as p50
// addresses, the raw tokens do not produce a literal page/table receiver.
const directAddresses=centers.map(cell=>({
  cell,
  token:tokens[cell],
  base59:value(tokens[cell],a59),
  base60:value(tokens[cell],a60),
}));
assert.deepEqual(directAddresses,[
  {cell:11,token:'3g',base59:218,base60:222},
  {cell:18,token:'0F',base59:15,base60:15},
]);

console.log(JSON.stringify({
  status:'PASS',
  p55:{footer,centers,zeroOrigin:centers.map(v=>words[v]),oneOrigin:centers.map(v=>words[v-1])},
  existingP50:{
    mapPair:{cells:[219,211],base60:[59,61],primeRanks:[17,18],words:['THE','MAP']},
    intersection:{cell:43,base60:73,primeRank:21,word:'IS'},
    roadPair:{cells:[40,41],base59:[79,83],primeRanks:[22,23],words:['THE','ROAD']},
  },
  directAddresses,
  decision:'IS MAP corroborates the already selected p50 MAP scaffold: MAP is the established base60 branch and IS is its MAP/ROAD support intersection. It supplies no new receiver or reversible operation; treating 11/18 as extra p50 addresses is an additional rule and yields no typed literal receiver.',
},null,2));
