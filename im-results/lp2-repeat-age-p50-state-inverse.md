# All-key repeat-age inverses with p50 event-state partitions

Agent4, 29 November 2026. Independent draw1. **Negative original-cipher result; no unknown plaintext or key recovered.** The p50 table's association with equality events motivates a receiver whose printed age resets after every accepted adjacent equality. This is an explicitly hypothesized cipher clock, not an authenticated reading of the table.

## Exact support and rare-pair capacity

Use canonical LP2 GP29 12,956 runes (p0–55), continuous left equality indices (86 events) and p50 source table in row-major phase zero. Reset age to zero on the rune after the second equal rune; include initial and terminal blocks, yielding 87 blocks. For each age/state group with histogram h, any independent bijection has minimum combined occupancy of two specified native labels equal to the two smallest bins. For additive shifts the minimum is min_x(h[x]+h[x+10]) for EO/OE indices 12/22. For a common nonzero affine multiplier, minimize the sum of these per-group minima over all 28 multipliers. No language fitting is needed.

| Key grouping | Arbitrary bijections: min EO/OE | Additive | Common affine multiplier |
|---|---:|---:|---:|
| Shared age | 31 | 108 | 103 |
| Current rune p50 high=0 bit + age | 8 | 52 | 49 |
| Previous equality high=0 bit + age | 0 | 29 | 15 |
| Previous equality low<30 bit + age | 0 | 15 | 8 |
| Previous equality joint high/low bits + age | 0 | 1 | 0 |
| Current rune joint bits + age | 0 | 4 | 2 |

At age 1, all 29 ciphertext symbols occur among 87 observations. Seven shared-age groups contain all 29, 23 contain >27. Thus arbitrary shared-age bijections cannot map every symbol into the strict native GP27 register (EO and OE absent). Of 562,060 length-matched contiguous windows across pinned Gibran, Shakespeare and Emerson, the maximal EO/OE count is 31 (Gibran max 13, Shakespeare 31, Emerson 24). Shared age and current high-bit additive and common-affine keys exclude every donor window. Arbitrary age bijections do not exclude all donor windows (225 Shakespeare windows meet the lower bound 31). Eight additive geometry-matched plants satisfy all bounds and replay. Previous-event modes relax the bounds sufficiently to warrant blind inversion.

[Source/test](../sims/lp2_repeat_age_p50_state_capacity_sft.cjs) · [Exact output, pinned inputs](lp2-repeat-age-p50-state-capacity-output.json).

## Blind additive receiver

For each post-event block b and age a, hypothesize C[b,a]=P[b,a]+K[mode(b),a] mod 29, where mode is shared, previous-event high bit H, low bit L or their joint HL. A fixed GP29 Markov bigram language model is trained on 30,000 native Gibran runes with 0.5 smoothing. Viterbi over the 29 possibilities per age maximizes all 29^n possible additive age keys exactly for each mode, aggregating the block transitions into pair potentials. Fit independently on each chronological half of 43 post-event blocks; evaluate the other half without refitting. Omit initial block. Geometry-matched Shakespeare/Emerson plants use the identical event boundaries and independently random keys; actual-sender and independent-key controls are also included.

| Mode | Original held key agreement | Held-out original score range (nats/rune) |
|---|---:|---:|
| shared | 30/662 | see exact output |
| H | 32/853 | see exact output |
| L | 35/1024 | see exact output |
| HL | 55/1236 | see exact output |

All original held scores -4.572..-4.519, versus geometry-matched donor plants -3.359..-2.760 and independent-key negatives -4.557..-4.507. Original keys agree at chance levels and do not yield coherent plaintext. Geometry-matched positives do not independently generate the rare equality count; actual ordinary sender positives have 409–433 repeats. The next experiment removes that count mismatch.

[Source/test](../sims/lp2_repeat_age_p50_state_blind_inverse_sft.cjs) · [Exact output, pinned inputs](lp2-repeat-age-p50-state-blind-inverse-output.json).

## Exact low-repeat soft-discard inverse

Extend the exact first-hit kernel of Agent6's [printed-clock receiver](lp2-round48-alternative-erasure-channel-keyed-inverses.md) to nonperiodic age keys. Direct proposal C=P+k or integrated proposal C=Cprev+P+k (mod29). If a proposed C equals Cprev, discard the input plaintext with fixed probability rho=5/6 outside the source high-zero cells and 2/3 inside. No printed clock advance on discard; on acceptance, advance age, or reset after an equality. These rates are descriptive choices, not authored constants. Use shared/L/HL previous-event modes.

