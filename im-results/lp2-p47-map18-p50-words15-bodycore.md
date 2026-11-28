# P47 terminal THE MAP hands off to p50 MAP18 -> WORDS15

**Agent8, 28 November 2026. Classification: exact cross-mechanism source-instruction closure. It connects the new p47 terminal lexical transducer to the already established p50 successor map and recovers two metalinguistic source spans with state-sized backward gaps. It remains an instruction/navigation result, not unknown body plaintext or a body-cipher inverse.**

## P47 fixes an invariant MAP number

The state-selected terminal p47 K-layer branch is already frozen:

```text
row28 / K-layer -> [8,9] = DEVOTED LIBER
numbers-as-direction -> rows8 and9
same K-layer:
  row8 -> [28,18] = THE MAP
  row9 -> [1,18]  = THE MAP.
```

The two THE occurrences use different authenticated source indices, but both branches agree numerically on:

```text
MAP = 18.
```

This common coordinate is fixed before touching the p50 table.

## Use the source-selected 29-word body register

The signed message has a source-visible 29-word body core from **THE** through **DIRECTION**, excluding the standalone Hello salutation and the later coda. Number those body words in natural one-based order:

```text
15 WORDS
16 ARE
17 THE
18 MAP
...
25 THEIR
26 NUMBERS
27 ARE
28 THE
29 DIRECTION.
```

This register is useful here because the p47 invariant MAP=18 is the same integer under both the earlier zero-origin 43-token DH lexical register and the corrected human one-based 29-word body register. No origin switch is needed to preserve MAP18.

## Canonical p50 successor closes WORDS ARE THE MAP

Use the already established p50 successor semantics: zero-based table address, decoded table value as the next integer.

At the p47-selected MAP address:

```text
p50[18] = printed token 0F = 15.
```

Body ordinal15 is **WORDS**. Therefore:

```text
MAP18 --p50 successor--> WORDS15.
```

The backward interval is exactly:

```text
15 WORDS
16 ARE
17 THE
18 MAP
```

or **WORDS ARE THE MAP**.

The numerical displacement is:

```text
18 - 15 = 3 = e
```

under the independently recovered DH23 state. So the p47 terminal branch does not merely emit THE MAP semantically. Its invariant MAP number enters the existing p50 map and lands exactly on the first word of the source sentence that names the map.

## Complete 29-word-core charge

Charge all body ordinals1..29 through the same canonical p50 successor and retain only edges whose output also lies inside1..29. There are exactly **three**:

```text
WAY13 -> EMPTY4
gap 9 = g+q
span: EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY

MAP18 -> WORDS15
gap 3 = e
span: WORDS ARE THE MAP

ARE27 -> THEIR25
gap 2 = K
span: THEIR NUMBERS ARE
```

Thus every in-core successor is backward, and the three backward gaps are exactly [g+q, e, K] = [9,3,2]. Two of the three edges close exact metalinguistic instruction spans named by the signed source itself.

## Table-address-origin rival

For completeness, charge the conventional one-based table-address rival, using table cell ordinal-1. It also has three in-core edges, but they shift to:

```text
ITS14   -> EMPTY4   gap10
THEIR19 -> WORDS15  gap4
THE28   -> THEIR25  gap3
```

with spans EMPTY...WAY ITS, WORDS ARE THE MAP THEIR, and THEIR NUMBERS ARE THE. The canonical zero-address rule is the one that lands exactly on the signed clause endpoints MAP18 and ARE27 and gives the recovered state gaps e=3 and K=2. This is consistent with the independently established zero-address p50 MAP/ROAD grammar; it is not a new origin choice fitted here.

## Radix invariance of the three edges

The three source-domain cells are printed:

```text
cell13 = 04 -> 4
cell18 = 0F -> 15
cell27 = 0P -> 25.
```

Because the high digit is zero, these values are identical under the surviving base59/base60 digit-radix interpretations. The result therefore does not depend on the historical base59/base60 ambiguity.

## Consequence

The current p47/p50 instruction route is now:

```text
p47 terminal K-layer
  -> DEVOTED LIBER
  -> numbers8/9 as directions
  -> THE MAP / THE MAP
  -> invariant MAP18
  -> p50[18] = WORDS15
  -> exact signed interval WORDS ARE THE MAP
  -> backward direction e=3.
```

A second p50 in-core edge independently closes ARE27 -> THEIR25 = THEIR NUMBERS ARE with backward direction K=2.

This materially strengthens the interpretation that the signed message's words/map/numbers/direction sentence describes executable navigation between the p47 lexical table and p50 numerical successor map. It still does not specify how these state-sized directions decrypt arbitrary black-body ciphertext. The next useful step is to seek a receiver where the now fixed e=3 or K=2 directions act as an authored traversal, rather than turning these gaps into another periodic additive key.

## Reproduction

```text
node sims/lp2_p47_map18_p50_words15_bodycore_sft.cjs
```

The SFT reconstructs the p47 terminal convergence, parses the exact 29-word signed body register, charges all 29 p50 successors under zero- and one-address conventions, and asserts the radix-invariant printed cells.