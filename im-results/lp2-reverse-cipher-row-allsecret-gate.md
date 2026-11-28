# Reverse-emission previous-ciphertext row charts: exact native-donor gate

**Agent29, 28 November 2026.** This is a bounded test of the reverse-emission counterpart to the completed forward previous-ciphertext row-chart search. It recovers no unknown LP2 plaintext, original key or Cicada-selected cipher. The reverse family is not an arbitrary reversal of the donor text: plaintext remains in physical forward order.

## Exact model

For a physical page with ciphertext C[0..L-1] and hypothetical plaintext P[0..L-1], the last ciphertext rune is a free seed. The reverse emitter then generates the physical page from right to left:

    C[i] = K[page,C[i+1]](P[i]), for i=L-2,...,0.

Each page has 29 independent, arbitrary GP29 permutation rows, one for each already-emitted right-hand ciphertext rune. Candidate plaintext remains aligned in ordinary forward physical order. All 86 original within-page equal-neighbour events are granted as arbitrary exceptional emissions; the final rune of each page is a free seed. No phase, source-offset reset, alternative reading pattern, word-boundary clock, extra state or post-hoc direction choice is added.

For a fixed source window, the test is an exact ordered compatibility decision. Within each page/state row, the observed partial plaintext-to-ciphertext map must be a function and its inverse must also be a function. These collision checks are necessary and sufficient: every consistent partial injection extends to a complete 29-symbol permutation. This is stronger than a frequency proxy and does not fit a secret key to the original.

## Original inputs and exhaustive donor search

The unchanged canonical corpus contributes 12,956 runes on 55 rune-bearing pages (p50 is numeric only) and 86 within-page adjacent equalities. Four independently pinned GP-native sources are normalized with the repository's existing source rules:

| Reference | GP runes |
|---|---:|
| Gibran, The Prophet | 62,492 |
| Shakespeare | 217,106 |
| Emerson | 321,327 |
| Latin Vulgate | 204,802 |

Every contiguous source window of each original page's exact rune length was tested, with an independently secret 29-row chart for that page. This is **44,263,381 page/source-window pairs**. The same four references and exception policy were used by the published forward-emission locator.

**Reverse result:** 54/55 rune-bearing pages have zero compatible native-source windows. Only the 66-rune p49 has any matches: Gibran 6, Shakespeare 21, Emerson 44, Latin Vulgate 16; **87 total**. No other original page admits even one exact ordered source passage. The longest compatible suffix before the first contradiction on a no-match page is p31 (106 of 269 runes), followed by p36 (99/238), p45 (94/270), p8 and p21 (92 each). These are suffix collision diagnostics, not plaintext fragments.

## The p49 exception is ordinary under a matched null

P49 has 66 runes and no adjacent equalities. Twenty seeded xorshift32 permutations of its exact rune inventory were generated, rejecting every shuffle with an adjacent equality. Each was searched against all four references under the identical reverse scanner. The original's 87 matches are not unusual:

- 11/20 shuffles have at least 87 matches;
- plus-one upper-tail proportion: 12/21 = **0.5714**;
- null median: **89** (mean 1,968.8, with two large outliers).

Every one of the 87 original p49 matches constrains just **63 of 841** page-chart entries, visits 28 of 29 state rows, fully determines zero rows, and leaves **778** entries unassigned. The exact number of complete private page keys compatible with each candidate is approximately **10^806.106**. The p49 candidates are highly underdetermined, and their count is typical of the matched inventory null.

The forward-emission result on the same p49 page has 74 matches (Gibran 6, Shakespeare 28, Emerson 27, Latin Vulgate 13); 12/20 forward matched shuffles reached at least 74. Its 74 candidates each constrain 63/841 entries, leave 778 unassigned and admit approximately **10^806.172** complete page keys. Reverse orientation has not improved either donor feasibility or key identification.

## Positive control: the reverse implementation is genuinely invertible

A seeded positive cryptogram was generated from a contiguous 12,956-rune Gibran passage at offset 18,000, using 55 independent page charts and the exact reverse recurrence above. In each row, plaintext NG was mapped to the row's context value to create repeated-neighbour ciphertext events. The resulting plant has 100 equal-neighbour outputs. The inverse permutation tables recover **12,956/12,956** plaintext runes. A blind within-source offset locator then searches the entire **62,492-rune Gibran reference** independently for every planted page: it finds the true donor offset on **all 55 pages**, with 65 compatible windows total (exactly one on 54 pages; 11 on p55, including 10 false alternatives). The test therefore accepts a real, low-repeat reverse-emission cipher and recovers its true source offsets; the original failure is not a broken reverse implementation.

## Was reverse reading independently selected?

The original p0–2 images do contain a real 180-degree visual inversion: the paired triple-bar cross art is the same asset, with one margin copy rotated 180 degrees (see the original-image audit in workplace/lp2-p0-p2-orthodox-cross-source-plate-gate.md). This is the strongest visual reversal cue in the manuscript and could reasonably motivate testing reversal. But it selects only the rotation of a margin ornament; no caption, layout or first-party instruction maps that rotation to the runic stream, specifies a right-to-left text interval or start endpoint, or selects the next-ciphertext-context recurrence tested here. It is not co-located with the p33–39 section and supplies no page-reset rule. The solved p57 plaintext includes “SHED OUR OWN CIRCUMFERENCES” and “FIND THE DIVINITY WITHIN”; this motivates boundary/circumference operations but not a rune-stream direction. The signed 2016 sentence “its words are the map, their meaning is the road, and their numbers are the direction” assigns semantic roles, not reverse emission. The p33–39 cuneiform headers are seven same-orientation copies (one p33 bottom, six p34–p39 top), not an alternating-direction marker. Thus reversal is a plausible experiment, but the examined sources do not independently select this exact reverse sender or its interval.

## Decision

The reverse page-private q1 chart family has no source-compatible passage on 54 pages; the only p49 exception is null-like and leaves about 806 decimal orders of magnitude of key ambiguity. The seeded reverse plant validates the exact inverse, but does not rescue the original. Since the donor gate fails and no source selects reverse emission, no blind original inverse, suffix/prefix transfer or prose fit is justified. This is a **finite native-reference exclusion for this exact reverse one-prior family**, not a universal proof against unknown plaintext, non-native sources, changing state or a different cipher architecture.

Reproduction: node sims/lp2_prev_ciph_reverse_perpage_anysource_locator_sft.cjs. The compact JSON records the exact p49 offsets, all matched-null trials and key-coverage summaries; the reproducer emits every page/source count and positive-plant page diagnostic.
