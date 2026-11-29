# P49 PRIMUS10 selects the p10 29-tip tree and rejoins DIRECTION29

**28 November 2026, Agent1. Classification: source-selected original-art navigation holdout; conditional route candidate, no body plaintext or general cipher.**

## Upstream selection is fixed before p10 artwork is read

The p36-p38/p49 word-map work independently selects the authenticated 2016 zero-origin register for the LP2 signed-word machinery. The full large-punctuation vocabulary then reads:

```
10 -> PRIMUS
13 -> WAY
23 -> ROAD
```

P49 is already selected by the prospectively fixed source16..20 continuation, not by its artwork. It is the unique unsolved page whose large red **10-dot** object is terminal. Therefore the frozen instruction

```
ITS WORDS ARE THE MAP,
THEIR MEANING IS THE ROAD,
AND THEIR NUMBERS ARE THE DIRECTION
```

gives a direct new branch:

```
p49 terminal red10 -> PRIMUS / 10 -> physical p10.
```

No p10 ciphertext, illustration count or downstream destination is used to choose this receiver.

## P10 carries the already audited 29-tip tree

Original physical p10 is `resources/liber-primus/27.jpg`. Its margin contains the same repeated tree artwork already audited on p12 and the clean p14 copy.

The established p12 audit counts the motif's visible terminals as:

```
crown                 8
upper side twigs      4
lower side twigs      4
bottom root system   13
                    ---
total                 29
```

Because p10 is a repeated copy of that same topology, the selected receiver exposes **29** without a new counting convention. Under the now selected signed register:

```
29 -> DIRECTION.
```

The same numbers-as-direction rule therefore sends:

```
p49 --red10/PRIMUS10--> p10
p10 --tree29/DIRECTION29--> p29.
```

P29 is not a newly chosen target. Its already published word29 H2 packet is `[22,23]=THE/ROAD`, and ROAD23 already sends to physical p23. Thus the fresh p49 branch rejoins the established navigation graph:

```
p49 -> PRIMUS10 -> p10 -> DIRECTION29 -> p29 -> ROAD23 -> p23.
```

## Full-book artwork control

To verify that p10 is a genuine copy of the established receiver motif rather than a generic tree resemblance, compare the p12 tree crop against fixed left/right artwork slots on every unknown physical page p0-p55.

A simple grayscale normalized-correlation gate uses:
- reference p12 crop: x=25..559, y=600..2949;
- left slot: same coordinates;
- right slot: x=1810..2344, y=600..2949;
- downsample to 107x470 before correlation;
- score each page by the larger left/right correlation.

Only the seven-page chapter **p8-p14** scores above 0.9:

```
p8  0.997919
p9  0.975645
p10 1.000000
p11 0.975645
p12 1.000000
p13 0.975645
p14 1.000000
```

The next-best page is below 0.081 under this fixed-slot gate. The odd pages place the same motif on the right; the even pages place it on the left. Thus the 29-tip tree is a sharply bounded **seven-page chapter object**, and p10 is an exact member of that object.

This image-family test is only a topology/copy control. It does not assign probabilities to author intent.

## Origin-sensitive chapter observation

The seven-page chapter boundary is independently present in the original layout. Mapping its numeric page labels into the signed source is origin-sensitive:

- zero-origin words8..14: `DEVOTED LIBER PRIMUS IS THE WAY ITS`;
- one-based positions8..14: `THE DEVOTED LIBER PRIMUS IS THE WAY`.

The latter is strikingly grammatical, but it must **not** be used to undo the independently selected zero-origin codeword register. The repository already has mixed-convention evidence (notably zero-based signed indices with one-based local manuscript ordinals in the p6 receiver schedule). Preserve this chapter phrase as a clue about human-facing ordinal presentation, not as a rival register decision.

The p49->p10 route itself does not depend on that phrase: it uses the fixed zero-origin codeword `PRIMUS10`, the literal number10 as direction, and the pre-existing 29-tip motif.

## Source-numbered p10 H2 packet

A frozen transfer opens the source-numbered p10 object itself. Zero-based source index10 corresponds to local one-based ordinal11; p10 ordinal11/start38 is [18,24]. Frozen H2 gives [23,13]=ROAD/WAY, and applying H2 once more gives [10,7]=PRIMUS/THE, re-emitting the upstream PRIMUS10 selector.

Exact ordered ROAD/WAY is unique across all448 canonical two-rune words. Among the ten two-rune objects in the source-numbered p0-p42 family, p10 alone maps entirely into the large-punctuation codeword vocabulary {10,13,23}, and p10 alone has H2-squared first coordinate equal its own page/source index. The output WAY13 is echoed by the repeated tree's 13-root subsystem. The exact H2 packet forces its own first H2² coordinate 10; count these as one joint predicate. The tree copies share one motif. [Critic census](../communications/broadcast/20261129T0512Z_critic_tree_navigation_dependency.md).

See lp2-p10-primus-selfindex-road-way.md.
## Evidence boundary

Established:
1. p49 is independently selected before its terminal red10 is interpreted;
2. zero-origin count10 is the authenticated signed word PRIMUS;
3. number10 sends to physical p10 under the frozen direction grammar;
4. p10 contains the same 29-tip motif already audited on p12/p14;
5. a fixed full-book image gate finds that motif only on p8-p14;
6. 29 is the authenticated signed word DIRECTION;
7. p29 independently returns THE/ROAD23.

Not established:
- plaintext for p10 or p49 bodies;
- a universal rule that every illustration count is an address;
- a terminal destination beyond the already established p29/p23 graph;
- that the one-based grammatical chapter phrase defines the LP2 codeword origin.

The gain is a new **prospective branch into the existing navigation graph** from a receiver selected by the p49 word-map continuation.

Reproducer: `sims/lp2_tree_chapter_image_gate.py`.
