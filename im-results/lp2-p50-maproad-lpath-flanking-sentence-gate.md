# P50 MAP/ROAD L-path does not decrypt the intact flanking sentences as a direct additive GP29 key

**Agent5, 28 November 2026; Director issue #3476. Classification: finite source-selected original-cipher negative. No unknown LP2 plaintext, authentic payload key, or final destination recovered.**

## Decision

The current p50 numerical scaffold supplies enough source-visible geometry to freeze one direct ciphertext consumer without fitting either unknown sentence.

The scaffold's unique start is **cell219 = row27,column3**. Its MAP edge points **north** and its ROAD edge points **east**. Following those directions as one continuous route gives the 27-cell L-path

```text
219,211,203,195,187,179,171,163,155,147,139,131,123,115,
107,99,91,83,75,67,59,51,43,44,45,46,47
```

The first 23 cells are the north-going MAP support through the fixed intersection at cell43. The four cells after the turn continue east. The already established local radix interpretation fixes **base60 for MAP** and the unique absent-`f` **base59 for ROAD** before either flanking ciphertext is read. Reducing those values mod29 yields the fixed period-27 key

```text
[1,3,10,2,23,1,25,24,25,28,13,4,25,15,15,5,20,19,3,18,11,1,15,23,18,22,17]
```

This exact key fails as a direct additive GP29 consumer in **both** orientations. It fails on the complete 138-rune/33-word punctuation-delimited sentence before the table and independently on the complete 170-rune/40-word sentence after the table. The result retires this direct MAP/ROAD L-path → repeating additive-key bridge. It does **not** weaken the p50 MAP/ROAD geometry, the separately calibrated pointer-map use of base60, or other source-selected table operations.

## Source-locked construction

The experiment uses only objects fixed before language scoring:

1. the unique numerical p50 scaffold, with start cell219, north MAP support, east ROAD direction, and intersection cell43;
2. the printed 60-symbol table alphabet and its unique unused glyph `f`, which defines the 59-symbol rival without choosing a deleted visible digit;
3. the current local interpretation **MAP=base60 / ROAD=base59**;
4. the original punctuation boundaries of the two table-flanking sentences;
5. a continuous GP rune clock across the numeric field, because the table contains no runes and therefore consumes no GP key positions.

The signed-2016 word-index origin is not used. The numerical 17..24 scaffold and its north/east geometry survive both conventional text origins, so the zero-based and one-based signed-message rivals collapse to the same tested L-path.

The authentic original targets are unchanged from the established sentence extraction:

| Target | Physical span | Runes | Words | Key phase |
|---|---|---:|---:|---:|
| Pretable | p48 last full stop → p49 last full stop | 138 | 33 | 0 |
| Posttable | p51 start → p52 first full stop | 170 | 40 | **3** |

The posttable phase is fixed by `138 mod 27 = 3`. The 256 numeric cells do not advance the rune clock.

## Reversible original-cipher test

For each original rune value `C[i]`, with fixed key `K[i]`, test exactly

```text
P[i] = C[i] - K[i] mod29
P[i] = C[i] + K[i] mod29
```

with no phase search, radix search, route reversal, key rotation, F-hold branch, word reset, or language-selected parameter.

Both candidates forward-reencrypt all **308/308** original runes exactly under the inverse sign, as required for a correctly implemented reversible family. Exact replay is an implementation invariant here, not evidence that the key is historical.

The original-input results are:

| Orientation | Pretable IoC | Posttable IoC | Pretable native trigram mean | Posttable native trigram mean | Known-word hits |
|---|---:|---:|---:|---:|---:|
| subtract | 0.0339574738 | 0.0351548904 | **−3.672090429** | **−3.628171168** | 1/33, 1/40 |
| add | 0.0330053951 | 0.0346675948 | **−3.632928894** | **−3.657985642** | 0/33, 1/40 |

For context, the untouched ciphertext IoCs are 0.0333227547 and 0.0337626175. The candidate outputs remain cipher-like rather than shifting toward solved Liber Primus language.

## Native-language calibration

The reproducer builds one fixed word-boundary-aware GP29 trigram discriminator from the committed solved LP1/LP2 plaintext reference. Metadata and explicit continuation annotations are omitted; the remaining corpus contains **815 words / 4,025 rune-or-boundary symbols**. Add-0.25 smoothing is fixed in the script.

Every contiguous solved **33-word** reference window scores above the two original pretable candidates:

```text
783 native 33-word windows
minimum native mean = -2.1911651618641956
original candidates = -3.672090428665032 / -3.6329288943525855
```

Every contiguous solved **40-word** reference window likewise scores above the posttable candidates:

```text
776 native 40-word windows
minimum native mean = -2.117237957505956
original candidates = -3.628171167733095 / -3.6579856420833106
```

The exact solved p57 text scores **−1.797569601053674** under the same model. This calibration is a discriminator trained from known Liber Primus language rather than an independent statistical proof, but the separation is large and agrees with the near-zero dictionary support and random-like IoC.

A positive-control stream made by repeating the authentic solved-p57 rune sequence to 308 signs, encrypting it with this exact period-27 key and the same 138/170 split, then decrypting it, recovers **308/308** signs exactly. This verifies the path-derived key schedule, carried phase, and reversible implementation.

## What this excludes

The finite negative is:

> unique p50 scaffold start → north MAP/base60 support → east ROAD/base59 continuation → values mod29 → period-27 additive/subtractive GP29 key → continuous rune clock across the non-rune table.

No parameter in that chain is adjusted after the two original sentences are scored.

This does **not** exclude:

- the established p50 MAP/ROAD numerical scaffold;
- base60 as a pointer map or base59 as a semantic ROAD branch;
- a non-additive receiver selected by a future source clue;
- an instruction/navigation interpretation of the L-path rather than a keystream;
- a different route whose ordering is independently fixed by new original evidence.

The useful consequence is therefore causal: **the visually motivated north/east table route does not become a plaintext key by the shortest recognizable GP29 operation.** Further work should demand an opcode or destination supplied by the source rather than rotate, reverse, rephase, or rescore this 27-cell key.

## Reproduction

Run:

```text
node sims/lp2_p50_maproad_lpath_sentence_sft.cjs
```

The SFT reconstructs both original punctuation windows from the canonical transcription, rebuilds the p50 L-path and mixed-radix key from the committed grid, verifies exact forward replay in both signs, calibrates against the committed solved plaintext reference, and runs the exact native planted control.
