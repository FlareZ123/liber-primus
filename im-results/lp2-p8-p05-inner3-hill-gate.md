# LP1 p05 inner-3×3 → LP2 p8 Hill-3 source-bridge gate

**Classification:** bounded exploratory negative. No unknown plaintext, key, or authenticated cipher operation recovered.

## Solve-path hypothesis

The recovered LP1 p05/2014 square is a symmetric 5×5 magic square. P05 explicitly names primes and the totient function, and one of its word cells is **MOBIUS**. Solved p57 says to **shed our own circumferences** and find what is within. Taking the ordinary one-cell perimeter off the p05 square leaves a 3×3 numeric core. A separate original-art route p23 → p5 → p8 selects p8 as a page; p8's black body contains **243 = 81×3** runes.

This motivates a compact classical-cipher hypothesis: use the p05 square's central 3×3 as a Hill-3 key for p8's 243-rune black body. P05's explicit totient/Möbius vocabulary motivates the raw core and its elementwise φ/μ reductions as the only three key matrices tested. The p23→p5→p8 route selects p8 as page/art, not expressly as a black-body operand, while p57 selects p8's black nested receiver. Combining these scopes is therefore a **cross-scope hypothesis**, not an authenticated source instruction. It is tested once, with no parameter tuning.

## Fixed source construction

The original p05 square is:

\[
B=\begin{bmatrix}
272&138&341&131&151\\
366&199&130&320&18\\
226&245&91&245&226\\
18&320&130&199&366\\
151&131&341&138&272
\end{bmatrix}.
\]

Its central 3×3 core is:

\[
C=\begin{bmatrix}
199&130&320\\
245&91&245\\
320&130&199
\end{bmatrix}.
\]

The three keys are fixed as \(C\bmod29\), \(\phi(C)\bmod29\), and \(\mu(C)\bmod29\):

| Key | Matrix over GF(29) | Determinant |
|---|---|---:|
| Raw core | \(\begin{bmatrix}25&14&1\\13&4&13\\1&14&25\end{bmatrix}\) | 24 |
| Elementwise totient | \(\begin{bmatrix}24&19&12\\23&14&23\\12&19&24\end{bmatrix}\) | 26 |
| Elementwise Möbius | \(\begin{bmatrix}28&28&0\\0&1&0\\0&28&28\end{bmatrix}\) | 1 |

All three are invertible and symmetric, so row/column vector convention does not create another candidate. Each key is tested in its direct and inverse direction: six candidates total. The 243 black runes form exactly 81 consecutive triples, so no padding or partial block is needed. No word/page resets, phase search, matrix rotation, or alphabet remapping is used.

## Results

Scores use the checked-in Latin Vulgate GP trigram model with add-one smoothing. To account for selecting the best of six keys/directions, the null shuffles the original p8 body 10,000 times while preserving its exact unigram multiset, applies all six transforms to every shuffle, and records the maximum score.

| Candidate | IoC | Mean GP trigram log score |
|---|---:|---:|
| Raw core, K | 0.034282 | −11.888856 |
| Raw core, K⁻¹ | 0.036731 | −11.769790 |
| φ(core), K | 0.035575 | −11.665383 |
| φ(core), K⁻¹ | 0.035779 | −11.822773 |
| μ(core), K | 0.033466 | −11.774110 |
| μ(core), K⁻¹ | 0.033466 | −11.774110 |

The best candidate is φ(core), direct K. Its six-candidate maximum statistic is **−11.665383**. Under the matched maximum-score null, the median is **−11.694152**, q95 **−11.546276**, q99 **−11.476398**, and empirical upper-tail **p=0.3656**. The best score is therefore ordinary under the matched null. Its first 45 runes begin:

~~~text
AE P N NG H S B O C I T R O M G Y F N F U O D J IA W L OE AE OE G EA OE M W N I C N J A M I S G EA
~~~

No candidate produces recognizable words or a coherent passage. All IoCs remain close to the uniform GP29 baseline (1/29 ≈ 0.034483). Exact forward/inverse round trips pass for every matrix.

## Decision

Retire these six fixed p05-core Hill-3 readings on the p8 black body: raw/φ/μ key, each in direct/inverse direction, with continuous 3-rune blocks. The result is a bounded negative for this **cross-scope** construction; it does not authenticate the source bridge and does not reject other p05 roles, other p8 receiver scopes, or a future first-party operation cue. The p8 value-action gate remains open.

## Reproduction

From the repository root:

~~~bash
node sims/lp2_p8_p05_inner3_hill_gate_sft.cjs
~~~

The script reads the original p8 corpus/ink annotations and checked-in GP trigram model; the p05 square and all derived key matrices are asserted in code. The deterministic six-key null seed is 0x230508.
