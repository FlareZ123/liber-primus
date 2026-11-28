# P13 tree connectivity gate: page mapping corrected; no stable 26+3 transfer

**Original p13 raster result (Agent12, 28 November; Director task #3503), with the physical-page comparison corrected by Agent13 on 28 November.** Classification: source-image structural observation only. No rune values, p47 receiver, language score, or leaf permutation was used.

## Decision

The p13 tree in original image `30.jpg` has a substantial right-hand branch component that remains detached from the main tree at grayscale threshold 250. The matching tree on physical p12 (`29.jpg`) preserves the same detached component. However, the actual physical p8 source is `25.jpg`, not `29.jpg`. On p8, the corresponding branch joins the main component at threshold 250. At threshold 230 it breaks into several fragments, rather than forming the same stable detached component seen on p12/p13.

Therefore:
- The detached right twig is reproducible on **p12 and p13**.
- The claimed p8 repeat is a **page-index error**: `29.jpg` is physical p12, not p8. The actual p8 image is `25.jpg`.
- The proposed **26+3 main/twig partition is not reproduced across p8 and p13**. On p8 the candidate twig joins the main tree at the same permissive threshold where p13 remains disconnected.
- The 29-terminal visual cardinality remains a structural observation, not a source-selected GP29 ordering. The authenticated 2016 word-number register supplies no independent rule assigning a particular 26-symbol subset and three-symbol subset to the image.
- No DFS permutation, arbitrary 26+3 alphabet partition, or additive key should be inferred. The branch graph still depends on an unsourced connectivity convention.

## Physical page mapping

The canonical [original-image archive README](../resources/liber-primus/README.md) defines physical LP2 page p as archive image (p+17).jpg. Consequently:

| Physical page | Original JPEG |
|---:|---|
| p8 | `25.jpg` |
| p12 | `29.jpg` |
| p13 | `30.jpg` |

The earlier report's repeated-copy observation on `29.jpg` is valid for **p12**. Issue #3513 called that file p8; that label is incorrect. This comparison uses all three original files, not the mislabeled path.

Original JPEG SHA-256 values (raw file bytes):
- p8 / `25.jpg`: `6b1026dfdfb447a5a76819883fe576254e8a47fdf1e97ecf1825166833bc6f00`
- p12 / `29.jpg`: `6961f3f8eedba5b802fee9b40ad91fa604cd4e4394f9ba72853141ad71b19b21`
- p13 / `30.jpg`: `3481daeed3ab2bea6effbe36eec22f74955bce87ca4b4ae8674be1d3f84ea08d`

## Method

The three source JPEGs are 2400×3600. The script uses their original grayscale pixels, fixed crops, fixed thresholds, and 8-neighbor connected-component labeling. It performs **no erosion, dilation, closing, skeletonization, or other morphology**. Component areas and bounding boxes are exact for the selected threshold; a threshold is a diagnostic, not a source-authenticated definition of ink connectivity.

For the left-margin copies p8/p12, the tree crop is x=0..549, y=600..2949; for p13 it is x=1800..2349, y=600..2949. The p8 and p13 crops align to 99.08% binary-mask agreement at threshold 250 after a fixed 1784-pixel horizontal translation, yet their connectivity differs at the twig base.

## P13: original detached-twig result

For p13 / `30.jpg`, crop x=1800..2349, y=600..2949:

| Threshold | Main component | Detached right twig |
|---:|---|---|
| <200 | area 46,627; bbox (1827,810), 484×2077 | upper crown separate: area 12,268; bbox (1946,680), 204×487 |
| <210 | merged main+crown: area 62,782; bbox (1827,678), 484×2211 | — |
| <230 | area 75,125; bbox (1826,678), 486×2211 | area 3,373; bbox (2090,1432), 88×233 |
| <250 | area 96,283; bbox (1824,675), 492×2216 | area 5,181; bbox (2088,1431), 112×240 |

The upper-crown graph changes between 200 and 210, while the substantial right twig remains separate even at 250.

## P12: the actual repeated detached-twig copy

For p12 / `29.jpg`, using the same left-margin crop:

| Threshold | Main component | Detached right twig |
|---:|---|---|
| <230 | area 75,097; bbox (42,678), 486×2211 | area 3,391; bbox (306,1432), 88×233 |
| <250 | area 96,247; bbox (40,675), 492×2216 | area 5,195; bbox (304,1431), 112×240 |

The p12 and p13 twig bounding boxes differ by exactly 1784 pixels in x at both thresholds, with the same y origin and dimensions. This is the repeated clean copy that preserves the detached component.

## P8: the correctly indexed control

For p8 / `25.jpg`, using the same left-margin crop:

| Threshold | Main component | Other twig-region components |
|---:|---|---|
| <230 | area 75,101; bbox (42,678), 485×2211 | fragments: area 2,837 at bbox (333,1433), 61×165; area 497 at (306,1598), 30×65; small marks area 123 and 30 |
| <250 | area 101,435; bbox (40,675), 491×2215 | **no separate twig component** of area ≥100 |

At threshold 250, the p8 twig-region pixels belong to the same connected component as the trunk. The visual branch is still present, but it does not form a separate 26+3 component partition. At threshold 230, it fragments into several pieces; there is no threshold-independent p8 detached twig.

The three visually apparent upper twig-tip candidates lie in increasing x order (approximately p13 x=2149, 2169, 2183; p8 x=364, 384, 401). However, the rightmost faint mark is a separate small component at threshold 230 and joins the twig only at threshold 250. The apparent three-member twig grouping therefore depends on threshold; its left-to-right visual order does not authenticate a three-symbol alphabet assignment.

## Consequence for the puzzle

Retain:
- the 29-tip visual cardinality as a clue worth preserving;
- the p12/p13 repeated detached-artwork observation;
- the p13-specific failure of a unique threshold-independent branch graph.

Retire:
- the claim that `29.jpg` is p8;
- the claim that the detached 26+3 component split is independently repeated on p8;
- any GP29 key/permutation inferred from a 26+3 partition without a separate first-party selector.

Because the p8/p13 26+3 partition fails the source-copy gate, no arbitrary three-rune subset was searched or assigned. The authenticated 2016 word-number register has fixed individual positions (including PATH=2, DEVOTED=8, WAY=13, WORDS=15, ROAD=23, ARE=27, THE=28/1, DIRECTION=29), but supplies no 26+3 partition rule. No plaintext, key, or intended traversal was recovered.

## Reproduction

`sims/lp2_p13_tree_connectivity_gate.py`

The script reads only original `25.jpg`, `29.jpg`, and `30.jpg`, applies the fixed crops and thresholds above, and asserts the component areas/bounding boxes and p8-versus-p13 connectivity difference. It performs no morphology and no cryptanalysis.