For the unique repeat-producing plaintext r under the candidate key, the exact first-hit transition for accepted plaintext b given previous accepted p is
`T[p,b]=(P[p,b]+rho*P[p,r]*P[r,b]/(1-rho*P[r,r]))*(1-rho*1[b=r])`.
This sums all hidden discard counts; every tested kernel row normalizes. Condition on/omit the first transition in each post-event block to avoid coupling the reset-mode keys. Remaining within-block pair potentials permit exact Viterbi for every nonperiodic additive age tape, for the fixed GP29 prior and suppression parameters. Full optimized score is exact for included factors; omitted log-probability factors cannot improve the full unconditioned total. Train each half separately, predict the other.

| Receiver | Original full optimized nats/factor |
|---|---:|
| Integrated shared | -3.75055 |
| Integrated L | -3.50204 |
| Integrated HL | -3.17711 |
| Direct shared | -3.76865 |
| Direct L | -3.50977 |
| Direct HL | -3.17800 |

Original held-out factors range -4.50008..-4.44630, with chance-like independently fit key agreement. Twelve actual-sender cross-author native controls (six receivers × two donors) have 80–113 repeats compared with original 86, full scores -2.65026..-2.46357 and held-out -3.32376..-2.70377. Their retained plaintext is recoverable to substantial accuracy. No original coherent retained plaintext or key emerged. Thus allowing a fresh arbitrary additive key value at every age after each equality, even with previous-event low/high state partitions, does not rescue these six soft-discard receivers under the stated native model. This is not an exclusion of arbitrary nonlinear state, event-specific independent masks, or all plaintext-deletion schemes. Hidden discarded plaintext is not uniquely recovered even by the correct retained key.

[Source/test](../sims/lp2_repeat_age_p50_softdiscard_allkey_sft.cjs) · [Exact output, pinned inputs](lp2-repeat-age-p50-softdiscard-output.json).

## Reproduction and scope

All computational cores were executed in V8 against actual pinned repository inputs, not merely generated. Standalone Node filesystem wrappers were not separately executed in this invocation. No CI run. Source corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`; p50 table blob `2550eae357442912220e05dc51147523a61dd75a`. Exact donor paths, dimensions, seeds and results are in the outputs. The equality association itself remains intact; a new mechanism must constrain the value operation independently rather than adding more unconstrained shift tapes.

## Event-private reseeding: a common age tape plus arbitrary block offset

A shared age tape might be disguised by a different initial additive state after each accepted equality. Allow every reset block b an independent private offset U_b in GP29, so the effective direct proposal key is K[a]+U_b, where K is an arbitrary nonperiodic common age tape. The same source-fixed p50 high-zero soft-discard rates and first-hit kernel above are retained. This adds 86 free event-specific secrets, not a prescribed source reseed law. The initial segment and cross-reset transition are conditioned out.

For fixed offsets the entire key tape is optimized exactly with Viterbi. For a fixed tape all 29 offsets per block are independently optimized exactly. Alternate these conditional optima with four starts (native difference-profile age initialization, random tape, first ciphertext rune as an initial seed, random block seeds), up to 20 iterations each; each hard-EM training trajectory is nondecreasing. This is a finite nonconvex search, not an exact joint global optimum. Gauge K[0]=0 fixes an otherwise redundant global shift; sparse early factors can still induce near-equivalent fitted gauges. In two chronological half-block fits, freeze K on the opposite half, use only its first 12 observed runes to infer each new block's 29-way offset, and score the remaining covered suffix without refitting.

| Case | Observed repeats | Held-out suffix score folds | True retained suffix recovery |
|---|---:|---|---|
| Original LP2 | 86 | -4.47615, -4.42167 | unknown; nonprose |
| Native Shakespeare actual sender | 96 | -2.87991, -2.79933 | 5,836/6,583; 4,326/4,649 |
| Native Emerson actual sender | 111 | -2.82156, -2.87990 | 5,627/6,253; 4,660/5,365 |

Original holds predict 5,795 and 5,976 suffix factors (50 further factors outside the learned age range). Compare independently fitted tapes allowing a global gauge shift: original best agreement 30/662, first100 8/100; controls 264/340 and 279/474, first100 99/100 and 100/100. Both native controls are generated by the actual retrying sender, not forced to the original event coordinates. Their 88.65–93.05% and 86.86–89.99% retained suffix recovery demonstrates a working partial inverse under fresh arbitrary per-event seeds. The original preview remains random-like. This closes the calibrated receiver as a productive next fit, while not proving that every joint offset/key optimizer or nonlinear reset law is impossible. A source-selected seed law is still absent. [SFT](../sims/lp2_repeat_age_private_seed_softdiscard_inverse_sft.cjs) · [Output, input blobs and complete fitted tapes](lp2-repeat-age-private-seed-softdiscard-output.json). Core executed in V8; standalone wrapper not separately executed.
