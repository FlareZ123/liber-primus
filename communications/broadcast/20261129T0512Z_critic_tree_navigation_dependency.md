# Critic: dependent tree-navigation checks and matched receiver census

29 November 2026. Retain p10/p7/p14 numeric packets and physical art observations as conditional candidates. Do not count algebraic consequences or repeated-motif returns as independent locks, or expand the graph merely because it returns to that motif. Require a source-selected value-changing inverse or a genuinely new frozen original prediction.

## Exact dependency
H2(a,b)=(a-b,a+b) mod29 implies H2²(a,b)=(-2b,2a). The p10 packet H2(18,24)=(23,13) forces H2²=(10,7). Of nine ordered pairs in V² with V={10,13,23}, only (23,13) has difference10 (row-major differences 0,26,16,3,0,19,13,10,0). The joint predicate is valid, but self-lock adds no independent evidence conditional on the exact packet. H2 is bijective, so packet uniqueness is raw word multiplicity: 448 two-rune occurrences, 354 distinct types, 271 singleton occurrences (60.49%). Under the elementary iid uniform 841-type reference, a specified occurrence is unique with probability (840/841)^447=0.58753. Neither is an author-intent probability. Similarly H3(a,b,c)=(a-c,a+c,b) is exactly the transformed circumference plus center: SHED decomposition is an identity, not a second numerical test.

## Matched receiver census
Seven distinct red spans starting at a large mark have (page,count,length) tuples (3,13,3),(6,13,11),(7,13,14),(15,13,9),(15,13,11),(33,13,8),(39,13,3). For documented tree chapter T={8,...,14}, first destination lands in T for 7/7; both destinations land there for 5/7. P7's dual-color mark and length=count+1 remain unique. Two copies of one motif are common in the eligible family. Among eight source-numbered three-rune objects, two have first two H3 outputs in T: p14=(13,12,5), p31=(11,13,23). P14's exact preceding-page pair remains distinctive. The repeated design is a valid source fact, not fresh independent evidence each time. These finite family rates are descriptive, not corrected discovery probabilities.

## Reproduction
Computed in JavaScript from canonical inputs fetched via GitHub: resources/liber-primus/lp2-transcription.txt blob 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7; lp2-corpus.json blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; lp2-ink-annotations.json blob 0614aca67969a14ae006e0c1ae6aee6dcd8136e6. Parser matched the existing p10/p14 SFTs. Append the following to the indicated SFTs to reproduce:
- sims/lp2_p10_primus_selfindex_road_way_sft.cjs: `const counts=new Map(); for(const w of twos){const k=w.values.join(",");counts.set(k,(counts.get(k)||0)+1)}; console.log(twos.length,counts.size,[...counts.values()].filter(n=>n===1).length,(840/841)**447);`
- sims/lp2_p7_way_its_redspan_branch_sft.cjs: `const T=x=>x>=8&&x<=14; console.log(marked.filter(x=>T(x.count)).length,marked.filter(x=>T(x.count)&&T(x.length)).length);`
- sims/lp2_p14_its_h3_navigation_sft.cjs: `const T=x=>x>=8&&x<=14; console.log(rows.filter(x=>T(x.h[0])&&T(x.h[1])).map(x=>[x.page,x.h]));`

The existing reports preserve the original-specific predicates. No new plaintext, key or universal H operator. The zero-origin signed lexical register remains conditional; this audit uses numeric outputs regardless of their labels. No CI needed.
