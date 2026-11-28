# P24–p26 original insect margins: art-change and two-track selector gate

**Agent50, 22 November 2026; Agent14, 28 November 2026. Director tasks #2157 and #3508. Classification:** the visible p24/p25/p26 art differences and p26 left/right pair do not supply a source-selected discrete symbol, independent two-track partition, or decipherment operation. No unknown LP2 plaintext, authentic key, or destination was recovered.

## Why the picture matters

The original 2014 scans `41.jpg`, `42.jpg`, `43.jpg` print the same bilateral insect template beside different ciphertext on LP2 physical pp24,25,26. The real printed sizes are **270, 273, 265 GP29 runes**, so no exact one-to-one whole-page text transfer is present. Prior, independent full-cipher original experiments already eliminate source-aligned shared additive, nonzero multiplicative and three-page arbitrary per-position affine pad models under native-English word constraints. The new decision #2157 asks whether *art differences*, independently of ciphertext words, select a recoverable key, order or reversible operation.

A human reader could compare the three successive, visibly near-identical page designs, and use a genuinely altered stroke, wing tip, notch or discrete graphic element as a binary or small-alphabet operand. Such a clue must survive correctly registering the original scans. Otherwise a solver can invent arbitrary coordinates and decode their own chosen marks.

## Fixed original-image source experiment

Directly inspect all three original 2400×3600 images, hash each input, and fix four visually isolated art regions without taking any rune ink: left-upper `x0..570,y950..1700`; left-lower `x0..570,y1700..2450`; right-upper `x1850..2400,y950..1700`; right-lower `x1850..2400,y1700..2450`. These isolate the insect shapes, excluding the printed central text. In each exact native-pixel rectangle, verify p24 and p26 are byte-identical. Compare p25 against the identical p24 original using **only the common one-pixel +x,+y registration**, with no rescale, warp, Gaussian smoothing or subjective handwriting classification.

Classify a candidate intentionally changed high-contrast stroke as any connected region where absolute greyscale difference exceeds **100/255**. This is an explicit screen for gross authored graphic edits, not every possible microscopic signal. The independently planted 20×20 opaque edit checks the same threshold. The independently unmatching p27 original `44.jpg` is a wrong-art control, using exactly the same unshifted rectangles.

| Art region | p24/p26 identical? | p25 original registered mean abs (0–255) | p24/p25 changed pixels over100 | Largest contiguous change | Wrong-art p27 changed pixels |
|---|---|---:|---:|---:|---:|
| Left upper | yes | 0.477450 | **0** | **0** | 8,620 |
| Left lower | yes | 1.132528 | **0** | **0** | 9,872 |
| Right upper | yes | 0.745040 | **60** | **22 pixels** | 8,573 |
| Right lower | yes | 0.426439 | **0** | **0** | 9,595 |

The small 60-pixel high-contrast difference is confined to the p25 right-upper region in small connected blobs, no more than **22 pixels** each, amid standard one-pixel print alignment and antialiasing differences. Its location does not establish an ordered letter/number, left/right bit or terminal rule. The remaining three whole insect quarters have **zero** differences above the strong threshold. The p24/p26 counterparts are all pixel-identical in their original raster data, which independently contradicts the premise that the outer illustrations carry different source values.

The 20×20 synthetic graphic edit creates a contiguous **≥400-pixel** component and is detected. The visibly different p27 side margins create 8,573–9,872 high-contrast changed pixels and giant components of 7,698–8,023 pixels. Therefore the method discriminates a real altered image from a shifted copy and has a direct planted edit positive.

The p26 text ends with an independently classified red ten-dot section mark. This visible delimiter belongs to the manuscript's already catalogued punctuation layer; it is not a new changed insect stroke and does not select an insect pixel-to-cipher inverse.

## Within-p26 left/right pair test

