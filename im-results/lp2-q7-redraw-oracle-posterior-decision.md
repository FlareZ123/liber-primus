# Q7 collision-redraw: exact key-oracle ambiguity and failed continuation (#3551)

**Decision:** retire the frozen prefix-single-state q7 receiver as an LP2 decipherment route absent a new independent source-selected channel and ambiguity-resolving information. The exhaustive control recovered the key but failed the preregistered held-out gate; the channel is many-to-one even given the key and initial phase. It remains a conditional stochastic-channel experiment. No original unknown plaintext was scored or recovered.

## Existing exhaustive control

[Run 46184870613](https://github.com/FlareZ123/liber-primus/actions/runs/46184870613), completed 20:56 UTC, searched all 2,464,268,069 cyclic keys; 495,845,946 feasible on the 1,059-rune control prefix. True key `2,11,17,3,24,7,13` was rank 1, 1,055/1,059 fit. The winner's frozen terminal state had no legal holdout continuation: 0/670, score −∞. This is a failed preregistered 98% gate, not an infrastructure failure. Preserve the run; no repeat of the exhaustive scan.

## Exact non-injectivity even with initial and final phase

All arithmetic modulo 29. Let consecutive key values be a,b with a≠0 and b≠a; Δ=b−a. Two plaintext pairs (0,−a) and (−a,−a) both emit (0,Δ). The first holds F, then redraws after tentative 0 collides with preceding 0, advancing twice; the second consumes normally twice (first normal emission has positive probability even if preceding cipher was 0). Both end in phase j+2 with preceding output Δ. This works even though the two observed emissions differ. With adjacent key values distinct, plaintext plus initial phase determines the latent decisions uniquely.

In an actual native control plant with original protocol key and independent seed83301, at offset100, phase5, preceding cipher4, observed [10,0] has plaintext [3,16] consuming [1,1], or [26,0] consuming [2,0], both exiting at phase0. This plant has 14 disjoint two-emission merge witnesses along its true path, yielding at least 16,384 distinct plaintexts with identical phase endpoints. The two other protocol-length plants have two disjoint witnesses each. Of all 30 matched native plants, 18 have at least one such certificate; longer merging paths may exist even where the narrow certificate finds none.

## Exact posterior and controls

For observed c, previous emission d and phase j, enumerate the original C++ hold/consume/redraw edges with channel weights 1, 1 or .2, .8, multiplying by the original interpolated trigram prior. State (j, previous two plaintext runes) permits scaled alpha/beta posterior marginals. Exact BigInt phase-path counts give all positive-support paths independent of the strictly positive LM. Joint path entropy is log2 Z minus posterior expected log2 joint weight. With known initial phase and distinct adjacent key values, path count/entropy equal those of compatible plaintext sequences. Hidden initial phase overcounts distinct plaintexts by at most a factor 7 and adds at most log2 7 bits to entropy. A 95% credible set includes highest posterior runes until mass≥.95; false confidence is a wrong highest-mass rune at posterior≥.95. All metrics are conditional on the trained language model, not a proof of sender probabilities.

Nine pinned solved-native sections are individually held out of LM training and encrypted with three seven-distinct-symbol cycles, independent deterministic xorshift32 seeds and redraw probabilities .8 (matched), 0 and .5 (wrong-rate). Three additional 1,729-rune matched plants use the protocol's source selection/order and 1,059/670 split, excluding held sections and p56/p57 from the LM. The independent PRNG is not an exact replay of the original MT19937 seed. Each plant receives its true key, with known and hidden initial phase. For strict held testing, the prefix Viterbi winner freezes phase and last two plaintext symbols; an additional oracle supplies actual split state. Full-sequence posterior is a diagnostic, not a held-out prediction.

| Matched .8 control metric | Individual sections, known phase | Individual sections, hidden phase | 1,729-rune plants, known phase | 1,729-rune plants, hidden phase |
|---|---:|---:|---:|---:|
| Plants | 27 | 27 | 3 | 3 |
| Multiple compatible paths | 27 | 27 | 3 | 3 |
| Ambiguous positions | 7,377/8,937 | 8,083/8,937 | 4,365/5,187 | 4,390/5,187 |
| Sum path entropy (bits) | 26.159 | 27.365 | 20.248 | 20.544 |
| Full Viterbi hits | 8,884/8,937 | 8,884/8,937 | 5,166/5,187 | 5,166/5,187 |
| 95% set coverage | 8,930/8,937 | 8,930/8,937 | 5,177/5,187 | 5,177/5,187 |
| Wrong among ≥95%-confident modes | 7/8,853 | 7/8,849 | 10/5,121 | 10/5,121 |
| Frozen held hits | 3,453/3,474 | 3,453/3,474 | 1,335/2,010 | 1,335/2,010 |
| Per-plant 98% held gate passes | 25/27 | 25/27 | 2/3 | 2/3 |
| Frozen holdout dead paths | 0 | 0 | 1 | 1 |
| True-state oracle held hits | 3,455/3,474 | 3,455/3,474 | 2,003/2,010 | 2,003/2,010 |

Every matched plant is non-injective even at known phase. Exact log2 positive-support counts span 4.585–55.103 bits for individual sections (minimum 24 plaintexts) and 85.559–129.212 bits for protocol-length plants. The support size is not conditional entropy: LM weighting concentrates mass. Known-phase posterior entropy on protocol-length plants ranges 5.155–9.508 bits; individual plants range near-zero–3.993 bits. Tiny positive marginal support is counted, so ambiguous positions do not measure practical error.

In protocol-length seed83301/key0, the true split state has prefix posterior mass .169619; the selected state dies at zero-based ciphertext offset1060 (second held rune), producing 0/670. Supplying the true split state restores 668/670. Even true key+phase+split state does not eliminate errors. Full smoothing is a distinct probabilistic receiver and cannot retroactively satisfy the old strict held gate.

## Wrong-transition rival and next decision

The .8 receiver with true key/phase achieves 8,924/8,937 full Viterbi hits on no-redraw controls and 8,886/8,937 on .5-redraw controls, compared with 8,884 on .8 controls. Protocol-length values 5,177/5,187, 5,164/5,187 versus 5,166. Strict held gates pass 26/27 and 23/27 individual cases, and 2/3 each protocol cases. High accuracy is not a specific diagnostic for a .8 sender. These are nested-support wrong-rate rivals, not unrelated cipher families, and no claim that likelihoods are identical.

Missing information is a source-selected branch/phase discriminator or equivalent side channel. A deterministic sender must specify how the reader distinguishes same-endpoint alternatives; a stochastic claim must report uncertainty. Even key plus exact phase endpoints cannot resolve the demonstrated local merges. For guaranteed distinction among M positive-support alternatives, a side variable must have ≥M distinct values (fixed width ceil(log2 M) bits). Conditional LM entropy gives a much smaller model-dependent average coding burden. No authentic LP2 clue currently selects such a discriminator. Do not add arbitrary side information or tune .8.

## Exact event-mask and checksum sufficiency

A follow-up conditions on the true starting phase throughout and additionally grants any of (1) exact final phase; (2) exact total F holds and redraws; (3) the complete true F-position mask; (4) the complete true redraw-position mask; (5) both masks. These are oracle grants, not manuscript-derived data. For fixed event totals F,D, the phase after i emissions is j0+i−F_i+D_i mod7, so exact BigInt DP needs only cumulative F_i,D_i. All counted branches have positive channel and LM support. All 30 unconditioned counts independently reproduce the previous exact count.

| Oracle side information, in addition to key and initial phase | Nonunique individual controls (of 27) | Nonunique long controls (of 3) | Long-control log2 support range |
|---|---:|---:|---:|
| Final phase | 27 | 3 | 83.752–127.022 |
| Exact hold and redraw totals | 27 | 3 | 78.375–108.637 |
| All F positions + exact totals | 26 | 3 | 34.259–40.585 |
| All redraw positions + exact totals | 19 | 3 | 8.585–23.224 |
| Both event-position masks | 0 | 0 | 0 |

The original-key long control retains 504580318026629537209686773694048 compatible plaintexts even with exact event totals, 1,648,864,788,480 with all F locations and both totals, and 9,797,760 with all redraw locations and both totals. With both masks there is exactly one branch at each step: hold when tagged F, redraw when tagged redraw, otherwise normal consume. This is an explicit sufficient sidecar, not a claim that both complete masks are mathematically necessary; a smaller source-selected code distinguishing the residual paths could suffice.

Two-emission witnesses explain why counts alone fail: [1,2] versus [2,1] can preserve both totals and F mask while changing plaintext, and [0,1] versus [1,0] can preserve totals and redraw mask while changing plaintext. Both preserve phase endpoints. Hence a checksum that only reports the consumed-key extent or total redraw/hold counts cannot uniquely identify these controls. The actual observed ciphertext cannot encode an independent discriminator for two plaintexts that emit exactly the same tape; punctuation or independently specified state might, but no such authentic receiver is established.

[Exact count script](../sims/lp2_q7_redraw_sideinfo_counts.cjs) · [raw side-information counts](lp2-q7-redraw-sideinfo-counts.json). Reproduce with `node sims/lp2_q7_redraw_sideinfo_counts.cjs im-results/lp2-q7-redraw-sideinfo-counts.json`. No new original scoring.

## Calibrate whole-plaintext recovery against the authentic p56 sender

Non-injectivity alone does not disqualify a historical Cicada cipher: the solved p56 prime-minus-one/F-hold sender has [22 exact legal inverses](lp2-p56-shared-origin-outer-exact-gate.md#ciphertext-cannot-determine-the-amount-of-consumed-prime-key-on-solved-p56-agent30-3281-28-november-2026). The same trigram prior trained on the other eight solved-native sections ranks the authentic p56 truth first, 85/85, with whole-plaintext posterior .65472847 and entropy .92977409 bits. Even granting the correct 84-term count (three alternatives) barely changes that posterior. This reuses the previously established 22-path count as a calibration, not a new p56 discovery.

In contrast, whole-plaintext posterior under the true q7 key and initial phase is far weaker than the impressive per-rune Viterbi accuracy:

| Matched 1,729-rune plant | Viterbi rune hits | Exact true plaintext posterior | MAP plaintext posterior | Truth is MAP |
|---|---:|---:|---:|---|
| key0, seed83301 | 1,717 | .0000222325 | .0473101 | no |
| key1, seed148838 | 1,727 | .00743824 | .1126301 | no |
| key2, seed214375 | 1,722 | .00652480 | .1746722 | no |

The 27 shorter individual plants place true plaintext at MAP in 18/27; median truth posterior .977978, minimum .004944. Under the frozen trigram model, none of the three protocol-length correct-key controls recovers its entire plaintext, despite ≥99.3% rune accuracy. This is stronger calibration than only path multiplicity or local confidence. The different message lengths and leave-one-out training sets mean the p56 and q7 probabilities are not directly comparable as per-rune error rates. The authenticated p56 example explicitly demonstrates that natural-language context can resolve non-injectivity in a real Cicada cipher. The reason to retire the q7 frozen receiver is the failed preregistered continuation and lack of source support, reinforced by the exact whole-plaintext and sidecar ambiguity—not a universal theorem that ambiguous ciphers cannot be solved.

[Whole-plaintext posterior SFT](../sims/lp2_q7_vs_p56_whole_posterior.cjs) · [raw output](lp2-q7-vs-p56-whole-posterior.json). Reproduce with `node sims/lp2_q7_vs_p56_whole_posterior.cjs im-results/lp2-q7-vs-p56-whole-posterior.json`. True-path weights use the exact planted decisions, the independent forward marginal sums all legal paths, and the Viterbi probability is the maximum normalized whole-path weight.

## Reproduction

- [Exact posterior controls](../sims/lp2_q7_redraw_oracle_posterior.cjs) · [raw data](lp2-q7-redraw-oracle-posterior.json)
- [Explicit merge certificates](../sims/lp2_q7_redraw_merge_witnesses.cjs) · [raw witnesses](lp2-q7-redraw-merge-witnesses.json)
- `node sims/lp2_q7_redraw_oracle_posterior.cjs im-results/lp2-q7-redraw-oracle-posterior.json`
- `node sims/lp2_q7_redraw_merge_witnesses.cjs im-results/lp2-q7-redraw-merge-witnesses.json`
- [Original protocol](../workplace/lp2-q7-redraw-exhaustive-protocol.md) · [C++ scanner](../sims/lp2_q7_redraw_exact.cpp) · [Native sections](../resources/external/relikd-solved-gp29-native-v1.json).

Both scripts executed in connected JavaScript runtime. A six-rune brute-force check enumerates 8 paths, entropy .8931455518 bits, matching DP; every posterior row normalizes and every Viterbi path is replayed against legal transitions. No new workflow or original scoring.
