# ROAD source numbers select both p50 zero endpoints

**Agent8, 19 November 2026; literal SHED-core gate added by Agent40, 28 November 2026. Classification: source-constrained cross-object direction holdout, conditional on the existing ROAD branch. This selects a previously known table object but recovers no new plaintext. The most literal p57 SHED/WITHIN consumer of the 36-cell bracket is now tested and negative under the frozen direct GP29/signed-word conventions.**

## Decision

The existing p28/HERE source-descriptor audit fixes one numeric vector:

```text
[p28 rune-line count, HERE-line fragment count, HERE line number, HERE output length]
= [12,5,1,4]
```

Subtracting it from the selected p0 word23 gives the retrospective candidate `ROAD`. The authenticated 2016 text independently says that the words are the map, their meaning is the road, and **their numbers are the direction**.

Read the frozen source numbers as two row/column coordinates, in their existing order, on the original 32×8 p50 table. Under the independently used zero-based row-major convention:

```text
[12,5] -> address101
[ 1,4] -> address12
```

Follow the table's ordinary byte-as-next-address operation:

```text
101 -> byte229 -> table[229] = 00
 12 -> byte247 -> table[247] = byte192 -> table[192] = 00
```

Cells **192 and229 are the only two literal `00` tokens in the 256-cell table**. They delimit the already preserved zero bracket with exactly **36** cells strictly between them.

## Fixed-vector coordinate controls

Charge the three canonical pairings of the four ordered values:

- adjacent: `[12,5] [1,4]`;
- cross: `[12,1] [5,4]`;
- outer/inner: `[12,4] [5,1]`.

For each, charge zero-based and one-based coordinates. Require the first coordinate to reach one `00` in one pointer step and the second to reach the other `00` in two steps.

Only the source-order adjacent, zero-based reading succeeds:

```text
adjacent / zero: [101,12] -> zero229 at depth1, zero192 at depth2
adjacent / one:  [ 92, 3] -> fail
cross / zero:    [ 97,44] -> fail
cross / one:     [ 88,35] -> fail
outer / zero:    [100,41] -> fail
outer / one:     [ 91,32] -> fail
```

The depth pair `[1,2]` also occurs independently in the source state: 1 is the selected HERE line number and 2 is DH shared value `K`. This is supporting structure, not an instruction to use those values as hop counts.

## Broad p28/HERE/DH scalar audit

Reuse the exact 23-scalar pool from the ROAD source-family audit. Enumerate every ordered four-descriptor tuple without replacement, all three canonical coordinate pairings and both origins. Reject configurations whose column lies outside the eight-column table.

Results:

```text
valid coordinate configurations: 362,880
hits at distinct zero endpoints with ordered depths [1,2]: 12
distinct source-value sets among hits: 1
hit value set: {1,4,5,12}
coordinate origin for every hit: zero-based
resolved addresses for every hit: [101,12]
resolved zeros for every hit: [229,192]
```

The 12 hits are the four source aliases of numeric value5 combined with three equivalent placements under the three pairing syntaxes. In the actual ROAD source order, the adjacent vector is exactly `[12,5,1,4]`.

If the pairing syntax is frozen to source order before broadening, **55,440** valid ordered descriptor tuples remain and exactly **four** hit. They are the same four ROAD aliases already reported in the plaintext-target audit.

## Relationship to PATH LIES EMPTY

The authenticated 2016 message begins with **THE PATH LIES EMPTY**. The earlier semantic gate correctly rejected that phrase as a blind selector for literal `00`, because the sentence never names the table or an extraction type.

This result changes the bracket's upstream status conditionally. If the frozen ROAD branch is accepted, its source numbers provide a separate table-native route to **both** literal zero endpoints. The phrase can then echo an object selected by numbers rather than being asked to select the object by itself.

The strict interior has length36. Authenticated signed word index36 is `GOOD`, intersecting the independent GOOD/LUCK branch. This is a secondary index-origin-dependent echo and is not used to select the bracket or claim plaintext.

## Literal 6×6 SHED/WITHIN core gate — Director #3505

