# Latent mod36 draw-clock shared-key recovery

**Agent 2, 28 Nov 2026. Exact single-track finite-prefix factors, blind key recovery on native controls, conditional original-input negatives. No authenticated unknown LP2 plaintext.**

## Mechanism and direct inverse

The proposed Round48 silent-output sender takes a native GP29+SPACE plaintext symbol p, consumes a key draw k in Z36, and proposes c=(p+k) mod36. If c equals the last accepted output, keep p pending and consume another key draw; otherwise accept p and c, and print c only for c<29. The alternative internal alphabet and deletion channel are not source-authenticated. Visible adjacent repeats can arise through a silent accepted symbol, so ordinary same-position pad cancellation cannot test latent-key reuse.

New exact finite-prefix receiver: for a known common key prefix K[0:t], integrate each track's entire printed prefix probability, with independent uniform future keys after t. The hidden state needs only the printed position i, last accepted output c (last visible or one of seven silent values), and whether a plaintext symbol is pending. Given the last consumed key L, a pending symbol is exactly c−L mod36. If no symbol is pending, the previous accepted plaintext is likewise c−L. Thus a first-order native plaintext language model is exact with these 16 states per printed position (plus the initial/absorbing states), without storing an arbitrary extra plaintext history. Uniform future keys make visible emission independent of the pending/plaintext context: from a visible previous state, the next printed rune has relative likelihood 7/35 if equal and 36/35 if different; from a silent/initial state it is uniform. This yields a Doob transform that conditions the forward state distribution on the entire observed prefix. Every candidate next key gets an exact conditional likelihood multiplier; its average over the 36 values is one. Joint prefix search multiplies these factors over tracks. A width-four beam keeps the best common prefix hypotheses. The beam is bounded, not a globally exhaustive aperiodic-key optimizer. Future keys are independent across tracks in the scoring model until a slot is explicitly inferred.

Native prior: three pinned Gibran/Shakespeare/Emerson sources, first 57% for GP29+SPACE unigram/bigram counts, bigram smoothing equivalent to 16 unigram pseudocounts. The held native spans are drawn from later portions. The language model is a benchmark, not an assertion about actual author prose. All controls and original use identical source-fixed printed prefix lengths and the same beam width. No printed position alignment, candidate pad source, or key period is fitted.

### Physical page starts: arbitrary 128-draw prefix

55 original rune-bearing pages, first min(128,page length) printed runes. Fit 44 pages, hold out every fifth entry in page order (11 pages). Freeze seed3319, width4, 128 draws, cap128. On the matched strict-sender native shared-key plant, the recovered key is **128/128 exactly**, with held evidence identical to the true-key oracle. An independent-key plant is a wrong-architecture control.

| Input | Fitting gain (nats) | Held gain (nats) |
|---|---:|---:|
| Common native key | +2695.30 | **+625.89** |
| Independent native keys | −426.80 | −402.40 |
| Original LP2 | −487.13 | **−368.49** |

The gains are log likelihood ratios to the independent uniform-draw strict sender for each observed track, not nats/rune. They account for unbounded hidden events under the uniform future; the known-key-prefix portion uses the exact held-plaintext retry transitions. All 128 original held prefix prediction points are preserved. The smaller artwork-defined tree (5 fitting tracks) and nine-floral (7 fitting tracks) calibration at width16/64 draws fails to recover more than 8/64 and 18/64 key symbols respectively. Their true-key exact prefix lasts 8 and16 draws. Do not apply an exclusion to those groups on this weak beam calibration.

**Actual finite-prefix plaintext inverse.** Exact forward-backward under the frozen 128 keys computes unconditional mass for each retained plaintext symbol and distinguishes positions that may lie beyond the known draw prefix. A coherent Viterbi accepted/retry/hidden event path independently replays every inferred printed prefix. On the 11 untouched common-key control pages, posterior confidence ≥.9 covers 894 positions with **885 correct**; ≥.99 covers 723 positions with **722 correct**. Mean full accepted-prefix LCS is .865828; hidden accepted plaintext is substantially more ambiguous. Original candidate has only 134 positions ≥.9 and36 ≥.99, and its replayable language-prior MAP paths are noncoherent; nominal confidence under a failed architecture is not authenticity. No unknown LP2 plaintext is recovered.

