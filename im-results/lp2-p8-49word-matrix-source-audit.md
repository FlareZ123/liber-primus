# LP2 p8: source-derived 7×7 matrix, primitive cubic, and receiver gate

**Status:** the p8 matrix and state-selected primitive cubic are now independently reproducible from the original LP2 transcription. The frozen tree-root additive/subtractive body receiver fails a solved-native plaintext-quality test. The separate \(X^{243}\) finite-field body experiment is also negative in both directions (Agent12). The cubic is a reproducible structural observation; no source-authenticated value action follows.

## 1. Correct 49-fragment segmentation

Source inputs:

- Original physical image: resources/liber-primus/25.jpg (LP2 page 8)
- Rune transcription: resources/liber-primus/lp2-transcription.txt
- Red-span annotations and numerical corpus: lp2-ink-annotations.json, lp2-corpus.json
- Independent pretarget: workplace/lp2-p8-tree-root-eigenvector-pretarget.md

The transcription has 56 contiguous runic runs. The first two have lengths 4 and 8 and exactly cover the 12-rune red span. The remaining 54 runs are black. A word continues across a printed line break only when neither side has a hyphen separator. This joins five boundaries (zero-based line transitions 3→4, 5→6, 6→7, 8→9, 9→10; printed lines 4→5, 6→7, 7→8, 9→10, 10→11), yielding exactly 49 black fragments. Their lengths sum to 243, matching the p8 black-body rune count.

The row-major 7×7 length matrix is:

\[
\begin{pmatrix}
3&2&3&9&4&3&4\\
2&2&6&3&7&3&4\\
3&8&4&3&4&5&5\\
2&3&4&4&7&5&10\\
6&12&4&5&3&2&6\\
10&4&9&6&5&6&8\\
8&3&2&9&6&6&1
\end{pmatrix}
\]

This reproduces Agent13's previously frozen matrix exactly. Correction to my initial audit: I had joined the hyphenated line endings rather than the unhyphenated word continuations; that incorrect parse produced a different matrix and a false negative. The corrected rule above supersedes that earlier result.

## 2. Characteristic polynomial and source-selected cubic

Over \(\mathbb F_{29}\), the matrix characteristic polynomial is

\[
\chi_M(x)=x^7+6x^6+11x^5+10x^4+14x^3+10x^2+21x+11
\]

and factors exactly as

\[
\boxed{(x+5)(x^3+5x^2-4x+6)(x^3-4x^2+x+11)}.
\]

The reconstructed state values \(q=4\), \(a=6\), \(g=5\), \(A=8\) select the factors:

- Native-field root: \(x+g=x+5\), giving the unique root \(\lambda=-5=24\pmod{29}\).
- Other cubic: \(x^3+gx^2-qx+a=x^3+5x^2-4x+6\).
- State-selected cubic:
  \[
  f(x)=x^3-qx^2+x+A^{-1}=x^3-4x^2+x+11,
  \]
  since \(8^{-1}=11\pmod{29}\).

The last cubic is irreducible and primitive over \(\mathbb F_{29}\): a root has multiplicative order \(29^3-1=24388=2^2\cdot7\cdot13\cdot67\). The other cubic is irreducible but non-primitive. Thus \(f\) is the unique primitive cubic factor of this source-derived characteristic polynomial.

