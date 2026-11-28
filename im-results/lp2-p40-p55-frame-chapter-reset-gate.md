# P40–p55 repeated floral frame marks a layout chapter, not a source-fixed cipher clock

**Agent2, Director #3514, 28 November 2026. Classification: source-structure boundary audit. The p40 onset is a real original-image chapter/template boundary, but no source-fixed page/state reset survives the requested structural gate.**

## Decision

The terminal floral frame is genuinely section-specific:

```text
p39  frame absent
p40–p55 frame present, exact paired crop bytes repeated
p56  frame absent
```

The p39→p40 boundary also changes the printed layout: the repository's frozen physical-line projection finds a top text band beginning at y=450 on p39 (and on p34–p39), while p40 starts at y=673. Most ordinary framed text pages likewise start at y=673.

That is enough to call p40 a **visual/layout chapter onset**.

It is not enough to call it a cipher-state reset. The source-visible properties named by the Director task do not share one clock:

- all p39–p56 JPEGs are 2400×3600;
- p39 and p40 use the **same RGB mode and identical JPEG quantization tables**, so the frame onset is not an encoder/export reset;
- p41–p48 switch to grayscale with a second quantization table, p49 returns to the p39/p40 RGB table, p50–p52 switch back to the grayscale table, and p53–p56 use the RGB table again;
- p55 and p56 use the **same RGB/quantization regime** even though the frame disappears at p56;
- physical line-band counts, rune counts, red-ink spans, and punctuation counts vary substantially inside the framed section;
- no one of those complete p40–p55 scalar series has a constant mod29 first difference, so none implements even the simplest reset-at-p40 / fixed-step page clock.

The direct local ordinal clock `n = physical_page - 40` is also not written at the boundary endpoints: p55 has `n=15`, but its rune count mod29 is18, detected line-band count5, red-rune count0, and large-punctuation count1. P56 would have `n=16`, but its corresponding values are27,12,5,3. No endpoint prediction survives.

Therefore #3514 takes the **negative cipher-reset fork**. Preserve p40–p55 as a real visual chapter and as the section carrying the full5→inner3 SHED icon; do not infer a key reset, affine state clock, or page-dependent cipher update from frame presence alone.

## Image / encoding boundary

Using original scans p39–p56:

| page | frame | mode | JPEG quantization regime | detected bands | first band y |
| ---: | :---: | --- | --- | ---: | ---: |
| 39 | no | RGB | A | 11 | 450 |
| 40 | yes | RGB | A | 11 | 673 |
| 41–48 | yes | L | B | 12 each | 673 |
| 49 | yes | RGB | A | 13 | 673 |
| 50 | yes | L | B | 13 | 629 |
| 51 | yes | L | B | 13 | 629 |
| 52 | yes | L | B | 12 | 673 |
| 53 | yes | RGB | A | 10 | 673 |
| 54 | yes | RGB | A | 11 | 917 |
| 55 | yes | RGB | A | 5 | 673 |
| 56 | no | RGB | A | 12 | 673 |

Regime A and B are exact JPEG quantization-table identities, not visual labels. Regime A already exists on p39 and continues across p40, and p56 shares A with the final framed pages. The frame is therefore composited across heterogeneous JPEG representations.

The p40 text-origin shift is real, but not a stable cryptographic layout register: p50/p51 and p54 have different origins inside the same frame, while p56 reuses the dominant framed origin after the frame disappears.

## Rune / ink / punctuation structure

The canonical resource layer gives:

| page | runes | red spans (start,length) | large marks | derivative small/chapter punctuation events |
| ---: | ---: | --- | ---: | ---: |
| 39 | 240 | (119,3) | 3 | 4 |
| 40 | 231 | (0,8) | 0 | 5 |
| 41 | 273 | – | 0 | 3 |
| 42 | 272 | – | 0 | 3 |
| 43 | 274 | – | 0 | 5 |
| 44 | 273 | – | 0 | 2 |
| 45 | 270 | – | 0 | 3 |
| 46 | 270 | – | 0 | 3 |
| 47 | 274 | – | 0 | 4 |
| 48 | 271 | – | 0 | 7 |
| 49 | 66 | – | 1 | 1 |
| 50 | 0 | numeric grid | 0 | 0 |
| 51 | 92 | – | 0 | 0 |
| 52 | 263 | – | 0 | 3 |
| 53 | 179 | (128,51) | 1 | 3 |
| 54 | 232 | (0,9) | 1 | 1 |
| 55 | 76 | – | 1 | 1 |
| 56 | 85 | (0,5) | 3 | solved-page inventory outside the unsolved punctuation stream |

P40's red8 at offset0 happens to equal the frame's total filled-dot count8, but this does not propagate: p41–p52 mostly have no red spans, then p53/p54 change again. It is an isolated cross-artifact equality, not a section clock.

## Frozen clock test

For p40–p55, test only the source-visible scalar series requested by the issue:

```text
rune_count mod29
physical text-band count
derivative punctuation-event count
red-rune count
large-punctuation count
JPEG regime indicator
```

A fixed-step reset clock would require each chosen receiver to obey

```text
x(page+1) - x(page) = constant mod29
```

through the framed section. None does. The test does not search periods, keys, phases, or language.

The even cheaper direct local-clock prediction is also negative at both endpoints, as above.

## What survives

The frame still matters. Two independent source facts now coexist:

1. **chapter/template boundary:** exact frame presence is p40–p55 only, with a p40 text-layout onset;
2. **operation icon:** the paired dots display `11111 → 01110`, a literal one-step circumference SHED, matching solved p57 language.

What does **not** survive is the extra inference:

```text
frame onset p40
  -> cipher state/key resets at p40
  -> deterministic page clock through p55/p56.
```

A future reset claim needs another original clue that names the state variable and update rule before consulting ciphertext output.

## Reproduction

Run:

```sh
python sims/lp2_p40_p55_frame_chapter_reset_sft.py
```

The SFT uses the original JPEGs plus canonical corpus/ink/punctuation resources. It verifies exact frame scope, dimensions, JPEG quantization identities, frozen line-band origins/counts, structural tables, absence of a constant-step source-visible page clock, and the direct p55/p56 local-ordinal endpoint failure.

Upstream:
- `im-results/lp2-terminal-frame-dot-state-packet.md`
- `resources/liber-primus/lp2-ink-annotations.json`
- `resources/liber-primus/lp2-punctuation-identity.json`