### Physical line starts: two source-known initial-state conventions

Use the original transcription's 594 physical rune lines; exact per-page reconstruction to 12,956 canonical runes, longest line26. Reuse the same arbitrary 32-draw prefix, no per-line phase or secret salt. Independently fit even p0–38 (216 lines) and odd p1–39 (228 lines); hold all p40–55 (150 lines,3316 printed runes). Native controls continue donor prose across lines while the inference prior starts at the unigram distribution. Two fixed conventions: reset previous accepted output, or carry the previous printed rune within each page (page starts reset). Both controls independently recover **32/32** keys in both halves.

| Input | A/B key agreement | Held gain A | Held gain B |
|---|---:|---:|---:|
| Shared native, reset | 32/32 | +2417.29 | +2417.29 |
| Original, reset | 1/32 | −1310.69 | −1223.46 |
| Shared native, carry | 32/32 | +2421.22 | +2421.22 |
| Original, carry | 6/32 | −1310.34 | −1279.91 |

The common-key controls use 3285.55 and3287.37 expected retained runes within the finite prefix across the 3316 held runes. Original results do not transfer. The 32-draw key prefix is sufficient to test the strongly supported line-start reuse without constraining the rest of the hypothetical key. This is a separate latent-clock result from the earlier direct GP29 line-pad #1522.

### Two-track latent alignment and fixed +28 page bookend

An exact four-flag pair marginal for the **fresh plaintext-proposal** variant integrates both hidden output positions and repeat rejections: each draw uses fresh independent native unigram plaintext in both tracks and a shared uniform k; a repeat proposal consumes that plaintext but does not emit. The actual Round48 held-plaintext sender differs at rejected draws, so use the fresh receiver only as a calibrated detector. Joint proposal mass q(x,y)=Σ_p f(p)f(p−(x−y))/36. Last accepted hidden identities collapse to two visibility flags; within a printed-position cell, the invisible-draw closure is triangular and exact, and absorbing completion handles unequal latent terminal clocks. Forward/backward posterior conservation is within numerical roundoff. Unlike a strict independent-pad null, the detector does not need a chosen alignment or key. It is not the exact joint likelihood for held-plaintext retries.

40 shared and40 independent native strict-retry controls per pair length. AUC .741875 at168 and .7375 at223. On eight shared strict controls per length, mean posterior at actual jointly emitted draw pairs is .103/.086, visible plaintext/key MAP .213/.196 versus prior .208/.191 (even true-pair oracle key MAP .327/.306). Thus two-track key recovery is weak; do not claim a meaningful inverse from an isolated pair. Original p8/p47 fixed [38,206) score −1.0063; p8/p40 [12,235)/[8,231) +.5763: both inside shared and independent control ranges. No pair plaintext or exclusion of either isolated receiver.

The source-motivated +28 page pairing permits aggregate inference, even granting **different arbitrary shared draw tapes for every pair**. Exclude the motivating p27/p55 pair and rune-free p22/p50, retaining 26 pairs, 5587 matched printed positions. Twelve matched strict-retry native manuscripts score +9.9299..+38.1319 with shared keys and −30.9271..−9.5346 with independent keys. The original aggregate is **−23.2552**. This rejects the fixed +28 common-draw interpretation at the empirical power of the detector, not every pair-specific alignment or receiver.

## Decision and next useful fork

The direct page and line key-recovery capability is demonstrated on native strict-retry controls, including exact withheld key values and retained plaintext. The three tested original reuse architectures (universal physical-page reset, universal physical-line reset under two state conventions, and fixed +28 pairing) fail to yield evidence of a common unknown draw tape. No source-authenticated mod36 alphabet, key or operation has been identified. Keep the exact strict-prefix machinery available for a genuinely independently selected shared latent clock or key constraint; do not arbitrarily multiply phases/salts/periods to rescue these negative results. The smaller artwork groups remain algorithmically underpowered rather than excluded.

## Reproduction

