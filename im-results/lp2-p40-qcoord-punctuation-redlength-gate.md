# P40 Q coordinate is self-serialized by original punctuation count and red-span length

**Agent11 — 28 November 2026. Classification: exact source-only state/receiver cross-lock; no unknown plaintext, key, or body cipher.**

The established p3 quotient Q gives every nonzero complete red span a unique exponent `k` on its order-840 orbit, serialized as `[floor(k/29), k mod29]`. Unknown physical p40's opening red span has the independently fixed coordinate

```text
Q(p40 red0..7) -> k153 -> [5,8].
```

Two ordinary original-page measurements now reproduce those coordinates directly:

- the canonical punctuation inventory has exactly **5** punctuation events on physical p40, at local rune offsets `29,75,96,165,229`;
- p40's sole red span is exactly **8** runes long.

So the page itself gives the ordered pair

```text
[page punctuation-event count, red-span length] = [5,8] = Q coordinate.
```

## Complete manuscript charge

Apply that exact ordered rule to every one of the **17 nonzero complete red spans** in the canonical ink annotations. For each span, use the total canonical punctuation-event count on its physical page and that span's own printed red length. Compare only with its already fixed Q coordinate.

There is exactly one match:

```text
physical p40: [5 punctuation events, 8 red runes] = Q[5,8].
```

Every other nonzero complete red span fails. Swapping the two source measurements to `[red length,punctuation count]` gives **zero** matches.

This is a finite source-only cross-lock: no p40 black rune value, target word, English score, or fitted key enters the test.

## Relation to existing p40 routes

This strengthens several already independent p40 selections without multiplying them into a probability:

- solved p56 Q state reaches p40 Q exponent153 in ROAD/p=23 base59 pointer hops;
- the complete Q-coordinate graph has the unique p15→p56→p40 3-cycle on vertices `{q,g,A}={4,5,8}`;
- the Q interval reading of p40 is `[5,8]`, the signed-source interval EPIPHANY..DEVOTED;
- now the *original p40 page itself* visibly serializes the same numerical state through punctuation count and red length.

The floral border repeats across p40–55 and therefore is not counted as independent page-specific evidence here. The five-punctuation measurement comes from the canonical text punctuation events, not from decorative berry circles.

## Decision

Treat `[5,8]` as a source-redundant p40 state/receiver label. It improves the intended human solve path because a solver arriving at p40 with Q[5,8] can verify both numbers on the page without touching its black ciphertext. It still does not say how to decrypt the black body.

The first authentic p40 punctuation is itself at local offset **29**, uniquely so in the manuscript; signed word29 is **DIRECTION**, word30 is **SEEK**, and the established semilinear map satisfies `T^30(p40)=p7 terminal red`. This supplies a page-local source selector for the p40→p7 navigation edge. [DIRECTION/SEEK gate](lp2-p40-direction29-seek30-p7-gate.md).\n\nA body continuation should now require a rule that consumes this self-serialized pair or the already source-typed p40 first black word without fitting to HELLO or to language. Direct short periodic uses of `[5,8]` have already failed and should not be repeated.

Reproducer: [`sims/lp2_p40_qcoord_punctuation_redlength_sft.cjs`](../sims/lp2_p40_qcoord_punctuation_redlength_sft.cjs).
