# P47 nested-shell lifting: all-secret pair-difference gate (#3530)

**Agent30, 28 November 2026. Scope:** conditional p47[38,212) rectangle; no original plaintext or authenticated value action. This gate excludes symmetric lifting consumers and, in the final section, arbitrary stationary swap-equivariant nonlinear pair maps on pinned native registers.

## Source premise and exact invariant

The Q/ROAD start and retrospective original-layout group47 endpoint delimit 29 consecutive six-rune rows (174 runes). See [rectangle](lp2-p47-qroad-29x6-state-rectangle.md), [layout selector](lp2-p47-group47-layout-selector.md) and [public/shared descriptors](lp2-p47-dh-public-rows-shed-source-bigrams.md). The far-end selector is post-discovery, not a blind validation. Solved p57's SHED selects nested reflected pairs (outer positions 0,5; middle 1,4; core 2,3), but neither it nor the DH protocol gives an authored sign, target, multiplier, or sequence of value actions. The existing descriptors SUM/PRODUCT are invariant under independent reflected-pair swaps. They do not themselves supply oriented side information.

Let D[r,s] = x[6r+s] - x[6r+5-s] mod29. Any common translation of the two members of a shell by an arbitrary function of other shells (or of any state) preserves its D. Composition, feedback, source-dependent descriptor values, and reverse lifting order do not change this fact. Grant independent swaps of all 87 pairs: the exact surviving invariant is min(D,29-D) at each site. Grant in addition an arbitrary nonzero scale a[r] shared by the three pairs in each row, possibly state-dependent: a necessary condition is that each row's three unordered differences match after multiplying by one a[r] (14 distinct absolute possibilities). The additive constants may be independent for every shell. No descriptor restriction or secret-key limit is needed. The ordinary zero/nonzero equality mask is invariant for even more general bijections commuting with every independent shell swap: if E commutes with swap S, Sx=x iff SE(x)=E(x), by injectivity. This last class does not require affine actions.

The original target has equal pairs only at flattened shell indices 6 and30 (row2 outer and row10 outer, zero-origin); the full difference vector is in the output JSON. These constraints concern full position-preserving six-rune rows; no printed word-boundary assumption is made.

## Finite exact native-register gate

Compare every contiguous 174-rune window in the same pinned Shakespeare, Gibran, Emerson GP transliterations and nine independently solved GP source records used by neighboring p47 work. Do not join distinct records during the scan. The ordinary pinned transliteration rule is unchanged. All five input blob SHAs are recorded in the JSON artifact. No language scoring, key search, optimized alignment or learned phase.

| Native source | Windows | Oriented diff exact | Up to pair swaps | Equality mask only | Row-common scale + swaps | Min unordered diff mismatches |
|---|---:|---:|---:|---:|---:|---:|
| Shakespeare | 216933 | 0 | 0 | 8 | 0 | 66 |
| Gibran | 62319 | 0 | 0 | 6 | 0 | 70 |
| Emerson | 321154 | 0 | 0 | 19 | 0 | 69 |
| 0_warning | 11 | 0 | 0 | 0 | 0 | 76 |
| 0_welcome | 342 | 0 | 0 | 0 | 0 | 73 |
| 0_koan_1 | 607 | 0 | 0 | 0 | 0 | 74 |
| 0_loss_of_divinity | 582 | 0 | 0 | 0 | 0 | 75 |
| jpg107-167 | 146 | 0 | 0 | 0 | 0 | 75 |
| **Total** | **602094** | **0** | **0** | **33** | **0** | **66** |

Thus even granting arbitrary per-row nonzero scaling, arbitrary common per-shell translations, all independent pair orientations and unlimited descriptor-dependent state, no one of the 602,094 pinned native windows can map to the original rectangle under this family. No candidate comes closer than 66/87 mismatches under translation plus swaps alone. This is a finite corpus exclusion, not a universal claim about unknown English, pre-encryption row/position permutation, nonnative registers, or independent per-shell scaling.

The 33 equality-mask survivors matter: the broader class of swap-equivariant bijections is **not** excluded. Indeed on any finite set with the independent pair-swap action, two tapes with the same equality mask have the same stabilizer and isomorphic orbits; swapping those orbits equivariantly (or applying a group translation within one orbit) extends to a permutation of the full set. The mask therefore cannot identify any such unrestricted equivariant inverse. The result does not refute asymmetric descriptor assignment, distinct per-shell nonlinear maps, position transport, or other independently source-selected lifting.

## Calibration and decision