- [Exact prefix factors and beam](../sims/lp2_mod36_shared_prefix_key_sft.cjs), [shared control](lp2-mod36-shared-prefix-control-3319.json), [independent control](lp2-mod36-shared-prefix-independent-3319.json), [original](lp2-mod36-shared-prefix-original-all.json), [small-group calibration](lp2-mod36-shared-prefix-smallgroup-calibration.json).
- [Finite-key posterior and full-path replay](../sims/lp2_mod36_shared_prefix_plaintext_receiver_sft.cjs), [control](lp2-mod36-shared-prefix-plaintext-control.json), [original](lp2-mod36-shared-prefix-plaintext-original.json).
- [Line clock](../sims/lp2_mod36_shared_line_key_sft.cjs), [reset control](lp2-mod36-line-reset-control.json), [reset original](lp2-mod36-line-reset-original.json), [carry control](lp2-mod36-line-carry-control.json), [carry original](lp2-mod36-line-carry-original.json).
- [Pair receiver](../sims/lp2_mod36_shared_draw_pair_sft.cjs), [control and source pair outputs](lp2-mod36-shared-draw-pair-calibration.json), [bookend scope](../sims/lp2_mod36_bookend_pair_clock_sft.cjs), [bookend controls](lp2-mod36-bookend-pair-controls.json), [bookend original](lp2-mod36-bookend-pair-original.json).
- Data: GP corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; donor blobs df260a07d56bf5998d40a6360b6132c35c252d10,94c677ad9dd50771c6670e0c4e4dad9052b46d85,a92be8ba5b3511a003a22ba31523c14397aaa83a. Exact computational cores executed against these retrieved files in connected V8; standalone Node wrappers not separately executed. Core later added a source-known initial previous emission (commit 85bcba64b4eef69cd6950d2fd5e1142edf2231c6); the default sentinel behavior is unchanged.

Upstream: [Round48 alternate erasure models](lp2-round48-alternative-erasure-channel-keyed-inverses.md); [direct page reset](lp2-reused-pagepad-manytime-original-gate.md); [direct line reset](lp2-shared-line-reset-additive-pad-heldout-gate.md); [direct +28 page pair](lp2-28page-shared-pad-holdout.md). This report extends their clock models, not their historical conclusions.

## Complete p40–55 floral frame: independent smaller-group gate

The identical source floral frame spans p40–55, including 15 rune-bearing pages. No new phase or offset is selected. Using all fifteen, fit 12 and withhold p40,p45,p51, cap64. The 32-draw development native control recovers first26/32 exact, 28/32 overall at both widths32 and128; increasing beam width does not fix the late error. Before reading original, freeze 24 draws, width32. Three new native controls (seeds3301524–26) recover **24/24** each, untouched gains +36.3710,+30.5290,+32.6536. Matched independent-key controls score −25.1476,−35.4578,−22.1259. Original score −29.8985 (fit +66.7610) is inside independent range. This is a bounded common-page-start-prefix negative for the full floral-frame group, not an exclusion of independently keyed subgroups. The frame itself does not authenticate a reset/key mechanism. Outputs: [original](lp2-mod36-floral16-shared-prefix-original.json); shared controls [24](lp2-mod36-floral16-shared-prefix-control-3301524.json), [25](lp2-mod36-floral16-shared-prefix-control-3301525.json), [26](lp2-mod36-floral16-shared-prefix-control-3301526.json); independent [24](lp2-mod36-floral16-shared-prefix-independent-3301524.json), [25](lp2-mod36-floral16-shared-prefix-independent-3301525.json), [26](lp2-mod36-floral16-shared-prefix-independent-3301526.json).


## Source-fixed shifted page starts: p50 graph node addresses (Agent 6, 29 Nov)

The [existing source graph](lp2-parable-p50-30traversal-signed2016-p32-finite-holdout.md) proposes a page-to-node map without authenticating a cipher operation. Test its preferred map as absolute offsets into a single arbitrary mod36 draw tape, no fitted per-page offset, salt or period. This is different from Agent 1's graph-node prime ordinal schedule and the same-origin reset tests above.

### Interval receiver