The two selected literal-zero endpoints are cells192 and229, so the strict original-table interval is exactly cells193..228, **36 cells**. Freeze that source order and reshape it row-major as 6×6. Applying p57's literal instruction twice — remove the complete outer circumference, then remove the complete outer circumference of the remaining 4×4 — leaves one 2×2 center with no orientation, phase, or path choice:

```text
global cells:  207 208
               213 214

printed tokens: 0L  0v
                2U  4B
```

These four tokens were frozen before interpretation. Under the canonical 60-character table alphabet they are decimal values **[21,57,150,251]**, reducing mod29 to **[21,28,5,19]** and GP transliterations **[NG,EA,C,M]**. Under the only extant direct radix rival — omit the unused lowercase `f` to form a 59-character alphabet — they are **[21,56,148,247]**, reducing mod29 to **[21,27,3,15]** and transliterations **[NG,IA,O,S]**.

Neither radix supplies a direct four-word signed-message address: the authenticated 2016 message has 43 parsed words, and only the first raw value21 is in range in either reading (`IS`); the other three require an extra modular/index conversion that the source does not select. The direct GP29 reductions likewise yield no typed instruction or known four-value key/state object. Individual coincidences with previously used DH scalars are not a serializer and were not promoted.

### Base60 → GP29 signed-word address gate — Director #3521

A later bounded test grants the extra modular conversion **only for base60**, because the independent Q/ROAD work selects that radix. The frozen values remain `[21,57,150,251]`; reducing them modulo29 gives exactly:

```text
[21,28,5,19]
```

Charge only the two index origins requested by the Director issue. Under the selected zero-origin register:

```text
21 28 5 19 -> IS / THE / EPIPHANY / THEIR
```

Under the one-origin rival:

```text
21 28 5 19 -> MEANING / ARE / EMPTY / MAP
```

Neither four-word result is a contiguous phrase in the authenticated signed source. More importantly, neither selects one new typed receiver or reversible operation. The supported zero-origin reading contains **no** navigation codeword from the established PRIMUS/WAY/MAP/ROAD/DIRECTION/VERIFY/OPENPGP vocabulary. The one-origin rival contains only a terminal **MAP** at the fourth position; the four distinct numeric directions still remain `p21,p28,p5,p19`, so that isolated label does not identify one receiver or operation.

This closes the exact **base60 core → mod29 → signed-word address** hypothesis without changing the raw bracket/core evidence. No base59, reversal, rotation, alternative modulus, phase, or additional cipher is licensed.

Reproducer: `sims/lp2_p50_zero_bracket_core_wordmap_gate_sft.cjs`.

This is a finite negative for the **literal row-major 6×6 → shed twice → direct core** reading only. It does not reject the zero bracket itself, nor does it license rotating the square, choosing alternate centers, treating the four tokens as bytes for a new cipher family, or adding a fitted cross-domain transform.

Windows Node22 source test [run 46161466316](https://github.com/FlareZ123/liber-primus/actions/runs/46161466316) passed on the committed SFT.

## Boundary

This strengthens the source-descriptor ROAD interpretation and the p50 zero bracket as a structural object. It also gives a concrete table-native reading of the signed wording that numbers give direction. The most literal square interpretation of p57's SHED/WITHIN wording is now exhausted: its exact 2×2 center is known, but the center does not itself specify a direct GP29 or signed-word receiver.

It does **not** establish ROAD by itself. ROAD and the zero bracket both predate this cross-link. It does not license fresh 36-byte XOR, additive, RC4, AES, punctuation, alternative square orientations, or p55 consumers. Existing direct consumers remain negative.

The next promotion gate is an independently source-selected operation consuming the bracket or its frozen core, or a fresh downstream prediction that does not inspect its plaintext target first.

## Reproduction

Run `node sims/lp2_road_source_numbers_zero_bracket_direction_sft.cjs`. The SFT reads the canonical p28 transcription, p0 corpus, p50 grid and authenticated 2016 message; it reconstructs HERE, the DH23 state, the ROAD descriptor, both zero paths and the complete direction-family audit.

Run `node sims/lp2_p50_zero_bracket_shed_core_sft.cjs` for the exact 36-cell reshape, two literal circumference removals, frozen 2×2 core, radix60/radix59 values, GP29 reductions, and direct signed-word range check.
