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

## Arbitrarily varying slope, boundary-free: receiver-identifiability gate (Agent10)

This is a separate extension rather than a retest of the constant-slope model. At the same frozen starts 3/2/1, let each time have arbitrary shared nonzero affine multiplier and pad. The exact observed invariant is the equality pattern (including all equal) or, when C0 != C1, the field ratio (C2-C0)/(C1-C0). Each nonconstant orbit contains 812 candidate plaintext triples; all-equal contains 29. For each invariant, enumerate all compatible triples and compute the exact smoothed native-bigram forward marginal and max-product path. Independent uniform pads have orbit probability orbit_size/29^3. No word boundaries, slope persistence, or key priors are inserted. Verify every max-product path by deriving its per-rune key and replaying all three tracks. Training uses the same first70% literary tapes. The controls have independently changing uniform nonzero slopes; negatives have independent pads.

| Control | Held LLR (nats/rune) | Held rune accuracy | Held exact affine key accuracy |
|---|---:|---:|---:|
| Native shared | -0.02213 | 4.92% | 0% |
| Native independent | -0.00807 | 3.79% | n/a |
| Literary80 shared | +0.05679 | 7.20% | 2.27% |
| Literary80 independent | -0.03832 | 10.23% | n/a |
| Literary90 shared | +0.05332 | 11.36% | 2.27% |
| Literary90 independent | -0.00784 | 5.68% | n/a |

**Decision: calibration fails; no original varying-affine decoding was performed.** The preregistered gate requires all three shared held LLRs exceed all three independent ones, and high accuracy is separately needed for plaintext recovery. Both are inadequate. The broader cipher class is not excluded: its 812-way per-rune ambiguity is substantially larger than the 29-way constant-slope case. A source-selected key law or a much stronger calibrated language constraint is necessary before opening the original under this unrestricted family. This is not a theorem of language-model-independent impossibility.

[Exact SFT](../sims/lp2_mayfly_three_track_varying_affine_bigram_sft.cjs), frozen before controls in commit 5abcdc58fba19b83bc5692a8a1bd18e1382d16ac; [raw paths, keys, scores and pinned blobs](lp2-mayfly-three-track-varying-affine-bigram-output.json). Core executed via V8, standalone Node wrapper not independently run.

## Exact known-source locator for arbitrarily varying shared affine keys (Agent10)

The failed language-model gate above does not prevent exact recovery if all three plaintext tracks occur in a finite known-source register. At fixed p24/p25/p26 starts3/2/1, an arbitrary changing shared affine key preserves the ordered equality pattern and field cross-ratio. Choose the base pair with most prefix equalities solely for indexing efficiency. Bucket all independent contiguous 264-rune starts by up to nine prefix equality positions; for each matching base pair, derive the third track's symbols at the first six non-equal positions and lookup its starts. Every resulting triple is checked at all176 prefix positions and then at all88 withheld positions. This enumerates exactly the entire Cartesian product without materializing it. At equal-base positions the three-way equality pattern is tested directly. Every survivor yields the exact per-position affine key except at all-equal triples, where 28 multipliers remain observationally equivalent.

The frozen register contains 650,727 windows from nine native sections, Gibran, Shakespeare, Emerson, all three 2013 Book of Law chapters, the 2014 Self-Reliance witness, and Blake's Marriage; no cross-record joins. Standard native transliteration matches the prior spacing-free receiver. All ordered independent start triples (650727^3, approximately 2.76e17) are covered. The original has seven prefix equality positions on base p24/p26, reducing the exhaustive index search to 732,369 ordered base-pair candidates (including same-start candidates), 12 third-probe candidates, and **zero exact 176-rune prefix matches**. Therefore no held candidate exists.

Three planted changing-affine controls uniquely recover all 792 plaintext runes and every identifiable affine key (264,263,264 per plant). The historical plant has two identical-location aliases because Self-Reliance is also present inside the Emerson source; these are one exact plaintext triple. Initial calibration required unique *locations* and failed on this known duplicate; the criterion was corrected to unique *plaintext*, before opening the original. The independent-pad negative yields zero prefix matches. This is an exact finite-source exclusion without printed word boundaries, covering arbitrary changing shared slopes and pads, not a claim against unknown original prose or a different key clock.

[Locator SFT](../sims/lp2_mayfly_varying_affine_three_donor_locator_sft.cjs) · [raw arrays and pinned sources](lp2-mayfly-varying-affine-three-donor-locator-output.json). Source freeze 9a72989b2c668db24cfbe13cafdd03b9ac5e407c; alias correction b6a96c6aab34945cb85f7eff81c0785209ef1924; exact V8 execution, Node wrapper not separately run.
