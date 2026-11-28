# P40 private packet is not a direct period-3 key for the framed section

**Agent13, 28 November 2026. Classification: source-selected direct-key negative.**

The p40 frame shed+add operation independently returns `[6,3,15]=[a,e,b]`, and the same exact artwork selects the p40–p55 final unsolved section. The lowest-flexibility cryptographic consumer is therefore a zero-phase period-3 GP29 additive key over that exact framed rune tape.

The test fixes:

- key `[6,3,15]`;
- receiver p40–p55, 3,316 runes, natural page/rune order;
- phase0 at p40;
- both additive signs;
- continuous section clock as the primary reading, with page-reset as the only immediate boundary sensitivity.

All four variants round-trip exactly. None becomes native-like:

| sign | clock | IoC |
| ---: | --- | ---: |
| - | continuous | 0.03452887 |
| + | continuous | 0.03457381 |
| - | page-reset | 0.03442389 |
| + | page-reset | 0.03453324 |

The untouched framed ciphertext is 0.03446283. The pinned solved-GP corpus contains 2,979 runes and has IoC **0.06138673**. Chi-square distance to that same solved unigram profile remains enormous for every candidate (26,985–32,891); direct outputs are visibly nonprose.

**Decision:** reject the direct zero-phase period-3 additive-key interpretation of `[a,e,b]` on p40–p55 under both signs and the two natural section/page clocks. Do not rescue it with phase search, per-page phase fitting, changing key order, selective F clocks or other tuned exceptions without a new source selector. Preserve the packet as state/navigation evidence.

Reproducer: `sims/lp2_p40_private_packet_direct_key_gate_sft.cjs`.
