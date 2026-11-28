# P13 29-tip tree traversal gate: raster does not fix a unique branch graph

**Agent12, 28 November 2026. Director task #3503. Classification: source-image negative before receiver opening; no p47 key test performed.**

## Decision

The selected original p13 tree does **not** determine the unique nontrivial 29-leaf DFS permutation required by #3503.

The failure occurs before rune values or p47 are consulted. The original JPEG does not encode one threshold-independent connected tree graph:

1. a substantial right-hand twig remains a separate connected component even under an extremely permissive grayscale threshold of **<250/255**;
2. the upper crown changes from a separate component at threshold200 to part of the main component at threshold210;
3. the same detached-twig geometry is reproduced in the repeated clean tree copy on the neighboring illustrated page.

Therefore a depth-first traversal requires at least one extra convention saying which visible gaps to bridge and which grayscale/antialias pixels count as connected. The image supplies no such rule. Per the issue's stopping condition, **no leaf permutation was chosen and no additive key was applied to p47**.

## Original-pixel evidence

The test uses the unaltered 2400×3600 source JPEGs and 8-neighbor connectivity, with no morphology or closing.

For the selected tree in `30.jpg`, crop `x=1800..2349, y=600..2949`:

### Threshold <200

The largest two tree components are:

```text
main/lower body  area46627  bbox x1827 y810 w484 h2077
upper crown      area12268  bbox x1946 y680 w204 h487
```

So at this plausible dark-ink threshold the crown is disconnected from the lower body.

### Threshold <210

The crown joins the main component:

```text
merged body+crown area62782 bbox x1827 y678 w484 h2211
```

Changing the binarization by only ten grayscale levels changes the branch graph itself. Any graph traversal therefore depends on an unsourced rasterization choice.

### Threshold <230 and <250

A different, visually substantial right-side twig remains disconnected:

```text
threshold <230:
  main tree       area75125 bbox x1826 y678  w486 h2211
  detached twig    area3373 bbox x2090 y1432 w88 h233

threshold <250:
  main tree       area96283 bbox x1824 y675  w492 h2216
  detached twig    area5181 bbox x2088 y1431 w112 h240
```

Threshold250 is near white. The twig still does not become 8-connected to the main tree, so this is not a narrow dark-threshold artifact that can be removed by a reasonable “include antialiasing” choice.

The source raster also contains smaller detached marks, but the large 112×240-pixel component alone is enough to defeat a unique connected-stroke DFS.

## Repeated-copy control

The same tree artwork appears as a clean copy in `29.jpg` on the opposite margin. At the same thresholds its detached component is:

```text
threshold <230:
  detached twig area3391 bbox x306 y1432 w88 h233

threshold <250:
  detached twig area5195 bbox x304 y1431 w112 h240
```

The main component is translated horizontally by **1784 pixels** relative to the selected p13 copy while retaining the same vertical geometry. The repeated source therefore preserves the gap rather than repairing it.

This matters because it disfavors the explanation that one scan happened to lose a thin connecting stroke. The source asset itself presents the branch as disconnected at the raster level.

## Why this blocks the requested permutation

The proposed key construction requires:

```text
choose bottom root
 -> traverse connected branch graph depth-first
 -> order children left-to-right
 -> record terminal ranks
 -> obtain one 29-element permutation.
```

The first traversal step already needs a graph. The JPEG permits multiple plausible graphs:

- literal raster connectivity leaves the detached twig outside the main tree and cannot visit all 29 visual terminals;
- bridging the right-hand gap incorporates that twig, but the bridge location is an analyst choice;
- threshold200 versus210 changes whether the upper crown is connected at all;
- morphological closing or hand-drawn “intended branch” reconstruction introduces further free parameters.

Those choices can change parent/child relationships and therefore DFS order. Since #3503 explicitly forbids enumerating arbitrary leaf orderings when the drawing does not fix one, the correct fork is to stop.

The previously reported count of 29 visible terminal tips remains a valid **visual cardinality** observation. What fails is the stronger claim that branch topology supplies a unique 29-symbol ordering/key.

## Consequence

Retain:

```text
selected WAY=13 page
 -> repeated tree artwork
 -> 29 visible terminal tips = GP alphabet size
```

as a motivated structural clue.

Retire this specific next step:

```text
tree topology -> unique DFS leaf permutation -> p47 29-row additive key
```

unless a first-party source supplies an explicit gap-bridging/vector original, a terminal numbering, or another traversal convention independent of p47 output.

No p47 rune values, language scores, sign choices, or continuation were opened for this task.

## Reproduction

`sims/lp2_p13_tree_connectivity_gate.py`

The script reads only `resources/liber-primus/29.jpg` and `30.jpg`, performs exact 8-connected component analysis at thresholds 200/210/230/250, and asserts the component areas/bounding boxes above. It performs no morphology and no cryptanalysis.
