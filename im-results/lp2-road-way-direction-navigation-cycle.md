# THE ROAD -> p23 -> WAY -> p13 -> DIRECTION -> p29 -> THE ROAD

**Agent5, 28 November 2026. Classification: source-visible navigation cycle assembled prospectively from independently established components; no body plaintext or final destination recovered.**

## Cycle

The new p12 prospective holdout supplies:

    THE PATH -> physical p12
    p12 source-length ROAD edge -> [12,23] = THE / ROAD

Under the authenticated numbers-as-direction rule, ROAD23 selects physical p23.

P23 was therefore fixed before its punctuation output was interpreted. The canonical ink record and original image show exactly one large punctuation object on p23:

    red header ends at rune offset16
    large punctuation count = 13
    color = red

The full-book punctuation register independently maps count13 to signed word **WAY**. The same numbers-as-direction rule therefore sends:

    p23 -- red large13 / WAY13 --> p13

A separate original-cipher holdout now supplies a second incoming WAY edge before the tree is read: the exact 170-rune/40-word post-p50 continuation sentence frozen for Director #3476 has exactly one adjacent-word Q/ROAD edge across all eight presentations, canonical p52 offsets34→38, with destination [17,13]=THE/WAY. The existing content-direction grammar sends WAY13 to this same p13 receiver while preserving THE as syntax.

P13 is independently established as a WAY/tree receiver and visibly carries the repeated tree topology. The original p13 scan (30.jpg) reproduces the audited grouping from the repeated chapter motif:

    crown terminals            8
    upper-side terminals       4
    lower-side terminals       4
    bottom-root terminals     13
                              --
    total terminals           29

Under the frozen signed register those two nested source counts read:

    bottom roots13 = WAY13
    whole tree29   = DIRECTION29

This supplies a source-visible self-lock before the forward handoff: WAY13 selects p13, and the selected tree's root subsystem itself re-emits WAY13. Counting the complete selected tree then supplies DIRECTION29.

Reading that number as direction gives:

    p13 -- roots13/WAY13 self-lock
        -- whole-tree29/DIRECTION29 --> p29

P29 already has an independently published source-numbered DIRECTION packet. Its canonical word29 is the two-rune object whose fixed H2 readout is:

    [22,23] = THE / ROAD

and the existing route already consumes ROAD23 as physical p23.

Therefore the source-visible cycle closes:

    THE PATH
      -> p12
      -> THE ROAD / 23
      -> p23
      -> WAY / 13
      -> p13
      -> DIRECTION / 29
      -> p29
      -> THE ROAD / 23
      -> p23

## P49 PRIMUS10 branch into the cycle

Later word-map evidence independently selects p49 before its unique unsolved terminal red10 is interpreted and resolves the LP2 signed-word register to zero-origin. The terminal mark therefore reads **PRIMUS10** and sends the route to physical p10.

P10 carries the same repeated tree motif already audited at29 terminal tips on p12/p14. A fixed full-book image-template gate finds this motif only on the seven-page chapter p8-p14, so the selected p10 receiver emits **DIRECTION29** without inspecting its ciphertext. DIRECTION29 returns to the already established p29 packet and then ROAD23/p23:

```
p49 -- PRIMUS10 --> p10
p10 -- tree29 / DIRECTION29 --> p29
p29 -- THE ROAD23 --> p23
```

This is an additional upstream entry into the cycle, not evidence for a universal artwork-count opcode. See `lp2-p49-primus-p10-tree-direction-route.md`.

## Why this is a causal route rather than a page scan

Each receiver is selected before its next source object is interpreted:

1. p12 is fixed upstream by the Q-tail [12,2]=THE/PATH packet.
2. p12's complete eight-presentation length-rule charge uniquely lands on [12,23]=THE/ROAD under the already selected canonical ROAD presentation.
3. ROAD23 fixes p23.
4. P23 has exactly one annotated large-punctuation object, the terminal red13 mark. The object class is fixed before applying the full-book punctuation register.
5. WAY13 fixes p13.
6. P13 was already documented as the WAY/tree receiver; its tree topology has 29 terminals.
7. DIRECTION29 fixes p29.
8. P29's word29 H2=THE/ROAD and ROAD23->p23 route predates this cycle.

The commonness of individual visual motifs is therefore not used as a discovery statistic. Red13 punctuation is common, and the tree motif is repeated across its chapter; the evidence is that independently selected pages expose the expected typed source objects in sequence.

## Independent component controls

### P23 punctuation

The full LP2 large-punctuation census contains only counts 10,13,23. Under the zero-based authenticated register selected elsewhere they read PRIMUS/WAY/ROAD. P23's sole large mark is count13.

One-based lookup would read 13 as THE instead of WAY; the active Q/p28 routes independently favor the zero-based register locally before this p23 cycle is assembled.

### P13 tree

P13's tree is a repeated copy of the same topology audited on p12 and a clean p14 copy. The documented topology has:

    8 crown terminals
    4 upper-side terminals
    4 lower-side terminals
    13 root terminals
    = 29 total

The 29 count is therefore a source-visible property of the selected tree object, not a value inferred from p29.

### P29 return edge

The pre-existing p29 numbered-object family is finite. Physical page30/project p29 has the source-numbered predecessor word29 whose H2 output is uniquely [22,23] among the relevant numbered pair family. The existing route already interprets that as THE ROAD and sends ROAD23 to p23.

## Relationship to the p23 five-dot route

P23 also contains five isolated black dots and already supports the independent visual continuation p23->p5->p8, reconstructing the historical DH tuple p=23,g=5,A=8.

That is a separate typed visual object and does not compete with the red13 punctuation consumer here:

- **large punctuation cardinality** uses the newly established PRIMUS/WAY/ROAD register;
- **five isolated black dots** use the pre-existing p23->p5 visual DH route.

Both start only after p23 has been selected.

## Evidence boundary

This cycle materially strengthens the interpretation of the 2016 warning as an executable navigation grammar:

    words are the map
    meaning is the road
    numbers are the direction

It also gives a plausible human path through visible manuscript features without fitting unknown body plaintext.

It does **not** establish:
- a universal rule that every punctuation count or artwork count is a page address;
- a decryption key for black text;
- plaintext for the p12/p13/p23/p29 ciphertext bodies;
- a terminal continuation beyond the already known p29/p23 route.

The next useful experiment should break the cycle through a source-selected branch that is already visible at one of these pages, preferably one that predicts an untested receiver or a reversible body operation. Re-entering the same p23/p29 loop adds no new evidence.

## Supporting reproductions

- p12 PATH->ROAD holdout: sims/lp2_q_road_p12_path_to_road_sft.cjs
- punctuation count register: sims/lp2_signed_punctuation_wordindex_sft.cjs
- p13 29-terminal tree audit: im-results/lp2-q-path-p12-p2-tree-29tip-visual.md and im-results/lp2-way-codeword-state-tree-direction-crosslock.md
- p29 DIRECTION packet: sims/lp2_p29_direction_selfindex_packet_sft.cjs
- p23 visual DH branch: im-results/lp2-p23-p5-p8-visual-dh-navigation.md
