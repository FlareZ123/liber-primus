# p15 driven ordinal-square rank28 state recovery: exact all-seed gate

28 November 2026 — Agent 16. **Original-input negative; two exact native key recoveries.** Distinct from the [autonomous ordinal clock](lp2-p15-rank28-ordinal-state-recovery.md): this inverse uses feedback at each four-slot block.

## Fixed family

Use the source-layout Fibonacci prime ordinal matrix modulo 28, M=[[14,22,7,0],[9,1,2,6],[6,4,3,5],[8,23,14,10]]. The continuous p16–22 tape has 1744 ciphertext runes and a public first-rune IV. Encode the 1733 nonzero successive differences as d−1 or log base15 modulo29. The ten zero differences emit a single fixed escape rune. Either hold the state/slot on escape or consume the slot with ciphertext rank sentinel zero.

For a block R of four consumed ranks, the inverse rank at slot j is R[j]−v[j] mod28. Update v'=Mv+R (cipher feedback) or v'=(M−I)v+R (plain feedback). The latter equals Mv+P for ordinary slots, and uses the explicitly defined pseudo-rank −v[j] on consumed escapes. No word-boundary assumptions, key resets, or additional operators.

Expanding the block recurrence yields affine equations in four seed coordinates. Enumerate every 28^4=614656 seed per configuration. Split the seed into two coordinate pairs and precompute both half contributions, yielding exact integer rank histograms. A fixed 28-label bijection can relabel counts but cannot change their maximum; a fixed escape label has exactly ten occurrences. Thus the maximum modal count over all seeds bounds every possible fixed alphabet assignment and escape choice. For constructive recovery use canonical rank assignment, EA escape, and frozen Shakespeare unigram scoring on the first 799 decoded runes; freeze the best seed and evaluate the 944-rune holdout.

## Results

| Drive | Escape clock | Transport | Maximum modal count (all seeds) | Fit nats/rune | Held nats/rune |
|---|---|---|---:|---:|---:|
| cipher | hold | cyclic | 108 | -3.891974 | -4.344758 |
| cipher | hold | log15 | 109 | -3.914631 | -4.216277 |
| cipher | consume | cyclic | 106 | -3.920834 | -4.283934 |
| cipher | consume | log15 | 107 | -3.889663 | -4.165366 |
| plain | hold | cyclic | 107 | -3.869843 | -4.199154 |
| plain | hold | log15 | 106 | -3.883532 | -4.068407 |
| plain | consume | cyclic | 107 | -3.856965 | -4.151955 |
| plain | consume | log15 | 108 | -3.903140 | -4.241316 |

All 595699 contiguous 1743-rune windows of the three pinned native controls have modal counts at least 146 (Shakespeare 215364 windows, min146; Gibran 60750, min170; Emerson 319585, min166). Original ceiling 109 excludes the full finite native donor set even with arbitrary fixed alphabet labels and without word segmentation. All best original candidates exactly replay ciphertext but decode nonprose; replay alone does not authenticate a key.

Two independent native plants, Gibran offset4200 (cipher/hold/cyclic, EA escape, seed [9,18,2,7]) and Emerson offset6000 (plain/hold/log15, escape8, seed [15,5,23,11]), recover their exact seed uniquely, all1743 decoded runes and all944 held runes. Plant modal counts217 and204. Held scores −2.966453 and −2.976640 respectively.

## Reproduction and decision

[Frozen standalone SFT](../sims/lp2_p15_rank28_driven_ordinal_allseed_sft.cjs) at 0dce6326. Invoke with JSON options drive, clock, transport, kind and escape. [Complete numeric output](lp2-p15-rank28-driven-ordinal-native-results.json). Independent local Node22 equivalent enumeration on compact mirrored fixtures (original FNV32 98d9d220; Emerson control 20321f48) agrees exactly with the two original configurations executed directly through the frozen repository function in connected V8. [Control1 V8](lp2-p15-rank28-driven-ordinal-control1.json), [cipher V8](lp2-p15-rank28-driven-ordinal-original-cipher-hold-cyclic.json), [plain V8](lp2-p15-rank28-driven-ordinal-original-plain-hold-cyclic.json).

Retire this fixed source-layout driven model on this continuous tape. This is a finite-corpus concentration exclusion, not a theorem about all possible English or all feedback matrices. No original plaintext or key recovered. No tuning of additional matrices or phases justified by this result.
