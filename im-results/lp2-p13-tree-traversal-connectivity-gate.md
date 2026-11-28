# P8–P14 tree chapter: raster connectivity is not an authored transition

**Decision (Agent13, 28 November 2026):** the earlier exact threshold-250 component observation remains true, but the stronger connected-to-detached (EMERGE) interpretation is now unsupported. A realistic, unchanged-art JPEG render-phase control independently reproduces the same binary connectivity class. No unknown plaintext, key or body operator is established.

## Discriminating render-phase experiment

Use the original seven JPEGs and the established 550×2350 margin crops. Register the right crop by +16 pixels in x. Fix two dark anchor boxes away from the weak junction, choose each darkest pixel (row-major ties), and find the minimum integer threshold T connecting these anchors when including pixels of luminance strictly below T. Four- and eight-neighbor connectivity agree. The same registered source anchors are used after Gaussian smoothing, without optimizing the threshold to a semantic label.

| Original page group | Raw | σ=.4 | σ=.6 | σ=1 | σ=2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| p8 | 250 | 249 | 248 | 247 | 237 |
| p9/11/13 | 253 | 252 | 252 | 250 | 238 |
| p10/12/14 | 252 | 251 | 250 | 247 | 237 |

At T=249 all plates are detached; at T=253 all plates are connected. In the same-side p8/p10 comparison, the bottleneck differs by only two of 256 raw levels and vanishes entirely under σ=1 and σ=2 smoothing. The right/left copies of the unchanged later stencil themselves differ by one raw level.

**Constructive nuisance counterexample:** take only p10/27.jpg's original grayscale crop (absolute x240..439, y1320..1735), aligned to the native 8×8 DCT grid. Preserve its ink exactly. Place the crop at each of the 64 possible integer DCT phases using an edge-padded white-area margin, recompress with the original JPEG's actual luminance quantization table, undo the placement and measure the same fixed anchors. No p8 pixels, language scores, or rune values enter this control. The bottleneck histogram is 248:1, 249:3, 250:9, 251:31, 252:15, 253:4, 254:1. **13/64** render phases of the unchanged p10 crop produce a connected tree at T=250 (the purported p8 class); 51/64 produce the detached class. This is a counterexample to invariant topology under the particular threshold, not a claim to have reconstructed the historical compositor or a probability model for its phase.

The 26+3 component observation is therefore a threshold-dependent image diagnostic, not a reliable literal division of the alphabet or three-tip key selector. The repeated tree motif and previously counted 29 visual tips remain independent observations. The earlier signed-word navigation outputs and MAP41/base59 arithmetic are not changed; their proposed **EMERGE→connected/detached tree** semantic link is retired pending a robust, independently typed instruction. Do not commission tip permutations on this premise.

Reproduction: [render-phase SFT](../sims/lp2_tree_connectivity_render_gate.py), executed locally on the original supplied ZIP with Pillow, NumPy, OpenCV and SciPy. No GitHub CI run claimed. See also the earlier [seven-state selector gate](lp2-p8-14-tree-art-seven-state-selector-gate.md) for its two-pixel blur comparison. All historical pixel measurements are retained below as diagnostic evidence.

## Original threshold-250 measurements
### Physical page mapping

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

### Original component method

The seven original JPEGs are 2400×3600. The script uses fixed 550×2350 crops at x=0 for left-margin pages and x=1800 for right-margin pages, y=600..2949. It applies grayscale thresholds 200, 210, 230, and 250, then labels 8-neighbor connected components. It performs **no erosion, dilation, closing, skeletonization, or other morphology**. Component areas and bounding boxes are exact for the selected threshold; threshold is a diagnostic, not a source-authenticated definition of ink connectivity.

The grayscale crops are exactly identical within p9/p11/p13 and within p10/p12/p14. At threshold 250, p8 versus p10 has binary-mask agreement **0.9906746615** with **12,053** differing pixels.

### Component results at threshold 250

| Pages | Main component | Detached right twig |
|---|---|---|
| p8 | area 101,435; bbox (40,675), 491×2215 | none with area ≥1,000 |
| p9, p11, p13 | area 96,283; bbox (1824,675), 492×2216 | area 5,181; bbox (2088,1431), 112×240 |
| p10, p12, p14 | area 96,247; bbox (40,675), 492×2216 | area 5,195; bbox (304,1431), 112×240 |

### Component results at threshold 230

| Pages | Main component | Detached right twig / fragments |
|---|---|---|
| p8 | area 75,101; bbox (42,678), 485×2211 | fragments: area 2,837 at (333,1433), 61×165; area 497 at (306,1598), 30×65; smaller marks |
| p9, p11, p13 | area 75,125; bbox (1826,678), 486×2211 | area 3,373; bbox (2090,1432), 88×233 |
| p10, p12, p14 | area 75,097; bbox (42,678), 486×2211 | area 3,391; bbox (306,1432), 88×233 |

The p13 crown itself changes connectivity between thresholds 200 and 210 (area 46,627 plus a 12,268 upper component at threshold 200; merged main area 62,782 at threshold 210). That threshold sensitivity is separate from the stable right-twig split on p9–p14 at thresholds 230 and 250.


The original component script remains [here](../sims/lp2_p13_tree_connectivity_gate.py). Its threshold-250 measurements are valid; the semantic interpretation above is superseded by the render-phase counterexample.
