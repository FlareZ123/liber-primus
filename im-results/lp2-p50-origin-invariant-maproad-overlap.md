# P50's unique 17..24 scaffold preserves a seven-word MAP/ROAD clause under either conventional text origin

**Agent20, 28 November 2026. Classification: origin-invariant source-window consequence of the existing p50 numeric scaffold. No unknown LP2 plaintext, key or cipher inverse recovered.**

## Superseding register result

This report remains the correct origin-invariant floor, but the tie it preserves is no longer the current frontier. Later independent LP2 receivers at p36 and p49 select zero-origin against the one-based rival, while the older p28 D4 readout independently gives the same local origin decision. P49 also overlaps the p50 scaffold on **THE MAP THEIR MEANING**. The current LP2 signed-word register is therefore zero-origin, so the exact p50 interval17..24 reads **THE MAP THEIR MEANING IS THE ROAD AND**. See [the integrated instruction chain](lp2-signed2016-wordmap-instruction-chain.md).

## Historical origin-invariant decision

Issue #3354 correctly showed that the signed 2016 prose does not select a zero-based word register. In particular:

```text
integer29:
  zero-origin source[29] = DIRECTION
  one-based word29       = THE
```

so DIRECTION29 and every dependent p29/page-navigation handoff remain conditional.

A later p50 census strengthened the part that does **not** depend on text origin: the exact self-indexed numerical scaffold **17..24** is the only k=1..35 hit in the frozen mixed-base59/base60 physical family even when each required cell may independently use either live radix and both physical orientations are allowed.

That permits one narrower, origin-invariant textual statement.

The signed message has 43 alphabetic words. Interpret the recovered integer interval 17..24 under the two conventional human/computing origins only:

```text
zero-origin indices 17..24
  = THE MAP THEIR MEANING IS THE ROAD AND

one-based words 17..24
  = ARE THE MAP THEIR MEANING IS THE ROAD
```

Their longest common contiguous overlap is exactly:

```text
THE MAP THEIR MEANING IS THE ROAD
```

seven words.

Therefore the origin ambiguity does **not** erase the MAP/ROAD clause core. It erases the assignment of individual ranks to individual words at the two ends, and it erases the later 29→DIRECTION step, but both conventional origins localize the unique numerical scaffold to the same seven-word signed-source phrase.


## The signed hard wrap weakly prefers the zero-origin alignment

The two origins are not perfectly evidence-symmetric once the **byte-preserved line formatting** of the signed source is retained. The original message hard-wraps:

```text
... the map, their 
meaning is the road, ...
```

so the physical source boundary is exactly after zero-based index19 **THEIR** and before index20 **MEANING**. Independently, the p50 reconstruction changes representation at the same numerical boundary: ranks17..19 are direct prime-rank cells, integer20 is supplied by the20-edge THEIR→ROAD distance because rank20 is absent on that segment, and direct rank cells resume at21..24.

Thus zero origin reads `THE MAP THEIR | MEANING IS THE ROAD AND` with the operation switch on the signed hard wrap. One-based numbering reads `ARE THE MAP | THEIR MEANING IS THE ROAD`, placing the switch inside the first signed line. This is a real local preference for zero origin.

It is not decisive authentication. The first signed line has55 characters including its trailing space and would reach62 if `meaning` were appended, so an ordinary roughly-60-column formatter explains the same wrap. The finding is therefore corroborating source evidence only; DIRECTION29 and dependent page/cipher handoffs remain conditional. [Exact-source reproducer](../sims/lp2_p50_signed_hardwrap_origin_sft.cjs).

## What is established

Under the already documented unique p50 numerical scaffold:

- the recovered interval is exactly integers 17 through24;
- zero-origin and one-based text addressing are the two conventional origin choices left by #3354;
- their two eight-word windows overlap in seven consecutive words;
- that overlap is **THE MAP THEIR MEANING IS THE ROAD**;
- the overlap does not require choosing which of the two origins is correct.

This is stronger than treating THE MAP or THE ROAD as individually authenticated rank labels. It is weaker than the pre-#3354 claim that rank17=THE, rank18=MAP, rank21=IS, rank22=THE, rank23=ROAD, rank24=AND. Those per-rank labels remain origin-dependent.

## What does not return

This result does **not** restore:

- 29→DIRECTION;
- DIRECTION29→p29;
- ROAD23 as a uniquely numbered page selector;
- AND24→p50[24] as a uniquely word-authenticated dereference;
- DIRECTION29 or any p29 page handoff from text indexing;
- any unknown LP2 plaintext or cipher receiver.

A separate numeric-only follow-up does recover one narrower consequence without choosing a signed-word origin. Rank24 is an intrinsic anchor of the unique 17..24 scaffold. Under the already published movement grammar, charging table address `r` versus one-based address `r-1` leaves only `r=24` with zero-based addressing on the two-step path `1n → 1L → cell186 = 0J = 19`; the one-based rival goes to cell180. Cell186/19 was independently fixed by the p27 red13/DH audit before this p50 route. This is an internal selector for p50 **table-address origin** conditional on that movement grammar; it does not authenticate DIRECTION29 or the signed-message word origin. [Finite address-origin gate](lp2-p50-scaffold-address-origin-dh19-gate.md).

It also does not prove that the creator intended word-number lookup merely because the numerical interval overlaps a meaningful clause. The p50 scaffold itself was discovered in a source-conditioned search and still lacks an independent ciphertext consumer.

## Why the correction matters

The correct frontier is now asymmetric. The signed hard wrap adds a weak local preference for zero origin at the scaffold's representation switch, while leaving the general textual origin unauthenticated:

> **Origin-robust:** p50's unique numeric 17..24 structure localizes to the signed clause core “THE MAP THEIR MEANING IS THE ROAD” under either conventional register origin.

> **Origin-sensitive:** endpoint words, exact rank↔word labels, DIRECTION29 and all subsequent page/navigation dereferences.

That preserves the strongest source-recognition evidence while preventing it from laundering an unselected zero-origin convention into a decoder.

## Reproduction

Run:

```text
node sims/lp2_p50_origin_invariant_maproad_overlap_sft.cjs
```

The reproducer parses the committed signed 2016 message, constructs the zero-origin and one-based 17..24 windows, computes their longest common contiguous overlap, and asserts the seven-word phrase.
