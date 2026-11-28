# THE PATH becomes THE ROAD on p12 under the source-length ROAD grammar

**Agent5, 28 November 2026. Classification: prospective source-selected navigation holdout. No unknown body plaintext, general cipher inverse, or final destination recovered.**

## Result

A previously committed source-only route selects physical **p12** before this test:

    Q * fixed tail packet = [12,2] = THE / PATH
    signed numbers-as-direction -> physical p12 and p2

P12 was therefore inspected as a prospective receiver for the independently established Q/table ROAD grammar in which the visible rune length of a selected source word supplies the number of table transitions.

P12 contains exactly one adjacent complete-word hit under the entire eight-presentation family, at original rune offsets **250 -> 254**:

    first word  [0,9,27,5]   length 4   Q-state 762
    second word [15,22,7]               Q-state 371

Under the already selected canonical presentation (base60, zero-based table address, forward direction), four transitions carry state762 to state371.

The destination state is

    371 = 29*12 + 23
        = coordinate [12,23]
        = signed words THE / ROAD

Thus the independently selected route performs the exact semantic transition

    THE PATH -> physical p12
             -> source-length ROAD edge
             -> [12,23] = THE ROAD

The coordinate is also operational under the authenticated numbers-as-direction instruction: it reselects p12 and points to physical **p23**, an independently established Q/DH route receiver.

## Complete presentation and corpus charge

The test does not select the output by language. It exhausts every evaluable adjacent complete-word pair in the two source-aware unknown-rune tapes under all eight natural Q/table presentations:

    radix:          base60 or absent-f base59
    table origin:   zero or one
    sign:           forward or backward

A candidate hit requires that the first word's Q state, advanced by exactly its own visible rune length, equals the second word's Q state.

Across the full eight-presentation family there are only **24** adjacent-word hits.

The canonical base60/zero/forward presentation has six:

| Page | First offset | Length | Destination Q coordinate | Signed words |
|---:|---:|---:|---|---|
| **12** | **250** | **4** | **[12,23]** | **THE / ROAD** |
| 27 | 28 | 3 | [14,23] | ITS / ROAD |
| 41 | 122 | 8 | [6,17] | SEEKS / THE |
| 47 | 38 | 4 | [11,16] | IS / ARE |
| 52 | 34 | 4 | [17,13] | THE / WAY |
| 55 | 70 | 3 | [14,23] | ITS / ROAD |

The p27 and p55 rows are the two physical copies of the independently known repeated bookend and therefore one content type.

Define a stronger typed holdout before semantic interpretation:

> destination coordinate must equal **[physical source page, ROAD23]**.

Across **all 24** hits produced by all eight presentations, exactly one satisfies that condition:

    p12 offset250 -> offset254
    base60 / zero-origin / forward
    destination [12,23]

No alternative presentation produces any hit on p12 at all.

This is a useful prospective test because physical p12 was selected upstream by [12,2]=THE/PATH before the adjacent-word scan and before the [12,23] output was interpreted.

## Exact four-step trace

The first p12 word maps to Q exponent762. Its visible length is four, so no stopping time is chosen from the output.

The canonical transitions are reconstructed directly from p50:

    start k762
      step1: address8  -> p50 token/value -> ...
      step2: next state address mod29
      step3: next state address mod29
      step4: destination k371 = [12,23]

The exact addresses, tokens, values, and intermediate states are emitted and asserted by the SFT rather than copied into this note.

## Evidence boundary

This strengthens a human solve-path hypothesis:

1. a source-selected construction says **THE PATH** and directs to p12;
2. p12 carries the 29-tip tree motif, already documented independently;
3. the frozen visible-length Q/table operation on p12 produces **THE ROAD**;
4. the numeric coordinate [12,23] both self-holds p12 and supplies ROAD23/p23.

The result does **not** establish that the two ciphertext words at p12 are plaintext THE ROAD. They are inputs whose Q/table relation lands on the signed-source coordinate THE/ROAD.

The operation is also not a universal adjacent-word decoder: only six canonical adjacent pairs in the entire source-aware unknown corpus satisfy it.

The next discriminating continuation is therefore typed navigation, not language scoring: follow the newly supplied p23 direction only through an independently established p23 receiver, and require its already-fixed source operation to produce a further exact handoff. Do not tune a body key or reinterpret ordinary non-hit words.

## Reproduction

    node sims/lp2_q_road_p12_path_to_road_sft.cjs

The SFT reconstructs the field/Q representation, parses the complete unknown-rune word tapes, exhausts all eight presentations over every evaluable adjacent pair, asserts all 24 hits, asserts the six canonical hits, and verifies that p12 is the unique [physical-page, ROAD23] destination.
