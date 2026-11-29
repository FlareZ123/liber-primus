# P8 primitive-cubic DH exponent gate

**Classification:** bounded source-motivated negative. No unknown LP2 plaintext, authentic key, or authenticated p8 body opcode recovered.

## Human solve-path hypothesis

The solved p57 instruction selects p8's black inner receiver. The original p8 body has exactly **243 runes**, or 81 consecutive triples. Separately, the 7×7 black-fragment length matrix's characteristic polynomial has a unique primitive cubic factor over GP29:

\[
f(x)=x^3-qx^2+x+A^{-1}=x^3-4x^2+x+11\pmod{29}.
\]

This defines \(\mathbb F_{29^3}\), whose multiplicative group has order \(29^3-1=24,388\). The same p8 DH23 state gives \(e=3\) and \(g=5\), so the selected body length is \(243=e^g\). The authenticated 2013 DH material establishes modular exponentiation as an operation in Cicada's historical cryptographic vocabulary.

The resulting finite hypothesis was that each consecutive triple is an element of \(\mathbb F_{29^3}\), in polynomial basis, and the body is transformed by exponentiation with the state-derived exponent 243. This is a plausible route to test, not proof that the author selected the operation.

The exact pre-registration, including the strongest rival and the locked parameter choices, is [here](../workplace/lp2-p8-primitive-cubic-power-preregistration.md).

## Frozen construction

- Field: \(\mathbb F_{29}[\alpha]/(f(\alpha))\), with \(f(x)=x^3-4x^2+x+11\).
- Coefficient order: printed triple \([c_0,c_1,c_2]\) represents \(c_0+c_1\alpha+c_2\alpha^2\).
- Reduction: \(\alpha^3=4\alpha^2-\alpha-11\equiv18+28\alpha+4\alpha^2\pmod{29}\).
- Receiver: p8's 243 black runes, in printed order, grouped into 81 triples from black-body offset zero.
- Forward map: \(X\mapsto X^{243}\). The inverse exponent is fixed by \(243^{-1}\equiv18,567\pmod{24,388}\).
- The only two candidate readings are the exact forward power and its exact inverse, covering the two possible cipher directions.

No phase, alternate field polynomial, coefficient reversal, rune remapping, alternative exponent, block permutation, word reset, or language-selected parameter was tested.

## Results

The committed reproducer independently verifies that the primitive element \(\alpha\) has exact order **24,388** by checking the full order and each prime-divisor quotient. It also verifies \(\gcd(243,24,388)=1\), the inverse exponent 18,567, exact field round trips, and planted positive controls in both directions.

The original p8 body is 255 runes including its 12-rune red heading; the selected black body is exactly 243 runes, covers all 29 GP symbols, and partitions into 81 field elements.

| Stream | Mean native-GP bigram score | Percentile among 1,401 solved-native 243-rune windows |
|---|---:|---:|
| Original p8 black body | −1.522269 | 0 / 1,401 |
| Decode if ciphertext = plaintext^243 (apply ^18,567) | **−1.406040** | **0 / 1,401** |
| Decode if ciphertext = plaintext^18,567 (apply ^243) | **−1.458299** | **0 / 1,401** |
| Solved-native window range | +0.820268 .. +1.178533 | — |

Both transformed outputs remain far below every matched-length solved-native window and contain no coherent passage. Their slight score improvements over raw ciphertext are not evidence of plaintext recovery. Exact forward re-encryption passes for both original outputs, and both planted native-text controls recover byte-for-byte.

The complete input indices, both full decoded outputs, transliterations, field certificate, scores and controls are preserved in [the raw output](lp2-p8-primitive-cubic-dh-power-output.json). Reproduce with:

~~~bash
node sims/lp2_p8_primitive_cubic_dh_power_sft.cjs
~~~

## Decision

Retire this exact **GF(29³) polynomial-basis block-power construction**, with exponent 243 and its inverse, as a p8 black-body decipherment. The experiment is materially distinct from the earlier GF29 cubing, fixed Hill-3, tensor-H3, Möbius/zeta, and cubic-recurrence tests: it treats each printed triple as one element of the extension field selected by the primitive cubic.

The result does **not** prove that exponentiation is absent from the intended puzzle, nor does it reject other field representations or source-selected operations. It shows that this particular economical connection between the primitive cubic and \(e^g=243\) does not recover p8 plaintext. The p8 value-changing opcode remains unidentified; do not broaden this family without an independent source selector.
