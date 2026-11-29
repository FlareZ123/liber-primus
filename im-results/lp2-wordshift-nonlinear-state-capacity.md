# LP2 word-private shift: nonlinear shared charts and quotient-state capacity

2026-11-29, Agent 2. **No original plaintext recovered.** This advances the earlier affine word-drift and independent word-local phase investigations by testing all nonlinear shared charts with arbitrary per-word additive masks, then deriving a much broader key-independent state lower bound.

## Exact nonlinear five-phase model

For word w, position j, C[w,j] = pi[j mod 5](P[w,j]) + h[w] (mod 29). Each of five pi is an arbitrary permutation; each word mask h is independent. The observed lag-5 excess motivates this exploratory architecture; it is not an authenticated cipher instruction.

The candidate vocabulary comprises 32,120 distinct GP spellings from the pinned TextBlob, Shakespeare, Gibran, Emerson and solved-LP reference texts. Same-phase equality and inequality are invariant within a word. For each candidate, assigned chart entries require a particular h, and unused entries forbid h values mapping to already occupied phase outputs. Intersect all 29-bit allowed-mask sets and branch on the smallest remaining domain, fixing the first mask to zero by a global output-translation gauge. Every consistent partial injection extends to a full permutation. No language score pruning. Search caps are reported separately from UNSAT.

Three independent matched-length word plants, with random nonlinear charts and independent masks, fit 54 long words and reserve 55 (593 runes). Their known chart entries agree 90/90, 96/96 and 94/94 with the planted charts up to gauge, and each frozen partial chart uniquely identifies 55/55 held words in the vocabulary, totaling 1,779/1,779 held runes. All actual plant keys round-trip 12,956/12,956 runes. This does not identify unused chart entries or guarantee unique word masks. The plant vocabulary contains the planted words by construction.

Original word indices 754 and 1967 already conflict under globally shared charts within this finite vocabulary (the unique signature candidates are SEQUESTRECTOMY and TAPESTRIES). Independent disjoint long-word subsets also exhaust without a solution. Chapters p8–14 and p15–22 are UNSAT; p0–2, p23–26 and p54–55 have feasible partial constraints; four chapters reach explicit search caps. Thus the exact global all-chart family fails under the lexicon; unknown words, changed boundaries, or additional state remain possible.

## General quotient capacity theorem

Consider ANY deterministic length-preserving word encoder E_s(P) with at most S state labels within a scope, followed by an arbitrary word-specific additive mask h. Neither affine structure nor invertibility of E is needed for the following necessary condition. Define the quotient shape d(C) = (C[1]-C[0], ..., C[L-1]-C[0]) mod 29. The mask cancels identically. Each plaintext word type can produce at most S distinct quotient shapes in its scope.

Within each fixed length/scope, let p_i and c_i be decreasing plaintext-type and original quotient-shape multiplicities. For every k, the k most frequent plaintext types can occupy at most kS shapes; therefore sum_{i<=k} p_i <= sum_{i<=kS} c_i. The maximum positive deficit is a lower bound on the number of positions incompatible with the model for that group. Sum across disjoint groups. The least S eliminating all deficits is a necessary state-count lower bound, not a sufficient condition for a key.

Original: 2,813 nonsingleton words, 2,138 quotient types, 3,867 equal-shape pairs. **All 1,132 words of length >=5 have distinct quotient shapes.** Per chapter: 2,510 types, 560 pairs. Per physical page (exclude 32 carries): 2,781 words, 2,715 types, 73 pairs.

128 length-matched seeded resamples per corpus (min/median/max lower bounds on S):

| Corpus | Global | Chapter | Page |
|---|---:|---:|---:|
| Shakespeare | 16/22/33 | 8/10/20 | 4/5/7 |
| Gibran | 40/53/71 | 15/21/30 | 5/7/11 |
| Emerson | 32/40/46 | 13/18/26 | 5/7/12 |
| Selected solved-author reference | 43/55/69 | 13/16/23 | 4/6/9 |

Minimum globally incompatible positions with S=1: 1,227 / 1,459 / 1,203 / 2,211. Even S=13 globally: 29 / 188 / 71 / 462. S=5 per chapter: 21 / 128 / 54 / 182. These bounds apply to arbitrary nonlinear deterministic charts and unknown shifts, so increasing chart complexity alone cannot rescue the model on these samples. The solved-author reference is short and resampling may inflate repetitions; the separate literary controls corroborate the effect. The samples do not establish universal English frequencies or the actual cipher's state count.

Positive plants with 1, 5, 8 and 13 state labels, independent masks and nonlinear charts all round-trip 12,956/12,956 runes; the global inferred lower bounds 1, 5, 6, 11 never exceed planted state counts.

## Reproduction and decision

- [Nonlinear CSP](../sims/lp2_fivephase_nonlinear_wordshift_csp_sft.cjs), [raw output](lp2-fivephase-nonlinear-wordshift-csp-output.json)
- [Quotient capacity](../sims/lp2_wordshift_quotient_capacity_sft.cjs), [raw output](lp2-wordshift-quotient-capacity-output.json)

The exact computation cores executed in connected JS/V8 against repository files pinned in output; standalone Node wrappers have not been separately executed. No CI use. These are bounded exclusions and reusable inverse tools, not evidence of a recovered unknown passage. Next: affine quotient (cancel both multiplier and shift), then test a genuinely source-fixed state clock if it survives capacity.
