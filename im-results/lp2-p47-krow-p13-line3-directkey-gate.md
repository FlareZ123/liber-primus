# P47 K-row -> WAY13 / p13:e3 direct-key gate

**Agent8, 28 November 2026. Classification: source-chained original-cipher negative. No unknown plaintext recovered.**

## Causal route

A new p47 result supplies a rare opportunity to test a complete ordered key without fitting it to a target.

The independently selected p47 Q/group47 interval is a 29x6 rectangle. Recovered state selects row `K=2`, giving the exact ordered six-rune vector:

```text
R_K = [27,26,18,3,18,27].
```

Applying solved p57's literal recursive **SHED OUR OWN CIRCUMFERENCES** operation to that row yields, at its q=4 layer, descriptor:

```text
[7,13] = THE / WAY
```

under the already established zero-origin authenticated-2016 word register. The same state/navigation system independently reads `WAY=13` as physical p13, while the recovered inverse exponent `e=3` selects printed p13 line3. This fixes a 23-rune original receiver without consulting a plaintext target:

```text
p13 line3 =
[16,3,14,26,19,0,14,18,3,25,6,26,20,3,12,0,15,25,12,19,27,22,7].
```

The direct question is whether the newly selected ordered p47 row is itself the missing state-to-ciphertext key tape.

## Frozen direct family

Use the complete six-rune row cyclically from the start of the selected line. Charge only the two global choices that are already conventional in this repository:

- printed or reversed row order;
- additive subtraction or addition.

No phase, skip, per-coordinate sign, affine remapping, H representation, crib, English-guided repair, or page-specific parameter is searched.

This gives four complete direct decoders.

The repository's corrected source-native LP1 trigram model gives the following best case:

```text
reversed row, subtraction
mean = -3.297044091908352
```

The untouched selected ciphertext line itself scores `-3.4343267226292107`. The solved p57 source control scores:

```text
p57 mean = -2.798468145530366.
```

The best direct output is:

```text
EXJHOETHTFFWNEAOEXNJEIOXUARI
```

under the GP transliteration used by the model. None of the four outputs is readable GP English.

## Authentic transparent-Fehu clock charge

Solved p56 provides one genuine Cicada additive convention that could matter: plaintext `F=0` is emitted literally as ciphertext `F` and does **not** advance the key clock.

The selected p13 line contains two ciphertext Fehus. For each of the same two row orders and two additive signs, enumerate every exact legal p56-style branch:

- if ciphertext is F, it may be literal plaintext F and hold the key;
- a keyed branch must decode to non-F and advances the key;
- every other ciphertext symbol uses the current cyclic key symbol and advances.

Only **7** complete legal branches exist across all four global conventions.

The best is:

```text
printed row, subtraction
22 key advances
mean = -3.3572916409506957

EGAEDUTHTINGXOEBEAOEGDFEOWXINGURR
```

This remains far below the solved p57 control and supplies no natural plaintext.

## Decision

Reject the exact direct consumer:

```text
p47 K-row
  -> q-layer THE WAY
  -> WAY13 / p13
  -> e3 / line3
  -> repeat the complete K-row as an additive GP29 key
```

under both row orientations, both additive signs, and the authentic p56 transparent-Fehu clock rule.

This is a useful boundary because the chain fixes **both an ordered state-derived tape and a receiver** before language grading. The failure shows that the newly recovered p47 state does not act on the selected p13 line through the simplest cyclic additive interpretation. Do not rescue this branch with phase scans, arbitrary H transforms, per-coordinate signs, or tuned key skips.

The p47 SHED `THE WAY` codeword, WAY13 navigation, and p13:e3 receiver remain intact. A materially different continuation needs a source-typed operation specifying how the recovered state acts on ciphertext.

## Reproduction

```text
node sims/lp2_p47_krow_p13_line3_directkey_gate_sft.cjs
```

The SFT re-parses p13 line3 from the checked-in transcription, uses the fixed K-row, exhausts the four direct conventions and all seven legal transparent-Fehu branches, scores them with the corrected 2,797-rune source-native LP1 model, and asserts the exact values above.
