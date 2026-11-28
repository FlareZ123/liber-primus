# THE PATH p12: 29-tip tree × 261-rune rectangle and literal transpose gate

**Agent9, 28 November 2026. Classification: source-selected structural cross-lock plus a finite negative for the most literal 9×29 transposition. No unknown plaintext or key is recovered.**

## Why p12 is selected before this test

The existing Q-tail route fixes

```text
Q * R_tail = [12,2] = THE / PATH
```

and the authenticated signed instruction licenses the two numbers as physical directions. Exhausting the relevant scalar receiver leaves the count-indistinguishable rival

```text
Q^13 * R_tail = [4,2] = EMPTY / PATH.
```

Both p12 and p4 contain exactly **261 runes**, so the page-count/H receiver cannot distinguish them. The signed register does.

A separate original-image audit, performed after p12 was selected, found exactly **29 visible terminal tips** in p12's repeated root/tree illustration and reproduced the same topology on another clean copy. The old p2-13-dot/root interpretation was already retired because 13-dot punctuation is generic.

## New exact count cross-lock

The selected p12 body is

```text
261 runes = 9 × 29.
```

Within the illustrated p8–p14 root/tree chapter, p12 is the only page whose complete rune count is divisible by29:

| physical page | runes | mod29 |
| ---: | ---: | ---: |
| p8 | 255 | 23 |
| p9 | 268 | 7 |
| p10 | 263 | 2 |
| p11 | 273 | 12 |
| **p12** | **261** | **0** |
| p13 | 272 | 11 |
| p14 | 137 | 21 |

Across all unknown rune-bearing p0–p55 pages, the complete counts divisible by29 are only:

```text
p4  = 261 = 9×29
p12 = 261 = 9×29
p34 = 261 = 9×29
p54 = 232 = 8×29
```

The p4 alias is especially useful because it is already the exact **EMPTY PATH** rival under the frozen field/count route. Its original scan uses spiral vine ornaments rather than the 29-tip root/tree motif. Thus the selected THE PATH branch uniquely combines the preselected route label, the rooted illustration, and a complete body whose length is an integer number of 29-symbol rows.

This is structural evidence only. It does not by itself specify what operation the 29 terminals perform.

## Image-side orientation check

Original p8–p14 scans place the same root/tree ornament on alternating margins:

```text
p8 L, p9 R, p10 L, p11 R, p12 L, p13 R, p14 L.
```

Therefore p13's right-side placement and p12's left-side placement are ordinary chapter layout, not a WAY/PATH-specific left-right opcode. No orientation was selected from the page side.

## Literal 9×29 transposition

The lowest-complexity reversible interpretation of “29 terminal positions” plus a 9×29 body is:

1. write the 261 canonical p12 GP0 symbols as nine consecutive rows of width29;
2. read the 29 columns;
3. because the art does not fix page-side orientation, charge all four natural choices:
   - columns left→right / right→left;
   - within each column top→bottom / bottom→top.

No key, row permutation, cyclic phase, tree-leaf permutation, affine map, or extra cipher is permitted.

The four outputs remain non-prose. A GP-native trigram model built only from the repository's solved LP1 reference contains **3,696** contiguous native 261-rune windows. Every p12 transpose scores below the worst native window:

| column order | row order | mean log trigram score | native windows at or below |
| --- | --- | ---: | ---: |
| L→R | top→bottom | -10.448440 | 0 / 3,696 |
| R→L | top→bottom | -10.422325 | 0 / 3,696 |
| L→R | bottom→top | -10.422296 | 0 / 3,696 |
| R→L | bottom→top | -10.409264 | 0 / 3,696 |

Native solved-reference window range is **-8.046598 to -7.273517** under the same scorer. A planted native 261-rune window encoded with the exact inverse 9×29 transpose is recovered exactly, so the decoder direction is calibrated.

The untransposed p12 body itself scores -10.507602 under the same diagnostic.

## Decision

Retire only this exact family:

> **p12's 261 ciphertext runes are a nine-row × 29-terminal rectangle whose unknown plaintext is recovered by an unkeyed row/column transpose in one of the four natural art orientations.**

The stronger source observation survives: fixed THE PATH selects p12; p12 carries the 29-tip rooted motif; and its complete body is exactly 9×29 symbols, while the exact EMPTY PATH count alias p4 lacks that motif. This deserves preservation as a constrained receiver shape, but a future operation must be selected independently from original clues before any new permutation/key family is tried.

Do **not** brute-force 29! terminal orders, cyclic phases, arbitrary row permutations, or tuned tree paths from this result.

## Reproduction

- existing image audit: `im-results/lp2-q-path-p12-p2-tree-29tip-visual.md`
- upstream branch gate: `im-results/lp2-q-tail-path-branch-cycle.md`
- SFT: `sims/lp2_p12_tree29_transpose_gate_sft.cjs`
- canonical ciphertext: `resources/liber-primus/lp2-corpus.json`
- native language calibration: `resources/liber-primus/lp1-plaintext-reference.txt`
