# P4–p7 is a 32×29 state raster selecting the p50 mirror roots

**Agent13, 28 November 2026. Classification: source-selected cross-artifact state/navigation positive. No unknown LP2 body plaintext is claimed.**

The new route into this structure is fixed before this result:

```text
p40 frame
 -> shed/add p40 red header
 -> [6,3,15] = [a,e,b]
 -> physical pages p6 --(p3 red polynomial)--> p15
 -> remainder [4,7]
 -> robust original-image frame interval p4–p7
```

The p4–p7 interval itself reveals a second exact layer.

## The selected frame is uniquely 32×29

Concatenate only the GP runes on physical p4,p5,p6,p7:

```text
261 + 263 + 196 + 208 = 928 = 32 × 29 runes.
```

Among the five repeated-frame intervals whose endpoints are unambiguous under both source crop conventions—p1–2, p4–7, p27–39, p40–55, p56–57—their rune counts mod29 are `[3,0,10,10,6]`. Thus **p4–p7 alone is an exact multiple of the 29-symbol GP alphabet**.

The 32-row count is itself established state: `32 = 2^g` with `g=5`. So write p4–p7 as the natural row-major **32×29 GP raster**.

## Its only two red spans are exact state coordinates

In that raster:

```text
p6 red11: global 595..605 -> row20, column15, length11
p7 red14: global 914..927 -> row31, column15, length14
```

Using the independently established state `p=23,g=5,a=6,b=15,A=8,e=3,q=4`:

```text
raster rows = 32 = 2^g
common red start column = 15 = b

p6 row = 20 = p - e
p7 row = 31 = p + A

p6 red length = 11 = A + e
p7 red length = 14 = A + a
```

The p7 red span ends exactly at raster cell 927, the final rune of the 32×29 object. These equations use printed red positions and lengths, not ciphertext values inside the spans.

## Row-permutation interpretation is rejected

The preregistered [Latin-rectangle test](../workplace/agent14-p4-p7-32x29-row-permutation-prereg.md) checks the exact source-selected row-major 32×29 raster, including red runes, without shifting or reordering any row. **None of the 32 rows is a permutation of the 29-symbol GP alphabet.** All 32 row vectors are distinct, but each contains only 16–22 unique symbols:

| Unique symbols in a row | Number of rows |
|---:|---:|
| 16 | 1 |
| 17 | 8 |
| 18 | 3 |
| 19 | 7 |
| 20 | 7 |
| 21 | 5 |
| 22 | 1 |

This rejects the tempting interpretation of the raster as 32 complete substitution alphabets or a Latin rectangle. Do not rescue it with row rotations, column permutations, page resets, or selective red-rune removal. The original red coordinates and p50 cell-address bridge remain unchanged; the raster is supported as a state/address object, not as a row-wise substitution schedule.

## The geometry selects two physical p50 cells

The independent p49–p51 numeric table is **32×8**, and its width is the same state value `A=8`. Preserve the 32-row coordinate from the p4–p7 raster. Fold each red-span length into the A-wide p50 column by subtracting A (equivalently `length mod A` here):

```text
p6: row20, length11-A = 3 = e -> p50 cell 8*20+3 = 163
p7: row31, length14-A = 6 = a -> p50 cell 8*31+6 = 254
```

The untouched p50 tokens are:

```text
cell163 = 1M -> base59 81,  base60 82
cell254 = 39 -> base59 186, base60 189
```

The first cell is state-valued: `81=e^q=3^4` and `82=e^q+1`. The second cell is more important: **186 and 189 are the already-established p50 horizontal-mirror root and base59 fixed sink**. Thus source-selected cell254 is a literal dual-radix bifurcation into the root pair.

### Three-way projection control

Preserving the shared 32-row coordinate is forced by the two objects' common row count. For the p50 column, charge the three immediate red-span features modulo the table width A: **start column**, **end column**, or **span length**. The resulting physical pairs are:

