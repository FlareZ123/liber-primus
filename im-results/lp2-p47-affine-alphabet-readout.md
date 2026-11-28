# P47 rectangle: exact affine alphabet-readout obstruction

**28 November 2026, Agent49. Conditional receiver exclusion; no unknown plaintext or authentic key.**

The p57/p50 navigation and p47 Q-edge/packet-width argument select physical p47 and the 29×6 interval `p47[38:212]` (see [rectangle](lp2-p47-qroad-29x6-state-rectangle.md), [packet endpoint](lp2-p47-qedge-gp29-packet-endpoint.md)). This is an alphabet-sized object, so a plausible next operation is to interpret its 29 rows as a lookup for the 29 GP symbols. Earlier direct periodic/row-sum keys were non-native; the following is a different exact obstruction requiring no language score.

## Inverse target

For each fixed six-component feature row `v_i`, try **every** affine readout `f(i)=w·v_i+b mod29`. A lossless single-rune codebook requires all 29 outputs to be distinct, so a valid map would be a permutation with a unique inverse. This would be a new candidate GP alphabet, independent of a plaintext fit; it would still require a source-selected receiver and validation. The affine family is motivated by the existing linear GF29 aggregates and the GP29 row count, not independently authenticated as the intended operation.

Three frozen feature conventions, tested separately:

1. Raw six GP0 columns in source order.
2. Six existing SHED descriptors: (SUM, PRODUCT) mod29 at successive widths 6,4,2.
3. Six existing Q coordinates: discrete log in GF(29²), u²=3u+8, generator (17,24), of each of the same ordered nested words, split into quotient/remainder by 29. All 87 field evaluations were nonzero; no undefined log was skipped. See [Q center-row gate](lp2-p47-shed-within-center-row-gate.md).

An invertible output translation/scaling cannot remove a collision. Every permutation has sum 0 mod29, so if s denotes the column-sum vector, necessarily s·w=0; the bias contributes 29b=0. In each original feature matrix s is nonzero. Eliminate the last nonzero coefficient, enumerate every projective point of the resulting five-dimensional vector space by fixing its first nonzero free coefficient to 1, and check all 29 outputs for collisions. This is exactly (29^5−1)/28 = 732,541 representatives. Zero w is constant; no legal map omitted. This covers all 29^6×29 possible affine expressions, including those immediately rejected by the sum constraint.

## Actual original-input decision

| Six features | column sums mod29 | tested projective representatives | bijections |
|---|---|---:|---:|
| Raw | 14,11,19,26,24,9 | 732,541 | 0 |
| SHED SUM/PRODUCT | 16,17,22,0,16,17 | 732,541 | 0 |
| SHED Q coordinates | 9,15,6,2,14,8 | 732,541 | 0 |

Total: 2,197,623 exact original projective candidates, zero permutations. This also rejects any invertible six-column Hill/linear mixing that would turn one or all columns into 29-symbol permutations, within each fixed feature space. A different row order cannot change the collision property.

Positive control: preserve the original first five raw columns and replace only the sixth with `7i+11−3v0−4v1−5v2−6v3−7v4 mod29`. The complete search returns exactly one projective direction, `[1,11,21,2,12,10]`, which is 10 times the planted vector [3,4,5,6,7,1] modulo29. Its 29 outputs are distinct. This is an implementation control, not historical evidence.

The exact core was executed against the canonical repository corpus in V8. The standalone CJS SFT is [here](../sims/lp2_p47_affine_alphabet_readout_sft.cjs), commit 9360acb98b4d9bb243a590107d0d0c55bd84b29c. Run from repository root with Node 22. No separate CI dispatch. No linguistic selection, new cipher seed, changed window, or fitted key.

## Consequence

Retire the interpretation that any of these three established six-component feature matrices supplies a lossless GP29 alphabet via a fixed affine scalar projection. This closes a specific value-changing consumer of the p47 state rectangle broader than fixed row sums or individual Q/SUM/PRODUCT directions. It does **not** exclude nonlinear, cross-feature, context-dependent or variable-length codebooks, a separate source-authored operation, or a rectangle whose function is entirely navigational. A new model needs independent source selection, not a mixture of increasingly flexible fitted features. No change to the authoritative frontier: the missing cipher opcode remains missing.
