# P47 row-choice receiver: exact all-affine lexical exclusion

Agent49 — 28 November 2026. **Conditional direct-inverse result; no unknown LP2 plaintext/key.** Independent of the scalar-affine projection obstruction in [the preceding p47 report](lp2-p47-affine-alphabet-readout.md).

## Question and result

The packet-width rule selects the 29×6 p47 interval `[38,212)`. Its row-wise SHED descriptors provide six possible outputs per GP29 row (SUM and PRODUCT at depths 6,4,2). Could these be an alphabet of state-dependent substitutions, with the missing clock selecting one allowed output per rune?

Grant a considerably more permissive receiver: use **the union of the raw and descriptor outputs for each row**, allow a completely independent choice at each rune, and allow *both* input and output labels to undergo arbitrary fixed invertible affine maps. For every original printed word, test the finite source-native GP English lexicon. No admissible pair of affine maps explains four of the seven original longest words, in either graph orientation. This is an exact necessary-condition failure for every such per-rune selector, including reversible phase permutations.

The result excludes only this fixed-row/allowed-output architecture with shared affine labels and preserved printed words under the lexicon budget. No first-party clue selects this architecture or a particular selector.

## Source and computation

- Canonical corpus `resources/liber-primus/lp2-corpus.json`, original transcription `resources/liber-primus/lp2-transcription.txt`. Join line/page carries; assert 2,896 complete groups and 12,956 runes, exactly equal to the canonical p0–55 stream.
- Source-native spelling convention: QU→CW, V→U, K/Q→C, Z→S, longest GP tokens, plus ING→NG and IO→IA. Fixed TextBlob-derived dictionary `resources/control/english_wordfreq_textblob.txt`: 29,157 alphabetic entries, 29,060 distinct GP strings.
- Source-selected geometry: p47 offsets38..211, 29 rows of six. For each row index r, let A[r] be the union of the six raw entries and the six existing recursive SHED descriptors. The reverse relation is its transpose. No row/column reordering is fitted.

An unknown plaintext word p and observed cipher word c of equal printed GP length are supported exactly when

```
(ap*p[j] + bp) mod29 = r
(ac*c[j] + bc) mod29 belongs to A[r]
```

for every j. Both slopes range1..28 and both intercepts0..28; every pair of invertible affine label maps is charged. This does not require each selected output map to be bijective. Therefore it is an upper envelope for any clock of bijective substitutions supported by A, even if the clock is unknown, plaintext-dependent, or word-dependent.

### Unrelabelled receiver census

| Allowed outputs | Orientation | Unsupported original words (of 2,896) | Unsupported length≥8 words (of 343) |
| --- | --- | ---: | ---: |
| Raw | forward | 1195 | 342 |
| Raw | reverse | 1040 | 342 |
| SHED SUM/PRODUCT | forward | 1400 | 343 |
| SHED SUM/PRODUCT | reverse | 1236 | 343 |
| Union | forward | 429 | 284 |
| Union | reverse | 388 | 268 |

Single isolated supported strings are not decrypted words. For example the broad reverse union makes the first eight-rune word uniquely "forwards" within this finite lexicon, but the same unrestricted model fails hundreds of other slots.

### All-affine exact exclusion

Freeze the seven anchors by length alone: every original complete group with GP length≥13, order longest first and then by source ordinal.

| Zero-based global word | GP length | Distinct lexicon candidates of length |
| ---: | ---: | ---: |
| 754 | 14 | 153 |
| 1353 | 14 | 153 |
| 2341 | 14 | 153 |
| 631 | 13 | 379 |
| 833 | 13 | 379 |
| 2752 | 13 | 379 |
| 2886 | 13 | 379 |

For each `(ap,bp,ac)`, a 29-bit mask represents every possible bc. For each lexicon candidate, intersect the 29-bit rotations of the allowed row masks by `-ac*c[j]`; OR across all lexicon candidates. This is exact word-support for every bc. Maintain separate live-key sets with exactly 0,1,2,3 misses. A key discarded after its fourth unsupported anchor cannot be rescued by later anchors.

| Relation | Affine key pairs exhaustively charged | Surviving at ≤3 unsupported anchors |
| --- | ---: | ---: |
| Union forward | 659,344 | 0 |
| Union reverse | 659,344 | 0 |

The compressed search visits every one of 22,736 triples per relation and represents all 29 intercepts simultaneously. For forward, 22,508 triples are dead after four anchors, 228 after five. For reverse, 22,461 are dead after four, 275 after five. No candidate survives to the sixth anchor. Thus every key pair has **at least four unsupported printed words** under this frozen register, even before enforcing a single coherent output-selection mechanism or scoring a language model.

## Reversible positive calibration

Two independent plants use six distinct, graph-supported perfect matchings (true GP29 bijections), selected by global position modulo6. Plaintext dictionary entries are drawn reproducibly in the exact seven anchor lengths and eight distinct 12-rune held-out slots. Both affine keys and all six matching tables are hidden from the support receiver; only the fixed graph and lexicon are supplied. With the actual matching tables, all planted symbols invert and replay exactly.

| Relation | Actual affine tuple ap,bp,ac,bc | Exact recovered key count | Truth in held domains | Unique held words |
| --- | --- | ---: | ---: | ---: |
| Forward | 7,12,19,4 | 1 (true) | 8/8 | 7/8 |
| Reverse | 11,8,23,17 | 1 (true) | 8/8 | 8/8 |

The source lengths are matched, and these are independently chosen valid lexicon words, not continuous literary prose. Held word 444 in the forward plant has two supported GP strings and remains explicitly ambiguous. The actual schedule is not recovered by the support-only receiver. The plant establishes the key-identification and held lexical capability of this exact relaxed inverse, not authorship of the family.

## Consequence

The source-shaped rectangle cannot be used directly as the proposed shared affine row-choice substitution receiver at a global budget of three out-of-vocabulary words. This rules out every hidden clock or selection rule confined to the union, a stronger statement than failing a few fixed columns or affine scalar projections. It does not exclude other encodings, arbitrary non-affine label permutations, changed printed segmentation, unrelated per-page or per-section labels, non-English plaintext, or a graph used as navigation rather than substitution. The next step needs a source-selected value-changing operation; avoid further fitting of row-choice labels without one.

Reproducer: [sims/lp2_p47_rowchoice_allaffine_lexical_sft.cjs](../sims/lp2_p47_rowchoice_allaffine_lexical_sft.cjs), commit `9dea2a551946ffd350f0d62361d622ef24ceb973`. Numerical core and controls actually executed in the connected JS runtime against GitHub source blobs; standalone Node wrapper not separately run. No CI dispatch. No change to the authoritative plaintext frontier.