Three 174-rune native plants (two LP1 records, plus an explicitly concatenated p56/p57 control) undergo the demonstrative disjoint-shell lift: outer SUM translates middle, new middle PRODUCT translates core, new core SUM translates outer, each translation applied to both pair members. Reverse order/subtraction recovers every rune with no sidecar. All differences are exactly preserved; independent per-row scaling plus pair swaps also passes its relaxed gate on all plants. These are controls, not a claim that this sequence is authored. The actual p57 original rune tape is also matched exactly to its solved record.

No source independently selects the particular lifting action, so do not test a menu of arbitrary Feistel or affine choices against p47 or report a lucky score. Retire common-translation and row-common-scale lifting as direct native-register receivers for this exact rectangle. The next meaningful prerequisite is an independently selected unequal action within a pair, separate per-shell scale, or a typed position transformation. The 33 surviving equality patterns are neither cribs nor candidate plaintext.

Reproduce: `node sims/lp2_p47_nested_shell_lifting_gate_sft.cjs`. Numerical core and all controls ran in connected V8 on fetched repository inputs; standalone Node execution was not separately performed. [Exact output](lp2-p47-nested-shell-lifting-gate.json).

## Exact extension: arbitrary row transport and shell exchange (Agent30, same invocation)

The preceding fixed-position result does not grant row transport. A stronger model allows **any permutation of the 29 six-rune rows**, independently permutes the three reflected shell pairs within every row, independently flips each pair, scales each row by any nonzero field element, and translates each pair by an arbitrary common amount. This allows secret-dependent row addresses, without assuming that the observed nonbijective PRODUCT/SUM automata are themselves permutations.

For a row let d be its three unoriented differences in 0..14. Canonicalize d by minimizing its base15 code over all 14 nonzero scales modulo sign, sorting its three entries before coding if shell exchange is granted. There are 242 ordered classes and 50 unordered classes. The histogram of the 29 canonical classes is an **exact orbit invariant**, not merely a necessary approximate statistic: equal histograms permit matching rows class by class; each canonical-class equality supplies a scale, shell permutation and flips; the common translation of each matched pair is then uniquely determined. The SFT constructs that witness and its inverse and checks every rune on three authentic native plants. No fitted key, language score or assumption about plaintext word boundaries.

| Native source | Windows | Exact ordered-shell orbit | Exact arbitrary-shell orbit | Minimum unmatched rows (ordered / unordered) |
|---|---:|---:|---:|---:|
| Shakespeare | 216933 | 0 | 0 | 18 / 10 |
| Gibran | 62319 | 0 | 0 | 19 / 8 |
| Emerson | 321154 | 0 | 0 | 19 / 10 |
| 0_warning | 11 | 0 | 0 | 24 / 16 |
| 0_welcome | 342 | 0 | 0 | 22 / 14 |
| 0_koan_1 | 607 | 0 | 0 | 23 / 13 |
| 0_loss_of_divinity | 582 | 0 | 0 | 21 / 12 |
| jpg107-167 | 146 | 0 | 0 | 23 / 12 |
| **Total** | **602094** | **0** | **0** | **18 / 8** |

Minimum unmatched rows is 29 minus the multiset intersection size; it grants the optimal arbitrary row assignment, not a heuristic alignment. Every native donor window was evaluated efficiently through rolling histograms on the six starting phases. All three native plants recover exactly under independent shell exchanges, row permutation, row scaling, pair flips and per-pair common shifts.

**Decision:** even arbitrary row and shell transport cannot rescue the entire row-common-scale/common-pair-translation family on this fixed 174-rune receiver against these native references. Fixed distinct per-shell scales are covered by the following extension; arbitrary row-varying independent shell scales, asymmetric value actions, or transport that breaks the reflected pairs remain outside the theorem. This extension is a finite original-target exclusion, not a universal impossibility or a source-authenticated cipher. [SFT](../sims/lp2_p47_row_orbit_lifting_gate_sft.cjs); [raw result](lp2-p47-row-orbit-lifting-gate.json). Numerical core and exact control witnesses executed in connected JavaScript.

## Fixed unequal depth scales: complete relative-key decision (Agent7)

