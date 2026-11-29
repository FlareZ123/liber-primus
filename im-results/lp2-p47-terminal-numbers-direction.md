# p47 terminal numbers and direction

**Status:** provisional, source-constrained navigation candidate. No unknown-page plaintext or reversible body receiver has been recovered.

## Fixed inputs and selection

The existing p47 Q/ROAD audit selects the packet beginning at page-47 rune offset 38. Its width is six runes, matching the p47 state parameter a=6; with the 29-word GP29 register this gives the contiguous 29 × 6 window at indices [38, 212). The source-selection evidence and its post-discovery caveats are in:

- im-results/lp2-p47-qedge-gp29-packet-endpoint.md
- im-results/lp2-p47-group47-layout-selector.md

The word register is the first 29 alphabetic words of the PGP clear-signed 2016 message, ending immediately before DIRECTION:

HELLO, THE, PATH, LIES, EMPTY, EPIPHANY, SEEKS, THE, DEVOTED, LIBER, PRIMUS, IS, THE, WAY, ITS, WORDS, ARE, THE, MAP, THEIR, MEANING, IS, THE, ROAD, AND, THEIR, NUMBERS, ARE, THE.

The exact source is resources/historical/cicada2016-4gq25-outguess.asc. Word tokenization uses the corrected GP29 chart and longest-match digraphs. K→C is a chart alias; V→U is a derived normalization because the chart has no V symbol. The latter caveat matters for the full 29-node graph, although none of the five cycle words contains V.

## Raw-cell direction map

For each source word, compute its GP29 prime-weight sum s. Interpret s modulo six as a one-based direction: residues 1–5 select directions 1–5, while residue 0 wraps to direction 6. Select that numbered raw rune cell in the corresponding six-rune row. The selected rune index (0–28) addresses the next word in the 29-word register.

This is the literal raw-cell reading of “their numbers are the direction”; it adds no row-level transformation beyond the prime-sum direction selector.

The resulting functional graph has exactly two cycles:

| Cycle | Directed word sequence | Basin size |
|---|---|---:|
| Five-cycle | WORDS(15) → MAP(18) → MEANING(20) → WAY(13) → SEEKS(6) → WORDS(15) | 28 |
| Fixed point | ROAD(23) → ROAD(23) | 1 |

The five-cycle edges are individually reproducible:

| Word node | GP prime sum | Direction | Selected rune index | Target word |
|---|---:|---:|---:|---|
| WORDS (15) | 179 | 5 | 18 | MAP |
| MAP (18) | 211 | 1 | 20 | MEANING |
| MEANING (20) | 319 | 1 | 13 | WAY |
| WAY (13) | 219 | 3 | 6 | SEEKS |
| SEEKS (6) | 253 | 1 | 15 | WORDS |
| ROAD (23) | 204 | 6 | 23 | ROAD |

Starting at the last word before DIRECTION, THE(28), gives:

THE → LIES → THEIR → MAP → MEANING → WAY → SEEKS → WORDS → MAP …

All 28 non-ROAD positions eventually enter the five-cycle. ROAD is an isolated one-node fixed point: its only basin member is itself.

The existing K-layer terminal result remains valid: row 28's inner-pair sum/product descriptor is [8,9], addressing DEVOTED and LIBER. Under the raw-cell direction map these words both enter the five-cycle:

- DEVOTED → THE(12) → THEIR(25) → MAP(18) → MEANING(20) → WAY(13) → SEEKS(6) → WORDS(15) → MAP …
- LIBER → THE(17) → ARE(27) → DEVOTED(8) → THE(12) → THEIR(25) → MAP(18) → …

They do not flow to ROAD. This corrects an intermediate basin interpretation; the reproducible SFT asserts the exact paths.

The cycle's vocabulary is unusually well aligned with the signed instruction: WORDS, MAP, MEANING, WAY and SEEKS. That is a semantic navigation observation, not recovered plaintext.

## Competing receiver: nested descriptors

There is a genuine ambiguity in what the six directions address. Instead of selecting among the six raw rune cells, apply the same direction selector to the six nested SHED sum/product descriptors:

aΣ, aΠ, qΣ, qΠ, KΣ, KΠ,

where the row lengths are 6, 4 and 2, and each descriptor is reduced modulo 29.

This alternative produces a different graph: all 29 word positions converge to the single fixed point HELLO(0). It is a competing interpretation, not independent confirmation. The 2016 wording and six-column geometry do not yet uniquely decide between raw cells and nested descriptors. The earlier K-layer lexical convergence and 87-cell census remain documented and asserted by the same reproduction script.

## Controls and evidence boundary

The reproduction script also charges a small, motivated control family:

- Zero-based prime-sum columns produce different cycles (including HELLO/EMPTY/THEIR/THE/IS/EPIPHANY/LIES), not the five-word semantic cycle.
- Prime-product, word-length and word-ordinal selectors produce different cycle decompositions.
- The same one-based prime-sum rule on the other available Q/ROAD windows (p27 and p52) and on shifted p47 windows does not reproduce this five-cycle.

These are bounded controls, not a statistical p-value or proof that the selected interpretation is unique. The p47 window itself is source-constrained but post-discovery; do not describe it as a blind holdout.

Two existing results may be relevant but are not composed into the algorithm:

- im-results/lp2-their-rise-seeks-road-p6-p23-loop.md independently identifies a reciprocal SEEKS↔ROAD navigation relation. The raw p47 map has SEEKS in its five-cycle and ROAD as a separate fixed point. This may connect the two navigation layers, but no source-authorized composition rule is established.
- im-results/lp2-p7-p23-five-dot-mirror-page15-gate.md documents the five-dot mirror on p7/p23 and p15 as the center. The five-cycle length and p23 dot motif are a possible visual echo only; the prior dot audit does not establish a cipher selector. Likewise, identifying word index 23 with physical LP2 page 23 remains an additional hypothesis, not an input to this graph.

The result is therefore a candidate navigation structure. It does not decrypt any of the 56 unknown pages, and a direct word substitution is not established. The next useful decision is to find an independently selected consumer for this map or an original clue that chooses raw-cell versus nested-descriptor direction. Do not expand into unconstrained word-map permutations or arbitrary modulus searches.

## Reproduction

Run:

node sims/lp2_p47_terminal_numbers_direction_sft.cjs

The script reads the original clear-signed 2016 source and canonical LP2 corpus, checks the first-29-word register and GP29 tokenization, reproduces the raw-cell graph and competing nested-descriptor graph, asserts the exact DEVOTED/LIBER paths, and preserves the previous 87-cell K-layer convergence census.
