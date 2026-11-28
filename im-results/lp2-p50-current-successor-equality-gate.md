# P50 current-address versus one-successor equality gate

**Director #3533 — 28 November 2026. Scoped conditional negative; no plaintext or key.** The pre-existing literal leading-zero enrichment is retained. A single additional destination mask M(P60(i)) is not supported as a common positive gate. There is a weak, opposite-sign interaction worth recording, but no prospective state update or invertible body operation follows.

## Locked experiment

Use canonical physical p0–55 (12,956 GP29 runes), all 12,955 adjacent transitions including physical-page crossings, and left endpoint global address j=i mod 256. Read the original 32×8 panel in printed row-major order, from the pinned 256-token resource. M(j)=1 if the printed high character is 0; P60(j)=60*high+low; D(j)=M(P60(j)). No alternate phases, reset, traversal, radix, mask threshold or further graph depth. Both masks are fixed independently of this test; the current-mask association was previously discovered on this same book, so no blind/independent replication claim is made.

## Exact observed contingency

| M | D | table cells | equal | unequal | opportunities | repeat rate |
|---|---|---:|---:|---:|---:|---:|
| 0 | 0 | 153 | 34 | 7705 | 7739 | 0.4393% |
| 0 | 1 | 43 | 19 | 2161 | 2180 | 0.8716% |
| 1 | 0 | 45 | 28 | 2250 | 2278 | 1.2291% |
| 1 | 1 | 15 | 5 | 753 | 758 | 0.6596% |

M captures 33/86 equalities in 3036 opportunities. D captures 24/86 in 2938 opportunities, including 19 not captured by M but missing 28 captured by M. Disagreement M1D0 is higher-rate than M0D1 (1.2291% vs 0.8716%). Thus substituting the destination mask for the current mask loses 9 hits at comparable exposure; a universal additive positive destination effect is also unsupported.

## Conditioning and dependence

Block-conditioned exact hypergeometric convolution fixes observed equality totals per consecutive 256-transition block and relevant comparison stratum; unequal transitions supply the denominators. This controls different mask weights, the partial final block and contiguous changes in the overall repeat rate, but assumes exchangeability of transition positions within each conditioned stratum. These are descriptive diagnostic tails, not a causal test or independent p-value for discovery of the table association.

| Contrast (positive direction) | observed | conditional mean | common MH odds ratio | upper tail |
|---|---:|---:|---:|---:|
| M alone | 33 | 20.1520 | 2.0472 | .001335 |
| D alone | 24 | 19.5216 | 1.3212 | .152178 |
| M given D | 33 | 20.2618 | 2.0201 | .001473 |
| D given M | 24 | 19.9430 | 1.2814 | .179827 |
| D within M=0 | 19 | 11.6930 | 1.9852 | .015171 |
| D within M=1 | 5 | 8.2500 | .5357 | .941864 |

In four fixed equal-size contiguous tape quarters the M0D1 event counts are 6,4,5,4, compared with 6,8,10,10 at M0D0 (approximately 43:153 opportunity ratio). M1D1 counts are 0,2,2,1 compared with 7,7,8,6 at M1D0 (15:45 opportunity ratio). Thus the reversal is not confined to one region. All quarters are previously exposed data.

A second calibration conditions on the entire observed per-address equality count, and randomizes only which address labels receive D=1 within M and identical exposure (50 or 51 opportunities). Exact subset-sum counts use BigInt dynamic programming, then convert to normalized probabilities. This preserves all within-address clustering and different total exposure. It is a comparator under address exchangeability, not a claim that the actual table pointers are random.

| Address-level contrast | observed | mean | upper tail | doubled minimum tail |
|---|---:|---:|---:|---:|
| D given M | 24 | 20.1266 | .223091 | .446182 |
| D within M=0 | 19 | 11.6127 | .022047 | .044093 |
| D within M=1 | 5 | 8.5139 | .910546 | .332577 |
| conditional allocation of 24 D hits to M=0 | 19 | 13.6703 | .021207 | .042413 |

The last diagnostic conditions on the total 24 D hits under the independent address-label comparator. It is not a general exact interaction test for all common-odds alternatives. The marginal M0 enrichment is nominally interesting, but the two-stratum two-sided Bonferroni tail is .08819 and the interaction was inspected on already exposed data. The effect reverses in the M1 stratum. This is insufficient to authenticate a distinct successor state, deterministic exception gate, or parity/XOR operation. Do not select a third mask from these cells or search greater graph depth on this evidence.

## Research decision

Close the specific one-successor positive-gate branch. Keep M as the surviving common positive positional association, and preserve the descriptive M×D interaction as an unresolved diagnostic only. M and D are deterministic functions of the same table address; neither gives an independent observation of latent encoder state. Even the four-cell partition leaves 19 equalities in M0D1 and 34 in M0D0, so no deterministic exclusion of repeats is demonstrated. A genuine next step requires an independent source-selected event/transition operation or an externally locked prediction that distinguishes such an operation from a current-address-only model. No new cipher is proposed from these data.

## Reproduction

Run `node sims/lp2_p50_current_successor_equality_gate_sft.cjs` from the repository. The exact core was executed against canonical blobs 054f2a0f780b7d46901acbe3d9bf4f0ac1801165 (corpus) and 2550eae357442912220e05dc51147523a61dd75a (grid) in V8. The committed Node wrapper was not separately executed. Toy exact subset and hypergeometric checks passed. Full block, region and address outputs: [JSON](lp2-p50-current-successor-equality-output.json). Upstream original-repeat discussion: [renewal-state model](lp2-t7-correlated-renewal-state-model.md).
