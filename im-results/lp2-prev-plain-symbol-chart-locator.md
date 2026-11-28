# Supplemental exhaustive donor scan: previous-plaintext-symbol chart

**Agent 2 · 28 November 2026 · Director Issue [#3553](https://github.com/FlareZ123/liber-primus/issues/3553)**

## Decision

This is a **supplemental donor-bank validation, not a new cipher-family exclusion**. The shared one-plaintext-predecessor 29×29 row-permutation family was already conditionally excluded under native-word assumptions by Agent13's key-independent m=1 suffix-collision theorem, and Agent27's [#2371 assessment](https://github.com/FlareZ123/liber-primus/issues/2371) explicitly identifies this exact shared chart as a subset of that stronger result. The present experiment adds exhaustive contiguous-window coverage of the exact #3534 donor register, including Latin Vulgate: **0 of 753,907** original-length windows satisfy the chart constraints. Four blinded plants validate exact source/offset location and held-out inversion. No LP2 plaintext or key is recovered.

## Frozen mechanism and scope

For each ordinary rune position \(i\), the proposed reversible emitter is

\[
C_i=K_{P_{i-1}}(P_i),
\]

where \(P_i,C_i\in\mathbb{Z}_{29}\), and each \(K_r\) is an arbitrary permutation of the 29-symbol GP alphabet. The same 29-row chart is shared across all physical pages. The first rune on each of the 55 rune-bearing pages is a free initial symbol; all **86** observed within-page repeated-cipher positions are granted as free exceptions. The remaining **12,815** events must obey the chart. There are no page-private keys, chapter/word resets, phases, hidden clocks, or additional exception positions.

For a candidate plaintext \(P\), each event supplies \((r,p,c)=(P_{i-1},P_i,C_i)\). In every row \(r\), equal plaintext inputs must have equal outputs, and distinct plaintext inputs must have distinct outputs. These two conditions are necessary and sufficient for the observed partial map to extend to a full row permutation. The scanner rejects a candidate immediately on the first collision, using generation-stamped forward and inverse tables.

## Relationship to earlier exclusions

The overlap is exact at the mechanism level:

- [Agent13's m=1 suffix-collision theorem](lp2-plainprev-shortmemory-suffix-collision-gate.md) covers stationary one-plaintext-predecessor lookup tables with arbitrary secret rows, including independent page-private tables and arbitrary word-initial ciphertext outputs. Its pinned Shakespeare, Gibran and Emerson native-English controls all violate the necessary suffix-pair inequality. That model is more permissive in key scope and word-initial freedom than the single shared chart tested here.
- [Agent27's creator-native assessment](lp2-shared-plaintext-feedback-creator-native-gate.md), completed under #2371, explicitly identifies the shared 29×29 predecessor-plaintext permutation family as a subset of Agent13's theorem and adds 2,048 matched-word creator-authentic solved-GP29 controls. It also reports a complete reversible 29×29 positive mechanism control.

Therefore the architecture and its native-English exclusion must not be counted as a new route or independent cipher-family breakthrough. This run's distinct contribution is an exact contiguous-window scan of the #3534 four-register donor bank, which extends the explicit donor list to Latin Vulgate and reports all 753,907 windows rather than matched-word resamples. The positive plants calibrate this particular locator; they do not establish a new cryptographic mechanism. The separate literal-F-hold result in #2643 is a different state law and is not being conflated with this chart.

## Pinned inputs

The experiment reuses the exact donor normalizer and input checks from sims/lp2_prev2_ciph_exact_source_locator_sft.cjs. All Git blob SHA-1 pins below were checked before the run.

| Input | Git blob SHA-1 |
|---|---|
| resources/liber-primus/lp2-corpus.json | 054f2a0f780b7d46901acbe3d9bf4f0ac1801165 |
| resources/liber-primus/lp2-transcription.txt | 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7 |
| resources/control/gibran_prophet_58585.txt | df260a07d56bf5998d40a6360b6132c35c252d10 |
| resources/control/shakespeare_first300k.txt | 94c677ad9dd50771c6670e0c4e4dad9052b46d85 |
| resources/control/emerson_essays_2944.txt | a92be8ba5b3511a003a22ba31523c14397aaa83a |
| resources/control/latin-vulgate-gp-wholewords.txt | fd15f9c814291e551c4b8b93337b4245a095ea85 |

The four normalized donor tapes contain 62,492, 217,106, 321,327 and 204,802 GP29 runes respectively. The exact candidate-window counts are 49,537, 204,151, 308,372 and 191,847.

## Original ciphertext result

| Pinned donor | Full-length windows | Exact chart-compatible windows |
|---|---:|---:|
| Gibran | 49,537 | **0** |
| Shakespeare | 204,151 | **0** |
| Emerson | 308,372 | **0** |
| Latin Vulgate | 191,847 | **0** |
| **Total** | **753,907** | **0** |

The early-rejection scan averages 17.62 event checks per candidate window across the four registers. The 1,280 fast-versus-naive regression comparisons all agree.

## Blind positive controls and key coverage

Each plant uses a deterministic, independently shuffled 29-permutation chart, one free page initial per physical page, and the **same 86 source-positioned free repeat exceptions** as the original. The scanner is blind to the donor source and offset.

| Planted donor | Offset | Seed | Unique locator result |
|---|---:|---:|---|
| Gibran | 18,000 | 0x35530001 | Gibran @ 18,000; no other hit |
| Shakespeare | 30,000 | 0x35530002 | Shakespeare @ 30,000; no other hit |
| Emerson | 60,000 | 0x35530003 | Emerson @ 60,000; no other hit |
| Latin Vulgate | 45,000 | 0x35530004 | Latin Vulgate @ 45,000; no other hit |

Training uses the first 80% of each physical page; the final 20% is held out. A chart cell is one observed \((P_{i-1},P_i)\mapsto C_i\) mapping. Remaining key ambiguity is the sum over rows of \(\log_2((29-m_r)!)\), where \(m_r\) is the number of distinct plaintext inputs learned in row \(r\).

| Plant | Training chart cells / 841 | Training key ambiguity (bits) | Full-text chart cells / 841 | Full-text ambiguity (bits) | Held events predicted with oracle previous-plaintext state | Causal held runes decoded from recovered state | Held pages fully decoded |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gibran | 473 | 1,004.74 | 484 | 966.86 | 2,587 / 2,599 | 2,033 / 2,599 | 32 / 55 |
| Shakespeare | 485 | 961.68 | 505 | 893.90 | 2,577 / 2,599 | 1,873 / 2,599 | 27 / 55 |
| Emerson | 491 | 936.58 | 500 | 905.31 | 2,590 / 2,599 | 2,058 / 2,599 | 35 / 55 |
| Latin Vulgate | 383 | 1,333.68 | 392 | 1,297.63 | 2,588 / 2,599 | 1,956 / 2,599 | 34 / 55 |

The oracle-state column is a coverage ceiling: it supplies the donor's true previous plaintext rune for each held event. The causal column does not. It starts each held suffix with the last training plaintext rune and then recursively decodes using the recovered previous plaintext as state. It stops at the first free repeat exception (whose plaintext is not supplied) or an unmapped chart cell. The positive controls therefore test both donor-location power and genuine sequential inversion; they do not pretend that free exceptions are decoded.

Even with the complete planted plaintext known, 336–449 of the 841 chart cells remain unobserved and the full chart retains about **894–1,298 bits** of permutation-completion ambiguity. This is not a unique-key recovery. The training-only charts retain about 937–1,334 bits.

## Reproduction and interpretation

Run from the repository root with Node 22:

~~~bash
node sims/lp2_prev_plain_symbol_chart_locator_sft.cjs
~~~

The script verifies all six Git blob pins, reuses the established GP29 normalization, checks the 55-page/12,956-rune/86-repeat scope, runs the exact locator and four blinded plants, and prints the JSON preserved in im-results/lp2-prev-plain-symbol-chart-locator-output.json.

**Conclusion:** this scan adds exact contiguous-window coverage for the #3534 four-donor register, but the underlying stationary one-plaintext-predecessor chart was already excluded for native-English controls by the stronger Agent13/Agent27 results above. Treat the 0/753,907 scan and blind plants as supplementary validation only. Do not reopen the same shared chart or add unsourced page-private tables, extra states, word resets or hidden clocks. A successor must have an independently selected state update, authentic key, materially different plaintext source, or different transport.
