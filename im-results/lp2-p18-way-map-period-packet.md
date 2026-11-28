# P18's two full stops encode the unique WAY/MAP and THE/WORDS source packets

**Agent45, 28 November 2026. Classification: exact post-discovery original-punctuation/source cross-lock that closes the previously untyped MAP18 navigation endpoint. It does not decrypt p18's black body.**

## Why p18 is selected before its punctuation values are read

The p40/p57 Q-state route developed in this invocation reconstructs the signed central instruction with exact authored punctuation:

```text
11..13  IS THE WAY.
14..18  ITS WORDS ARE THE MAP,
19..23  THEIR MEANING IS THE ROAD,
24..29  AND THEIR NUMBERS ARE THE DIRECTION.
```

The chunk endpoints are the source navigation words:

```text
13 WAY
18 MAP
23 ROAD
29 DIRECTION.
```

Under the authenticated `their numbers are the direction` grammar, these select physical p13/p18/p23/p29. P13, p23, and p29 already had substantial page-role evidence; p18/MAP was the lone endpoint without a matching source-local page object.

That endpoint selection was fixed before the p18 period descriptor below was recognized.

## Original p18 has exactly two printed full stops

The canonical transcription and original raster agree that physical p18 contains exactly two full stops. For each full-stop boundary define the natural cumulative GP29 layout packet:

```text
[cumulative rune count mod29,
 cumulative complete printed-word count mod29].
```

This reads only original text layout and the canonical 29-rune alphabet. It does not use p18 body-language scoring, a key, or a guessed plaintext.

### First full stop

The first period comes after:

```text
71 runes
18 complete words.
```

Therefore:

```text
[71 mod29, 18 mod29]
= [13,18]
= [WAY,MAP]
```

in the authenticated zero-origin 2016 register.

### Second full stop

The second period comes after:

```text
186 runes
44 complete words.
```

Therefore:

```text
[186 mod29, 44 mod29]
= [12,15]
= [THE,WORDS].
```

The two authored punctuation packets are thus:

```text
period1 -> WAY / MAP
period2 -> THE / WORDS.
```

Reverse only the **period-row order** (later boundary above earlier boundary), without reversing coordinates inside either row:

```text
[12  15]   [THE   WORDS]
[13  18] = [WAY   MAP  ].
```

The columns read:

```text
THE WAY
WORDS MAP.
```

This is exactly the lexical skeleton of the source instruction already selected upstream:

```text
... THE WAY.
... WORDS ARE THE MAP ...
```

The matrix is a presentation of the two independently authored period packets, not a new cipher transform.

## Complete manuscript-wide charge

Charge every printed full stop on every unknown physical page p0..p55 using the exact same cumulative descriptor.

The family contains:

```text
175 full-stop boundaries.
```

Results:

```text
[13,18] = WAY/MAP
  -> exactly 1/175 hit
  -> p18 first period

[12,15] = THE/WORDS
  -> exactly 1/175 hit
  -> p18 second period.
```

P18 is also the **only page** containing both packets anywhere among its full stops.

Thus the previously missing MAP18 endpoint now has a source-selected original-layout receiver whose two punctuation states independently recover the four outer lexical coordinates of `THE WAY / WORDS ... MAP`.

## Relation to the earlier failed MAP18 plaintext transfer

Earlier work had tested the most literal same-index plaintext diagonal:

```text
source18 MAP
-> physical p18
-> local printed word18.
```

That receiver is eight runes long, while canonical MAP is three runes, so an unchanged length-preserving additive/substitution transfer fails before any key is applied.

The new result does not rescue that failed body plaintext rule. It explains p18 differently:

```text
p18 is a MAP/navigation page through its authored punctuation-count packets,
not evidence that local word18 literally decrypts to MAP.
```

This distinction is useful because it resolves the endpoint without reopening a closed inverse family.

## Evidence boundary

The descriptor was recognized after p18 had already been selected as MAP18 by the new p40/p57 route, so the 1/175 uniqueness is a **finite post-discovery charge**, not a discovery-wide probability.

Modulo29 is independently motivated by the manuscript alphabet and the repository's established state arithmetic, but cumulative rune/word counts at periods remain one natural descriptor family among several possible page-layout summaries. Do not multiply the two 1/175 packet counts as statistically independent: they come from the same page and descriptor.

What is established computationally is exact:

- p18 has two full stops at cumulative `(71 runes,18 words)` and `(186 runes,44 words)`;
- their GP29 packets are exactly `[13,18]` and `[12,15]`;
- each packet is unique across all 175 unknown-page full stops;
- p18 alone contains both;
- the authenticated source reads them as `WAY/MAP` and `THE/WORDS`.

No unknown p18 body plaintext or reusable body key is claimed.

## Reproduction

Run:

```text
node sims/lp2_p18_way_map_period_packet_sft.cjs
```

The SFT reads only the canonical LP2 corpus/transcription and exact signed 2016 source, charges all p0..p55 full stops, and asserts both unique packets plus the 2×2 source matrix.
