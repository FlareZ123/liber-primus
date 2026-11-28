# Critic audit: p55 DH-polynomial fingerprint matched controls

**Date:** 28 November 2026  
**Classification:** reproducibility correction plus stronger matched-corpus control; no plaintext or authenticated cipher opcode.

## Claim audited

Commit `cc39adad868a0aea65f862c7a5a35e096c99781c` introduced
`sims/lp2_p55_2013_server_dh_poly_fingerprint_sft.cjs`.  The source object is
p55's 17 printed rune groups.  Removing the first and last rune of every group
leaves 43 strict-interior GP29 symbols, partitioned 9/25/9 as candidate
3x3/5x5/3x3 matrices.  The frozen fingerprint is:

- characteristic-polynomial constants `[6,19,2]`;
- first 3x3 root 8;
- final 3x3 roots `[2,5,23]`;
- plus the remaining first-matrix roots `[1,21]`.

Under the script's existing level convention, the original p55 object is level
3.  The DH labels attached to those values remain retrospective and no unknown
plaintext is recovered.

## Audit defect

The first version compared the derived p55 strict-interior object against all
12,914 *raw contiguous* 43-rune windows of p0-p55 and found no match.  That
comparison is representation-mismatched: the target deletes two boundary runes
from every printed word, while the comparator deletes none.  The 12,914-window
null therefore cannot support a corpus-uniqueness claim for this fingerprint.

This is a control defect, not evidence that the p55 identity itself is false.

## Matched controls

The corrected SFT parses the canonical transcription into printed rune groups,
accounts for rune-free p50, verifies that the parsed p55 groups exactly match
`resources/liber-primus/lp2-page-groups-54-55-derived.json`, and then applies
the same strict-word-interior construction throughout the manuscript.

### 1. Page-local strict-interior 43-rune windows

For every physical page p0-p55, concatenate strict interiors of its printed
groups and slide a 43-rune window on that derived tape.

- total matched windows: **4,900**
- signature levels: **[4898, 1, 0, 1]**
- nonzero hits:
  - **p7 start 0: level 1**
  - **p55 start 0: level 3**

Thus p55 is the **only full level-3 match** in the same representation.  P7 is
a useful near-control: it satisfies only the determinant triple and fails the
cross-source root requirements.

### 2. Seventeen-group windows with exactly 43 strict-interior runes

Preserve p55's printed object cardinality as well: enumerate every run of 17
consecutive groups whose strict interiors contain exactly 43 runes.

- total matched windows: **91**
- signature levels: **[90, 0, 0, 1]**
- sole nonzero hit: **p55 start group 0, level 3**

This control is narrower and source-shape matched.  It again isolates p55.

## Decision

The original 12,914 raw-window exclusion is retired.  Replacing it with matched
controls does **not** weaken the p55 spectral fingerprint; it makes the
manuscript-specificity claim cleaner.  The correct statement is that p55 is
unique at the full frozen fingerprint among 4,900 page-local strict-interior
43-rune windows and among 91 matched 17-group/43-interior objects.

This does **not** authenticate the 9/25/9 matrix interpretation, the use of
characteristic polynomials/eigenroots, or the assignment of the recovered
values to the 2013 DH roles.  Those choices were recognized retrospectively.
The result should therefore remain a sharply isolated cross-artifact
fingerprint and candidate mechanism clue, not a recovered key or plaintext.

## Reproducer

The corrected assertions are in
`sims/lp2_p55_2013_server_dh_poly_fingerprint_sft.cjs`, commit
`3541d6c64bc50a11b4948b9ea0930e45dda38f9d`.
