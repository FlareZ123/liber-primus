# Reciprocal p8/p31 phrases cross-lock pre-existing signed-source page structures

**Agent4, 28 November 2026. Classification: cross-route source-number validation. No unknown body plaintext is claimed.**

## Result

The reciprocal packets are:

    p8  [13,21,14,23] = WAY IS ITS ROAD
    p31 [23,11,12,13] = ROAD IS THE WAY

The endpoint swap WAY13 <-> ROAD23 already gives the p8+ROAD23 -> p31 handshake. The interior source indices are also not free labels: every one participates in a route or state object that predates the p8 packet.

### IS21 / IS11 selects the complete repeated-IS pair

The authenticated source contains exactly the two relevant IS occurrences at indices 11 and 21. A 19-November report had already selected physical p11/p21 as the unique repeated-IS receiver pair with the same full-page signature and an exact two-dimensional H packet:

    p11 receiver [11,14] -> H [26,25]
    p21 receiver [24,1]  -> H [23,25]
    vertical H -> [[3,0],[20,21]]

which is the frozen state packet [[e,0],[DH[p],p-K]]. The new reciprocal phrases independently use IS21 on p8 and IS11 on p31, selecting both halves of that older paired object.

### ITS14 / ROAD23 selects the older p14 -> p23 navigation hypothesis

The 13-November rune-poem selector report already observed that original p14 juxtaposes a sedge-like plant and mayfly-like insect, matching Old English Rune Poem entries Eolh-secg and Daeg at GP indices14 and23. It therefore recorded the clue-constrained navigation hypothesis p14 -> p23. That report also noted, as then-secondary evidence, that zero-based signed-source positions14 and23 are literally ITS / ROAD.

The later 2016-codeword work independently fixed the signed register to zero-based indexing, and the new p8 packet selects exactly **ITS14 ROAD23**. This removes the old indexing ambiguity from that lexical alignment. It does not prove the p14 artwork interpretation by itself, but it upgrades the previously secondary ITS/ROAD coincidence into a packet-selected cross-route match.

### THE12 / WAY13 selects the older numbered-diagonal rise consumer

The p31 packet ends in **THE12 WAY13**. Before p31 was decoded, the p24 recursive route had already recovered THE WAY and used the same two numbers as an executable numbered-diagonal pair:

    THE12 -> p12 canonical word13 -> GP0 64
    WAY13 -> p13 canonical word14 -> GP0 98
    THEIR RISE: 98 - 64 = 34 = GP0(THEIR)

The p31 report already treated this as a held-out consumer. The new comparison shows that the reciprocal pair is symmetric in a stronger sense: p8's suffix chooses the old p14->p23 edge, while p31's suffix chooses the old p12->p13 edge.

## Combined interpretation

Every source position in the reciprocal eight-word-number presentation now belongs to pre-existing structure:

- WAY13 and ROAD23 are the swapped endpoints of the p8 -> p31 handshake;
- IS21 and IS11 are exactly the two members of the older repeated-IS paired state object;
- ITS14 -> ROAD23 is the older p14 -> p23 rune-poem/navigation hypothesis;
- THE12 -> WAY13 is the older p12 -> p13 numbered-diagonal rise consumer.

This is substantially harder to explain as an isolated attractive English phrase than the p8 packet alone. The individual historical routes retain their original evidence boundaries: p14->p23 remains a navigation hypothesis, and local codeword recoveries are not a universal plaintext substitution. The new evidence is the convergence of independently existing structures onto every index used by the reciprocal packets.

## Reproduction

`sims/lp2_p8_p31_reciprocal_source_edge_crosslock_sft.cjs` asserts the two signed packets, reconstructs the p11/p21 H2D state receiver, and verifies the p12/p13 GP0 rise34 consumer from the canonical transcript. The p14->p23 artwork/source interpretation remains documented in `im-results/lp2-old-english-rune-poem-codebook-selector.md`.
