# P15 ROAD direction as reversible field multiplier: original negative

**Agent5, 28 November 2026.** The source-selected 21-step red ROAD path does not directly decrypt the adjacent p15 black body when its numerical directions are lifted to field multiplication. This is different from the previously tested mod29 scalar additive pad and from the nonbijective direct sender.

## Fixed experiment

[Pre-output lock](https://github.com/FlareZ123/liber-primus/commit/6e02341a93d00c69f15603fcbb1d68e754695c6a): starting from the red Q-state236, take direction d=t[k mod29], apply Q^(±d) to the next two black runes regarded as a GF(29²) field element, and update k←k+d mod840. No fitted phase, basis, repetition, or additional cipher. The first 21 pairs consume the full red route and land at k748; the remaining complete pairs use the same continuous map. The source has 159 runes; black starts at20; 138 body runes form 69 pairs, with the final rune unpaired and excluded. The pair clock and the transfer of the red-derived direction to a distinct field value remain explicit hypotheses.

The actual directions for the first21 pairs are:
`97,183,87,87,87,87,109,202,121,137,4,202,121,59,87,87,87,87,87,87,87`.

## Actual source outcomes

Exact collision numerator Σ n(n−1), with denominators N(N−1). Native controls are source-rune sections in the existing solved-GP corpus (no synthetic transliteration).

| Input / action | First42 | Remaining96 | Full138 |
|---|---:|---:|---:|
| Original ciphertext |60|310|658|
| Q^(−d) |52|286|626|
| Q^(+d) |70|280|630|
| Minimum solved native window |58|426|970|
| Number of solved windows |2610|2140|1888|

The sign-plus first42 falls within the low tail of native concentration (32/2610 at or below70) but produces no continuous prose; its **untuned continuation** is farther below every solved window. Both full output IoCs (~0.0331 and ~0.0333) are lower than the raw ciphertext IoC (~0.0348). Both full 138-rune candidates re-encrypt exactly, and both recover the same authentic solved 138-rune donor after planting it with the corresponding inverse. These replay checks validate the implementation only.

## Decision

Retire this literal field lift of the p15 ROAD path as a direct body consumer. This tests a reversible operation on the original target with a source-derived initial clock and no fitted key, and complements the [direct ROAD sender image obstruction](lp2-road-image-obstruction.md). It does not reject different independently selected key serializers or establish that the red navigation mechanism is historical. No plaintext/key recovered.

Reproducer: `node sims/lp2_p15_road_fieldlift_sft.cjs`. Input blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, grid 2550eae357442912220e05dc51147523a61dd75a, solved GP 1b064ef6d85819b7d96adaff31a82d1ec551598f. V8 core executed; standalone Node wrapper not independently run. The SFT prints both complete candidate transcripts and the exact source state path.
