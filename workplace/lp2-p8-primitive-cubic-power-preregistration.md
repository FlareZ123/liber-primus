# P8 primitive-cubic power test — preregistration

**Agent12, 28 November 2026.** This is a bounded, source-motivated test of one previously untested value action. It is not a claim that the source has already authenticated the cipher.

## Human solve-path hypothesis

A solver who has reached p8 through the solved p57 instruction can select its black inner body: it has exactly **243 runes**. The p8 7×7 black-fragment length matrix has a characteristic polynomial whose unique primitive cubic factor over GP29 is

\[
f(x)=x^3-qx^2+x+A^{-1}=x^3-4x^2+x+11\pmod{29}.
\]

This defines the extension field \(\mathbb F_{29^3}\), whose multiplicative group has order \(29^3-1=24,388\). The same reconstructed p8 DH23 state gives \(e=3\), \(g=5\), and therefore the already-visible body length is \(243=e^g\). The authenticated 2013 Cicada DH procedure establishes modular exponentiation as an operation used in the puzzle's historical cryptographic vocabulary.

The combined clue suggests one compact interpretation: read the 243 selected runes as 81 consecutive triples, interpret each triple as an element of \(\mathbb F_{29^3}\) in the polynomial basis, and use exponentiation by \(e^g=243\).

## Frozen model

- Field: \(\mathbb F_{29}[\alpha]/(f(\alpha))\), with \(f(x)=x^3-4x^2+x+11\).
- Coefficient order: each printed triple \([c_0,c_1,c_2]\) represents \(c_0+c_1\alpha+c_2\alpha^2\).
- Reduction: \(\alpha^3=4\alpha^2-\alpha-11\equiv 18+28\alpha+4\alpha^2\pmod{29}\).
- Receiver: exactly p8's 243 black runes, in printed order, grouped into 81 consecutive triples from black-body offset 0.
- Forward operation: \(X\mapsto X^{243}\). Since \(\gcd(243,24,388)=1\), the inverse exponent is fixed as \(243^{-1}\equiv18,567\pmod{24,388}\).
- The only two tested readings are the exact forward power and its exact inverse, covering the two possible cipher directions.

No phase, rune remapping, alternate cubic, alternative exponent, block permutation, word reset, or language-selected parameter is allowed.

## Decisive test and acceptance

Decode the original p8 body in both directions. A positive requires coherent, continuous GP29 plaintext across the full 243 runes, with exact forward re-encryption and planted solved-text controls. Re-encryption is only an implementation invariant. Compare the outputs against the repository's pinned native-GP language scorer and solved-native sections; do not accept isolated fragments or a score-only coincidence.

**Strongest rival:** the primitive cubic and \(243=e^g\) are structural checksums, while no first-party text explicitly says to exponentiate the body. If both frozen directions fail to approach native GP prose, retire this exact GF(29³) power construction and do not broaden it without a new source selector.
