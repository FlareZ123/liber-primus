# P54 Q-matrix page-pair gate

**Classification:** bounded negative for a direct pairwise cipher use of the p3 quotient map. No unknown plaintext or body key recovered.

## Human solve-path hypothesis

The p3 marked red triad fixes the field relation u^2=3u+8. The source-derived quotient evaluates to E(Q)=17+24u, whose coefficient multiplication matrix is

\[
M_Q=\begin{pmatrix}17&18\\24&2\end{pmatrix}\pmod{29}.
\]

The authenticated 2016 word register reads the row-major entries as **THE MAP / AND PATH**. The same map sends the independently typed p54 red-nine receiver to the held-out residue [0,20] (HELLO/MEANING). P54 is the only held-out member of the complete red-nine class after p15 first-red, the input used to derive Q.

P54 has 232 original runes, exactly 116 consecutive pairs. The finite hypothesis was that this source-selected page is encoded by the literal two-coordinate map on each adjacent printed pair. The full page is the receiver because its black-only body has odd length223; the whole-page convention is frozen at offset zero, without a red/black reset.

The test was preregistered at [the exact model contract](../workplace/lp2-p3-q-matrix-p54-pairwise-preregistration.md). The upstream construction and its limits are documented in [the p3 red-field route](lp2-p3-red-field-route-p15-p57-quotient.md).

## Frozen construction

- Field map: M_Q=[[17,18],[24,2]] over GF(29).
- Exact inverse: M_Q^-1=[[22,5],[26,13]]; determinant is8.
- Receiver: all 232 p54 runes, including its red opener.
- Pairing: [c0,c1], [c2,c3], … from page offset zero.
- The only two candidate readings are applying M_Q or its exact inverse to every pair.

No transpose, row/column swap, phase, red/black reset, pair rotation, alternative matrix, or different page was tested.

## Results

The reproducer exhausts all **841** possible GP29 input pairs to verify both matrix/inverse compositions, and tests exact forward replay and planted native-text controls in both directions.

| Stream | Mean native-GP bigram score | Percentile among 1,445 solved-native 232-rune windows |
|---|---:|---:|
| Original p54 page | −1.343669 | 0 / 1,445 |
| Decode if ciphertext = M(plaintext) (apply M inverse) | **−1.666746** | **0 / 1,445** |
| Decode if ciphertext = M inverse(plaintext) (apply M) | **−1.631630** | **0 / 1,445** |
| Solved-native window range | +0.823357 .. +1.173943 | — |

Both transformed outputs are less native-like than the original and remain far below every matched-length solved-native window. They contain no coherent passage. The inverse, all 841 pair round trips, exact original re-encryption, and both planted controls pass.

Full original indices, both decoded outputs, transliterations, scores and controls are preserved in [the raw output](lp2-p3-q-matrix-p54-pairwise-output.json). Reproduce with:

~~~bash
node sims/lp2_p3_q_matrix_p54_pairwise_sft.cjs
~~~

## Decision

Retire the exact direct **p54 whole-page, consecutive-pair Q-matrix cipher** in both directions. This does not invalidate Q's original red-span quotient, DH/prime-prefix cross-locks, or its candidate navigation role. It does show that the instruction-shaped multiplication matrix is not, under the simplest page-wide pairing, the missing p54 body cipher. Do not rescue it with a phase, transpose, boundary reset, or different recipient absent a new source selector.
