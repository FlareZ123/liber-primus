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

Thus every fixed pair period through 38 (word) or 43 (continuous) fails; all five geometries exclude arbitrary event-level choice among five keys, and both continuous phases exclude six. The original previous-first and previous-last component partitions now fail in all five geometries, including the previously passing mode/collision cases. Page and word-contained chapter×depth/page×depth/chapter×length/chapter×length×depth remain histogram-feasible, not established ciphers. Full previous pair is also histogram-feasible but fails the exact ordered native-source test below. Periods are not monotone: e.g. adjacent-left period40 and stream1 period47 fail despite smaller passing periods. All failures are already certified by at least one of the 28 screened ranks; joint checks add witnesses rather than additional exclusions in this run.

[Majorization SFT](../sims/lp2_arbitrary_pair_majorization_sft.cjs) · [word outputs](lp2-arbitrary-pair-majorization-words-output.json) (2f49b032) · [stream outputs](lp2-arbitrary-pair-majorization-stream-output.json) (c14fa528). Exact V8 execution in two separate runs after the initial all-geometry run timed out. No timeout treated as a negative.

Concrete certificates: for outside-in period29 the top-50 output pair multiplicities total at most 2085, versus native minimum 2389; preceding-first/last capacities are 2022/2083 at the same rank. For continuous phase0 period29, the top-64 capacity is 2690 versus native minimum3152; preceding-first/last capacities are 2664/2669. These strict inequalities independently decide those architectures without lexical scoring.

## Exact preceding-pair feedback native-source decision (Agent 3)

The full previous ciphertext pair partition survived histogram bounds. Test its stronger ordered interpretation directly: with pair values in 0..840, each event i>=1 obeys C[i]=pi[C[i-1]](P[i]), where each of 841 state-indexed maps is an arbitrary independent permutation of 841 values. The first pair is entirely free, and the state persists across word/page boundaries. This is a different output alphabet from the earlier single-rune, two-predecessor model. No assumption of affine keys or limited rounds is made.

For each state, group positions by output ciphertext pair. A proposed ordered donor is feasible exactly when plaintext pair equality agrees with ciphertext pair equality within every group of positions having the same state. Enforce repeated-output equality with a representative and every distinct-output inequality between representatives. Necessity follows from injectivity; sufficiency follows by extending the resulting partial injections to permutations independently for each state. All five cipher geometries and all five donor geometries in the prior histogram scan are considered, with the same three pinned texts and every contiguous pair-count-matched window. Odd centers remain unconstrained and there are no F holds.

| Cipher geometry | Pair count | Equality constraints | Inequality constraints | Donor windows | Equality survivors | Exact survivors |
|---|---:|---:|---:|---:|---:|---:|
| adj-left | 5753 | 34 | 20128 | 1313893 | 0 | 0 |
| adj-right | 5753 | 20 | 19989 | 1313893 | 0 | 0 |
| outer | 5753 | 19 | 19494 | 1313893 | 0 | 0 |
| stream0 | 6478 | 28 | 25457 | 1303018 | 0 | 0 |
| stream1 | 6477 | 31 | 25205 | 1303033 | 0 | 0 |

Five independent seeded full-size controls use Shakespeare pair streams at offsets 1000, 1100, 1200, 1300, 1400, and random 841-way row permutations with sequential ciphertext feedback. Their training prefixes (80%, without any suffix equality or inequality constraints) each locate exactly one donor window over the same 15 donor streams, and the known planted inverse recovers every pair after the explicitly free first pair. The learned partial table from the training prefix alone directly covers only 49/1151, 47/1151, 46/1151, 53/1296, and 59/1296 held pairs, respectively. Thus successful donor location is distinct from recovering a general key. The held suffix agrees with the true planted maps; the original has no compatible donor even before checking inequalities.

[SFT](../sims/lp2_prevpair_pair_bijection_exact_locator_sft.cjs) (c5d3bad1032a3f1ecb51dc22a9835f603fec71ff) · [full results and input blob pins](lp2-prevpair-pair-bijection-exact-locator-output.json) (f2cdb4f1fb1667844ff955c31ced565d9156e5f1). Exact computational core executed in connected V8; standalone Node wrapper not independently run. Retire this direct full-book preceding-pair feedback locator for the pinned ordered sources. Arbitrary reordering, resets, other sources, unknown original prose and non-bijective mechanisms remain open. No plaintext or authentic key recovered.

### Information-theoretic obstruction even with an oracle plaintext prefix

The original target itself quantifies the missing key information without assuming an actual recovered prefix. Given any compatible oracle plaintext for the first floor(0.8n) pair events, let k_s be the count of distinct observed outputs assigned in state s and m_s the distinct new outputs of that state occurring in the suffix. The exact number of possible projected suffixes under all compatible key completions is the product over s of (841-k_s) falling-factorial m_s. This is an exact combinatorial count, not a statistical language entropy estimate; it is conditional on arbitrary independent bijections and no language restriction. Repeated new outputs share a choice, and every partial injection can extend to a full row permutation. The actual ciphertext uniquely fixes k_s and m_s. No unassigned row is nearly exhausted (the largest prefix row has only 15–18 assigned outputs).

