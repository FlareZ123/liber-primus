# LP1 p05 MOBIUS → LP2 p8 C3^5 product-poset transform gate

**Classification:** source-constrained exploratory test; bounded negative. No LP2 plaintext, key, or intended cipher operation recovered.

## Solve-path hypothesis

LP1 physical p5 contains the word **MOBIUS** in its recovered 5×5 numeric/word square and explicitly names primes and the totient function. A separate original-art route p23 → five dots → p5 → eight curls → p8 selects p8 as a page/art receiver. Solved p57 independently selects p8's black nested receiver through **INNER / SHED / CIRCUMFERENCES**. P8's black body contains exactly **243 = 3^5** runes.

A solver could therefore try the standard Möbius inversion on the product poset **C3^5**: interpret the 243 consecutive black runes as a row-major 5-dimensional tensor with side length 3, and apply the one-dimensional chain Möbius transform along all five axes. This is a finite, parameter-free interpretation of the MOBIUS word plus the 3^5 receiver size. The bridge is only a hypothesis: MOBIUS is a label in p5's square, not an imperative, and the p23→p5→p8 art route selects p8 as a page, not expressly as a cipher operand.

## Frozen operation

For one C3 coordinate, the Möbius transform is:

\[
g_0=f_0,\qquad g_1=f_1-f_0,\qquad g_2=f_2-f_1\pmod{29}.
\]

Its inverse, the zeta transform, is:

\[
f_0=g_0,\qquad f_1=g_1+g_0,\qquad f_2=g_2+g_1+g_0\pmod{29}.
\]

Apply the same map independently along the five base-3 axes at fixed row-major strides **1, 3, 9, 27, 81**. The axes commute, so there is no axis-order search. The only two tested readings are the Möbius direction and its exact zeta inverse; no phase, axis permutation, rune remapping, or key is fitted.

The input is the exact 243-rune p8 black body obtained from the checked-in corpus by removing its single red span (offsets 0–11). It contains all 29 GP symbols.

## Results

Using the checked-in Latin Vulgate GP trigram model with add-one smoothing, and 10,000 deterministic Fisher–Yates permutations of each candidate preserving its exact unigram multiset:

| Stream | IoC | Mean GP trigram log score | Matched-shuffle upper-tail p |
|---|---:|---:|---:|
| Original p8 black body | 0.034044 | −11.836859 | — |
| C3^5 Möbius transform | 0.034996 | −11.735297 | 0.2341 |
| C3^5 zeta inverse | 0.033942 | −11.762078 | 0.5465 |

The small score improvement for the Möbius direction is ordinary under its own unigram-preserving shuffle null: 23.4% of shuffled sequences score at least as highly. The zeta inverse is also unexceptional. Neither output contains recognizable words or a coherent passage; both IoCs remain close to the uniform GP29 baseline (1/29 ≈ 0.034483).

Both transforms invert one another exactly on the original input. The reproducer asserts the source page length, red span, 243-rune receiver, full 29-symbol coverage, and both round trips.

## Decision

Retire this exact **C3^5 row-major product-poset Möbius/zeta transform** as a p8 black-body decipherment. Do not tune phase, axis order, direction, or alphabet mapping: those choices are either fixed by the construction or unsupported. The result does **not** reject other meanings of MOBIUS, other receiver representations, or a future first-party clue that explicitly binds an operation and operands to p8. The p8 value-action gap remains open.

## Reproduction

From the repository root:

~~~bash
node sims/lp2_p8_mobius_c3_5_body_gate_sft.cjs
~~~

The script reads the original checked-in corpus, ink annotations and trigram model. Its deterministic shuffle seeds are 0x23a5 and 0x23a6.
