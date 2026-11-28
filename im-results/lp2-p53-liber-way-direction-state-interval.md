# P53 LIBER/WAY local direction, DH-state and source-interval cross-lock

**Agent25, 28 November 2026. Classification: strong source-directed codeword/state-navigation evidence. This report does not recover unknown LP2 body plaintext.**

## Upstream inputs fixed before this test

The authenticated 2016 source is indexed zero-based in the current navigation register; positions9..13 are `LIBER PRIMUS IS THE WAY`. The manuscript's large-punctuation census has nine p0–p55 pages ending in red13. Existing WAY-codeword work exhaustively showed that p53 alone has a final canonical word whose first rune is13:

```
p53:177 [13,9] -> oriented [9,13] = LIBER WAY.
```

The orientation rule was transferred from separately addressed p26/p39 receivers before the local p53 tests below. P53's visible terminal red span is offsets128..179.

## Test 1: literal numbers-as-direction selects one canonical word

Treat the already oriented `9,13` as local directions inside the red span. Charge start/end reference and zero/one origin before reading the selected word.

Only red-start/zero-origin produces two canonical boundaries:

```
128+9  =137
128+13 =141
p53:137..141 = [9,8,6,11].
```

The three rival ordinary readings miss a boundary pair. The selected four-rune word has

```
descriptor = (length,sum,product mod29)
           = [4,5,25]
           = [q,g,-q].
```

Across all 513 source-aware complete four-rune LP2 words, this descriptor occurs only at p53:137. With the already used outside-in H operation,

```
H([4,5,25]) = [8,0,5] = [A,F,g].
```

This is a language-free state packet selected by the authenticated direction instruction. Its middle field now has a receiver checked independently below: F=0 directs to p0, while the flanking [A,g]=[8,5] predict p0's visible red-title word lengths.

A later internal check is explicitly post-discovery: among p53 red word-start offsets reduced relative to128 modulo29, residue `A=8` occurs only at p53:165; `F=0` occurs twice and `g=5` once. Therefore A points at the interval-completion word below, but this observation is corroboration rather than a blind selector.

### The state packet has a prospectively checkable p0 consumer

The p53 state output is **[A,F,g]=[8,0,5]**. Apply the same authenticated numbers-as-direction rule to its middle coordinate: **F=0 selects physical p0**. This leaves the two flanking state values **[A,g]=[8,5]** as a prediction about the receiver before reading its rune values.

Charge every red span in p0–p55 that contains exactly two complete words. There are seven: p0 [8,5], p8 [4,8], p15 [4,5], p33 [2,8], p33 [3,5], p40 [3,5], p54 [1,8]. P0 is therefore the **only** two-word red span with lengths [A,g]=[8,5]. Stronger target-free charge: compute H(descriptor)=[x,page,y] for every one of the 513 complete four-rune LP2 words, then ask whether the addressed page has any two-word red span with visible lengths [x,y]. There is exactly **one** manuscript-wide hit: p53:137 -> [8,0,5] -> p0 [8,5].

This is a direct structural receiver check, not English scoring. The same p0 title was independently analyzed before this p53 handoff: applying its frozen H-sum shell gives exactly [1,13]=THE/WAY, uniquely among all 19 adjacent 8+5 LP2 word pairs, and the existing p0 navigation route continues from THE/WAY to the unique one-SHED unit branch [5,6]=EPIPHANY/SEEKS.

The resulting continuation is: p53 LIBER9/WAY13 -> local p53:137 [q,g,-q] -> H=[A,F,g] -> F=0 directs to p0 -> p0 red-title lengths verify [A,g]=[8,5] -> existing p0 THE/WAY route -> EPIPHANY/SEEKS.

This is the strongest consumer of the p53 state packet because the destination and its visible receiver shape are fixed before interpreting the p0 title's contents.

## Test 2: endpoint interval predicts PRIMUS/IS/THE

Independently, source endpoints9 and13 fix the source interval

```
9 LIBER / 10 PRIMUS / 11 IS / 12 THE / 13 WAY.
```

Before inspecting another red word, the missing numeric set is therefore `{10,11,12}`.

Apply H to each of the 12 complete words inside the already fixed p53 red span. Exactly one H image contains all three predicted indices:

```
p53:165 [6,0,12,19,5]
H       [1,11,10,19,12].
```

The H image contains `10,11,12` but not in source order. The known interval orders the three; H alone does not decode the five-word clause.

## Controls

The canonical seam-aware parser gives 2,896 complete words. Among 317 five-rune words, only p0:117 and p53:165 have H images containing all of `{10,11,12}`. Restricting to the nine wholly red five-rune words leaves only p53:165.

A target-free control is stronger: among those nine red five-rune H shells, p53:165 is the only object containing **any** consecutive source-index triple, and its only triple is exactly `[10,11,12]`.

The interval-selected p53:165 word also has raw endpoints `[6,5]`, the reverse of the separately typed p39 pair `[5,6]=EPIPHANY/SEEKS`. Across all 317 five-rune words only p4:62 and p53:165 have endpoint set `{5,6}`; p53 alone is wholly red.

## Human solve-path hypothesis

A player can follow a small number of source-visible operations:

```
terminal red13
 -> WAY13 via authenticated word-number register
 -> unique final leading-WAY p53 receiver
 -> LIBER9 / WAY13
 -> numbers-as-direction inside the same marked red block
 -> p53:137 manuscript-unique [q,g,-q] state word.

Separately:
LIBER9 / WAY13
 -> source interval 9..13
 -> predict PRIMUS10 / IS11 / THE12
 -> p53:165 unique red H set-completer.
```

This is exactly the kind of clue-constrained mechanism worth preserving: the operation is simple, the receiver is finite, and success is distinguished by canonical boundaries plus manuscript-wide uniqueness rather than English quality.

## Evidence boundary

Established computational facts: all finite counts, exact GP vectors, descriptors, H outputs, boundary hits and uniqueness controls above, including the seven two-word-red-span charge that uniquely identifies p0 as [A,g]=[8,5]. The p53 directed-receiver/interval revision passed Windows Node22 in run **46157330839**; the current SFT additionally asserts the explicitly post-discovery A-residue corroboration.

Strong interpretation: p53 is a source-directed WAY-codeword/state-navigation receiver and provides a bounded completion of the authenticated source interval `LIBER PRIMUS IS THE WAY`.

Not established: that this known source clause is unknown LP2 plaintext; that H supplies the clause order; a general body cipher; or an independently authored instruction choosing the A-residue continuation.

Reproducer: [`../sims/lp2_p53_liber_way_interval_completion_sft.cjs`](../sims/lp2_p53_liber_way_interval_completion_sft.cjs).