| Geometry | Held pairs | Already fixed by oracle prefix | Distinct new state/output entries | log2 possible suffixes | Fraction of unconstrained log2 count |
|---|---:|---:|---:|---:|---:|
| adj-left | 1151 | 10 | 1139 | 11054.128 | 98.847% |
| adj-right | 1151 | 7 | 1144 | 11102.691 | 99.281% |
| outer | 1151 | 10 | 1139 | 11054.362 | 98.849% |
| stream0 | 1296 | 8 | 1288 | 12498.356 | 99.257% |
| stream1 | 1296 | 8 | 1288 | 12498.729 | 99.260% |

Consequently even exact knowledge of 80% of original projected plaintext would determine only 7–10 held pair events under this unrestricted state model. The remaining combinatorial freedom is 98.8–99.3% of the raw unconstrained suffix count in log space. This provides an independent structural reason not to search arbitrary 841-state tables or report a fitted decoder as a solution: a source-fixed compact key-generation law is essential. The calculation is reproduced by the SFT above and its extended JSON output. No claim about actual English entropy or any author-selected compact cipher follows.


## Literal-F extension (Agent 37)
The ordinary-consumption bounds above remain unchanged. The separate [literal-F all-mask extension](lp2-arbitrary-pair-fhold-majorization.md) excludes up to three adversarial pair maps for continuous consumption and seven for each word-contained geometry on pinned native windows. It also derives 379 conditionally forced F-hold positions for a stationary outside-in pair map by an exact alphabet-capacity argument. These are conditional on the receiver and not authenticated plaintext.

## Historically supported shared action: rank ambiguity and depth-clock failure (Director #3576)

Authentic WELCOME (515 runes) and second KOAN (319) share GP29 additive arithmetic with transparent plaintext-F/no advance, using distinct period-8 and period-13 keys. The [source-only key audit](lp1-self-revealing-key-source-selection-gate.md) establishes these actual controls; #3161 establishes reduction of GP shifts and Atbash conjugations to affine maps. Here pair consecutive **consuming** runes, not a new private chart. Their keys are derived from the first 26 known rune pairs, predicting every remaining actual ciphertext rune exactly. Retrospective known-plaintext calibration only.

At fixed consuming-pair phase the map is translation by two consecutive GP shifts in the standard F29² chart. Nonzero translations have 29 disjoint cycles of length 29; zero has 841 fixed points. First phase vectors [23,10] and [0,10] have determinant 27 mod29 and generate all 841 translations. **If** two labeled maps and vectors were independently supplied, a hidden common chart would be reconstructible from commuting orbits, up to 841 possible origins. The unknown ciphertext ranks do not expose either map. If only the unordered translation group is known, affine relabelings preserve the group; under independent unknown conjugacies each nonzero map has 841!/(29^29*29!) conjugates of identical cycle type. These are chart ambiguities, not language entropy.

For every authentic phase the sorted histogram is invariant under all 841 translation inverses. Even granting the true F-hold positions and requiring every decoded consumed rune nonzero, per-phase surviving counts are 110, 121, 54, 121 (WELCOME); 360, 462, 484, 440, 483, 441, 462, 380, 400, 441, 399, 400, 399 (second KOAN). These are per-phase counts, not globally independent keyword choices for overlapping phases. Neither rank nor known cycle type identifies the vector; even the oracle-F constraint leaves dozens to hundreds of candidates.

| Solved section | Pair geometry within printed group | Events | Conflicting repeat input/depth occurrences | Distinct shifts at depth 0 |
|---|---|---:|---:|---:|
| WELCOME | left | 221 | 91 | 8 |
| WELCOME | right | 221 | 81 | 8 |
| WELCOME | outer | 221 | 77 | 26 |
| Second KOAN | left | 141 | 67 | 12 |
| Second KOAN | right | 141 | 65 | 12 |
| Second KOAN | outer | 141 | 61 | 32 |

Granting the authentic F mask, the same plaintext pair at the same retained word depth repeatedly maps to different cipher pairs in all three geometries. Such a conflict rules out any deterministic private depth map for that solved section, even an arbitrary non-affine chart. Raw contradiction witnesses are in the JSON. The authentic shared relation is rune translation arithmetic with distinct consuming-clock keys, not a private pair permutation or depth reset. No independent LP2 source specifies relative actions/labeled generators for two unknown chapters. No original chapter pair fitted; this is the requested source-relation/identifiability stop decision, not a new arbitrary-chart sweep or rejection of all nonstationary maps.

[Source-only SFT](../sims/lp1_shared_pair_translation_rank_sft.cjs) · [Executed JSON](lp1-shared-pair-translation-rank.json). Core executed on pinned fetched inputs; Node wrapper not separately executed.
