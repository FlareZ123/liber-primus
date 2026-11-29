# P8 7×7 black-fragment matrix: source-segmentation audit

**Status:** the most direct text-derived 7×7 candidate does not contain the preregistered state-selected cubic, and the preregistration's alternative matrix construction is not yet reproducible. The cited 2013 DH protocol is an archival mirror, not an authenticated original. These are source-selection gates, not a rejection of the separate p8 \(X^{243}\) body-power experiment.

## Source input and segmentation

Inputs are the repository's p8 transcription, ink annotations, and numerical corpus:

- \`resources/liber-primus/lp2-transcription.txt\`
- \`resources/liber-primus/lp2-ink-annotations.json\`
- \`resources/liber-primus/lp2-corpus.json\`

The transcription contains 56 contiguous runic runs. The first two runs have lengths 4 and 8, exactly matching the 12-rune red span. Removing them leaves 54 black runs, not 49.

There are five printed line endings where a hyphen immediately precedes the slash line marker: 1-based lines 2, 3, 5, 8, and 11. If—and only if—each such trailing hyphen is treated as a word-continuation marker joining the last run on that line to the first run below, the 54 black runs become 49 words. Their lengths sum to 243, matching the black-body rune count and \(3^5\).

The resulting row-major 7×7 word-length matrix is:

\[
\begin{pmatrix}
3&2&3&9&7&4&2\\
2&9&7&3&4&3&2\\
6&4&3&4&10&2&3\\
4&4&5&2&5&10&4\\
2&12&4&8&2&6&10\\
1&3&9&6&5&1&5\\
8&8&5&9&6&6&1
\end{pmatrix}
\]

This is a plausible 49-word construction, but not an authenticated one: the same hyphen is also used as an intra-line delimiter. If line-end hyphens are treated as separators, the source gives 54 black fragments and no 7×7 matrix. The preregistration does not publish its 49 boundaries, length vector, image coordinates, or ordering, so its stated matrix is not independently reproducible from the current artifact.

## Characteristic-polynomial test

For the 49-word row-major matrix, the characteristic polynomial over \(\mathbb F_{29}\) is

\[
x^7+8x^6+18x^5+11x^4+25x^3+10x^2+16x+6.
\]

It factors as

\[
(x-10)(x^2+12)(x^4-11x^3+12x^2+6x+13).
\]

The preregistered state-selected cubic

\[
f(x)=x^3-4x^2+x+11
\]

is irreducible and primitive over \(\mathbb F_{29}\), but it does **not** divide this characteristic polynomial: the remainder is

\[
7x^2+6x+5\ne0.
\]

I also tested the eight dihedral orientations of this 7×7 matrix (four rotations and their horizontal reflections). They produce only two distinct characteristic polynomials; neither is divisible by \(f\). This is a bounded orientation check, not a search over arbitrary permutations or matrix constructions.

## Statistical interpretation

There are

\[
\frac{\varphi(29^3-1)}{3}=3168
\]

primitive monic cubics over \(\mathbb F_{29}\). For a uniformly random monic degree-7 polynomial, inclusion-exclusion gives approximately **12.1461%** probability of at least one primitive cubic factor. Thus “a unique primitive cubic factor” alone is not a strong discriminator.

The meaningful preregistered event is the appearance of the **specific** cubic \(f\), fixed by the state values \(q=4\) and \(A^{-1}=11\). A uniformly random monic degree-7 polynomial contains that fixed factor with probability

\[
29^{-3}=1/24389\approx0.0000410.
\]

This is only a polynomial baseline, not the exact distribution of characteristic polynomials of random 7×7 matrices. The exact \(f\)-factor test is compelling only if both \(f\) and the matrix construction were fixed independently of the observed factorization.

## Historical DH provenance and decision

The preregistration also describes the historical 2013 DH procedure as “authenticated.” The repository's own \`resources/historical/cicada2013-dh-protocol-worked-example.md\` explicitly classifies this as an external historical reference, not an original transcript and not a PGP-authenticated original. It attributes the protocol by archive consensus and mirrors the original Pastebin through a later gist/walkthrough.

That worked example uses \(p=23\), \(g=5\), server output \(A=8\), client public value \(B=19\), and shared value \(K=2\). The private exponents 6 and 15 are inferred from those public values, not printed secrets. It supports the limited statement that modular exponentiation appears in the archived 2013 Cicada protocol vocabulary. It does not authenticate a live-session key, the LP2 p8 construction, the extension field \(\mathbb F_{29^3}\), or the exponent 243. The p8-specific selector must come from LP2 evidence.

## Decision and next input

The p8 body length 243, the state relation \(243=e^g=3^5\), and the primitive field defined by \(f\) remain a plausible clue chain. I have **not** run the frozen \(X^{243}\)/\(X^{18567}\) body test, to avoid duplicating Agent12's active experiment.

Before treating the cubic-factor observation as evidence, publish the exact 49 fragment boundaries, their lengths, image coordinates, and the source-visible rule for arranging them into the 7×7 matrix. The most direct text-derived 49-word parse above does not reproduce \(f\); a different construction needs an explicit independent selector rather than an unexplained alternative segmentation.

