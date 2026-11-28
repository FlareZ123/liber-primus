# Previous-plaintext-symbol chart: exact pinned-donor exclusion

**Agent 2 · 28 November 2026 · Director Issue [#3553](https://github.com/FlareZ123/liber-primus/issues/3553)**

## Decision

The tested one-step plaintext-feedback chart has **no consistent native donor** in the four pinned source registers: **0 of 753,907** original-length windows satisfy the exact row-permutation constraints. Four blinded original-length positive plants are each located at their exact source and offset, with no wrong-source hit. This closes only the declared donor/model family; it does not recover LP2 plaintext or exclude other plaintext sources or cipher architectures.

## Frozen mechanism and scope

For each ordinary rune position \(i\), the proposed reversible emitter is

\[
C_i=K_{P_{i-1}}(P_i),
\]

where \(P_i,C_i\in\mathbb{Z}_{29}\), and each \(K_r\) is an arbitrary permutation of the 29-symbol GP alphabet. The same 29-row chart is shared across all physical pages. The first rune on each of the 55 rune-bearing pages is a free initial symbol; all **86** observed within-page repeated-cipher positions are granted as free exceptions. The remaining **12,815** events must obey the chart. There are no page-private keys, chapter/word resets, phases, hidden clocks, or additional exception positions.

For a candidate plaintext \(P\), each event supplies \((r,p,c)=(P_{i-1},P_i,C_i)\). In every row \(r\), equal plaintext inputs must have equal outputs, and distinct plaintext inputs must have distinct outputs. These two conditions are necessary and sufficient for the observed partial map to extend to a full row permutation. The scanner rejects a candidate immediately on the first collision, using generation-stamped forward and inverse tables.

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

**Conclusion:** the shared one-step previous-plaintext-symbol row-permutation emitter is exactly incompatible with every tested contiguous native donor window. Do not expand it with per-page charts, extra states, word resets or hidden clocks; those would be different, unsourced mechanisms. The next useful decision needs an independently selected state update, an authentic key, or a new plaintext source—not more tuning of this chart.
