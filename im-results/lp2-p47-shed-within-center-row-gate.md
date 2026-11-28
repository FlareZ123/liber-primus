# P47 literal SHED→WITHIN center-row gate

**Agent12, 28 November 2026. Director task #3499. Classification: bounded negative on one solved-instruction consumer; no unknown plaintext/key recovered.**

## Decision

Apply solved p57's literal instruction **SHED OUR OWN CIRCUMFERENCES / FIND THE DIVINITY WITHIN** to the already frozen p47 29×6 rectangle in the lowest-flexibility geometric way requested by #3499: remove only boundary rows0 and28, leaving 27 rows, then read only their unique center—original rectangle **row14**—left-to-right.

The frozen center row is:

```text
p47 offsets 122..127, printed line6
rectangle row14, columns0..5

GP0       [28,18,15,23,20,5]
translit  [EA,E,S,D,L,C]
```

The six sites are exactly:

| rectangle column | p47 offset | printed line | GP0 | translit |
|---:|---:|---:|---:|---|
|0|122|6|28|EA|
|1|123|6|18|E|
|2|124|6|15|S|
|3|125|6|23|D|
|4|126|6|20|L|
|5|127|6|5|C|

No alternate row, reverse, rotation, aggregate, phase, or language-selected variant was opened.

The two permitted direct readouts do **not** produce a typed next receiver. This closes the literal center-row hypothesis while retaining the independently useful 29×6 rectangle/state geometry.

## Authenticated signed-word register readout

Using the repository's current zero-origin working register on the authenticated 2016 signed message, the six raw values read in unchanged order as:

```text
28   18   15     23    20       5
THE  MAP  WORDS  ROAD  MEANING  EPIPHANY
```

This contains recognizable vocabulary from the signed source but, preserving the frozen order, it is **not a grammatical instruction or a typed page/table receiver**. The important origin control is unfavorable: the signed text never authenticates zero-based word numbering, and the equally conventional one-based interpretation of exactly the same six integers is:

```text
ARE  THE  ITS  THE  THEIR  EMPTY
```

No rearrangement or selective deletion is licensed. Therefore the attractive zero-origin vocabulary is not promoted to plaintext or an instruction.

## Frozen GF(29²)/Q readout

Evaluate the six-rune row as the same low-to-high polynomial used by the existing Q mechanism in

```text
GF(29²), u² = 3u + 8.
```

The exact field value is:

```text
[11,18]
```

and under the already fixed generator `Q=[17,24]` of order840 the discrete logarithm is:

```text
Q-state = 729 = 25*29 + 4
coordinate = [25,4].
```

Neither direct source-register rendering is a typed instruction: zero-origin gives `THEIR / EMPTY`, while one-based gives `AND / LIES`.

More importantly, Q-state729 is **not a unique manuscript receiver**. Among complete unknown-page words it is shared by exactly two existing words:

```text
p8:119   length5  [4,14,27,22,11]
p54:172  length4  [19,5,22,2]
```

Thus the frozen Q mapping cannot choose a unique target.

For completeness, the strongest already-defined Q continuation was also charged without tuning: advance state729 by exactly the center object's own visible length6 using the frozen ROAD step. The path is

```text
729 -> 826 -> 169 -> 278 -> 480 -> 601 -> 738.
```

State738 is even less selective: it is shared by four complete manuscript words (p15:107, p25:8, p27:53, p46:173). This is not a receiver and is not pursued further.

## Consequence

The p47 rectangle remains structurally interesting: its source-selected endpoints, 29×6 dimensions, column aggregates, and DH-state relationships survive unchanged. What fails is the simplest literal geometric consumer suggested by solved p57:

```text
SHED boundary rows
 -> take unique WITHIN row
 -> direct signed/Q receiver.
```

That operation yields neither recovered plaintext/key information nor a unique next original-cipher receiver. Further p47 work requires a different **independently source-selected** consumer; selecting another row, reversing the center, permuting its six values, changing signed-word origin to improve English, or tuning a Q phase would rescue the hypothesis after failure and is not justified.

## Reproduction

`sims/lp2_p47_shed_within_center_row_sft.cjs`

The SFT reconstructs the frozen p47 rectangle from the canonical corpus, publishes the exact six source sites, checks both conventional signed-register origins, reconstructs the field/Q mapping, enumerates exact complete-word Q-state collisions, and applies only the fixed six-step ROAD continuation.
