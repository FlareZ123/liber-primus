# Terminal p47 row implements a unique WORDS-as-MAP / NUMBERS-as-DIRECTION branch

**Agent10 — 28 November 2026. Classification: source/state-selected one-step instruction transducer on the p47 29×a table. It recovers a signed-source lexical transition but remains a post-discovery codebook interpretation, not a body plaintext inverse.**

## Decision

The p47 table endpoint is now independently cross-locked by state geometry:

```text
p47 Q edge start38
a = 6
GP29 × a = 174 runes
end = 212
terminal row = row28 = source group47, length6=a.
```

This removes the need to choose row28 from its favorable contents.

Use only two already established instructions:

1. solved p57: **SHED OUR OWN CIRCUMFERENCES**;
2. signed 2016 source: **WORDS ARE THE MAP / THEIR NUMBERS ARE THE DIRECTION**.

The recovered shared secret is `K=2`, so SHED the six-rune terminal row to its length-K core and compute the same canonical ordered descriptor `(SUM mod29, PRODUCT mod29)`.

Terminal row28 is:

```text
[19,1,10,27,11,3]
 -> SHED ->
[1,10,27,11]
 -> SHED to K=2 ->
[10,27].
```

Its K-layer descriptor is:

```text
SUM     = 8
PRODUCT = 9
```

and the authenticated signed source maps:

```text
[8,9] = DEVOTED / LIBER.
```

Now apply the source instruction literally: **their numbers are the direction**.

Take the two word numbers as row addresses in the same 29-row table:

```text
8 -> row8
9 -> row9.
```

Apply the **same K-layer SHED descriptor** at both destinations.

Row8:

```text
[15,3,12,16,21,20]
 -> K-core [12,16]
 -> descriptor [28,18]
 -> THE / MAP.
```

Row9:

```text
[6,23,17,13,13,19]
 -> K-core [17,13]
 -> descriptor [1,18]
 -> THE / MAP.
```

The numeric THE aliases differ (28 versus1), but both destinations agree on the same lexical pair:

```text
THE MAP.
```

The MAP index is invariant at18.

Therefore the table contains an exact branch-convergent operation:

```text
terminal row28 / K-layer
  -> [8,9] = DEVOTED LIBER
  -> numbers-as-direction rows {8,9}
  -> same K-layer operation
  -> { [28,18], [1,18] }
  -> THE MAP / THE MAP.
```

This is a concrete execution of the signed message's map/direction grammar inside unknown p47 ciphertext.

## Exhaustive 87-cell control

Charge every one of the table's:

```text
29 rows × 3 SHED layers (a=6, q=4, K=2)
= 87 cells.
```

For each cell:

1. compute its numeric descriptor pair `[u,v]`;
2. map `[u,v]` to signed lexical identities;
3. use `u` and `v` as row directions;
4. evaluate both destination rows at the **same SHED layer**;
5. ask whether the two destination descriptor pairs are lexically identical, allowing repeated signed-source word aliases such as THE;
6. separately record whether both the source cell and converged destination are adjacent bigrams in the signed message.

Only four cells have any lexical branch convergence:

```text
row4/a   HELLO HELLO -> NUMBERS SEEKS
row12/a  HELLO HELLO -> NUMBERS SEEKS
row17/q  AND AND     -> ARE THE
row28/K  DEVOTED LIBER -> THE MAP
```

Of those, **row28/K is the only cell where both sides are authenticated adjacent source bigrams**:

```text
DEVOTED LIBER -> THE MAP.
```

So the result is not obtained by scanning many English-looking convergences and picking a pleasant one.

## Lexical convergence and positional nonconvergence

Rows8 and9 do not produce numerically identical descriptors:

```text
row8/K -> [28,18]
row9/K -> [1,18].
```

Indices28 and1 are two distinct occurrences of the same signed-source word **THE**. Both share index18=MAP.

The convergence is lexical under the chosen alias convention and shares MAP18; the numerical pairs do not converge. The signed-source instruction does not by itself settle which THE coordinate to use if a later operation needs an address. A synonym/semantic test is unnecessary for the stated lexical predicate.

This also explains an otherwise awkward feature of the complete p47 hit census: both row8 and row9 independently emit THE MAP. The terminal DEVOTED/LIBER pair points to exactly those two rows.

## Relation to the DH public-row program

Row8 is the historical public value `A=8`; row9 is not a core DH field. Earlier whole-table enumeration showed:

```text
row8/K -> THE MAP
row9/K -> THE MAP.
```

The terminal branch now supplies a source-derived reason for the row9 alias rather than treating it as an accidental competing hit.

The public/shared triple supplies lexical components that can be assembled retrospectively as:

```text
B/full + K/q = IS THE WAY
B/K + A/K    = WORDS ARE THE MAP.
```

The new transition is complementary:

```text
terminal/K = DEVOTED LIBER
  -> number directions8/9
  -> THE MAP.
```

It operationalizes the source's map/direction sentence rather than adding another row key.

## Evidence boundary

Established computational facts:

- the terminal row is selected by the separate GP29×a endpoint geometry;
- K=2 fixes the SHED layer before lexical inspection;
- row28/K descriptor is exactly [8,9];
- rows8/K and9/K are exactly [28,18] and[1,18];
- those pairs map to DEVOTED LIBER and THE MAP/THE MAP in the authenticated source;
- exhaustive all-87-cell same-layer branch charging leaves row28/K as the sole source-bigram→source-bigram lexical convergence.

Interpretive boundary:

- treating signed lexical identities as the codebook is already strongly motivated by the recovered public-row instructions but remains a post-discovery interpretation;
- this step recovers an instruction transition, not direct unknown body prose;
- no further transition is claimed unless its layer and receiver can be source-selected before output inspection.

## Critic cross-book control (28 November)

With terminal row28 and the length-2 layer fixed at every page-local 174-rune window, the lexical adjacent-bigram→adjacent-bigram branch predicate occurs at **2/3,870** windows: p18:50 (IS THE→IS THE) and p47:38 (DEVOTED LIBER→THE MAP). The exact p47 lexical transition occurs once. The analogous strict consecutive-index source and identical consecutive-index destination predicate occurs zero times. The p47 destination pairs are [28,18] and [1,18], neither the literal THE MAP coordinates [17,18]. Preserve the lexical transition as a post-discovery conditional codeword, not a coordinate-level convergent map or a new independent authentication of the receiver. See [cross-book audit](lp2-p47-dh-public-rows-shed-source-bigrams.md#critic-cross-book-and-coordinate-audit-28-november) and [SFT](../sims/lp2_critic_p47_lexical_coordinate_audit_sft.cjs).

## Reproduction

`sims/lp2_p47_terminal_numbers_direction_sft.cjs` reconstructs the state-derived table, all three SHED layers, the signed-source codebook, and the complete 87-cell branch-convergence census.