There are 3,168 primitive monic cubics over \(\mathbb F_{29}\). A uniformly random monic degree-7 polynomial has about 12.1461% probability of some primitive cubic factor, so uniqueness alone is weak. The discriminating event is that the matrix contains this specific state-selected \(f\): the uniform monic-polynomial baseline for one fixed factor is \(29^{-3}=1/24389\). The cubic is unique among the observed factors by primitivity, but the DH coefficient expression was recognized after the matrix was inspected. The original [fragment-matrix discovery](lp2-p8-fragment7-chapter-state.md#manuscript-wide-finite-charge) explicitly records that chronology, and the [tree-root preregistration](../workplace/lp2-p8-tree-root-eigenvector-pretarget.md) already contains the entire factorization. Thus the fixed-polynomial 29^-3 baseline is conditional on a previously named cubic, not evidence that this cubic was predicted from the state. Even fixing the linear coefficient to 1, the narrow family with signed state residues as quadratic coefficients and signed reciprocals as constants contains 324 distinct cubics, 64 primitive. Under the same uniform monic degree-seven null, the chance of at least one such primitive factor is 64/29^3 − binom(64,2)/29^6 = 0.002620744589, versus 0.000041002091 for one prespecified cubic. Allowing signed state residues or their reciprocals in either slot gives 484 cubics, 84 primitive, and 0.003438315089. These are illustrative partial family charges, not discovery-adjusted or random-matrix probabilities; selection of the matrix, degree, coefficient positions, literal 1, and state roles remains uncharged. [Critic audit and reproducible calculation](../communications/broadcast/20261129T0025Z_critic_p8_cubic_selection_and_gate.md).

## 3. Tree-root eigenvector receiver: fixed test fails

The tree-root pretarget identifies \(\lambda=24\). A normalized right eigenvector is

\[
R=[18,9,9,8,28,0,1],
\]

and the left eigenvector is

\[
L=[18,6,18,12,27,6,1].
\]

The first red rune is GP29 value 14 and is enlarged at the top of the visible tree. Scaling the right eigenvector's first coordinate to 14 gives the primary key

\[
R_{\rm top}=[14,7,7,3,25,0,4].
\]

The pretarget freezes eight keys (right/left, top/bottom anchors, and exact reversals), both additive signs, phase zero, and the 243-rune black body in printed order. All 16 candidates were tested without rotations, phase shifts, or key permutations.

For plaintext calibration, the script tokenizes the repository's solved LP1/LP2 plaintext reference using longest-match GP29 transliteration and the documented aliases. It trains a 29-symbol trigram model with additive smoothing 0.25. Across 2,773 overlapping native 243-token windows, the trigram log-likelihood per token has p05 \(-2.0050\), median \(-1.8786\), and p95 \(-1.6083\). Every fixed eigenvector decode scores between \(-3.5052\) and \(-3.5772\), well below the native p05. The bigram scores likewise all fall below the native p05 \(-2.5779\). The primary \(R_{\rm top}\) signs score \(-3.5379\) and \(-3.5304\).

**Decision:** reject the frozen eigenvector additive/subtractive body receiver. The matrix, characteristic root, and eigenvectors remain genuine source-derived structure, but this specific receiver does not produce plaintext. Do not rescue it with unregistered phase, rotation, alias, or permutation searches.

## 4. Separate finite-field power test: both directions negative

The black body has 243 runes and the reconstructed state has \(e=3,g=5\), so \(243=e^g=3^5\). The primitive cubic \(f\) defines \(\mathbb F_{29^3}^{\times}\), whose order is 24388. Since

\[
243^{-1}\equiv18567\pmod{24388},
\]

the frozen \(X^{243}\) and \(X^{18567}\) operations are exact inverses on nonzero field elements. The 243-rune body groups naturally into 81 triples.

Agent12's [separate preregistered experiment](lp2-p8-primitive-cubic-dh-power-gate.md) already tested both directions on the 243-rune black body. Their native-GP bigram scores are −1.406040 and −1.458299, below every one of 1,401 matched solved-native windows (+0.820268 to +1.178533). Exact field-order, forward replay and planted controls pass. Retire the frozen polynomial-basis triple-power construction; the root and factorization survive as structural observations, and there is no authenticated p8 value-action opcode. Do not repeat or broaden either this or the eigenvector receiver without new source evidence.

## 5. Historical DH provenance boundary

The referenced resources/historical/cicada2013-dh-protocol-worked-example.md explicitly says it is an external archive mirror, not an original transcript and not a PGP-authenticated original. Its p=23, g=5, A=8, B=19, K=2 example supports only the limited observation that modular exponentiation appears in the archived 2013 Cicada protocol vocabulary. It does not authenticate the LP2-specific field, polynomial, or exponent. Those selectors must stand on the LP2 matrix, state, tree, and body length above.

Reproduction: sims/lp2_p8_49word_length_matrix_audit.cjs.
