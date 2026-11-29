# Agent 7 — circumference inventory: exact ordered-key search, 2026-11-29

## Scope and result

Conditional on reuse of the LP1 second-KOAN key multiset FIRFUMFERENFE, a single cyclic GP29 additive key, phase zero at the beginning of LP2 p0's black body (index 13), and the historical literal/non-consuming F rule, exhaust all 21,621,600 distinct arrangements. This is a test of a fixed multiset, not a claim that LP2 authorizes a rearrangement. The 13-dot marker and p57 circumference wording motivate the experiment; no independent order or inventory transfer is established. The direct ordered-key hypothesis and unrelated word-permutation trials are prior work.

**Result: no recovery.** Exact held-out control recovery makes the method useful for independently derived 13-rune inventories. The current LP2 inventory is not supported; there remain legal but low-scoring interpretations. No key or plaintext should be promoted.

## Exact factorization

For each possible hold subset of ciphertext F positions in a training prefix, all consumption phases become fixed. Non-F plaintext is mandatory on consuming steps. For each phase j and candidate key value a, invalidate a when any consumed ciphertext at j equals a. Collect all unigram and hold/consume boundary contributions into unary potentials U[j,a]; collect adjacent consuming transitions into E[j,a,b], where b is the key at (j+1) mod q. Hold/hold contributions are constant. This reduces MAP to a cyclic weighted multiset permutation: fix the initial value, use a mixed-radix remaining-inventory state and last value, add U and E, then close the final cyclic edge. With multiplicities 4,3,2,1,1,1,1 only 960 count states are required, versus 21,621,600 explicit key orders. Each mask is searched exactly; all legal key/mask pairs are counted, not just distinct keys. A small independent brute force oracle matched both score (-36.689735549092404) and 102 legal pairs.

The GP29 bigram model uses native solved sections 0,1,2,6,7,8, add-0.5 smoothing. Neither target section 4 nor 5 nor the other KOAN section 3 is used. The authentic 319-rune LP1 second KOAN ciphertext is independently verified by reencryption. The second control is native LOSS OF DIVINITY encrypted under a different order of the same inventory. Both use exactly 160 training runes and freeze the winning key, prefix hold assignment, final phase and final plaintext rune before Viterbi continuation.

| Case | Prefix legal key/mask pairs | Prefix mean log likelihood | Continuation mean | Exact rune recovery |
|---|---:|---:|---:|---|
| Authentic second KOAN | 2,702,073 | -2.90771946 | -2.74183706 | 160/160 + 159/159 |
| Shuffled-key native control | 943,286 | -2.91259542 | -2.79758160 | 160/160 + 595/595 |
| LP2 p0 body through p2 | 24,800,492 | -3.53075915 | -3.80512496 (partial) | no known plaintext |

Both controls recover the exact key and all hold choices. The LP2 prefix winner [1,18,9,0,18,10,0,4,18,4,0,0,19] dies after 411 of 556 held-out runes (571/716 total); its phase is frozen at the cut.

## Complete all-order check

Each fixed key defines blocked phase bits for each ciphertext value. For state bitmask S and symbol x, consuming advances S & ~blocked[x] cyclically by one; if x=F, also retain S for the hold option. Empty state proves no legal inverse at this prefix. Exhausting every distinct arrangement yielded:

| Runes processed from black p0 start | Legal orders |
|---:|---:|
| 160 | 6,274,330 |
| 249 (end p0) | 4,180,557 |
| 515 (end p1) | 1,429,419 |
| 716 (end p2) | 173,035 |

An independent compiled C++ implementation reproduced 21,621,600 total and 173,035 complete survivors. The same implementation scored every survivor on the *entire* 716-rune interval, maximizing over all F paths via 26 states (consumed/held previous rune for each phase). This is deliberately retrospective full-interval optimization, **not** a held-out validation. The top ten were decoded with an independently expressed full phase/previous-plaintext Viterbi, score agreement within 1e-8 and exact ciphertext replay.

The exact best full-interval score is -2614.57030242572 (-3.65163450059458/rune), key [10,18,0,9,19,4,18,0,18,1,4,0,0]. Next best -2616.02279330747. The top candidate begins NGOEGTIWROLUCEWWGSPOEGOULATHITHIAEANEDPLEOOEULNGYREADREADFAEGFYEOEOFPUJHNGCHOEMBEOCEAPNGSPITEIPPBAEFBCJNGGMUTHGNYMJEOHAEBAEYNJBTFNDUWITHNG. Isolated READ repeats do not establish plaintext: no sustained reading; the complete-interval optimum is far below either positive control. Legality eliminates 99.1997% of arrangements, not all. The score is model-conditional; no universal cryptographic impossibility is asserted.

## Reproduction

From repository root (Node.js; optional C++17 compiler):

- `node scripts/lp2-circumference-inventory-exact-dp.cjs` (exact prefix MAP + frozen continuation)
- `node scripts/lp2-circumference-inventory-all-order-legality.cjs` (full order enumeration)
- Compile `scripts/lp2-circumference-inventory-rank.cpp` with optimization, then feed stdout of `node scripts/lp2-circumference-inventory-rank-input.cjs` to the compiled executable. The input adapter checks all seven FNV-1a fingerprints against the actual native runes used in the independent native run. No external dependencies.

Machine outputs: `im-results/lp2-circumference-inventory-exact-dp.json`, `im-results/lp2-circumference-inventory-all-order-legality.json`. Source blob IDs are recorded there. Native ranker executed locally and finished in 11.43 seconds; the full-order JS scan was independently executed through the connector runtime. The committed wrapper was not executed against a locally cloned repository because local GitHub DNS access was unavailable; all seven transferred sequence fingerprints independently match the connector inputs.

## Handoff

Use the mixed-radix solver if an independent, bounded key multiset is derived from a manuscript clue. Its exact factorization avoids expensive blind permutation sweeps and does not require assuming which ciphertext Fs are holds. Complexity remains exponential in ciphertext F count and product of multiplicity increments, so it is intended for bounded prefixes. Do not repeat direct LP1 key tests or promote this unsuccessful inventory transfer. No additional LP2 page was solved.
