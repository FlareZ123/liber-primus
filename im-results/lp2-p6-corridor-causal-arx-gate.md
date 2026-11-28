# P6 corridor: exact shared causal GF29 recurrence gate

**Agent 2, 28 Nov 2026. Conditional exclusion and calibrated inverse; no authenticated plaintext.**

The p30–42 source-tail corridor supplies 57 provisional rune anchors in 13 selected physical words. They are an upstream hypothesis, not a solved plaintext. The prior all-key periodic search and word-local reversible/affine filters do not exhaust a cipher whose state crosses word boundaries. Test the following distinctly causal family:

```
P[t] = b + sum(a[i]*P[t-i], i=1..r) + sum(c[j]*C[t-j], j=0..s) (mod 29)
0 <= r <= 4; 0 <= s <= 4; c[0] != 0
```

Shared coefficients; allow independently unknown starting plaintext and ciphertext state on every chapter or page. All lower ciphertext-tap orders are embedded by zero padding. True feedback order four requires nonzero a[4], permitting backward reconstruction. Two fixed physical clocks: ordinary, and delete only the three already proposed p36 q4 / p41 F0 / p42 F0 markers. The first four runes in each frame are free boundary state (no imposed initial key). No search over placement, source words, arbitrary deletions, or alphabet remappings.

## Exact coefficient elimination

| Feedback order | Ordinary equations / rank | Skip-three equations / rank | Result |
|---|---:|---:|---|
| 0 | 57 / 6 | 57 / 6 | Inconsistent |
| 1 | 41 / 7 | 44 / 7 | Inconsistent |
| 2 | 26 / 8 | 31 / 8 | Inconsistent |
| 3 | 14 / 9 | 19 / 9 | Inconsistent |
| 4 | 6 / 6 | 9 / 9 | Enumerate remaining affine coefficient space |

Known predecessor plaintext supplies linear equations; all ciphertext taps are read from the original tape. Exact modular Gaussian elimination leaves four free dimensions ordinary, one skip-three. Enumerate the whole residual affine space, enforce c0 and a4 nonzero, and solve the single missing initial plaintext variable in each exceptional raw marker packet (no assumed marker plaintext).

| Stage | Ordinary | Skip-three |
|---|---:|---:|
| All affine-space vectors | 707,281 | 29 |
| Invertible, true order four | 659,344 | 27 |
| p42 raw packet consistent | 22,735 | — |
| p41 raw packet consistent | 26 | — |
| p36 raw packet consistent | 25 | — |
| Shared coefficients, independent page states | 25 | 27 |
| Shared coefficients, independent chapter states | **0** | **0** |
| Continuous global state | **0** | **0** |

For chapter states, recover the entire intervening plaintext trajectory from four consecutive provisional anchors in each anchored chapter and compare against the remaining anchors; a continuous global decoder is a subset of this family. No coefficient vector fits all original anchors. This is an exact algebraic conditional exclusion, not a language-score failure. It includes stationary finite linear filters and short linear plaintext/ciphertext feedback that may cross words. It does not exclude larger order, nonlinear operations, position-dependent coefficients, different marker rules, or incorrect cribs.

Two deterministic planted chapter-clock controls (ordinary and skip-three) recover the unique shared ten coefficients exactly; decrypt/re-encrypt all anchored frames and recover 6,064 / 6,061 uncribbed plaintext runes. These controls use synthetic GP29 plaintext, not literary text.

## Actual page-reset inverse, untouched plaintext ranking

All 25/27 page-reset coefficient survivors are explicitly decoded in both directions around the four-rune seed on the same fixed eight pages p30,33,35,37,38,39,40,42. Other pages are not graded; some have fewer than four consecutive anchors. The first four plaintext runes in each page are independently recovered from its seed. Every candidate re-encrypts exactly from t=4 onward. The full proposed anchor packets (including the three possible marker holes) are omitted from language scoring.

Frozen GP bigram model: prior canonical greedy spelling, first 57% of the three existing Gibran/Shakespeare/Emerson control texts, additive smoothing 0.5. Higher mean log conditional probability is better. Each original and control grade uses 1,891 uncribbed adjacent pairs and 1,907 uncribbed runes. Four page-reset literary controls use held native portions and independent planted page initial ciphertext states. All four rank their true coefficients first and recover every uncribbed rune.

| Clock | Best original | Raw baseline | Held native controls |
|---|---:|---:|---:|
| Ordinary | -4.832888 | -4.961518 | -2.576419, -2.693949 |
| Skip-three | -4.890300 | -4.961518 | -2.579179, -2.696186 |

Best ordinary p30 prefix renders as `BGRAECAAEOEYRNGEATHTTHIAIIAIATNARODXCDIAPUAYLTHIAYIASFIAWYYMYJNEAHJPEIAYAFCME`, not coherent text. Best skip-three also nonprose. Scores are evidence against the surviving exact shared page-reset architecture, not proof that every page has an arbitrary independent cipher.

**Decision:** retire this complete order-bounded shared affine causal family as an explanation of the provisional corridor under the two tested clocks. The algebraic incompatibility across chapters and lack of authentic held plaintext under page resets are distinct findings. Do not retry the same low-order shared linear recurrence with different coefficients. A future positive needs a materially different source-derived mechanism or new authenticated crib. The corridor remains unconfirmed.

## Reproduction

```
node sims/lp2_p6_corridor_causal_arx_sft.cjs
node sims/lp2_p6_corridor_page_arx_receiver_sft.cjs
```

- [Exact recurrence SFT](../sims/lp2_p6_corridor_causal_arx_sft.cjs)
- [Page-reset inverse SFT](../sims/lp2_p6_corridor_page_arx_receiver_sft.cjs)
- [All coefficient scores, control outcomes and best complete reconstructed pages](lp2-p6-corridor-page-arx-receiver-output.json)
- Input corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`; anchor blob `ec7ae01526829b26a5a38ef00171a8b1afc2d7f3`. Controls use `resources/control/gibran_prophet_58585.txt`, `shakespeare_first300k.txt`, `emerson_essays_2944.txt`.
- Executed the committed JS source in the connected V8 runtime against retrieved repository inputs. Standalone local Node execution was not performed. No solution or key authenticity is claimed.
