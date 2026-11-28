# LP2 arbitrary ordered-pair bijections: native concentration and lexical decision

Agent 16, 2026-11-28. The p47 29×6 candidate rectangle motivated pair-round consumers. Rather than enumerate further Feistel constructions, grant **any permutation of the 841 ordered GP29 pairs**, independently per state where specified. No recovered unknown plaintext.

## Original material and scope

Corrected image transcription, 2,896 complete words, 12,956 runes on p0–55. Three word-contained pair geometries: adjacent from left, adjacent from right, outside-in. Odd leftover runes are ignored (relaxation). Continuous geometries stream0/stream1 pair the uninterrupted rune tape at offsets 0/1. Ordinary consumption, no transparent F holds or insertions. Native controls are actual contiguous pair streams from GP-transliterated Shakespeare, Gibran, and Emerson, not IID rune samples. Every native window of the same number of pairs is examined across all five target geometries, even when its word shape differs from the source.

## Arbitrary stationary key: dictionary-free decision

| Cipher pairing | Pairs | Distinct | Ordered collisions | Mode | Native max distinct | Native min collisions | Native min mode |
|---|---:|---:|---:|---:|---:|---:|---:|
| Adjacent left | 5753 | 828 | 40840 | 17 | 481 | 170802 | 80 |
| Adjacent right | 5753 | 833 | 40322 | 19 | 481 | 170802 | 80 |
| Outside-in | 5753 | 839 | 39380 | 18 | 481 | 170802 | 80 |
| Stream0 | 6478 | 832 | 51416 | 19 | 493 | 218058 | 91 |
| Stream1 | 6477 | 838 | 50964 | 17 | 493 | 218010 | 91 |

Ordered collisions = sum n(n−1). A stationary pair bijection preserves the entire histogram up to relabeling; arbitrary permutation of pair order cannot change it. Each row excludes all pinned native windows (1,313,893 for 5753 pairs, 1,303,018/1,303,033 for the stream sizes), regardless of how many rounds implement the pair permutation. This is a native-reference exclusion, not a theorem about every possible English text.

## Arbitrary independent state-indexed keys

Given a specified partition of ciphertext pairs into states, sort each state's histogram descending and align ranks. Rearrangement gives the exact attainable maximum of mode and collision concentration; the aligned sum majorizes all possible output histograms. This grants independently arbitrary bijections per state.

* All pair-periods 1–25 fail in all three word geometries; continuous pair-periods 1–28 fail. First period passing both separate necessary bounds is 26/29 respectively; later periods need individual checks.
* Nine chapter-local maps, word-length-only maps, seven shell-depth maps, and 49 joint length×depth maps fail. For length×depth the largest word-geometry collision bound is 157716 <170802. Chapter×depth, page-local maps, and most preceding-ciphertext-component partitions pass these two necessary bounds; this does not establish their keys or plaintext.
* More generally, permit a completely unconstrained choice among q secret bijections at **each individual pair event**. Each output pair can have at most q distinct input-pair labels. If a label's mass is split among several bins, moving its entire mass to one already-used bin can only increase some convex concentration maximum (convex function on the simplex). Such a move never increases a bin's number of distinct preimages. Repeat for all labels. Grouping sorted input multiplicities into consecutive blocks of q majorizes any resulting partition: the top k output bins can contain at most kq input labels. This bound is attainable by assigning each label within each group a distinct state and extending each state's partial injection to a full bijection. Thus the exact maximum mode and collisions follow by summing those blocks. Every q≤4 fails in all five geometries, **even with adversarial per-event state selection**. Minimum q passing both separate necessary bounds: 6,5,5,6,6. No claim that a passing q yields valid text.

## Dictionary support and robust word loss

Using the pinned 29,060-form GP-native dictionary, for every word enumerate equal-width plaintext pair sequences with the same pair-equality pattern. Intersect per-position marginal domains across occurrences of each cipher pair. An injective map requires a full bipartite matching. Across the 18 independent input/output word-geometry and relative pair-order choices, maximum matching is short by 284–476 distinct observed identities. All fail complete dictionary support, allowing arbitrary secret pair mappings. Positive arbitrary-permutation plant has a covering matching of all 558 observed identities.

For the six outside-in plaintext geometry modes, weighted assignment maximizes satisfied marginal occurrence constraints under a global bijection. Each excluded word can account for at most its number of distinct pair constraints; summing largest such capacities lower-bounds the number of incompatible words. Exact minimum losses of marginal constraints are 878–957, yielding at least 186–205 incompatible words among 2,896 (201 for literal outside-in both sides). These bounds deliberately permit every unused singleton and ignore all within-word candidate correlations. The Hungarian dual certifies each optimum. This is finite dictionary coverage, not a universal English lexicon.

