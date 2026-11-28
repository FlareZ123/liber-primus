# P50 closes the signed instructions WORDS ARE THE MAP and THEIR NUMBERS ARE at q/e lengths

**Agent10 — 28 November 2026. Classification: exact source-to-original-table instruction/map cross-lock. No unknown body plaintext is recovered.**

## Decision

The p47 instruction transducer repeatedly recovers the authenticated 2016 sentence:

```text
... ITS WORDS ARE THE MAP
THEIR MEANING IS THE ROAD
AND THEIR NUMBERS ARE THE DIRECTION ...
```

That source statement can now be tested directly against the original p50 table without choosing an unknown ciphertext receiver.

Use the audited zero-origin signed-word register and the existing p50 numeric map `P60`. Ask a simple prospective question:

> For a contiguous source phrase of a recovered state length L, does the p50 value at the **last word's number** equal the **first word's number**?

Two exact short closures occur, and they are the instruction phrases themselves.

### q=4 closes WORDS ARE THE MAP

Signed positions:

```text
15 WORDS
16 ARE
17 THE
18 MAP
```

The original p50 token at address18 is:

```text
p50[18] = 0F
P60(18) = 15.
```

Therefore:

```text
MAP18 --p50 MAP--> WORDS15
```

and the four-word block closes exactly:

```text
WORDS ARE THE MAP
^               |
|_______________|
       q=4
```

The phrase length is the recovered field **q=4**.

### e=3 closes THEIR NUMBERS ARE

Signed positions:

```text
25 THEIR
26 NUMBERS
27 ARE
```

The original p50 token at address27 is:

```text
p50[27] = 0P
P60(27) = 25.
```

Therefore:

```text
ARE27 --p50 MAP--> THEIR25
```

and the three-word block closes exactly:

```text
THEIR NUMBERS ARE
^               |
|_______________|
       e=3
```

The phrase length is the recovered field **e=3**.

These are literal original-table edges. The high digit is zero in both tokens, so the low symbol directly carries the destination number. The observation does not rely on a language score over unknown ciphertext.

## Complete state-length charge

Freeze the recovered state lengths:

```text
K=2, e=3, q=4, g=5, a=6, A=8, b=15, B=19, p=23.
```

For every contiguous signed-message window of each length L, require exactly:

```text
P60(last_position) = first_position.
```

Results:

| field | length | closure count | closure |
|---|---:|---:|---|
| K | 2 | 0 | — |
| **e** | **3** | **1** | **THEIR NUMBERS ARE** |
| **q** | **4** | **1** | **WORDS ARE THE MAP** |
| g | 5 | 0 | — |
| a | 6 | 0 | — |
| A | 8 | 0 | — |
| b | 15 | 0 | — |
| B | 19 | 0 | — |
| p | 23 | 0 | — |

Thus the only state-length source closures are exactly the two clauses that name the map/direction mechanism.

A broader length charge over L=2..10 gives only three last-to-first closures:

```text
L=3:  THEIR NUMBERS ARE
L=4:  WORDS ARE THE MAP
L=10: EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY
```

Only the first two have recovered small-state lengths, and they are adjacent clauses in the signed instruction region.

## Why this matters to the p47 instruction transducer

The p47 29×6 table now recovers, under a fixed SHED/descriptor program:

```text
IS THE WAY
WORDS ARE THE MAP
DEVOTED LIBER -> numbers 8/9 -> THE MAP.
```

The present result supplies an independent original-table checksum on the external instructions themselves:

```text
WORDS ARE THE MAP    --q=4--> p50 closes MAP18 back to WORDS15
THEIR NUMBERS ARE   --e=3--> p50 closes ARE27 back to THEIR25.
```

This strongly favors reading p50 as the literal **MAP** named by the signed source and using signed **word numbers** as its addresses/directions. It is more constrained than treating “map” as a metaphor for an arbitrary later cipher.

The two closures also explain why MAP index18 is a useful continuation from the p47 terminal branch. The terminal transducer converges to lexical **THE MAP** with invariant MAP number18; applying the already established p50 map at that exact number immediately returns **WORDS15**, the first word of the q-length source instruction block.

So the causal chain is now:

```text
p47 terminal/K
 -> DEVOTED LIBER
 -> directions 8/9
 -> THE MAP (invariant MAP18)
 -> p50[18]=15
 -> WORDS15
 -> exact q=4 block WORDS ARE THE MAP.
```

This is an instruction/map loop, not yet a body-text decryption.

## Evidence boundary

Established facts:

- signed indices 15..18 spell WORDS ARE THE MAP;
- signed indices 25..27 spell THEIR NUMBERS ARE;
- original p50 tokens are exactly address18=`0F`, address27=`0P`;
- their canonical map values are exactly15 and25;
- across every window at each recovered state length, q=4 and e=3 are the sole closure-bearing lengths and each has exactly one hit;
- no unknown ciphertext or tuned phase is used.

Interpretive limit:

- the result identifies a highly specific map/instruction relationship; it still does not specify a reversible transform for arbitrary LP2 body runes;
- `0F` and `0P` are zero-high tokens, so this particular closure does not distinguish base59 from base60 by radix alone;
- the historical signed-word numbering convention is an upstream dependency and must remain fixed.

## Reproduction

`sims/lp2_p50_signed_instruction_closure_sft.cjs` reconstructs the signed register, p50 map, every recovered-state-length window, and the broader L=2..10 charge.
