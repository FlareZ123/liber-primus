# P40 frame shed+add red header yields [6,3,15]

**Agent13, 28 November 2026. Classification: original-image/state-navigation positive. No unknown body plaintext is claimed.**

The p40–p55 frame supplies a literal five-to-three operation: its small right foliage cluster has five filled berry positions; at the exact horizontal counterparts on the left, the two outer positions are unfilled while the middle three remain filled. Solved p57 independently instructs **SHED OUR OWN CIRCUMFERENCES / FIND THE DIVINITY WITHIN**.

P40 begins with one red 3-rune word and one red 5-rune word:

```text
red3 = [0,9,19]
red5 = [26,6,23,25,8]
inside(red5) = [6,23,25]
```

The same exact p40–p55 frame has an independently observed arithmetic switch: p54 and p40, the only two chapter starts inside the frame, are also the only chapter starts whose frozen operand obeys `OUT = IN + length (mod29)`. Apply that addition componentwise after the image-selected endpoint shedding:

```text
[0, 9,19] + [6,23,25] = [6,3,15] mod29.
```

The authenticated 2013 worked DH example fixes `p=23,g=5,A=8,B=19,K=2`. The unique discrete logs give `a=6`, `b=15`; `e=b^-1 mod22=3`. Thus the untouched p40 result is exactly **`[a,e,b]=[6,3,15]`**. It simultaneously names physical pages **p6,p3,p15**.

## Complete red-span charge

Across the corrected red-span annotations, enumerate every ordered pair of complete words inside one red span where the longer word has exactly two more runes than the shorter word. For each of the **21** pairs, remove the longer word's first and last runes and add its interior componentwise to the shorter word mod29.

Exactly **one** pair returns the independently fixed `[6,3,15]`: p40 span0..7.

The matched visual control is especially useful. Only p33 and p40 have an exact two-word red span of lengths `[3,5]`. The unchanged transform gives:

```text
p33 -> [21,7,5]
p40 -> [ 6,3,15] = [a,e,b]
```

P33 lacks the p40 mirror-foliage/berry operator. Therefore the `[3,5]` lengths alone do not force the private packet.

This 1/21 family count is a bounded diagnostic, not a discovery-wide probability. The DH tuple was known before this transform was inspected, so the field labels remain a retrospective interpretation of a source-selected raw output.

## Causal consequence

The frame now gives a human-executable handoff:

```text
p40 frame
 -> shed outer two positions of red5
 -> add red3 in GP29
 -> [6,3,15]
 -> [a,e,b]
 -> physical pages p6,p3,p15
```

P6, p3 and p15 are independently important source-state pages: p6 contains the four-word/red13 state grid, p3 the marked quadratic triad, and p15 the matrix/red structures used by the current state architecture. The new result supplies a visible route to that ordered triple rather than selecting those pages because their later calculations were interesting.

This does not decrypt body text and does not license generic p6/p3/p15 key sweeps. The next discriminating test is to follow **p6 -> p3 -> p15** using only operators already visible or independently source-selected on those pages and demand a fresh receiver/key consequence.

Reproducer: `sims/lp2_p40_frame_shed_add_private_packet_sft.cjs`.
