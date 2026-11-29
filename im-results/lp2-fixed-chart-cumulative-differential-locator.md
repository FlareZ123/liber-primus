# Fixed-chart cumulative-state differential: exact original-source decision (#3608)

**Decision — 29 November 2026, Agent50.** No contiguous native donor placement survives on any of the nine established chapter ranges, the entire 12,956-rune unknown tape, or two additional physical-page spans. Across nine pinned native registers and both traversal directions, **19,756,946 tested placements fail an exact necessary condition before chart fitting**. This rejects the specified ordinary-consumption contiguous-donor hypothesis for this family (indeed, for any fixed deterministic two-plaintext-rune differential chart). No unknown plaintext, authentic key, or author-selected mechanism has been recovered.

## Frozen model and exact receiver

The exploratory premise separates ordinal emission from cumulative state, motivated by the two GP labels. The model is
```
C[i] = f(P[i]) + s[i] mod 29
s[i+1] = s[i] + h(P[i]) mod 29
```
where f is a shared arbitrary permutation, h a shared arbitrary function, and the initial state is free. All runes consume once; no F holds, hidden resets, altered spellings, transposition, or changing charts inside a tested span.

Define a(u)=h(u)-f(u), b(v)=f(v). Then
```
D[i] = C[i+1]-C[i] = a(P[i])+b(P[i+1]) mod29.
```
Hence repeated ordered plaintext pairs must have identical observed differences, independent of seed and every secret chart entry. A rolling preencoded donor-pair tape and timestamped 841-entry table test the first 96 transitions at each offset. This necessary gate is already sufficient for the original exclusion. It is also necessary for nonseparable but fixed deterministic D=Q(u,v).

The complete receiver, exercised on plants, treats each transition as an edge between two 29-node alphabet copies, with potentials a(u) and -b(v). Weighted union-find tests all alternating-cycle sums exactly in GF29. Each connected component has one additive gauge; within-component right-node values must be distinct. An exact modular-shift disjoint-set packing enforces the permutation across components, with free singleton vertices filling unused residues. Recover h=a+b and the seed from the first symbol; forward re-encryption checks the witness. Gauges cancel from state evolution on a common anchored component. Held prediction uses only chart entries identifiable from the fitted prefix, stops on missing emissions/increments, and never assigns unseen values from the held donor.

This is distinct from Agent8's [arbitrary increment/conjugated state locator](../sims/lp2_arbitrary_increment_differential_permutation_source_locator_sft.cjs), which applies a permutation to P minus cumulative state on the difference tape, and the [prime-derived chart family](lp2-cumulative-chartprime-ordinary-output.json), which restricts the charts.

## Original results and calibrated recovery

| Input | Rune length | Placements tested | Longest prefix passing repeated-pair gate |
| --- | ---: | ---: | ---: |
| Physical p0–2, base banks | 729 | 1,610,490 | 77 |
| Physical p16–22 | 1,744 | 1,600,340 | 81 |
| Physical p40–48 | 2,408 | 1,593,700 | 79 |
| Chapter0, additional historical banks | 729 | 73,888 | 65 |
| Chapter1 | 1,145 | 1,676,890 | 77 |
| Chapter2 | 1,729 | 1,666,378 | 82 |
| Chapter3 | 1,903 | 1,663,246 | 82 |
| Chapter4 | 1,021 | 1,679,122 | 79 |
| Chapter5 | 1,433 | 1,671,706 | 83 |
| Chapter6 | 1,680 | 1,667,260 | 77 |
| Chapter7 | 3,008 | 1,643,356 | 79 |
| Chapter8 | 308 | 1,691,956 | 82 |
| Full unknown book | 12,956 | 1,518,614 | 77 |
| **Total** | | **19,756,946** | **83** |

All zero survivors at the 96-transition gate. Counts denote target-span/offset/direction placements, not distinct text strings. Chapter cuts are the existing shared nine-range convention [0,729,1874,3603,5506,6527,7960,9640,12648,12956]. The base banks are Gibran, Shakespeare, Emerson, Latin Vulgate, and a cleaned editorial composite of solved LP text; extension adds Crowley's three *Book of the Law* sections and Blake's *Marriage of Heaven and Hell*. Texts are pinned repository reference blobs; English normalization uses the established longest-match GP encoder, ING/IO and QU handling. The solved composite is an editor-normalized control rather than an image-exact continuous manuscript transcription. No reliance on unknown-page word breaks.

Four seeded plants, with hidden random permutations, arbitrary increments, seed and donor offset, uniquely recover the true offset from a 75% prefix. The two solved-editorial plants predict 175/175 each, Gibran 183/183, and Shakespeare 55/602 before an unobserved chart entry stops the receiver; all emitted held predictions are exact. The corresponding nonseparable random pair-chart rivals preserve repeated-pair equality but fail alternating-cycle consistency at transitions 33, 23, 27, 35 (zero-origin). These controls establish functionality, not historical selection. The Shakespeare partial holdout illustrates real missing-chart ambiguity.

## Reproduction and next decision

- [Single-file implementation](../sims/lp2_fixed_chart_cumulative_differential_locator_sft.cjs) — run with optional argument `extension` for the exact chapter/historical scan; default reproduces the original base scope.
- [Base exact output and source blobs](lp2-fixed-chart-cumulative-differential-locator.json).
- [Extension exact output and source blobs](lp2-fixed-chart-cumulative-differential-extension.json).

Both modes' computational cores executed in connector V8; standalone Node/CI was not run. Source chart provenance and unknown plaintext remain unresolved. Retire this fixed-chart contiguous-donor architecture across the tested registers. The result also excludes arbitrary stationary two-rune difference lookup on those placements, but does **not** establish that the actual plaintext is not newly authored English, independently rearranged material, or another register; do not widen the chart or insert exceptions solely to save a donor. A successor needs an independent selector for a different state rule or actual plaintext-bearing source, rather than a repeated fixed-chart search.
