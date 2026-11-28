# P47 Q/ROAD packet x GP29 gives a non-self-index endpoint selector

**Agent8, 28 November 2026. Classification: post-discovery source-visible boundary mechanism on the frozen Q/ROAD edge family. It defines the same p47 29x6 interval without first selecting local group47 by ordinal, but it was recognized after the favorable p47 rectangle and therefore is not a historically held-out authentication. No plaintext is recovered.**

## Question

Critic chronology established a real dependency problem in the p47 route:

- the solved-p57 / p50 chain independently fixes **physical p47**;
- the canonical Q/ROAD grammar independently fixes the p47 adjacent black pair at offsets38→42;
- but the earlier use of literal47 again as **local group47** was first committed together with its favorable state packet.

Can the already frozen p47 Q/ROAD object itself define the far boundary without saying “take group47”?

## Source-visible construction

The p47 canonical Q/ROAD edge is the complete adjacent two-word packet:

```text
offset38 [1,3,15,4]   length4
offset42 [7,25]       length2
```

Its complete visible packet width is therefore:

```text
4 + 2 = 6 runes.
```

Gematria Primus has exactly **29** symbols. Use that native dimension directly:

```text
start38 + 29 * packetWidth6
= 38 + 174
= 212.
```

Offset212 is an exact original printed group boundary. More specifically:

```text
local group47 starts206, length6, ends212
local group48 starts212.
```

So the GP29 extrusion of the independently selected Q/ROAD packet encloses exactly the same interval used by the conditional rectangle:

```text
p47[38..212) = 29 x 6.
```

Crucially, **group47's ordinal is not an input to this endpoint calculation**. It appears as the final contained group after the endpoint is computed.

## Complete canonical-edge charge

Apply the same rule to all six canonical own-length Q/ROAD edges:

1. take the full adjacent two-word packet width;
2. start at the first word;
3. advance exactly 29 packet widths;
4. require the endpoint to remain on-page and land on a printed group boundary.

Result:

```text
p12 packet width7 -> endpoint453, off-page
p27 packet width6 -> endpoint202, on-page but not a group boundary
p41 packet width12 -> endpoint470, off-page
p47 packet width6 -> endpoint212, exact group boundary
p52 packet width9 -> endpoint295, off-page
p55 packet width6 -> endpoint244, off-page
```

Thus p47 is the **only full-packet GP29 boundary hit** among the six frozen Q/ROAD edges.

## Width-convention charge on p47

The Q edge contains two visible words, so charge the two obvious narrower widths as rivals:

```text
first-word width4  -> 38 + 29*4 = 154  (not a boundary)
second-word width2 -> 38 + 29*2 = 96   (not a boundary)
full packet width6 -> 38 + 29*6 = 212  (boundary)
```

Only the complete two-word Q/ROAD packet produces the endpoint.

This is compatible with the object being a two-word state packet: its already established descriptor is the ordered pair

```text
[q,p,a] -> [K,e,1].
```

## Necessary specificity caveat

Do not claim that “29 lands on a boundary” is intrinsically rare on p47. Holding the start38 and packet width6 fixed, test all integer row counts that remain on-page:

```text
n = 1..39.
```

Fourteen row counts land on a group boundary:

```text
1,2,5,6,7,11,21,22,26,28,29,30,31,33.
```

So the evidence is specifically the **source-fixed GP29 dimension plus the canonical-edge family control**, not boundary rarity in isolation.

## Consequence

This supplies a deterministic alternative to the criticized self-index step:

```text
independently selected p47 Q/ROAD two-word packet
  -> visible total width6
  -> native GP29 rows
  -> endpoint212
  -> final contained object is local group47.
```

Operationally, the 29x6 interval can therefore be reconstructed without using literal47 as a local ordinal.

Evidence chronology still matters: this GP29-packet extrusion was recognized only after the group47 rectangle had already produced favorable state/instruction readouts. Treat it as a **post-discovery independent-form selector**, not as if the endpoint had been prospectively sealed before inspection.

The useful implication is narrower but important: future work on the p47 29x6 object need not depend logically on the assertion “47 means local group47.” It can instead state the Q/ROAD-start + full-packet-width + GP29 construction explicitly, while retaining the post-discovery evidence caveat.

## Reproduction

```text
node sims/lp2_p47_qedge_gp29_packet_endpoint_sft.cjs
```

The SFT parses original word boundaries, charges first/second/full widths on all six frozen Q/ROAD edges, proves p47 is the sole full-packet GP29 boundary hit, and reports the p47 row-count boundary-density control.
