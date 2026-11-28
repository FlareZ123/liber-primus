"use strict";
// Exact one-rune group support gate for all shared GP29 unit-power conjugations.
// Run from repository root: node sims/lp2_unit_power_one_rune_orbit_gate_sft.cjs
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
function study(corpus, transcription, ink, native, assert) {
  const A=29;
  const labels=corpus.translit;
  const index=new Map(corpus.runes.map((r,i)=>[r,i]));
  const pages=corpus.pages.filter(p=>p.page<=55);
  const canonical=pages.flatMap(p=>p.indices);
  const coords=pages.flatMap(p=>p.indices.map((_,offset)=>({page:p.page,offset})));
  const source=transcription.split("%").slice(0,55).join("");
  const red=new Set(ink.pages.flatMap(p=>(p.red_spans||[]).flatMap(q=>
    Array.from({length:q.length},(_,i)=>p.page+":"+(q.start+i)))));
  const groups=[];let w=[],raw=[],flat=[];
  function flush(){
    if(w.length)groups.push({w,raw,start:flat.length-w.length});
    w=[];raw=[];
  }
  for(let i=0;i<source.length;i++){
    const ch=source[i];
    if(index.has(ch)){w.push(index.get(ch));raw.push(i);flat.push(index.get(ch));}
    else if(!"/\n\r".includes(ch))flush();
  }
  flush();
  assert.deepEqual(flat,canonical);
  assert.equal(flat.length,12956);
  assert.equal(groups.length,2896);
  const records=groups.filter(g=>g.w.length===1).map(g=>{
    const q=coords[g.start],i=g.raw[0];
    return {label:g.w[0],page:q.page,offset:q.offset,global:g.start,
      red:red.has(q.page+":"+q.offset),left:source[i-1],right:source[i+1]};
  });
  const units=[1,3,5,9,11,13,15,17,19,23,25,27];
  function pow(x,e){let r=1;for(let i=0;i<e;i++)r=r*x%29;return r;}
  const orbits=[];
  const visited=new Set();
  for(let x=0;x<A;x++)if(!visited.has(x)){
    const orbit=[...new Set(units.map(e=>pow(x,e)))].sort((a,b)=>a-b);
    orbit.forEach(v=>visited.add(v));orbits.push(orbit);
  }
  orbits.sort((a,b)=>b.length-a.length||a[0]-b[0]);
  assert.deepEqual(orbits.map(o=>o.length),[12,6,6,2,1,1,1]);
  const capacity=orbits.map((_,i)=>orbits.slice(0,i+1).reduce((s,o)=>s+o.length,0));
  function hist(r){const h=Array(A).fill(0);for(const x of r)h[x.label]++;return h;}
  // Exact optimum over *all* common conjugations and independently chosen
  // unit exponents for these singleton groups. The permitted plaintext
  // labels must themselves belong to the covered union of classes.
  function optimum(h,allowed){
    const k=allowed.length,max=capacity[Math.min(k,7)-1];
    const others=Array.from({length:A},(_,i)=>i).filter(i=>!allowed.includes(i))
      .sort((a,b)=>h[b]-h[a]||a-b);
    const covered=[...allowed,...others.slice(0,max-k)];
    const uncovered=others.slice(max-k);
    const total=h.reduce((a,b)=>a+b,0);
    const minimum_exceptions=uncovered.reduce((s,i)=>s+h[i],0);
    // Construct an attaining alphabet map for k<=7. Assign one allowed
    // label per largest class, then fill remaining slots by covered count.
    let fill=k;const S=Array(A).fill(-1),plainFor=Array(A).fill(-1);
    for(let j=0;j<k;j++){
      const o=orbits[j];S[allowed[j]]=o[0];plainFor[allowed[j]]=allowed[j];
      for(let t=1;t<o.length;t++){
        const v=covered[fill++];S[v]=o[t];plainFor[v]=allowed[j];
      }
    }
    let z=0;
    for(const v of uncovered)S[v]=orbits.slice(k).flat()[z++];
    assert.equal(new Set(S).size,A);
    const inv=Array(A);S.forEach((v,i)=>{inv[v]=i;});
    const witness=[];
    for(const c of covered){
      const p=plainFor[c],e=units.find(e=>pow(S[p],e)===S[c]);
      assert.ok(e!==undefined);assert.equal(inv[pow(S[p],e)],c);
      witness.push({cipher:labels[c],plain:labels[p],exponent:e,count:h[c]});
    }
    for(const c of uncovered)for(const p of allowed)
      assert.ok(!units.some(e=>pow(S[p],e)===S[c]));
    return {allowed:allowed.map(i=>labels[i]),capacity:max,minimum_exceptions,
      maximum_covered_tokens:total-minimum_exceptions,
      uncovered_labels:uncovered.map(i=>labels[i]),attaining_conjugation:S,
      singleton_witness:witness};
  }
  // Independent fixed input/output charts: A and B need not agree.
  // Choose A(allowed[k]) in each of the k largest unit-power orbits,
  // then B maps their union to the most frequent output labels.
  // This attains the schedule-free bound for arbitrary permitted labels.
  function independentOptimum(h,allowed){
    const k=allowed.length, classes=orbits.slice(0,k);
    const cap=classes.reduce((s,o)=>s+o.length,0);
    const ordered=Array.from({length:A},(_,i)=>i).sort((a,b)=>h[b]-h[a]||a-b);
    const selected=ordered.slice(0,cap);
    const input=Array(A).fill(-1),output=Array(A).fill(-1);
    const plainFor=Array(A).fill(-1);
    let z=0;
    for(let j=0;j<k;j++){
      const o=classes[j];
      input[allowed[j]]=o[0];
      for(const y of o){const c=selected[z++];output[y]=c;plainFor[c]=allowed[j];}
    }
    const unused=Array.from({length:A},(_,i)=>i).filter(i=>!input.includes(i));
    z=0;for(let i=0;i<A;i++)if(input[i]<0)input[i]=unused[z++];
    const rem=ordered.slice(cap);
    z=0;for(let i=0;i<A;i++)if(output[i]<0)output[i]=rem[z++];
    assert.equal(new Set(input).size,A);
    assert.equal(new Set(output).size,A);
    const inverse=Array(A);output.forEach((v,i)=>{inverse[v]=i;});
    const witness=selected.map(c=>{
      const p=plainFor[c],e=units.find(e=>output[pow(input[p],e)]===c);
      assert.ok(e!==undefined);
      const d=units.find(d=>d*e%28===1);
      assert.equal(pow(inverse[c],d),input[p]);
      return {cipher:labels[c],plain:labels[p],exponent:e,count:h[c]};
    });
    for(const c of rem)for(const p of allowed)
      assert.ok(!units.some(e=>output[pow(input[p],e)]===c));
    return {allowed:allowed.map(i=>labels[i]),capacity:cap,
      minimum_exceptions:rem.reduce((s,i)=>s+h[i],0),
      uncovered_labels:rem.map(i=>labels[i]),attaining_input_chart:input,
      attaining_output_chart:output,singleton_witness:witness};
  }
  const nativeIndex=new Map(native.runes.map((r,i)=>[r,i]));
  assert.deepEqual(native.runes,corpus.runes);
  function nativeWords(joinApostrophe){
    return native.sections.flatMap(section=>{
      const out=[];let w=[];
      function flush(){if(w.length)out.push(w);w=[];}
      for(const ch of section.source_text){
        if(nativeIndex.has(ch))w.push(nativeIndex.get(ch));
        else if(!(joinApostrophe&&"\r\n'".includes(ch)))flush();
      }flush();return out;
    });
  }
  const nativeGrouped=nativeWords(true),nativeRaw=nativeWords(false);
  assert.equal(nativeGrouped.flat().length,2979);
  assert.equal(nativeRaw.flat().length,2979);
  const groupHist=words=>hist(words.filter(w=>w.length===1).map(w=>({label:w[0]})));
  const nativeHist=groupHist(nativeGrouped),rawHist=groupHist(nativeRaw);
  assert.deepEqual(nativeHist.map((n,i)=>n?labels[i]:null).filter(Boolean),["I","A"]);
  assert.deepEqual(rawHist.map((n,i)=>n?labels[i]:null).filter(Boolean),["I","T","A"]);
  const sets=[["solved-native A/I",[24,10]],["ordinary English A/I/O",[24,10,3]],
    ["raw solved split A/I/T",[24,10,16]],["generous A/I/O/T",[24,10,3,16]],
    ["five-label allowance A/I/O/T/N",[24,10,3,16,9]]];
  const scopes=[
    ["all",records],
    ["black only",records.filter(x=>!x.red)],
    ["black and both immediate delimiters ordinary dash",records.filter(x=>!x.red&&x.left==="-"&&x.right==="-")]
  ].map(([scope,rr])=>{
    const h=hist(rr),nTypes=h.filter(Boolean).length;
    return {scope,groups:rr.length,types:nTypes,histogram:h,
      minimum_plaintext_types:capacity.findIndex(v=>v>=nTypes)+1,
      bounds:sets.map(([name,allow])=>({name,...optimum(h,allow)})),
      independent_chart_bounds:sets.map(([name,allow])=>({name,...independentOptimum(h,allow)}))};
  });
  assert.deepEqual(scopes.map(s=>[s.groups,s.types,s.minimum_plaintext_types]),
    [[83,28,6],[81,28,6],[67,27,5]]);
  // Full known native text, nonidentity conjugations, changing unit powers.
  // Preserve boundaries and verify exact inverse at every rune. An
  // arbitrary sequence is strictly more permissive than the issue clock.
  const plants=[];
  for(let k=0;k<4;k++){
    const S=Array.from({length:A},(_,i)=>((2*k+3)*i+7+k)%A);
    const inv=Array(A);S.forEach((v,i)=>{inv[v]=i;});
    let clock=0,changed=0;
    const ciphertext=nativeGrouped.map(w=>w.map(p=>{
      const e=units[(clock*7+k*5)%units.length];clock++;
      const c=inv[pow(S[p],e)];
      const d=units.find(d=>d*e%28===1);
      assert.equal(inv[pow(S[c],d)],p);
      changed+=+(c!==p);return c;
    }));
    const h=groupHist(ciphertext),opt=optimum(h,[24,10]);
    assert.equal(opt.minimum_exceptions,0);
    plants.push({k,runes:clock,changed,one_rune_types:h.filter(Boolean).length,
      singleton_tokens:h.reduce((a,b)=>a+b,0),minimum_exceptions:opt.minimum_exceptions});
  }
  const independentExpected=[[15,4,4,2,1],[14,4,4,2,1],[12,3,3,1,0]];
  assert.deepEqual(scopes.map(s=>s.independent_chart_bounds.map(x=>x.minimum_exceptions)),independentExpected);
  const independentPlants=[];
  for(let k=0;k<4;k++){
    const input=Array.from({length:A},(_,i)=>((2*k+3)*i+7+k)%A);
    const output=Array.from({length:A},(_,i)=>((2*k+9)*i+11+2*k)%A);
    const invOut=Array(A),invIn=Array(A);
    output.forEach((v,i)=>{invOut[v]=i;});input.forEach((v,i)=>{invIn[v]=i;});
    let clock=0;
    const ciphertext=nativeGrouped.map(w=>w.map(p=>{
      const e=units[(clock*7+k*5)%units.length];clock++;
      const c=output[pow(input[p],e)];
      const d=units.find(d=>d*e%28===1);
      assert.equal(invIn[pow(invOut[c],d)],p);return c;
    }));
    const h=groupHist(ciphertext),opt=independentOptimum(h,[24,10]);
    assert.equal(opt.minimum_exceptions,0);
    independentPlants.push({k,runes:clock,one_rune_types:h.filter(Boolean).length,
      singleton_tokens:h.reduce((a,b)=>a+b,0),minimum_exceptions:opt.minimum_exceptions});
  }
  return {independentPlants,orbits,capacity,native:{grouped_words:nativeGrouped.length,
    raw_words:nativeRaw.length,grouped_histogram:nativeHist,raw_histogram:rawHist},
    scopes,plants,records};
}
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const inputs=[
  "resources/liber-primus/lp2-corpus.json",
  "resources/liber-primus/lp2-transcription.txt",
  "resources/liber-primus/lp2-ink-annotations.json",
  "resources/external/relikd-solved-gp29-native-v1.json"
];
const out=study(JSON.parse(read(inputs[0])),read(inputs[1]),JSON.parse(read(inputs[2])),JSON.parse(read(inputs[3])),assert);
console.log(JSON.stringify(out,null,2));
