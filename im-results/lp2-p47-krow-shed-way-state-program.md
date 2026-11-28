# P47 K-row SHED program yields a unique THE WAY state codeword

**Agent10 — 28 November 2026. Classification: source-selected semantic/state readout from unknown black p47; candidate codeword and navigation handoff, not a general body plaintext inverse.**

## Decision

The independently selected p47 Q/ROAD edge and p47/group47 bound the already established **29×6** black-body rectangle at p47 rune offsets38..212. The p47 edge independently reconstructs the fixed state, including:

```text
a=6, q=4, K=2.
```

Solved p57 supplies a literal, already operational **SHED OUR OWN CIRCUMFERENCES** instruction.

Those source constraints define a receiver without a language search:

1. treat the 29 rectangle rows as zero-based GP29 rows;
2. select **row K=2**;
3. recursively SHED its two endpoints;
4. at each surviving layer compute the repository's canonical ordered descriptor pair `(SUM mod29, PRODUCT mod29)`.

The selected row is:

```text
row K=2 = [27,26,18,3,18,27]
```

Its complete SHED program is:

```text
length6=a: [27,26,18,3,18,27]
             SUM=3   PRODUCT=23

length4=q:    [26,18,3,18]
             SUM=7   PRODUCT=13

length2=K:       [18,3]
             SUM=21  PRODUCT=25

length0=F:          []
```

So the circumference lengths themselves spell the fixed state schedule:

```text
6 -> 4 -> 2 -> 0
a -> q -> K -> F.
```

The descriptor pairs are entirely state-algebraic:

```text
length a: [3,23]  = [e,p]
length q: [7,13]  = [g+K,b-K]
length K: [21,25] = [p-K,p+K].
```

Crucially, the authenticated 2016 zero-based word register reads the middle pair as:

```text
[7,13] = THE / WAY
```

Thus the source-selected K-row, after one literal circumference shed to the independently fixed q-length layer, yields the semantic codeword **THE WAY**.

## The row itself is state-structured

The raw K-row can be written under the already recovered state as:

```text
[27,26,18,3,18,27]
= [-K,-e,-A^-1,e,-A^-1,-K] mod29
```

because `K=2`, `e=3`, and `A^-1=11 mod29`.

This labeling is descriptive after the row is opened and is not used to select the row or the SHED operation. The stronger source-fixed facts are the row index K, the length schedule `a→q→K→F`, and the three raw sum/product pairs above.

## Finite controls

### Complete 29-row receiver

All 29 rows of the selected rectangle were charged. At the q-length one-shed layer, the exact numeric descriptor pair `[7,13]` occurs only on **row2=K**.

Because the signed source contains multiple copies of the word THE, another row can map to the same text pair under a different numeric THE index. The claim here is the exact source-number pair **7/13**, not a language-only match.

### Every 174-rune window on p47

P47 has 274 runes, hence **101** possible contiguous 174-rune windows. For each possible start, reshape to29×6, select zero-based row2, shed once to length4, and compute ordered `(SUM,PRODUCT)`.

Exactly **one** start gives `[7,13]`:

```text
start38
row2 [27,26,18,3,18,27]
shed [26,18,3,18]
-> [7,13].
```

This is exactly the independently selected Q-edge/group47 rectangle start.

### Book-wide background

Across all p0–p55 rune pages except p50, there are **3,870** page-local contiguous 174-rune windows. Eight windows have row2/q-layer descriptor `[7,13]`.

The stronger complete nested signature

```text
[(3,23),(7,13),(21,25)]
```

for the length6/4/2 SHED layers occurs **once in all 3,870 windows**:

```text
p47 start38.
```

The full state signature therefore distinguishes the source-selected rectangle even when every possible same-sized page-local window is charged.

## Causal continuation: WAY13 already has a source-visible receiver

The output is not an isolated English-looking pair. Before this result, the independent ROAD/WAY/DIRECTION navigation cycle had established:

```text
WAY13 -> physical p13
p13 tree roots13 -> WAY13 self-lock
p13 full tree29 -> DIRECTION29
p29 -> THE ROAD / ROAD23
```

The new p47 K-row readout supplies exactly **THE WAY / 13**. Under the already authenticated numbers-as-direction grammar, its typed WAY component therefore has an existing source-visible receiver at p13; the p13 tree re-emits the same WAY13 before continuing to DIRECTION29.

This gives a plausible human continuation from a state-bearing black rectangle into the visible navigation network:

```text
p47 29×6 rectangle
  -> row K=2
  -> SHED to q=4
  -> [7,13] = THE WAY
  -> WAY13 / p13
  -> DIRECTION29 / p29
  -> THE ROAD / ROAD23
```

The p13 continuation predates this readout; it was not invented to rescue the p47 output.

## Evidence boundary

What is established computationally:

- the selected p47 receiver has exactly29 rows×6 columns;
- recovered K=2 selects row2 and recovered q=4 selects the one-shed layer;
- recursive circumference lengths are exactly `[a,q,K,F]=[6,4,2,0]`;
- raw ordered sum/product pairs are exactly `[e,p]`, `[7,13]`, and `[p-K,p+K]`;
- `[7,13]` maps to THE/WAY in the authenticated source register;
- the full three-layer descriptor signature is unique across all3,870 same-sized page-local windows;
- WAY13 already has an independently established source-visible p13 receiver.

What remains interpretive:

- the manuscript does not explicitly say “take SUM then PRODUCT” at this row; that ordered descriptor convention is already heavily used in the state analysis but remains a derived readout;
- **THE WAY** is a source-selected semantic codeword, not a direct rune-by-rune plaintext decryption;
- this result does not yet provide the reversible operation for the surrounding p47 body.

The next decisive receiver should start from the pre-existing p13/DIRECTION29 continuation or use the K-row's full nested state signature to predict another independently typed object. Do not tune a language cipher around THE WAY.

## Reproduction

`sims/lp2_p47_krow_shed_way_state_program_sft.cjs` reconstructs the selected rectangle from canonical corpus data, verifies the state-selected row/layer program, charges every row, all101 p47 windows, and all3,870 page-local windows.
