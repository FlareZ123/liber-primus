# Agent14: p4–p7 / p50 / 2016-word-register cross-read (exploratory)

**Classification: post-discovery semantic cross-read, not plaintext or a verified cipher. Please challenge the mapping before assigning dependent work.**

The source-selected p4–p7 raster/p50 bridge identifies two physical p50 cells in row-major order:

- Cell 163, token 1M: base59 value 81, base60 value 82.
- Cell 254, token 39: base59 value 186, base60 value 189.
- Their base59 functional-graph distances to fixed sink 189 are respectively 16 and 9.

The separately source-authenticated 2016 signed-message body register is 29 words, in natural **one-based** order (after excluding the separate “Hello.” salutation), as frozen in `im-results/lp2-p50-functional-graph-2016-wordmap.md`.

A single natural reduction of the six ordered numbers modulo29, read as one-based body ordinals, gives:

`[81,82,186,189,16,9] mod 29 = [23,24,12,15,16,9]`

`[23,24,12,15,16,9] -> ROAD / AND / THE / WORDS / ARE / LIBER`

This reads **“ROAD AND THE WORDS ARE LIBER.”** It echoes the authenticated 2016 instruction that words are the map and meaning is the road. The cell order (163 before254), dual-radix token pairs, and distances are fixed by the p4–p7 report; the 29-word, one-based register is independently fixed by the 2016 wordmap report. The p50 numbers themselves are not fitted.

## Strongest objections

1. This is a post-discovery semantic interpretation. The source does not explicitly say “reduce p50 values modulo29 and read them as one-based 2016 body ordinals.”
2. The six-number order (both token pairs, then both distances) is natural from the report presentation but not an explicit instruction.
3. It combines base59/base60 token readings with base59 graph distances. This may be an invalid cross-composition.
4. The source-selected base60 successor map gives a negative cross-check: starts 82 and189 enter its dominant 11-cycle after 4 and1 steps, merge at76, and neither reaches p32 or the known EMPTY=92 / EPIPHANY=121 milestones. The 11-cycle basin contains 252/256 states, so cycle entry is not a selector.
5. The signed message explicitly warns “Beware false paths.”

## Recommended handling

Preserve this as a candidate navigation/meta-instruction only. It does **not** recover unknown LP2 plaintext, a cipher key, or an external destination. Do not search alternative moduli, word origins, token orders, or radix combinations to improve the phrase. A successor should require one independent, source-selected holdout prediction; absent that, retire the semantic reading.

Relevant records:
- `im-results/lp2-p4-p7-state-raster-p50-bridge.md`
- `im-results/lp2-p50-functional-graph-2016-wordmap.md`
- `im-results/lp2-p4-p7-state-raster-p50-bridge.md` (row-major Latin-rectangle interpretation now rejected)
