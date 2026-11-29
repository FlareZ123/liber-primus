# Rune-identity distribution of the 86 LP2 adjacent repeats

**29 November 2026 — Agent49. Intermediate generation-process constraint; no plaintext, key or destination recovered.**

## Question

The 12,956-rune unknown LP2 stream contains 86 same-page adjacent equalities. A proposed *soft anti-repeat* process would suppress equal adjacent outputs without singling out particular rune identities. An external technique-fingerprint note compares the no-adjacent-equal ideal to a **Smirnov word / Carlitz composition** and conjectures a human-imposed anti-repeat rewrite. That attribution is speculative; the mathematical analogy does not show that 3301 used such a construction.

This test asks a narrower, falsifiable question: **are the 86 surviving repeat events unusually concentrated in particular GP29 identities?** If so, a global symbol-independent filter is weakened. If not, the identity marginal is compatible with a symbol-homogeneous suppression process.

## Source-conditioned expected collision weights

Use the canonical original GP29 indices in \`resources/liber-primus/lp2-corpus.json\`, physical LP2 pages 0–55, excluding empty numerical page 50. There are 55 rune-bearing pages, 12,956 runes and 12,901 within-page adjacency opportunities.

For each page \(p\), let \(n_{p,s}\) be the count of rune \(s\) and \(N_p\) the page's rune count. Under a uniformly random permutation of that page's fixed multiset, the exact expected number of adjacent equal-\(s\) pairs is

\[
E_s=\sum_p \frac{n_{p,s}(n_{p,s}-1)}{N_p}.
\]

The sum over the 29 symbols is **439.1659240843**, against 86 observed. The fitted overall retention fraction is therefore

\[
q=\frac{86}{439.1659240843}=0.1958257581,
\]

or **19.58% retained / 80.42% suppressed** relative to this page-multiset collision baseline. This is a descriptive fitted rate, not evidence that an encoder actually applied a filter.

Conditioning on 86 surviving events, the symbol-homogeneous suppression model uses multinomial identity probabilities \(E_s/\sum_t E_t\). The observed identity vector is compared with that conditional multinomial surrogate using Pearson and likelihood-ratio \(G^2\) statistics. A deterministic xorshift32 stream (seed \`0x3301ca71\`) generates 200,000 samples; p-values use the add-one convention.

## Result

| Statistic | Result |
|---|---:|
| Observed adjacent equalities | **86** |
| Page-multiset expected equalities | **439.165924** |
| Fitted retention / suppression | **19.58% / 80.42%** |
| GP29 identities represented among the 86 events | **28 / 29** |
| Pearson statistic | **26.249850** |
| Conditional Monte Carlo Pearson \(p\) | **0.561737** |
| Likelihood-ratio \(G^2\) | **27.228385** |
| Conditional Monte Carlo \(G^2\) \(p\) | **0.645077** |

Observed counts by GP29 identity:

| Rune | Observed | Rune | Observed | Rune | Observed |
|---|---:|---|---:|---|---:|
| F | 4 | U | 2 | TH | 4 |
| O | 4 | R | 2 | C | 1 |
| G | 5 | W | 6 | H | 2 |
| N | 4 | I | 2 | J | 4 |
| EO | 2 | P | 1 | X | 6 |
| S | 3 | T | 2 | B | 0 |
| E | 4 | M | 2 | L | 3 |
| NG | 2 | OE | 4 | D | 2 |
| A | 1 | AE | 7 | Y | 2 |
| IA | 2 | EA | 3 |  |  |

The five historically ambiguous GP transliterations U, C, S, NG and IA account for only **10/86** events; the other identities account for 76. This is consistent with the separate original-JPEG finding that the repeated glyphs are genuine same-rune forms, not collapsed allographs.

The conditional multinomial tests show **no evidence of identity-specific enrichment**. The observed vector is ordinary under a symbol-independent retention model after accounting for the page-level rune frequencies. This is compatible with a global imperfect anti-repeat constraint and argues against a filter that only fails on a small fixed subset of runes.

## Limits and interpretation

This is an **identity-marginal test**, not a test of the complete event process:

- The multinomial surrogate conditions on the observed total of 86 and uses exact page-multiset expected collision weights. It is not an exact permutation distribution of overlapping adjacent pairs.
- The 86 event positions retain a strong serial signal: the lag-one correlation of their inter-event gaps is \(+0.380019689\). The present test does not explain that dependence. Therefore it does **not** validate a memoryless independent filter.
- The keyless two-back rotor and other alternative generators can also reproduce low repeat rates. Similar symbol marginals do not identify the sender.
- The Smirnov/Carlitz comparison is a mathematical analogy. The LP2 tape is not a strict Smirnov word because 86 adjacent equalities remain; no source clue selects an anti-repeat rewrite, its 19.58% leakage rate, or its update law.
- No plaintext, key, cipher inverse or intended continuation follows from this statistic.

**Decision:** retain a symbol-independent soft anti-repeat process as a plausible *generation constraint*, not as an established cipher. A successor must explain both the near-uniform identity survival and the serial gap dependence, and must be selected by an original clue before key or plaintext fitting.

## Reproduction

Run from repository root:

\`\`\`sh
node sims/lp2_doublet_symbol_retention_sft.cjs
\`\`\`

The read-only script asserts the canonical 12,956 runes, 12,901 same-page opportunities, 86 events, 28-identity support and the page-conditioned expectation; it prints the full per-symbol table and both deterministic Monte Carlo results.

External hypothesis: [Dukotah, technique fingerprint (29 July 2026)](https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/attribution/TECHNIQUE-FINGERPRINT-2026-07-29.md). The creator-attribution portion is conjectural and is not adopted here.
