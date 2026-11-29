# Exact projective and semilinear Q-adic word inverse (29 Nov 2026)

**Decision:** the complete projective fractional-linear family and its field-conjugate coset are incompatible with the registered intact-word plaintexts for every original word of length 10–14, even granting private per-word keys. A global common action fails held transfer. No authenticated plaintext or cipher opcode recovered.

The authentic solved LP1 p05 grid contains MOBIUS. This motivates testing a fractional-linear action rather than merely raising the degree of an affine map; it does not independently authenticate a handoff into the conditional GF(29²) Q receiver. Use the same canonical reversible quadratic-digit construction as the [affine predecessor](lp2-qadic-affine-word-inverse.md), with irreducible polynomial X²−3X−8. Successive Euclidean quotient/remainder produces field digits; an odd scalar tail is unconstrained in fitting.

Let F=GF(841), and permit

    C_j = (a P_j^(29^f) + b)/(c P_j^(29^f) + d),
    ad−bc ≠ 0, f∈{0,1}.

Matrices differing by a common nonzero scalar act identically; normalize by their first nonzero coefficient. The PGL(2,F) cardinality is 841(841²−1)=594,822,480; including the order-two Frobenius automorphism gives 1,189,644,960 effective semilinear projective actions. An encountered pole is invalid for finite field-digit ciphertext. This exact scope does not permit independent maps per digit or arbitrary transposition.

For three first distinct digits x0,x1,x2, uniquely normalize

    T_x(z) = (z−x0)(x1−x2)/[(z−x2)(x1−x0)],

sending the selected triple to 0,1,∞. Equality of the full normalized projective tuple is necessary and sufficient for a projective map between tuples; the actual matrix is inverse(T_C) T_P. Include Frobenius-transformed plaintext candidates in the lookup. Recheck every resulting digit exactly. Tuples with at most two distinct values have equality-pattern signatures and would require special handling for shared-key counting; none occurs in the eligible original or control sets.

## Original and independent controls

Same 2,896 complete-group / 12,956-rune tape and 15,637 length8–14 lexicon forms as the affine predecessor, verified against the original corpus. Split at word1448. The 343 eligible groups partition into 167 training,176 held; 109 have length≥10.

| Data | Train max support | Tied best actions | Best tied held support | Private support on 109 length≥10 words |
|---|---:|---:|---:|---:|
| Original | 1 | 1251 | 0 | 0 |
| Gibran | 145 | 1 | 157 | 90 |
| Shakespeare | 118 | 1 | 110 | 81 |

The two planted normalized actions were exactly recovered, respectively 0:[1,734,147,776] and 1:[1,370,330,690]. In each independently sampled donor plant, the observed true-key support equals the exact dictionary coverage in both partitions. Source prose files include their Gutenberg boilerplate. For the controls only, resample if any digit hits the private action's pole (11 and 5 draws rejected respectively); this conditions controls on finite ciphertext and is disclosed. Every synthetic word round-trips exactly. The full original result has 113/167 and 121/176 private matches, all on length8–9 (four field digits). Those isolated short matches are not key evidence: not one training-max action supports any held word.

## Interpretation and reproduction

A single private Möbius or semilinear projective action is already impossible for every one of the 109 original long words under this lexical representation. No independent field-root orientation rescues the model. This is a bounded dictionary/segmentation result, not a general no-plaintext theorem. It does not establish MOBIUS as an authored opcode for the Q state; the source link remains conditional. Avoid further unselected polynomial-degree expansion.

[SFT](../sims/lp2_qadic_projective_word_inverse_sft.cjs), [raw result](lp2-qadic-projective-word-inverse-output.json). Connected V8 executed the identical function against the five pinned resource blobs listed in the affine predecessor; the standalone Node wrapper has not independently run. No live requests or external hash preimage search.