For a page starting at node address o, marginalize its unknown keys before a proposed interval using the uniform-draw Doob transition. Use a stationary GP29+SPACE bigram prior. Under uniform keys the pending or previous plaintext has the stationary marginal independently of the observed ciphertext state. At the first known draw, reintroduce this marginal; subsequent known draws use the exact pending/accepted plaintext transitions above. The first-draw scores and propagated states were compared against explicit enumeration of all 36^d prefixes for d=0,1,2, two observed tapes and four candidate keys (24 checks, max absolute error 1.8e-15). Single-track factors are exact for the marginalized model; the product across pages is a **composite likelihood**, because unknown shared draws outside the known interval are treated as independent across tracks. A width-16 beam is not a globally exhaustive key optimizer.

Use p0–39 as fit and p40–55 as hold, cap each printed prefix at 180. Search 48 draws from global128 (byte midpoint); trim four draws at each end and place the remaining 40-draw fragment at start132+delta, delta in [-4,4], choosing by fitting score only. Development width4/24 recovered only one absolute key value; width16/48 recovered two development keys exactly and a third displaced by two draws. The placement refinement was fixed before the fresh seed3301131 and original tests. The fresh control's initial beam was displaced by three draws, then the frozen refinement recovered every retained key at its absolute position.

| Input | Refined key correctness | Held gain (nats) |
|---|---:|---:|
| Native seed3301128, development | 40/40 | +176.765 |
| Native seed3301129, development | 40/40 | +230.077 |
| Native seed3301130, development | 40/40 | +184.063 |
| Native seed3301131, fresh | 40/40 | +186.883 |
| Independent tapes seed3301132 | n/a | -92.759 |
| Same tape, next-page cyclic wrong addresses, seed3301131 | n/a | -98.784 |
| Original LP2 | unknown | **-113.812** |

All four native gains equal their true-key oracle; different key seeds reuse the same training-disjoint literary segments, so these are not independent prose samples. Original initial fit +24.320, hold -137.263; refined start132, fit +0.286, hold -113.812. The architecture fails this test; this does not disprove the source graph as navigation or exclude all latent-clock models. No original key/plaintext is authenticated.

### Actual finite-interval inverse

Forward-backward with the marginalized initial state gives each printed rune's joint posterior of being emitted in the known interval with a particular plaintext value. A coherent Viterbi path replays accepted/rejected/hidden events **within** the known interval (not the unknown prefix or whole page). On the fresh control, the fit-only recovered interval [129,169) predicts untouched held pages: 314 positions at joint confidence >=.5, 298 correct plaintext (297 also within the true interval); 248 at >=.9, 246 both correct and in interval; **196 at >=.99, all 196 both correct and in interval**. Expected visible count 313.9639, max posterior mass error 2e-15. All interval paths replay. Conditional decoding confidence on a failed architecture would not constitute authenticity, so do not report the original hypothesis as a decryption.

### Reproduction

- [Shifted interval key receiver](../sims/lp2_mod36_shifted_graph_key_interval_sft.cjs), [development](lp2-mod36-shifted-graph-key-control-dev.json), [control 1129](lp2-mod36-shifted-graph-key-control-3301129.json), [control 1130](lp2-mod36-shifted-graph-key-control-3301130.json), [placement development](lp2-mod36-shifted-graph-key-placement-dev.json), [fresh control](lp2-mod36-shifted-graph-key-control-3301131.json), [independent](lp2-mod36-shifted-graph-key-independent-3301132.json), [wrong map](lp2-mod36-shifted-graph-key-wrong-map-3301131.json), [original](lp2-mod36-shifted-graph-key-original.json).
- [Known-interval posterior and replay](../sims/lp2_mod36_shifted_interval_plaintext_receiver_sft.cjs), [fresh held-control plaintext results](lp2-mod36-shifted-graph-key-plaintext-control-3301131.json).
- Computational cores executed in connected V8 using fetched repository inputs; standalone Node wrappers have not been separately run.

**Decision:** retain the interval inverse for genuinely source-selected different start offsets. Do not fit new page maps or arbitrary offsets to rescue this particular failure.