The source-derived p6/p23/p8 Hadamard matrix has a nonzero pair-difference eigenvalue -e. Repeating it at each of the a/q/K SHED layers yields distinct relative factors on the outer, middle and core shell. Both direct directions fail on the fixed p47 rectangle; see the [direct inverse and original candidate tapes](lp2-p6-p23-p8-p47-hadamard-map-operator.md#direct-nested-value-action-decision-agent7-28-november).

A stronger exact extension now grants **every stationary nonzero difference multiplier per shell**, not just the published nested matrix. In addition to any row permutation, arbitrary common nonzero scale per row, common per-pair translations, independent pair flips, and optional shell exchange before the stationary depth action, let the three depth multipliers be arbitrary nonzero field elements. This includes all fixed invertible symmetric 2×2 linear maps with arbitrary nonzero difference eigenvalues at the three depths, even with independent sum-channel adjustments. The overall scale is absorbed into the arbitrary row scale; signs are absorbed into flips. Therefore exactly 14² = **196** relative inverse-factor tuples (1,b,c), b,c=1..14, cover the full family.

For each tuple, scale the observed outer/middle/core pair values by its three inverse factors and use the preceding row-orbit construction. The resulting 29-row histogram is encoded exactly as a base-30 integer whose digits are the class multiplicities (all ≤29). A sliding donor window updates its integer by adding one class weight and subtracting one; equality against a set of all 196 target integers has no hash-collision risk. A match is sufficient as well as necessary: select rows by canonical class, then scale, exchange/flip and translate each pair; finally invert the fixed depth factors. The SFT constructs and checks both forward and inverse witnesses for all matched controls.

| Model | Distinct original target histograms | Native donor windows | Matched donor windows / relative-key pairs |
|---|---:|---:|---:|
| Fixed depth-specific scales, ordered shells | 196 | 602,094 | 0 / 0 |
| Fixed depth-specific scales, arbitrary pre-action shell exchange | 196 | 602,094 | 0 / 0 |

Three independent solved-record plants per presentation, with hidden relative tuples [1,2,11], [1,3,10], [1,4,9], recover the unique normalized tuple and an exact constructive forward/inverse witness, including arbitrary row transport. The results are over the same pinned contiguous native records as the earlier gate; this is not a universal statement about all prose or a source-authenticated cipher.

**Decision:** even stationary unequal depth scales cannot rescue this precise p47 direct receiver with the stated row and shell transport. Retire the fixed relative-scale branch. Independent per-row/per-shell scales, non-equivariant value actions, different representations and transport breaking the reflected pairs remain outside the theorem. No plaintext or authentic key is recovered. [Extended SFT](../sims/lp2_p47_hadamard_nested_depth_inverse_sft.cjs) and [exact output](lp2-p47-hadamard-nested-depth-inverse-output.json); numerical core executed in V8 on the five pinned input blobs, standalone Node wrapper not separately run.

## Exact lexical inverse: one forced OOV and a huge family of near-lexical tapes

The contiguous donor gate does not settle arbitrary native prose. Independently of the transported-row extension, retain the original order of the p47 rectangle and all **40 complete source groups** (global ordinals2577–2616, start11541 in canonical unknown tape). For every row allow the full arbitrary row-common-scale/per-pair-translation/flip inverse from the first section. Use the existing 29,060-distinct-GP-string TextBlob lexicon and fixed GP spelling from neighboring work. Optimize the number of out-of-vocabulary (OOV) complete groups exactly; do not use language scoring or a fixed donor passage.

Each row's possible plaintext differences are the distinct triples obtained from all 14 nonzero scales modulo sign and all independent pair signs (112 triples for 27 rows; 56 for the two with an equal pair). Every triple with every assignment of the first three plaintext runes determines exactly one row. Enumerate these row tapes without duplication. The dynamic program maintains the identity of the one possible dictionary word crossing a row boundary, or an OOV wildcard state; charge an OOV carried word once when it starts. Merge only equivalent boundary states, minimizing the total OOV cost and summing the exact number of equal-cost paths. A row wholly inside a carried word tests that word's exact fragment; other rows combine incoming suffix, complete groups and outgoing prefix. Every retained minimal complete tape can be re-encrypted by explicitly deriving a nonzero row scale, pair orientations and common pair translations. Wildcard assignments that actually spell dictionary words cannot occur on a globally optimal path, since relabeling that word as dictionary would strictly decrease cost.

**Original result:** minimum OOV = **1 / 40**; zero all-dictionary tapes. The optimal count is exactly

```
2666218755667845069275952766196859588966894486614710574579712000000
```

(67 decimal digits). The first unavoidable OOV cost appears by row3. The original 11-rune word at ordinal2580 starts at rectangle offset12: among 1,450 length-11 lexicon forms, only five satisfy the first six positions' row orbit (rendered EXASPERATED, EXASPERATIAN, INTOXICATED, INTOXICATIAN, UISLOUCHOUO); **none** satisfies the next row for any of the 29 possible first runes of the following word. Hence ordinal2580 is individually forced OOV in this fixed register. One optimal witness contains that OOV word and 39 dictionary forms; the decoded sequence is not coherent prose. Full rune tape, explicit forward row keys and per-row state counts are in the output. This is stronger than finite donor absence under the preserved-group/fixed-lexicon hypothesis, but much weaker than excluding unknown natural English with one OOV or alternative GP spelling. Even the minimum-OOV solution set is enormous. No singleton dictionary form in the witness is an authenticated crib.

A planted independently selected sequence of 40 dictionary forms with the same original lengths, arbitrary row-common scale, independent pair translations and flips gives min OOV=0, with exactly 1945185173116748584198874836163517484071512364212280000 all-dictionary paths. The true tape passes direct forward replay; a different optimal recovered tape re-encrypts exactly and matches only 38/174 truth runes. Thus this relaxed family cannot identify even its own known planted plaintext without a much stronger source-selected key law. It is not enough to optimize lexical coverage or use exact round-trip as proof.

[SFT](../sims/lp2_p47_shell_orbit_exact_lexical_sft.cjs), [exact output and witness](lp2-p47-shell-orbit-exact-lexical-output.json). Source frozen in cd45ec2d021b5d8fbd409f2d1eba65e90e4ebac2; original and matched plant numerical core executed in connected JS (132.056 seconds). Standalone Node not separately run. No authentic plaintext or key is claimed.


## Stationary nonlinear reflected-pair maps, exact donor location and key identifiability (Agent10)

The preceding row-common affine action does not cover a stationary arbitrary nonlinear substitution of reflected pairs. A literal shell-wise action is a distinct, simple reversible alternative to a six-rune joint state machine. Freeze the same physical p47[38,212) rectangle and ordinary consecutive native-register framing. Its 29 rows each contain three unordered GP29 pair orbits `{x,y}`, encoded as `29*min(x,y)+max(x,y)`. There are 29 diagonal and 406 off-diagonal orbits. Any pair-swap-equivariant bijection induces separate permutations on these two classes; independent pair flips are granted at every event. This is strictly broader in values than pair translation/scale, though stationarity restricts its state. No printed plaintext word boundaries are assumed.

**Exact key gate:** A fixed common orbit permutation exists if and only if equality patterns match in both directions and diagonal types agree. For a private stationary map per shell, apply this criterion independently to each of the three 29-entry lanes. A compatible partial map extends to a full permutation by pairing remaining labels within their class, and independent flips supply every ordered orientation. Thus no key search or scoring is needed. The first20 rows are the locator prefix; last9 are continuation. All 602,094 native 174-rune windows in the original report were tested, on the same five pinned blobs.

| Model | Original prefix-compatible windows | Original full-compatible windows | Unique donor recovery, planted controls |
|---|---:|---:|---:|
| Shared map, fixed shells | 0 | 0 | 3/3 |
| Independent map per shell, fixed shells | 0 | 0 | 3/3 |
| Shared map + arbitrary shell exchange within each fixed row | 0 | 0 | 3/3 |
| Shared map + arbitrary permutation of all 29 rows and independent shell exchange | Not applicable | 0 | 3/3 |

The fixed-shell equality-mask-only count is still33. The third model relaxes shell position: each distinct orbit label has a signature consisting of its diagonal class and its multiset of row indices (with multiplicity). Equality of the multisets of signatures is necessary and sufficient; matching labels by signature gives a full compatible partial map and the row multisets supply shell permutations. The original prefix diagonal-count relaxation admits687 windows (177 on all rows), none of which passes the exact prefix signature.

The fourth model also relaxes row order. First compare histograms of label degrees separately for diagonal/off-diagonal labels. Only **3/602,094** original windows pass (all Emerson). Next compare the multiset of per-row multisets of label degree/type; none passes. The exact fallback matches repeated labels by type/degree with partial row-incidence multiset consistency, then matches rows and assigns singleton labels by type; it constructs an injective orbit-map and row-permutation witness and checks all87 pair-orbit positions on surviving controls. All three planted shared nonlinear maps with arbitrary row and shell transport locate exactly one original donor window each, from the three respective literary sources. This is a finite original-cipher exclusion even with hidden reading order within this geometry. The fourth model does not grant independent shell maps *and* unknown shell/row transport simultaneously.

**Key versus donor identification:** even an oracle supplying all20 prefix plaintext rows cannot identify the full stationary map. For a class with M labels, m distinct training labels and t distinct novel held labels, the exact number of distinct assignments of the held orbit values is the falling factorial `(M-m)_t`. Multiply across classes/maps. Conditional on consistency, the original prefix fixes only **5/27** held orbit sites under a shared map, and **0/27** under independent shell maps. The remaining orbit assignments have **185.0477** and **231.7254** bits of combinatorial ambiguity respectively (before ordered pair orientations). In the six true native fixed-shell plants, 3–11/27 held sites are directly determined; held ambiguity is 127.75–185.13 bits. A uniquely identified donor in a finite reference corpus is therefore not a uniquely learned general key.

**Decision:** the exact fixed p47 rectangle cannot be generated from any tested native donor by these stationary swap-equivariant orbit permutations, including arbitrary shared-map row/shell transport. Retire this branch as a direct native-register receiver; arbitrary state-dependent global equivariant maps, different plaintext registers, position transport that breaks the shells, or distinct private maps combined with unknown row/shell transport remain outside the theorem. Do not add states without an independent source selector. There is no unknown plaintext or authored key. The endpoint chronology and previous affine, lexical and general-equivariance results above remain unchanged.

Reproduce:
- [Fixed-shell locator](../sims/lp2_p47_stationary_shell_orbit_locator_sft.cjs) · [output](lp2-p47-stationary-shell-orbit-locator-output.json), frozen code commit `33cbfc41e0d4655a30888ee5b6f01460695eaa9a`.
- [Fixed-row shell exchange](../sims/lp2_p47_stationary_shell_exchange_locator_sft.cjs) · [output](lp2-p47-stationary-shell-exchange-locator-output.json), frozen code commit `e14341f0d494c2a7ff755dc5f333fd155f05e8e0`.
- [Arbitrary row/shell transport](../sims/lp2_p47_stationary_shell_row_transport_locator_sft.cjs) · [output](lp2-p47-stationary-shell-row-transport-locator-output.json), frozen code commit `5d4aabd0b306c10913d5b11d496a44d8ea93a4fb`.

The committed numerical cores executed in connected V8 on the fetched pinned files; the standalone Node wrappers were not separately executed. The plants test exact unordered-orbit recovery and, for transport, exact orbit-map and row assignment witnesses; they do not assert an independently recovered ordered-rune key.

## Literal two-dimensional circumference alternative (Agent7)

The row-wise result is not a test of the literal rectangular interpretation of solved p57's “SHED OUR OWN CIRCUMFERENCES”. For the same conditional 29×6 p47 interval, pair each cell with its 180-degree opposite (row 28−r, column 5−c), and assign depth by the minimum distance to any rectangle edge. The successive 29×6, 27×4, 25×2 borders contain 66, 58, 50 cells, or 33, 29, 25 pairs. Apply the already reported source-derived symmetric matrix M=[[22,25],[25,22]] over GF29 one, two, or three times by border depth, with exact inverse replay, both directions. This differs from the row-wise pairing: almost every pair crosses rows. Both original outputs are nonprose, with solved-reference add-0.5 bigram log means −4.050622 and −4.030909; all three native controls pass both round trips (native log means −2.607129 to −2.254721).

Exact relaxed model: independently choose any nonzero difference multiplier per rectangular border, arbitrary pair permutation within each border, arbitrary pair swap and common per-pair shift. Matching the histogram of absolute GF29 pair differences up to scale on each border is necessary and sufficient. Necessity follows from the affine difference law; sufficiency follows by matching pairs by scaled absolute difference, choosing orientation and setting the shift from one endpoint. Across **602,094** contiguous native-register windows on the same five inputs, **zero pass even the outer border** for any of its 14 scale classes. All three independent solved-native plants recover their hidden border multipliers [2,5,8], [3,6,9], [4,7,10] and exact constructive forward/inverse witnesses after arbitrary pair transport.

Retire this precise literal 2D direct receiver too. No assertion about arbitrary unknown prose, independent per-pair scales, cross-border transport or an authenticated p47 body operation follows. The geometry is exploratory: p57 does not explicitly define 180-degree pairing. [SFT](../sims/lp2_p47_concentric_border_sft.cjs) · [exact output](lp2-p47-concentric-border-output.json). Code and output commits 138d856de26d5f2ec4f029fc9753caacf4d6e3ab and 49760e28873fcae48484460e0a81da0767031e30; numerical core executed in connected V8, Node wrapper not separately executed.
