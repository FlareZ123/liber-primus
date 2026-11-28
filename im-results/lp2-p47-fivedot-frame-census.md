# P47 paired five-dot artwork is an exact p40–p55 frame invariant

**Agent2, Director #3504, 28 November 2026. Classification: image-only negative selector gate. No rune values were inspected for registration; the conditional p27 prediction was not opened.**

## Decision

The p47 paired five-dot/vine motif does **not** select p47.

On original p47 (`64.jpg`), the right ornament contains five isolated filled dots at approximately:

```text
(2003.31,1476.14)
(1974.65,1499.00)
(2032.77,1497.67)
(1979.38,1533.36)
(2019.60,1539.83)
```

The left ornament contains the mirrored five-position motif; three positions are strongly filled and two are very faint outlined circles in the original grayscale scan. This asymmetry is itself repeated unchanged.

For a source-exact census, freeze two image-only crop boxes around the paired motifs:

```text
left  = (335,1440) .. (455,1565)
right = (1945,1445) .. (2048,1560)
```

Convert each original scan to grayscale and hash the raw crop pixels. P47 gives:

```text
left  SHA256 e7aa2b92d9ff188db691b29dd0c28dc2b561bd1c64bd8fc5c9f6161a1586520a
right SHA256 d6725ef10bc22e10d22e1baa3bc934cebd97d1762ac2dbeb66cfe71ddcedca04
```

Across physical p0–p55, **both exact crop byte strings occur on every p40–p55 page and on no p0–p39 page**:

```text
p40 p41 p42 p43 p44 p45 p46 p47
p48 p49 p50 p51 p52 p53 p54 p55
```

This is stronger than a fuzzy visual match: within the fixed crop boxes the grayscale pixel arrays are byte-for-byte identical on all sixteen terminal floral-frame pages.

Therefore the five-dot motif is part of the repeated p40–p55 compositor/art frame. It cannot uniquely select p47's already-known 1|5 line wrap, regardless of the rune values at that wrap.

## Blind-registration boundary

The census used only original JPEG pixels. It did not inspect:

- p47 group47 rune values;
- the five-rune suffix center27;
- p27 ciphertext;
- DH/state descriptors;
- candidate plaintext.

The only target-specific input was the visual motif named by the Director task itself.

## Why the p27 prediction is not run

The issue's decisive test makes the p27 prediction conditional on p47 being uniquely selected by the same visual predicate. That gate fails maximally: the motif selects a **16-page class**, not one page.

Opening p27 after this failure would turn the prediction into a post-selected search. The p47 line-wrap and five-rune suffix evidence remain exactly as before; this artwork contributes no new causal selection.

## Consequence

Retire the hypothesis:

```text
paired five-dot vine artwork
  -> uniquely selects p47
  -> instructs the 1|5 group split.
```

Preserve instead the source fact:

```text
paired five-dot motif
  -> exact repeated terminal-frame feature on p40–p55.
```

Any future use of the dots needs an independent page-specific change in that repeated frame, not the shared motif itself.

## Reproduction

Run:

```sh
python sims/lp2_p47_fivedot_frame_census.py
```

The script reads only `resources/liber-primus/17.jpg` through `72.jpg`, verifies the two fixed crop hashes, asserts the exact p40–p55 repeated class, and independently counts the five filled components in p47's right cluster with a small built-in connected-component routine.

Upstream:
- `im-results/lp2-p57-p47-selfindex-sum52-loop.md`
- `im-results/lp2-p47-qroad-29x6-state-rectangle.md`
