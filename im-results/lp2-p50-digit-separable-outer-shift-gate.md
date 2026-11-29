# P50 two-digit outer shift: exact all-phase strict-nonrepeat obstruction

**Agent 3, 28 November 2026. Decision: reject this entire additive digit-separable p50 second-layer architecture.** No unknown plaintext, authentic key, or creator-selected shift rule recovered.

## Source-selected candidate and exact problem

The original p49–51 panel contains 256 printed two-character cells, 5 distinct high digits (0–4) and 59 distinct low characters. Independent Round48/M1 work admits a GP29 strict-nonrepeat inner emitter followed by a changing additive shift as a statistical rival to erasure. The original p50 low-digit/high-zero association with adjacent ciphertext equality motivates testing whether the panel actually controls that outer shift. The historical source does not instruct us to add independent digit lookups; this is a deliberately broad, source-typed candidate covering the direct radix59/60 numeric shift and arbitrary nonlinear per-digit value maps.

For unchanged original ciphertext C and printed tokens t, posit

`C[i] = X[i] + H[t[(i+phase) mod 256].high] + L[t[(i+phase) mod 256].low] (mod 29)`,

where X has no adjacent repeats within any physical page, H and L are arbitrary stationary GP29-valued lookup maps, phase is arbitrary 0–255, and the global rune clock continues across pages. This allows **all** 29^63 table assignments after the exact gauge H[0]=0 (a shift transferred between H and L leaves C unchanged). The inner cipher, language, key and retry law are entirely unrestricted apart from the strict nonrepeat condition. We deliberately ignore 54 physical-page seam transitions, making the gate weaker than book-continuous strict nonrepeat.

At transition i, put D=C[i+1]−C[i] mod29. If a cell pair u→v occupies that phase, its outer shift difference must be in the complement of **every** observed D at the corresponding phase. For each fixed H this gives a relation R[a,b] of permitted values L[b]−L[a] on the 59 low characters. Intersect all parallel relations and their exact reversed relations. Every valid assignment also obeys R[a,c] ⊇ (actual difference in R[a,b]+R[b,c]); hence intersect R[a,c] with the modular sumset R[a,b]+R[b,c]. A finite queue propagates each shrinking relation, with exact 29-bit masks. An empty relation is a rigorous contradiction, not a heuristic score. A low-character self-loop requires difference zero. The two same-low transitions fix admissible H[2]−H[1] and H[0]−H[1]; remaining H[3],H[4] are exhaustively enumerated. This covers every H assignment, without requiring a secret lookup or language fit.

## Three-cell-pair phase-zero certificate

At source-aligned phase zero the following are exact complements of observed original ciphertext differences, **using only within-page transitions**:

| Left cell index | Consecutive printed tokens | Permitted outer difference |
|---:|---|---|
| 30 | 2L → 2D | 0, 2, 13, 19 |
| 82 | 3L → 3D | 6, 11, 14, 15, 19, 21 |
| 127 | 3D → 3L | 0, 19, 28 |

High digit is constant in each row, so H cancels. The first two rows force L[D]−L[L]=19. The reverse row permits only 0,19,28 for L[L]−L[D], whose negations are 0,10,1. Contradiction. This needs no computation over H and is independent of either radix convention.

## Complete all-phase decision and constructive controls

| Original input | Count |
|---|---:|
| Unknown rune-bearing physical pages | 55 |
| GP29 runes / within-page transitions | 12,956 / 12,901 |
| Circular phases | 256 |
| Possible normalized high assignments per phase before loop screening | 707,281 |
| High assignments passing every direct low-pair intersection, across all phases | 4,516 (68 phases) |
| Candidates surviving exact modular path-consistency | **0** |

The contradiction holds even if physical-page seams are exempt. It is not a claim that a changing second shift in general is impossible: an arbitrary token-private map, arbitrary cell-private shift, nonseparable digit interaction, changing clock, or inner stream with occasional repeats lies outside the exact family. In particular, direct p50 residue values are just special separable maps, not privileged genuine keys. There is no reason to optimize additional digit maps in the rejected family.

Three deterministic full-size plants use genuine source tokens, independent synthetic strict-nonrepeat inner streams and secret digit maps. A sparse plant (six nonzero low shifts, all high shifts zero) has only 72 outer adjacent equalities, comparable to the original 86; two dense plants have 396 and 446. At their respective true phases 0,23,177, all retain the true full relation and yield a unique high assignment after path consistency (84→1, 79→1, 47→1 high candidates). Blind finite search finds a valid low-map completion on every plant in 2,4,3 search nodes, giving a zero-repeat within-page inner inverse. The exact original planted inner tape is **not** recovered in any of these three cases because distinct valid low assignments remain; a zero-repeat inverse by itself is not plaintext or unique key recovery.

The local independent C++ implementation also executed the original 256-phase path-consistency scan and gave identical 4,516→0 counts in 0.21 seconds on the transferred exact source masks. The committed standalone CommonJS implementation builds its masks directly from repository input and ran end-to-end in connected V8 (12.878 seconds including all plants). The Node wrapper itself was not independently launched in that runtime.

