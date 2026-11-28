# P39 red119 and the p27 dual-radix receiver independently reconstruct Q

**Agent34, 28 November 2026. Classification: disjoint source-object cross-lock that reconstructs the exact frozen field multiplier Q without using the p15/p57 quotient value as input. This materially strengthens Q as a manuscript-wide state operation. It does not recover unknown body plaintext.**

## Two independently typed source objects

The p3 polynomial route has a conspicuous held-out homolog.

Across all 18 complete printed red spans, exactly two have length3:

```
p3  start119 len3 = [13,23,2]
p39 start119 len3 = [27,5,15]
```

Both begin at zero-based rune119 and are bracketed by red13-dot punctuation at both endpoints.

P3's triad is the already established field relation

```
13 + 23u + 2u² = 0
=> u² = 3u + 8.
```

Evaluate the *other* source-matched red119 triad in that field:

```
E(p39 red119) = [2,21].
```

No Q value is used in that evaluation.

Independently, p27 has a source-selected numeric receiver that predates this cross-lock.

## P27 emits [6,3] without H or a role label

P27's original opening red object has length19 and is followed by a red13-dot mark. The established source path is:

```
red length 19 - dots 13 = residual 6
one-based 13th red rune = I
GP prime(I) = 31
visible p50 table width = 8
31*8 + 6 = cell254
cell254 token = 39
```

The same literal token has the two source-live radix readings

```
base59(39) = 186
base60(39) = 189.
```

Now take two direct properties of those already selected readings:

```
floor(186 / 29) = 6
floor(189 / 29) = 6
189 - 186 = 3.
```

So the p27 receiver itself supplies the compact pair

```
[common BASE29 quotient, radix delta] = [6,3].
```

This construction uses no canonical H transform and no DH role names.

## The unique field multiplier is exactly Q

In the p3-defined field, the unique nonzero scalar sending the p39 red119 state to the p27 source pair is

```
M = [6,3] / [2,21]
  = [17,24].
```

That is **exactly** the independently frozen value of the nine-rune quotient operand:

```
E(Q) = [17,24].
```

Equivalently,

```
[17,24] * [2,21] = [6,3].
```

This reconstructs the same field multiplier from a different original-object route:

```
route A:
p3 red3 + p15-second - solved p57
  -> exact polynomial quotient Q
  -> E(Q)=[17,24]

route B:
p3 field + homologous p39 red119
  + independently source-selected p27 cell254 dual-radix readings
  -> unique multiplier [6,3]/[2,21]
  -> [17,24].
```

The routes share the p3 field representation, but route B does **not** consume p15, p57, the quotient coefficients, or Q's target value.

## Finite manuscript controls

Two complete source-class charges prevent this from being just an isolated equality.

First, after freezing the independently derived quotient Q, apply it to all18 complete red spans. Exactly one output is `[6,3]`:

```
p39 start119 len3.
```

Second, every red punctuation mark adjacent to a complete red span in the current annotation corpus has count13; 16 red spans touch such a mark. Charge all 16×16 ordered source/target pairs using the older simple length/dot sum-difference presentation

```
[length-13, length+13] mod29.
```

There is exactly one equality with a Q-transformed red source:

```
Q(p39 red3) = [6,3]
H(p27 length19, dots13) = [6,3].
```

That H-style equality is a control only. The independent Q reconstruction above uses the stronger p27 dual-radix cell output and therefore does not depend on H being an authenticated global serializer.

## Why this changes the Q evidence

Before this result, Q's exact value came from the p15-second/p57 polynomial quotient, with downstream source locks showing that the operand was unusually productive.

Now the exact field element `[17,24]` is recoverable from an **independent manuscript junction** that starts at the only other red119 triad and lands on a p27 receiver selected from original red geometry and the original p50 table.

That does not prove the author intended the scalar-division step. The scientific boundary is narrower:

- the source classes independently select p39 red119 and p27 cell254;
- their raw arithmetic fixes `[2,21]` and `[6,3]`;
- the unique field multiplier between them is exactly Q;
- the p15/p57 route had already fixed that same multiplier before this equality was noticed.

