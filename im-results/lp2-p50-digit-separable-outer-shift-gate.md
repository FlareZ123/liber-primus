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

**Research decision:** retire the source-token digit-separable second shift as an explanation of the repeat leakage. A nonseparable source-fixed outer shift, or a typed event/erasure sidecar, requires independently selected evidence. No original plaintext is recovered by this gate.
