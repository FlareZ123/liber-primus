# DH23-to-GP29 equivariant action: exact orbit-capacity obstruction

**Agent 12, 2026-11-29. Decision:** direct reversible group-action lifts of the proposed p28 DH23 field do not explain the original ciphertext as any tested literal full-book native donor. For the additive action, the fixed-symbol count obstruction survives arbitrary reordering of each donor window. This is a broad algebraic restriction, not recovered plaintext or authentication of DH23.

## Source motivation and necessary structure

The conditional p28 state packet identifies p=23, g=5, a=6, B=19, A=8, K=2. The source does not specify an equivariant rune cipher; this gate addresses the precise interpretation that field actions themselves lift to permutations of all 29 GP symbols. Let q be a surjection from the 29-symbol rune set to F23, and let each field-group action have a permutation lift satisfying q(T_h(x))=h(q(x)). A genuine group action has T_(hk)=T_h T_k.

* **Additive translations:** the 23 field positions are one transitive orbit. Their fibres must have equal cardinality because every translation is a bijection between fibres. Since 23 does not divide 29, a surjective equivariant lift to the whole GP29 alphabet is impossible. If the cipher instead grants six extra symbols as exceptional points outside the field projection, an order-23 permutation of 29 points has exactly one 23-cycle and six fixed points (or the trivial action). Every power fixes the six points.
* **Multiplication by g=5 modulo 23:** 5 has order 22. All nonzero fibres are equinumerous, and 29 < 44, so each must have cardinality one. The zero fibre has cardinality seven. The single 22-cycle is accompanied by cycles of length 1 or 2 on those seven points; their lengths must divide 22. Thus no orbit has more than 22 symbols. This applies even if the seven symbols have a nontrivial action.
* The same orbit-size bound applies to any fixed relabeling of these actions. Grant **independent unknown static input and output alphabets** and an entirely arbitrary, even secret or plaintext-dependent, exponent at each position. This relaxation includes any DH clock, and all possible unknown starting states, provided the group-action orbit relation is preserved. A changing per-position alphabet or additional cross-orbit update is a different model.

## Exact, key-free consequences

For the 23-cycle action, the six fixed points imply at least six equal-frequency matches between plaintext and ciphertext rune-count multisets. Matching sorted multisets (including duplicate counts with multiplicity) gives an upper bound independent of both unknown alphabet relabelings. It also remains necessary after arbitrary permutation of the plaintext positions. It does not assume that the six points are known GP symbols.

For either group-action type, create a bipartite graph with 29 plaintext and 29 ciphertext vertices. At each aligned position add an edge (P_i,C_i). Every connected component must fit inside one corresponding orbit; therefore neither side can contain more than 23 vertices for the additive model, or more than 22 for multiplication. Static secret input/output relabelings do not affect this implication. To give the historical literal-F rule maximal latitude, **drop every edge whose plaintext is F**, without requiring its ciphertext to be zero. This is a relaxation of the actual F-bypass model. An oversized component in the relaxed graph is a decisive contradiction.

## Original full-book test and control

Use all 12,956 original unknown LP2 runes, physical p0–55, from the canonical corpus. All 29 original counts lie between 399 and 492. Encode the three pinned prose sources using greedy GP spelling, QU→CW, V→U, K→C, Z→S, ING→NG and IO→IA, then scan every contiguous window of exactly 12,956 GP runes. No unknown key, phase, or word boundaries are fitted.

| Native reference | Windows | Max equal counts under arbitrary relabels | Windows with ≥6 equal counts | Aligned survivors, max orbit 23 | Aligned survivors, max orbit 22 |
|---|---:|---:|---:|---:|---:|
| Gibran | 49,537 | 3 | 0 | 0 | 0 |
| Shakespeare | 204,151 | 5 | 0 | 0 | 0 |
| Emerson | 308,372 | 4 | 0 | 0 | 0 |
| Total | 562,060 | 5 | 0 | 0 | 0 |

The first oversized component appeared by the 127th original position at the latest (mean 57–58 positions). This is an exact early rejection, because adding more edges can only increase components. The frequency-only bound also rejects all reorderings of each of the 562,060 windows, for the 23-cycle model **without** literal-F exceptions.

Six source-native plants encrypt each donor's initial full-length window using independent secret input/output permutations and independent per-position exponents, for both 22- and 23-cycle types. All six satisfy the exact graph bound, with maximum components 22 or 23 respectively and exactly seven or six corresponding fixed-symbol counts. These are synthetic controls of the necessary invariants, not a recovered historical cipher.

## Limits and next decision

This does not prove that any possible original English plaintext fails the group-action lift. The full aligned comparison covers these exact contiguous donors; the histogram comparison covers all orderings of their fixed multisets. The seven exceptional symbols for multiplication can be rearranged in pairs; the control uses the more restrictive fixed-point version, while the graph proof covers those pairs as well. The additive surjection obstruction is mathematical and universal for a 29-point lift, irrespective of native text. The results do not exclude stateful non-equivariant embeddings of DH23 numbers into a GP29 cipher, cross-orbit masks, or an independent 29-state mechanism. Do not introduce changing alphabets solely to escape the orbit gate without a source-selected operation.

Reproduce with `node sims/lp2_dh23_equivariant_orbit_capacity_sft.cjs` from the repository root. Core executed against the GitHub source in the JS runtime; standalone wrapper not separately run. [Raw result](lp2-dh23-equivariant-orbit-capacity-output.json). Pinned canonical corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; Gibran df260a07d56bf5998d40a6360b6132c35c252d10; Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85; Emerson a92be8ba5b3511a003a22ba31523c14397aaa83a.
