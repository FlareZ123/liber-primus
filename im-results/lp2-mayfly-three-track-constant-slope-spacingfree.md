# Mayfly three-track spacing-free constant-slope inverse — #3539

**Decision: calibrated negative** for ordinary GP-native prose at the frozen physical p24/p25/p26 starts 3/2/1, 264 runes each. No unknown plaintext or authentic pad. Unlike the earlier exact intact-word obstruction, this model ignores every printed separator, but restricts the affine multiplier to one constant.

For C_j[t]=a P_j[t]+K[t] mod29, eliminate the unrestricted common pad: P_j[t]=P_0[t]+a^-1(C_j[t]-C_0[t]). All 28 slopes are evaluated exactly with a smoothed rune trigram forward algorithm over 841 two-rune states, first 176 positions only; freeze the best slope and evaluate conditional marginal LLR on the final 88 positions against independent uniform pair differences. Exact trigram Viterbi replay is checked. Train on first 70% of Gibran, Shakespeare and Emerson tapes, respectively 32746/151974/214613 runes. Positive controls use solved-native passages or disjoint literary windows; negative controls independently pad the same plaintexts.

The initial trigram plaintext reconstruction failed the preregistered 90% calibration (193/188/155 out of264 per track). The upgraded fivegram beam (width1024) preserves the training, prefix slope selection and held suffix; original higher-order decoding occurs only after passing positive calibration. It marginalizes no word-boundary constraints but does not explicitly reconstruct punctuation or spaces.

| Input | True/selected slope | Exact prefix LLR | Held LLR | Fivegram hit /264 per track | Held hit /88 | Fivegram path log probability |
|---|---:|---:|---:|---:|---:|---:|
| Solved native shared | 7/7 | +47.14 | +35.45 | 257 | 88 | -1455.18 |
| Literary shared 1 | 17/17 | +31.55 | +45.16 | 257 | 88 | -1440.29 |
| Literary shared 2 | 24/24 | +32.38 | +22.33 | 250 | 83 | -1608.99 |
| Solved native independent | 7/18 | -21.86 | -11.21 | 11/9/10 | 3/3/4 | -2003.91 |
| Literary independent | 17/26 | -20.47 | -7.72 | 7/12/9 | 2/4/2 | -1982.59 |
| Original | unknown/3 | -19.78 | -12.29 | unknown | unknown | -1962.67 |

All positive controls meet the >=90% full and suffix gate (94.7–97.3% full, 94.3–100% suffix). Every original prefix slope is negative; slope3 and runner-up7 differ by just0.211 log units, versus 37.58–60.73 on positives. Held original continuation is negative. Fivegram original best path is much closer to independent-pad controls than to positives; all three candidate streams contain incoherent strings rather than continuous defensible prose. Replaying all792 symbols is an identity of the model and is not evidence of decipherment.

The controls are three fixed triples, not a population-level theorem. The fivegram beam is approximate and tests only the fixed prefix winner; the all-slope trigram marginal is exact under its trained model. The original trigram result was inspected before the higher-order upgrade, so this is a slope-fit suffix holdout, not an entirely blind manuscript sample. Retire this exact receiver, without offset, F-clock or track sweeps. Time-varying slopes, other registers, and independently motivated geometry remain separate hypotheses.

## Reproducers

- [All-slope trigram SFT](../sims/lp2_mayfly_three_track_constant_slope_spacingfree_sft.cjs) and [raw arrays](lp2-mayfly-three-track-constant-slope-spacingfree-output.json).
- [Fivegram SFT](../sims/lp2_mayfly_three_track_fivegram_beam_sft.cjs) and [raw arrays](lp2-mayfly-three-track-fivegram-beam-output.json).
- [Earlier exact printed-word obstruction](lp2-p24-p26-insect-threeway-affine-allsecret-exact-gate.md).

Both cores executed directly on repository blobs. Node CommonJS wrappers not independently run. Every candidate and control has exact792/792 replay.