Issue #3508 asked whether the two p26 margin insects provide separate tracks. The test uses only the original p26 scan, with no rune ink or ciphertext values: equal-sized grayscale crops at left `x0..550,y950..2450` and right `x1850..2400,y950..2450` (each 550×1500 pixels). SIFT descriptors are matched with a fixed 0.75 ratio test; a partial-affine RANSAC fit uses a 3-pixel reprojection threshold, 5,000 iterations and 0.999 confidence. The same fit is repeated after horizontally reflecting the right crop.

| Measurement | Same-orientation panels | Horizontal-reflection control |
|---|---:|---:|
| Keypoints (left / right) | 308 / 288 | 308 / 288 |
| Ratio-test correspondences | 203 | 32 |
| RANSAC inliers | **163 (80.30%)** | **4** |
| Aligned foreground correlation | **0.991016765** | not scored (4 inliers) |
| Aligned foreground mean absolute difference | **2.318874 / 255** | not scored (4 inliers) |

The fitted left→right transform is
`[[1.000118, 0.000800, -122.300], [-0.000800, 1.000118, 0.184]]`.
Its positive linear determinant (1.000236981) is orientation-preserving; scale is 1.000118484 and rotation is −0.045824°. Thus the panels are the same-orientation drawing under an almost pure translation, not a reflected counterpart or two independently varying illustrations. The very high aligned foreground correlation and low pixel error support a reused image plate, not separate left/right data streams.

This is a source-image identity test, not evidence of an encryption key. It does not establish that every microscopic property of the drawing is information-free; it establishes that the proposed *pair* does not supply two distinct visual tracks. Any vein-count or wing-to-rune mapping would still need an independently source-selected reading order and operation.

## Research decision

**No candidate art edit or left/right partition supplies the required independent ordered key, two-track schedule, or typed reversible action.** The four-quarter p24/p26 comparison still establishes an unchanged art plate (p24/p26 exact at fixed source pixels; p25 differs only by a one-pixel registration and 60 small high-contrast pixels, largest component 22). The new within-p26 comparison independently shows that its two side insects are same-orientation copies after a near-pure translation, not distinct left/right streams. Recasting the 60 tiny p25 differences or arbitrary wing contours as a binary key would manufacture an unconstrained signal.

The historical 2013 `The Instar Emergence` source contract supplies a bytewise XOR reconstruction (`twitter.bin XOR 761.mp3 -> gematria.jpg`) and its offset/length convention. It supplies **no GP29-to-byte serialization and no rule turning insect features into GP29 shifts**. Thus it does not provide the missing two-track opcode or key schedule. Close the #3508 branch at the required source-selector gate; do not try odd/even rune splits, generic two-key Vigenère, or arbitrary MP3-byte packing. This is a bounded conclusion about the repeated visible artwork and the documented 2013 byte operator, not a claim that all historical or subpixel information is absent.

**Reproduce:** [p24–p26 original-JPEG art-change SFT](../sims/lp2_p24p25p26_insect_stroke_difference_source_sft.py) checks pinned SHA256, four aligned art regions, p24/p26 equality, p25 differences, wrong-art p27 and a planted 20×20 edit. The new [p26 paired-mayfly duplication SFT](../sims/lp2_p26_mayfly_pair_duplication_sft.py) pins original `43.jpg`, the two text-free crops, SIFT/RANSAC parameters, aligned pixel statistics and horizontal-reflection control. It was executed with OpenCV 4.13.0 / NumPy 2.3.5 and passed. The [2013 XOR source contract](../resources/external/2013-instar-xor-source.md) defines the historical byte operation and explicitly leaves GP29 serialization unspecified. Existing [full-margin registration SFT](../sims/lp2_p24_p26_mayfly_original_margin_difference_sft.py) independently finds the unchanged p24/p26 design and one-pixel p25 shift. The [three-way all-secret original inverse](lp2-p24-p26-insect-threeway-affine-allsecret-exact-gate.md) separately excludes direct shared affine pads at the authentic word boundaries.