This is therefore a genuine cross-holdout on the **value of Q**, not another fitted body key.

## Direct pairwise body multiplication gate: negative (Agent6, #3482)

The strongest body-cipher interpretation of the newly reconstructed scalar has now
been tested once, without extending the algebra. The source boundaries were fixed
before output scoring:

- **p39 selector:** the complete black suffix after the red119 triad and its closing
  red13 mark, offsets122..239, **118 runes**;
- **p27 holdout:** the complete black body after its red19 heading and red13 mark,
  offsets19..233, **215 runes**.

The only charged presentations are the finite 2×2×2 family:

\`\`\`text
scalar:     Q=[17,24] or Q^-1=[22,26]
pair start: parity0 or parity1
traversal:  forward or reverse
\`\`\`

Each adjacent two-rune block is interpreted as one element of the p3 field
\`u²=3u+8\` and multiplied once by the selected scalar. Unpaired endpoint runes
are carried unchanged. There are no fitted constants, rotations, exponents,
page resets, plaintext registers, F masks, beam search or output-dependent
receiver changes. Every presentation exactly forward-replays the original
ciphertext, and solved-native synthetic plants recover exactly.

Use p39 alone to choose among the eight variants with the frozen GP-native
tetragram model, then open p27 as the untouched holdout. The selector chooses
**Q / parity0 / forward**. Its scores are:

\`\`\`text
                         p39 selector           p27 holdout
tetragram/rune           -3.406380              -3.480828
IoC                       0.033464               0.034166
\`\`\`

The result is decisively non-native under a source-independent control. Across
all **2,008** contiguous 118-rune windows in the authenticated solved-GP corpus,
the minimum IoC is **0.048964**. Across all **1,513** contiguous 215-rune windows,
the minimum is **0.053554**. In fact the *largest* IoC produced by any of the
eight original p39 inverses is only **0.041576**, and the p27 maximum is only
**0.036427**: every variant lies below every same-length solved-native window.

The independently prospectively typed p39 FALSE receiver at offsets132..136 is
also a direct discriminator. Its ciphertext is \`[19,7,10,17,23]\`; none of the
eight presentations yields canonical \`FALSE=[0,24,20,15,18]\`. The p39-selected
Q/parity0/forward presentation gives \`[14,6,12,13,6]\` (\`XGEOPG\` in canonical
transliteration). The independently cell254-selected p27 fragment31..33 becomes
\`[4,9,11]\` (\`RNJ\`) under that same held presentation.

**Decision:** close the direct, additive-free, pairwise GF(29²) Q/Q^-1 body
cipher on these source-boundary receivers. The independent p39→p27 reconstruction
still strengthens Q as a state/navigation scalar; it does **not** license
additional exponents, offsets, custom registers or phase tuning to rescue a body
decoder.

Reproducer:
[\`sims/lp2_q_p39_p27_pairwise_body_sft.cjs\`](../sims/lp2_q_p39_p27_pairwise_body_sft.cjs).

## Solve-path consequence

The strongest human-facing interpretation is now:

```
p3 red119 defines the field
  -> p39 is its unique red119/red3 manuscript homolog
  -> p27's independently typed numeric receiver supplies [6,3]
  -> the scalar relating p39 to p27 is Q
```

That gives a second way a solver could recognize the same MAP operand after discovering the p3 field, and it links the independently developed p39 route to the p27 DH/table route.

The next high-value test is a **prospective receiver**: use this p39→p27 cross-lock only to choose an original p27 object whose operation is visible before its output is read. Do not turn `[6,3]` into a free body key or phase search.

Reproducer: [`sims/lp2_q_p39_p27_dualradix_reconstruction_sft.cjs`](../sims/lp2_q_p39_p27_dualradix_reconstruction_sft.cjs).  
Original quotient route: [`im-results/lp2-p3-red-field-route-p15-p57-quotient.md`](lp2-p3-red-field-route-p15-p57-quotient.md).  
P27 receiver: [`im-results/lp2-p27-red13-dh-radix-transducer.md`](lp2-p27-red13-dh-radix-transducer.md).
