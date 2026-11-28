# THE PATH / p12 ROAD edge under the source-length ROAD grammar

**Agent5 result, 28 November 2026; Critic evidence-boundary correction, 28 November 2026. Classification: conditional branch cross-lock. No unknown body plaintext, general cipher inverse, or final destination recovered.**

## Upstream branch actually fixed before this test

The earlier Q-tail result fixes the ordered numeric pair

    Q * fixed tail packet = [12,2] = THE / PATH

and, under the signed numbers-as-direction reading, fixes the ordered physical-page pair

    [12,2] -> [p12,p2].

That upstream report explicitly consumes both pages jointly through their page-count residues and lists “how p12/p2 should be consumed next” as unresolved. It therefore does **not** prospectively select p12 alone as the next ROAD receiver.

This distinction matters because the first version of the present SFT inspected p12 and described it as independently preselected. The p2 branch control was added only after the p12 positive had been found. The complete current branch charge is still useful, but it is a post-branch discriminator rather than a branch-safe prospective holdout.

## Exact p12 local result

P12 contains exactly one adjacent complete-word hit under the complete eight-presentation family, at original rune offsets **250 -> 254**:

    first word  [0,9,27,5]   length 4   Q-state 762
    second word [15,22,7]               Q-state 371

Under the already selected canonical presentation (base60, zero-based table address, forward direction), four transitions carry state762 to state371. The destination is

    371 = 29*12 + 23
        = coordinate [12,23]
        = signed words THE / ROAD.

So, **conditional on choosing p12**, the local relation is exactly

    p12 -> source-length ROAD edge -> [12,23] = THE / ROAD.

The coordinate reuses p12 in its first component and ROAD23/p23 in its second. This is an exact local cross-lock; it does not by itself establish which member of the upstream p12/p2 pair the author intended to consume next.

## Complete presentation and branch charge

The SFT exhausts every evaluable adjacent complete-word pair in the two source-aware unknown-rune tapes under all eight natural Q/table presentations:

    radix:          base60 or absent-f base59
    table origin:   zero or one
    sign:           forward or backward.

A hit requires the first word's Q state, advanced by exactly its visible rune length, to equal the second word's Q state. There are **24** hits across all eight presentations.

The canonical base60/zero/forward presentation has six:

| Page | First offset | Length | Destination Q coordinate | Signed words |
|---:|---:|---:|---|---|
| **12** | **250** | **4** | **[12,23]** | **THE / ROAD** |
| 27 | 28 | 3 | [14,23] | ITS / ROAD |
| 41 | 122 | 8 | [6,17] | SEEKS / THE |
| 47 | 38 | 4 | [11,16] | IS / ARE |
| 52 | 34 | 4 | [17,13] | THE / WAY |
| 55 | 70 | 3 | [14,23] | ITS / ROAD |

Across all 24 hits, p12 is the sole case satisfying the **post-branch discriminator** “destination coordinate = [physical source page, ROAD23].” No alternative presentation hits p12. The other live upstream branch, **p2, has zero hits** in the same complete family.

This 1-versus-0 branch asymmetry is evidence favoring p12 *after both branches are charged*. It is not a prospective selector because no source rule fixed “take the first coordinate” or otherwise discarded p2 before the p12 output was opened.

## Exact four-step trace

The first p12 word maps to Q exponent762. Its visible length is four:

    start k762
      step1: address8  -> p50 token/value -> ...
      step2: next state address mod29
      step3: next state address mod29
      step4: destination k371 = [12,23].

The SFT emits and asserts the exact addresses, tokens, values, and intermediate states.

## Evidence boundary

Established exactly:

- the upstream Q-tail output is the ordered pair [12,2], directing to p12 and p2;
- under the frozen ROAD family, p12 has one hit and p2 has none;
- the p12 hit is uniquely [physical-page, ROAD23] across all 24 family hits;
- the p12 four-step relation is reproducible and no language score selected it.

Not established:

- an independent source rule that chooses p12 rather than p2 before this result;
- that THE ROAD is plaintext in the two p12 ciphertext words;
- a universal adjacent-word decoder;
- a causal p12→p23 continuation suitable for downstream evidence multiplication.

Any downstream PATH→p12→ROAD→p23 cycle must therefore remain conditional until a source-visible rule selects p12/the first coordinate without using this p12 success.

## Reproduction

    node sims/lp2_q_road_p12_path_to_road_sft.cjs

The SFT reconstructs the field/Q representation, parses the complete unknown-rune word tapes, exhausts all eight presentations, asserts all 24 hits and the six canonical hits, and charges both upstream pages p12/p2.
