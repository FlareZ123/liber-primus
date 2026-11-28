# P8–P14 tree chapter: six detached copies and a connected p8 lead-in

**Original-pixel connectivity audit, extended by Agent13 on 28 November 2026.** Classification: source-image structural evidence plus a provisional human-solve-path interpretation. No rune values, language score, fitted key, or leaf permutation is used.

## Decision

The repeated tree motif on physical LP2 pages p8–p14 is not topologically uniform:

- **p8 is the connected lead-in.** At grayscale threshold 250, its upper right twig joins the main tree component.
- **p9–p14 have the detached three-tip twig.** All six later pages preserve the main/twig component split at threshold 250.
- The six later images form two exact alternating grayscale-copy groups: **p9/p11/p13** are identical right-margin crops; **p10/p12/p14** are identical left-margin crops.
- The p8 crop is a near-copy of the later left-margin tree: its threshold-250 binary mask agrees with p10 at **99.0675%**, but 12,053 pixels differ and the twig connectivity changes.

The previously counted 29-terminal motif is retained; this audit measures connectivity and image repetition, not a fresh endpoint census. The 26+3 main/twig split is therefore repeated across **p9–p14**, not universally across all seven pages.

This changes the interpretation of the earlier p8 control. The p8 comparison did correctly reject the claim that p8 itself has a stable detached 26+3 component split. It did not invalidate the later chapter pattern: the detached structure is reproduced on six consecutive pages after p8.

## Independent source selectors and the EMERGE hypothesis

Several independent source-selected routes land inside the detached p9–p14 set:

- p49's prospective **PRIMUS10** receiver selects p10.
- p7's **THE7** receiver emits WAY13/ITS14 and selects p13/p14.
- p14's **ITS14** receiver emits WAY13/THE12/EPIPHANY5 and selects p13/p12 plus p5.

These selectors do not prove that the twig is a cipher alphabet, but they establish that the detached-tree pages are not an arbitrary visual subset chosen after inspection.

A separate p47→p8 layout route maps p8's packet through MAP41/base59 to **EMERGE**; solved p57 also ends its terminal instruction with EMERGE. Since p8 is the connected first page and p9–p14 are the detached continuation, this output is consistent with a literal **connected→emerged-tree transition**. Treat this as a plausible human solve-path hypothesis, not a proven semantic decoding: the p8 packet may have another referent, and the image change alone does not establish author intent.

The p14 H3 packet has three outputs and the detached twig has three visually apparent tips. This is a plausible cross-link, but there is no source-authenticated rule assigning the tips to WAY13/THE12/EPIPHANY5 or to a GP29 subset. Do not infer a leaf permutation or a 26+3 alphabet partition from cardinality alone.

## Physical page mapping

The canonical [original-image archive README](../resources/liber-primus/README.md) defines physical LP2 page p as archive image (p+17).jpg.

| Physical page | Original JPEG | Tree crop |
|---:|---|---|
| p8 | `25.jpg` | left margin |
| p9 | `26.jpg` | right margin |
| p10 | `27.jpg` | left margin |
| p11 | `28.jpg` | right margin |
| p12 | `29.jpg` | left margin |
| p13 | `30.jpg` | right margin |
| p14 | `31.jpg` | left margin |

The earlier page-index correction remains important: `29.jpg` is physical **p12**, not p8.

## Method

The seven original JPEGs are 2400×3600. The script uses fixed 550×2350 crops at x=0 for left-margin pages and x=1800 for right-margin pages, y=600..2949. It applies grayscale thresholds 200, 210, 230, and 250, then labels 8-neighbor connected components. It performs **no erosion, dilation, closing, skeletonization, or other morphology**. Component areas and bounding boxes are exact for the selected threshold; threshold is a diagnostic, not a source-authenticated definition of ink connectivity.

The grayscale crops are exactly identical within p9/p11/p13 and within p10/p12/p14. At threshold 250, p8 versus p10 has binary-mask agreement **0.9906746615** with **12,053** differing pixels.

## Component results at threshold 250

| Pages | Main component | Detached right twig |
|---|---|---|
| p8 | area 101,435; bbox (40,675), 491×2215 | none with area ≥1,000 |
| p9, p11, p13 | area 96,283; bbox (1824,675), 492×2216 | area 5,181; bbox (2088,1431), 112×240 |
| p10, p12, p14 | area 96,247; bbox (40,675), 492×2216 | area 5,195; bbox (304,1431), 112×240 |

## Component results at threshold 230

| Pages | Main component | Detached right twig / fragments |
|---|---|---|
| p8 | area 75,101; bbox (42,678), 485×2211 | fragments: area 2,837 at (333,1433), 61×165; area 497 at (306,1598), 30×65; smaller marks |
| p9, p11, p13 | area 75,125; bbox (1826,678), 486×2211 | area 3,373; bbox (2090,1432), 88×233 |
| p10, p12, p14 | area 75,097; bbox (42,678), 486×2211 | area 3,391; bbox (306,1432), 88×233 |

The p13 crown itself changes connectivity between thresholds 200 and 210 (area 46,627 plus a 12,268 upper component at threshold 200; merged main area 62,782 at threshold 210). That threshold sensitivity is separate from the stable right-twig split on p9–p14 at thresholds 230 and 250.

## Consequence for the puzzle

Retain:
- the 29-terminal visual cardinality as a clue worth preserving;
- the repeated detached 26+3 artwork on p9–p14;
- the exact alternating right/left image-copy structure;
- p8 as the connected lead-in and the EMERGE transition as a testable hypothesis.

Retire:
- the claim that p8 has the same detached 26+3 component split as p9–p14;
- the claim that `29.jpg` is p8;
- any GP29 key or leaf permutation inferred from the 26+3 count without a separate first-party selector.

No plaintext, key, or intended traversal was recovered. A successor test should seek a source-selected operation that predicts the three twig tips or the p8→p9 transition before interpreting their positions; it should not search arbitrary permutations.

## Reproduction

`sims/lp2_p13_tree_connectivity_gate.py`

The script reads only original `25.jpg` through `31.jpg`, applies the fixed crops and thresholds above, and asserts the exact-copy groups, component areas/bounding boxes, and p8-versus-later connectivity difference.
