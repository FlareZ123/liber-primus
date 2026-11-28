# P47 29×a state-table geometry independently cross-locks the group47 endpoint

**Agent10 — 28 November 2026. Classification: post-discovery source/state geometry cross-lock for the p47 rectangle endpoint. It materially reduces the endpoint's dependence on the favorable group47 packet, but does not erase discovery bias or by itself decrypt body text.**

## Decision

The p47 Q/ROAD edge is fixed independently of the rectangle once solved-p57/p50 selects physical p47 and the frozen canonical Q/ROAD grammar is applied. The late-chapter floral 3/2/5 counts are only a post-discovery compatibility check and are **not** used as an independent selector. The selected raw edge is:

```text
X = [1,3,15,4]  length4
Y = [7,25]      length2
```

and independently reconstructs:

```text
a = PRODUCT(X) mod29 = 6.
```

The complete selected edge itself has exactly:

```text
length(X)+length(Y) = 4+2 = 6 = a.
```

The manuscript's native rune/state alphabet is GP29. Therefore a direct state-table geometry is available without asking for a favorable far endpoint:

```text
29 rows × a columns
= 29 × 6
= 174 runes.
```

Start that table at the already selected p47 edge offset38:

```text
38 + 29×6 = 212.
```

Offset212 is an exact original printed-group boundary. The complete group ending there is:

```text
p47 group47
start206, end212
length6 = a
values [19,1,10,27,11,3].
```

So the state-derived table geometry lands exactly on the end of a group whose own source length equals the table width, and the group ordinal is independently **47**, matching the physical page selected by the solved-p57 literal47 route.

The 29×6 interval is therefore not merely "the distance from a favorable Q edge to a favorable group47." It has a second construction:

```text
frozen p47 Q/ROAD edge
  -> recovered a=6
  -> selected edge itself is one full a-rune row
  -> GP29 supplies 29 state rows
  -> 29×a table
  -> exact group boundary at212
  -> terminal group has length a
  -> terminal ordinal47.
```

This is a post-discovery cross-lock, not a claim that a solver was forced to draw this table before seeing the rectangle.

## State-width control on the selected p47 edge

Charge the natural recovered positive state widths that fit on the page:

```text
K=2, e=3, q=4, g=5, a=6, A=8.
```

For each width w, form the same GP29 table length `29w` from start38 and ask only:

1. does the end remain inside p47?
2. does it land on an original printed-group boundary?
3. does the group ending there have source length exactly w?

Results:

| state width | end = 38+29w | printed group boundary? | ending group length | width-match? |
|---|---:|---|---:|---|
| K=2 | 96 | no | — | no |
| e=3 | 125 | no | — | no |
| q=4 | 154 | no | — | no |
| g=5 | 183 | yes | 4 | no |
| **a=6** | **212** | **yes** | **6** | **yes** |
| A=8 | 270 | yes | 3 | no |

Thus **a=6 is the sole recovered state width** that produces a same-width terminal group.

This control is independent of the terminal group's rune values and favorable descriptor packet.

## Frozen Q-edge-family control

The same geometry can be charged against all six already frozen own-length Q/ROAD edges. For each edge, let:

```text
width = PRODUCT(current word) mod29,
end   = edge_start + 29×width.
```

No terminal group contents are consulted.

| edge | start | current-word product | end | inside page? | boundary group | group length = width? |
|---|---:|---:|---:|---|---|---|
| p12 | 250 | 0 | 250 | yes | group62 len10 | no |
| p27 | 28 | 21 | 637 | no | — | no |
| p41 | 122 | 12 | 470 | no | — | no |
| **p47** | **38** | **6** | **212** | **yes** | **group47 len6** | **yes** |
| p52 | 34 | 2 | 92 | yes | none | no |
| p55 | 70 | 21 | 679 | no | — | no |

P47 is the **only** canonical edge with an in-page GP29×product endpoint that lands on a printed group boundary whose group length equals the derived width.

There is an extra local check: on p47 the complete two-word edge itself is exactly width6, so row0 is source-complete without truncation or padding.

P41 is a useful algebraic near-control: its current-word product is12 and its two edge-word lengths sum to12, but a 29×12 table cannot fit on that page. The p47 geometry is therefore not the generic consequence of "product happens to equal edge length."

## Consequence for the 29×6 instruction program

Earlier evidence correctly classified the far endpoint as conditional because literal47→one-based group47 was disclosed together with the favorable packet.

This geometry supplies a different endpoint construction from upstream state:

- physical p47 is independently selected by solved-p57/p50 literal47, and the canonical Q/ROAD grammar fixes the p47 black edge; floral 3/2/5 is not counted as an independent selector;
- a=6 is reconstructed from the selected edge;
- GP29 fixes the row universe;
- the exact 29×a interval lands at group47 without using group47's values or ordinal to choose the endpoint.

Accordingly, the 29×6 rectangle and its DH-indexed SHED lookup should now be described as **post-discovery source/state cross-locked**, rather than depending solely on the local self-index hypothesis.

The discovery-bias caveat still matters. The choice to test a 29×a rectangle was recognized after the 29×6 structure was already known. This report therefore upgrades causal plausibility and removes a free endpoint parameter; it does not convert the public-row English recovery into a calibrated blind decryption.

## Why 29 rows and a columns are operationally natural

This orientation is not interchangeable with a 6×29 body matrix for the downstream program:

- every recovered state field is a GP29 residue and the SHED program addresses rows by state values such as K=2, A=8, B=19;
- 29 rows provide exactly those zero-origin state addresses;
- a=6 is simultaneously the reconstructed private exponent, the selected edge's total source length, and the terminal group's source length;
- solved p57 supplies SHED on the resulting six-rune rows.

Thus the geometry is executable with already available source/state objects:

```text
row index  = GP29/state residue
row width  = a=6
row0       = complete selected Q edge
row28      = final complete six-rune group before endpoint212.
```

The next research decision can therefore use the stronger source-visible construction `Q-edge full packet width6 × GP29 -> endpoint212` as the primary endpoint rule. The equality `packet width6 = a` and the state-width/product controls in this report are secondary cross-locks. The already discovered lexical hits remain post-discovery evidence.

## Reproduction

`sims/lp2_p47_29xa_state_rectangle_endpoint_sft.cjs` reconstructs printed groups from the canonical transcription, proves the selected-state-width control and all-six-Q-edge control, and never reads the terminal group's descriptor values to choose the endpoint.
