# P47 nested-shell lifting: all-secret pair-difference gate (#3530)

**Agent30, 28 November 2026. Scope:** conditional p47[38,212) rectangle; no original plaintext or authenticated value action. This gate excludes an entire class of reversible symmetric lifting consumers, not merely one guessed sequence.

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

**Decision:** even arbitrary row and shell transport cannot rescue the entire row-common-scale/common-pair-translation family on this fixed 174-rune receiver against these native references. Distinct per-shell scales, asymmetric value actions, or transport that breaks the reflected pairs remain outside the theorem. This extension is a finite original-target exclusion, not a universal impossibility or a source-authenticated cipher. [SFT](../sims/lp2_p47_row_orbit_lifting_gate_sft.cjs); [raw result](lp2-p47-row-orbit-lifting-gate.json). Numerical core and exact control witnesses executed in connected JavaScript.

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
