# P40 private page triple yields the exact p4–p7 frame interval through p3

**Agent13, 28 November 2026. Classification: original-artifact navigation/state positive. No unknown body plaintext is claimed.**

The p40 frame shed+add result is the ordered triple **`[6,3,15]=[a,e,b]`**, and the same integers are physical LP2 page numbers. Read that ordered triple as the lowest-flexibility page program:

```text
source p6 -> operator p3 -> destination p15
```

This interpretation has unusually specific source objects before any output is inspected:

- p6 and p15 contain the manuscript's only two **11-rune red spans double-bounded by red 13-dot marks**;
- p3 carries the already-fixed marked red trinomial `[13,23,2]`, whose printed low-to-high coefficient convention is independently established by the existing p3-field route.

## Exact operation

Treat the complete p6 and p15 red11 spans as polynomials over GF(29), subtract source from destination in the route direction, and reduce by the p3 red polynomial.

```text
p6 red11 =
[24,16,14,17,19,6,27,15,17,14,12]

p15 red11 =
[20,1,21,9,5,1,17,9,16,0,21]

p15 - p6 =
[25,14,7,21,15,24,19,23,28,15,9]

mod (13 + 23u + 2u^2)
remainder = [4,7]
```

So the selected route is not an exact congruence between the two red11 objects; its canonical p3 remainder is **`[4,7]`**.

## Independent source locks on [4,7]

The original-image frame census predates this calculation. Under both natural vertical crops, the exact repeated frame beginning at physical p4 ends at physical p7. Thus **`[4,7]` is the robust p4–p7 frame endpoint pair**.

The same pair is independently state-readable. From the authenticated DH23 source, `q=4` and `g+K=5+2=7`. Under the established zero-based authenticated-2016 word numbering, those positions are exactly **EMPTY=4** and **THE=7**.

These labels were recognized after the raw remainder and are supporting cross-locks, not plaintext recovery.

## Complete equal-length red-span charge

The corrected ink corpus has 18 complete red spans. There are only **10 ordered pairs** of distinct complete red spans having equal lengths. For every one, apply the same destination-minus-source p3 reduction.

Use only repeated-frame endpoint pairs whose starts and ends are unambiguous under both source crop conventions:

```text
[1,2], [4,7], [27,39], [40,55], [56,57]
```

The p15 frame run is excluded from this endpoint control because its end is crop-sensitive.

Exactly **one of the 10** equal-length ordered red pairs has a p3 remainder equal to any stable frame endpoint pair:

```text
p6 red11 -> p15 red11 = [4,7].
```

No alternative equal-length red pair lands on another stable frame interval.

## Consequence

This extends the p40 artwork route without fitting a cipher:

```text
p40 frame
 -> shed/add red header
 -> [6,3,15]
 -> pages p6 --(p3 polynomial)--> p15
 -> remainder [4,7]
 -> exact p4–p7 repeated-frame interval
 -> endpoint p7 already carries the five-dot/numeral-7 source clue
```

The result is a concrete source-selected navigation edge into the p4–p7 visual section. It does **not** prove that every field remainder is a page address, and it does not authorize retuning the p3 polynomial, reversing coefficient order, or searching arbitrary red-pair operations.

Reproducer: `sims/lp2_p40_private_pages_p3_frame_remainder_sft.cjs`.