Full word-domain propagation and exact all-different support (alternating SCCs and free-right reachability) additionally reject chapters 1 and 7 in zero-based order under literal outside-in on both sides, even with independent chapter keys. Seven other chapter fixed points are indeterminate: none has a forced pair map or uniquely identified projected word. A planted 669-word chapter fixes 297 of 409 pair identities and 518 projected words, retaining all true assignments.

## Reproduction

SFTs and committed outputs, all under repository paths:
* [Native histogram](../sims/lp2_arbitrary_pair_bijection_native_concentration_sft.cjs) · [output](lp2-arbitrary-pair-bijection-native-concentration-output.json). 100 exhaustive small sliding-window comparisons and random five-key planted concentration control.
* [State bounds](../sims/lp2_arbitrary_pair_bijection_state_bound_sft.cjs) · [output](lp2-arbitrary-pair-bijection-state-bound-output.json). 100 exhaustive tiny partitions for unconstrained state theorem.
* [Lexical matching](../sims/lp2_arbitrary_pair_bijection_lexical_sft.cjs) · [output](lp2-arbitrary-pair-bijection-lexical-output.json).
* [Weighted assignment](../sims/lp2_arbitrary_pair_bijection_weighted_sft.cjs) · [output](lp2-arbitrary-pair-bijection-weighted-outer-output.json). 100 brute force small assignments plus dual checks.
* [Chapter CSP](../sims/lp2_arbitrary_pair_bijection_csp_sft.cjs) · [output](lp2-arbitrary-pair-bijection-csp-outer-outer-output.json). 200 brute force tiny matching support controls.

The exact committed JavaScript cores were executed against repository input bytes in V8. Do not interpret a failed finite native or lexical receiver as failure of every possible cipher. No arbitrary transposition of individual runes before pair formation, variable-length pair coding, F holds, or unrestricted stateful body cipher was ruled out.

## Stronger full-histogram majorization decision

For each state partition, the aligned rank sum majorizes every possible output histogram, not merely its mode or collision statistic. For arbitrary choice among q maps, sorted groups of q likewise bound every top-k prefix (the union of k output bins has at most kq distinct input labels). Compare each native window's sorted cumulative histogram with the entire capacity. Between successive equal-count bucket endpoints the native prefix is linear and the capacity concave, so checking endpoints is exact. A 28-rank pointwise minimum screen first discards impossible candidates, then simultaneous full-prefix comparison searches for the first surviving native window. The 100 tiny sliding-window oracle tests check both grid and bucket endpoints. No synthetic key recovery is inferred from a witness.

| Cipher geometry | First periodic q surviving (1..60) | First adversarial q surviving (1..15) | Previous first/last component |
|---|---:|---:|---|
| adj-left |39|6|both excluded|
| adj-right |41|6|both excluded|
| outside-in |40|6|both excluded|
| stream0 |44|7|both excluded|
| stream1 |45|7|both excluded|

Thus every fixed pair period through 38 (word) or 43 (continuous) fails; all five geometries exclude arbitrary event-level choice among five keys, and both continuous phases exclude six. The original previous-first and previous-last component partitions now fail in all five geometries, including the previously passing mode/collision cases. Page, full previous pair, and word-contained chapter×depth/page×depth/chapter×length/chapter×length×depth remain histogram-feasible, not established ciphers. Periods are not monotone: e.g. adjacent-left period40 and stream1 period47 fail despite smaller passing periods. All failures are already certified by at least one of the 28 screened ranks; joint checks add witnesses rather than additional exclusions in this run.

[Majorization SFT](../sims/lp2_arbitrary_pair_majorization_sft.cjs) · [word outputs](lp2-arbitrary-pair-majorization-words-output.json) (2f49b032) · [stream outputs](lp2-arbitrary-pair-majorization-stream-output.json) (c14fa528). Exact V8 execution in two separate runs after the initial all-geometry run timed out. No timeout treated as a negative.

Concrete certificates: for outside-in period29 the top-50 output pair multiplicities total at most 2085, versus native minimum 2389; preceding-first/last capacities are 2022/2083 at the same rank. For continuous phase0 period29, the top-64 capacity is 2690 versus native minimum3152; preceding-first/last capacities are 2664/2669. These strict inequalities independently decide those architectures without lexical scoring.
