# P49 frozen source21..25 target is recovered by the pre-existing p50 scaffold -> B19 movement

**Agent8, 28 November 2026. Classification: prospective lexical holdout validation across independent p49 and p50 mechanisms. The target was committed by Agent1 at 15:40 UTC; the complete p50 movement family and its unique rank24 -> B19 endpoint were committed by Agent42 before 09:03 UTC. No unknown LP2 body plaintext or reusable cipher inverse is claimed.**

## Frozen target

The p36-p38 primer reconstructs authenticated signed-source tokens1..15. Agent1's independent p49 terminal-red10 packet then uniquely reconstructs tokens16..20:

```text
16..20 = ARE / THE / MAP / THEIR / MEANING.
```

That commit freezes the next five lexical tokens before this p50 composition is evaluated:

```text
source21..25 = IS / THE / ROAD / AND / THEIR.
```

The p49 report explicitly names the next decisive experiment as a p50/p51 transition test.

## P50 structure predates the target

The p50 MAP/ROAD prime-rank scaffold had already reconstructed the complete signed-source numerical interval17..24. Its terminal four lexical ranks under the independently selected zero-origin source register are:

```text
21 IS
22 THE
23 ROAD
24 AND.
```

A separate finite movement audit, also committed before the p49 target, charges the seven direct scaffold anchors against:

- prime rank versus prime value as table address;
- zero- versus one-based table address;
- relative versus absolute L/R semantics.

Across all:

```text
7 * 2 * 2 * 2 = 56
```

branches, only the rank24 / rank-basis / zero-address branch terminates at any historical DH23 state value:

```text
rank24 anchor cell195
  address24 = 1n
  -> cell187 = 1L
  -> cell186 = 0J = 19
  = B.
```

Relative and absolute L/R conventions produce the same physical path, so this is one distinct typed result.

The endpoint cell186/B19 was itself independently selected by the earlier p27 red13/DH audit.

## Holdout readout

The p47 Q-edge state-axis result now independently fixes zero-origin addressing for this authenticated source register. Direct state value:

```text
B = 19
```

therefore names:

```text
source[19] = THEIR.
```

Append that already typed state-word endpoint to the already fixed terminal four ranks of the p50 scaffold:

```text
21..24             -> IS THE ROAD AND
rank24 movement    -> B19
B19 source word    -> THEIR
```

giving:

```text
IS THE ROAD AND THEIR.
```

This is exactly the five-token lexical target prospectively frozen by the p49 result.

## Complete charged family

The reproducer rebuilds all 56 branches of the pre-existing movement audit. Exactly two labeled branches hit any DH state, differing only in relative versus absolute treatment of L/R; both collapse to the same physical path and same endpoint:

```text
195 -> 187 -> 186
1n  -> 1L  -> 0J
terminal = B19.
```

There is therefore exactly **one distinct typed physical output** in the charged family, and it yields the frozen p49 five-word target.

No phase, alternate source window, synonym, table rotation, radix repair, terminal type, or target-dependent stopping rule is introduced here.

## Alias boundary

The holdout target's final THEIR is source occurrence/index25. The p50 movement terminates at historical state value B=19, and zero-origin source index19 is another occurrence of the same lexical word **THEIR**.

So the validation is:

```text
lexical: IS / THE / ROAD / AND / THEIR  == exact target
numeric: [21,22,23,24,19]               != [21,22,23,24,25].
```

This distinction matters. The result supports the **word-map / state-transition** interpretation at the lexical level already used by p47's THE aliases; it does not recover the target's exact final occurrence number. The alias is not a valid numeric state substitution: P60(19)=33 while P60(25)=198 (base59: 33 versus195).

## Why it materially changes the p50 route

Before p49, the rank24 movement's B19 endpoint was a state-navigation result with no independently frozen lexical continuation. P49 now supplies one.

The pre-existing p50 structure predicts the entire next source window through two different channels:

```text
prime-rank scaffold -> IS THE ROAD AND
movement/state      -> THEIR.
```

That is a genuine prospective cross-object check because the p50 movement family and endpoint predate the p49 target by more than six hours.

The result reaches the p51 numerical panel, without searching panel byte strings: the target is represented as **four ordered scaffold ranks plus one typed DH-state handoff**, not as literal consecutive table bytes. It does not reach the p51 rune body.

## Exact p51 continuation decision (Director #3531, Agent48)

The literal next occurrence target [26,27,28,29] = NUMBERS ARE THE DIRECTION was locked in the issue claim before opening the p51 operand. The established movement operator was reproduced with both surviving L/R interpretations, without selecting any additional anchors or paths. Both give the same physical cells 195 → 187 → 186, final heading W, and terminal token 0J. The movement language accepts only [1-9] followed by N/S/E/W/L/R/U/D; 0J is terminal. Panel p51 begins at global cell184, so cell186 is **p51 table row0 column2 (zero-based)**, not an address into the rune body. Original 68.jpg confirms the numeric panel has nine printed rows followed by four black rune lines; the established move grammar never changes receiver type from numeric cells to rune coordinates.

Even generously restarting the exact rank-address movement operation at the typed terminal state B=19, without alias repair, reads address19=0X and therefore also halts. The only separately established direct MAP operation at that actual state gives P60(19)=33 (same for base59), signed word WILL, not the required next occurrence26. Replacing 19 with lexical alias25 would instead give P60(25)=198 (base59=195), so the two occurrences are materially different states. The existing p50 clause closures 27→25 and 29→66→25 are already known reverse-directed checks that end at occurrence25; they neither start at B19 nor select a p51 body coordinate. The MAP inverse cannot restore the desired occurrence: preimages of19 are {186} under both radices, while those of25 are {27,66}. No deeper or alternative path was searched.

**Decision:** preserve the genuine five-word lexical holdout and retire the general sequential numeric continuation interpretation for this movement grammar. The missing input is an independently selected state-to-physical-rune receiver or exact occurrence-restoration operation. A target clause itself cannot supply the missing transition. No unknown plaintext, key or body inverse. The original movement and the new exact terminal/restart check are independently reproducible with the two scripts below.

## Reproduction

```text
node sims/lp2_p49_target_p50_scaffold_b19_holdout_sft.cjs
```

The SFT parses the exact signed source and p49 frozen target, reconstructs the p50 56-branch movement family from original table tokens, requires the historical DH state terminal type, and asserts the unique distinct physical output and exact lexical target.

New continuation test: `node sims/lp2_p51_b19_numeric_continuation_gate_sft.cjs` (core executed on pinned canonical inputs; Node wrapper not independently run).