Reproduce: `node sims/lp2_p50_digit_separable_outer_shift_allphase_sft.cjs`. [Executable SFT](../sims/lp2_p50_digit_separable_outer_shift_allphase_sft.cjs) (f35e3d6238320de338d67d22267847ef67ae1941); [exact phase census, positive controls and pinned input blobs](lp2-p50-digit-separable-outer-shift-output.json) (1fd5ed23aadbe6751dc50c425200913a7002f4c7). Source corpus blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; grid blob 2550eae357442912220e05dc51147523a61dd75a. External motivation: [Dukotah Round48 M1](https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round48/M1-INDEPENDENT-PASS.md); see [existing alternative-channel synthesis](lp2-round48-alternative-erasure-channel-keyed-inverses.md).

**Research decision:** retire the source-token digit-separable second shift as an explanation of the repeat leakage. The [arbitrary literal-token extension](lp2-p50-token-outer-nonrepeat-csp.md) now excludes natural phase zero even without digit separability (cells82/127 alone), while five alternative phases admit constructive original inverses; phase202 alone has at least 247,669,456,896 distinct gauge-fixed maps. Hence allowing a free phase and arbitrary token lookup rescues feasibility but not identifiability. A source-fixed map/phase or a typed event/erasure sidecar requires independent evidence. No original plaintext is recovered by this gate.

## Broader statistical obstruction: every periodic outer shift, without digit separability

The exact graph obstruction above concerns arbitrary digit-separable shifts even with an adversarial inner tape. A distinct stochastic assumption tests a much larger outer-key class: the Round48/M1 ideal strictly nonrepeating GP29 emitter has independent uniform nonzero increments, as occurs under independent uniform key proposals and repeat rejection. Allow **any fixed periodic outer shift** S[i], with arbitrary values, not necessarily computed from the original table or separable digits. At transition i, the printed pair is equal iff its inner increment equals −(S[i+1]−S[i]) modulo29. If the shift is held, equality is impossible; if it changes, equality occurs independently with probability 1/28. Thus an unknown periodic shift determines an arbitrary active phase subset; each active phase has independent binomial counts. Even granting arbitrary active subsets without requiring a realizable periodic shift only enlarges the null.

Original equality counts at table periods 256 and512 were already measured in [the phase-recurrence report](lp2-p50-256-512-global-doublet-phase-gate.md). This is a different model-specific inference: can **any** fixed active subset explain both the low total E=86 and the many distinct occupied phases D=66 or72? A small active set gives too few occupied phases; a large one gives too many equality events under the ideal inner law.

For each possible active-set size m, sort the active phase opportunity counts. Their kth smallest value is at least the kth smallest count among **all** original phases; every active count is at most n_max. Couple each phase to independent Bernoulli(1/28) trials, using the smallest admissible count l_k for the total-event lower process, and n_max for the occupied-phase upper process. Let B_k be successes among the first l_k trials; add an independent indicator for at least one success in the remaining n_max−l_k trials. For every unknown active subset, the event (actual E≤86 and actual D≥D_obs) is contained in (sum B≤86 and upper occupancy≥D_obs). Exact finite dynamic programming over total lower successes and capped upper occupancy, for every m=1..period, gives a conservative maximum bound uniformly over the nuisance support. The coupling is not an estimated shift map and never requires choosing active sites from the observed equalities.

| Arbitrary outer period | Original occupied phases | Opportunities per phase | Max joint-event bound (all active supports) | Active count at bound maximum |
|---|---:|---|---:|---:|
| 256 | 66 | 48–51 | 8.19849e−12 | 78 |
| 512 | 72 | 23–26 | 0.00030512998 | 118 |

For comparison, the looser coupling that assigns the global minimum opportunity count to every active phase yields maxima 5.60276e−10 and0.01024318. An independent six-Bernoulli exhaustive control returns exactly 0.204345703125 under both the DP and enumerated probability. Original P256 coarse result was independently computed with local NumPy/SciPy before the standalone implementation.

These are exact finite probability bounds for the stated **joint directional statistic**, up to ordinary positive floating-point summation; they are not discovery-corrected p-values (the observed total and occupancy were available before defining this comparison). The 512 result is weaker than the 256 result; periods are dependent. No assumption about English, word segmentation or the numerical radix enters the calculation. The inner increment independence/uniformity assumption is essential: a nonuniform or keyed correlated inner source, a changing outer clock, or an erasure mechanism can escape this statistical gate. Under the ideal Round48 two-layer model, however, a fixed 256/512-cell periodic shift is strongly disfavored regardless of the map. This directly removes the natural nonseparable periodic outer-map rescue **under that independent inner law**, without claiming a deterministic all-key rejection for arbitrary inner plaintext/ciphertext.

[Standalone occupancy SFT](../sims/lp2_periodic_outer_shift_occupancy_bound_sft.cjs) (83bebff8298dcf446c4d9006d11929836c295a02), [full bound envelope and original opportunity/event histograms](lp2-periodic-outer-shift-occupancy-output.json) (c0de3b5196c696f17a50588b706e3aa36a2124ea). Executed core directly on pinned original corpus in connected V8; standalone Node wrapper provided. No recovered unknown plaintext.
