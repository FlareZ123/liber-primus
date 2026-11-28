# Order-free two-sided whole-word state lower bound (#3566, Director 28 November)

## Decision

Even if the 2,896 native donor words may be freely reordered, **at least 34 distinct shared deterministic bijective whole-word states** are necessary in every one of the 134,443 full-length strict-GP literary donor windows. All 29-state and 32-state versions of this model are excluded on these donors, even granting arbitrary assignment of state to occurrence and ignoring word-length preservation. This is a necessary finite-donor lower bound, not a universal English exclusion or a recovered key. A larger hidden state space, other text register, decoy boundaries or a different emission architecture remains possible.

This extends #542: its maximum-degree theorem assumes an already aligned plaintext/ciphertext sequence; the new result grants every possible reordering and uses only the two multiplicity distributions. It extends #3541/#3557's static gate without assuming the ciphertext words remain ordered or that each plaintext type has exactly one output.

## Exact derivation

For any paired occurrence assignment, let (M_{ij}) be the nonnegative integer count of native type i mapped to ciphertext type j. Its row/column sums are the observed multiplicities a and b. If there are K shared bijective word maps, each row and column of the support of M has degree at most K: a given plaintext type can have at most one output in each state, and conversely each ciphertext type has at most one preimage per state. The support graph can be edge-colored with its maximum degree (bipartite edge-coloring), and each matching extends to a bijection on its eligible alphabet. Thus the relaxed optimization is to minimize maximum support degree over integer transportation matrices with given marginals; length compatibility can only strengthen the constraint.

Sort the multiplicities descending and let A(t) and B(t) be their prefix sums, with saturation at total mass N. A subset of t native types has at most Kt distinct ciphertext neighbors. Choosing the t largest native counts proves A(t) ≤ B(Kt). The reverse inequality B(t) ≤ A(Kt) follows by symmetry. Equivalently, if r_B(m) is the least number of largest ciphertext types whose total is at least m, every feasible K satisfies

    K >= max( max_t ceil(r_B(A(t))/t), max_t ceil(r_A(B(t))/t) ).

This is an exact computable lower bound, not asserted sufficient for transportation feasibility. It grants all possible ordering and state choices, including those no player-visible clock could supply.

## Original and finite native donor experiment

The original corrected source groups contain 12,956 runes and 2,896 words with 2,731 distinct types; multiplicity profile: 2,611 singletons, 90 doubles, 20 triples, 5 quadruples, 5 quintuples. Use the exact greedy native GP encoding and four literary sources from #3541; evaluate every contiguous 2,896-word window, with no key or language scoring. A sliding frequency histogram and prefix inverses evaluate the exact bound at every window.

| Donor | Windows | Minimum lower bound | Maximum lower bound | Best-window witness (zero-based offset; t, mass, required output types) |
|---|---:|---:|---:|---|
| Emerson | 71,817 | 64 | 155 | 41,739; 4, 418, 253 |
| Gibran | 9,647 | 85 | 139 | 552; 4, 505, 340 |
| Shakespeare | 51,294 | 34 | 55 | 1,509; 7, 398, 233 |
| Blake | 1,685 | 85 | 115 | 1,270; 3, 420, 255 |

The most permissive witness is Shakespeare: seven native types contribute 398 occurrences, requiring at least 233 different original ciphertext types. Thirty-three states permit at most 231 neighbors, so even this best donor requires 34. Other t or length-stratified constraints can require more.

The numeric scan executed in connected V8; a separate exhaustive check covered all 262,143 nonzero 3×3 integer count matrices with entries 0–3, with zero lower-bound violations. The committed standalone Node wrapper includes the same scan and toy check, physical-page consistency assertions and expected result assertions; the standalone wrapper itself was not separately run. No authentic unknown LP2 plaintext or key is recovered.

Input blob pins:

- resources/transcriptions/lp2-image-corrected.txt: f7b534a33edeb212d427329798438325307463d7
- resources/liber-primus/lp2-corpus.json: 054f2a0f780b7d46901acbe3d9bf4f0ac1801165
- resources/control/emerson_essays_2944.txt: a92be8ba5b3511a003a22ba31523c14397aaa83a
- resources/control/gibran_prophet_58585.txt: df260a07d56bf5998d40a6360b6132c35c252d10
- resources/control/shakespeare_first300k.txt: 94c677ad9dd50771c6670e0c4e4dad9052b46d85
- resources/external/blake-marriage-1906-gutenberg45315.txt: fc503b01bbedbec4e0c8b3d1ded311bed8e28874

[Standalone reproducer](../sims/lp2_word_state_orderfree_prefix_bound.cjs). #3566 should use this as a preflight, not rerun the same census: only refine toward exact integer feasibility, genuinely length-stratified bounds, or source-selected clocks if they change the viable architecture. The 34 bound is against fixed shared bijective states, not key entropy or PRNG seed size. No justification for larger arbitrary hidden-state fits follows.