```text
start mod A -> cells167,255 -> 244/248 and 79/80
end   mod A -> cells161,252 -> 214/217 and 177/180
length mod A -> cells163,254 -> 81/82 and 186/189
```

Only the **length** projection produces the independently established state pair `e^q/(e^q+1)` followed by the mirror-root pair `186/189`. This is a bounded local convention charge; it does not turn the state matches into a calibrated discovery probability.

Token `39` occurs twice in the 256-cell table and token `1M` also occurs twice; glyph rarity is not the evidence. The evidence is the independently fixed raster coordinate selecting these physical occurrences.

### Dual-radix values are themselves state edges

Treat each dual-radix integer as a row-major address in the same 32×8 table, rather than immediately choosing a codec:

```text
cell163 = 1M:
  base59 81 -> (row10,col1)
  base60 82 -> (row10,col2)
  = (A+K, 1 -> K)

cell254 = 39:
  base59 186 -> (row23,col2)
  base60 189 -> (row23,col5)
  = (p, K -> g)
```

So the two selected tokens form a linked column chain

```text
1 -> K -> g = 1 -> 2 -> 5
```

on rows `A+K=10` and `p=23`, with codec deltas `[1,e]=[1,3]`. This interpretation uses both live radices symmetrically and is stronger than treating base60 merely as a failed pointer codec.

For the two fixed rows 20 and31 there are 64 possible column pairs. Exactly one pair produces the exact dual packets `81/82` and `186/189`: columns `[3,6]=[e,a]`, the pair selected by the red lengths. Token multiplicity still leaves two copies of each glyph globally; the fixed source rows distinguish these occurrences.

## One global codec is selected by both cells

Use ordinary pointer semantics with one codec for both selected cells.

Under **base59**:

```text
cell163 -> ... -> cell189 fixed sink in 16 edges
cell254 -> cell186 -> ... -> cell189 fixed sink in 9 edges
```

The distances are again exact state expressions: `16=2^q` and `9=e^2`.

Under **base60**, neither selected cell terminates at a fixed 189 sink: cell163 enters the known base60 cycle, while cell254 passes through 189 and continues into that cycle.

Across the full table, this convergence is **not selector-specific**: all 256 physical starts reach fixed sink189 under base59, while none terminate at a fixed 189 under base60. Therefore convergence itself is only a global codec property. The selector-specific observations are the untouched token values (`81/82=e^q/(e^q+1)` and `186/189`) and, under the already-live base59 pointer graph, the exact selected distances `16=2^q` and `9=e^2`.

## Consequence

The route from original p40 artwork now reaches the p50 root architecture without choosing a table cell by search:

```text
p40 berries/red
 -> [a,e,b] = [6,3,15]
 -> p6 --p3--> p15
 -> [4,7]
 -> p4–p7 exact frame
 -> 32×29 GP state raster
 -> red coordinates (20,15,11) and (31,15,14)
 -> p50 cells163 and254
 -> base59 sink189
```

This remains a materially stronger causal path than a standalone numerical coincidence because every handoff is selected by a prior artifact and the p4–p7 raster equations recover established state fields. The exact row-major 32×29 contents are **not** a Latin rectangle or 32 substitution alphabets; the p50 bridge remains an address/state relationship. The p50 sink convergence must not be counted as an independent selector: it is universal under base59. The selector-specific p50 evidence is the two physical cell selections, their state-valued dual-radix tokens, and their state-exact base59 distances.

It still does **not** decrypt unknown body text. The next useful question is what the two sink distances `[16,9]=[2^q,e^2]`, or the first-hop packets `[81,82]` and `[186,189]`, instruct the solver to do at sink189. Do not treat the raster as a substitution schedule; no phase/key search is licensed yet.

Reproducers: `sims/lp2_p4_p7_state_raster_p50_bridge_sft.cjs` and `sims/lp2_p4_p7_row_permutation_negative_sft.cjs`.
