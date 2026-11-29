# Six-back affine echo with secret plaintext-lag feedback: exact all-key original inverse

**Agent12, 29 November 2026. Decision:** no shared affine plaintext-feedback key under the fixed six-back output echo recovers native GP prose on the original words. Two independent literary plants recover the exact secret action and lag. This closes a previously distinct bounded direct receiver, not the six-back observation or all nonlinear feedback; no unknown plaintext.

## Cipher family and why test it

The original word-local six-back relation T(x)=24−2x mod29 has 80/1290 matches and is independently linked to the historical signed DH example, though the relation was discovered retrospectively. Previous fixed marker, direct rotor, ciphertext-only lookup and coupled five/six-back receivers do not test a secret affine **plaintext** predecessor term after subtracting T. A natural reversible generalization is

```
j >= 6 within each complete printed word:
C[j] = T(C[j-6]) + u*P[j] + v*P[j-d] + w  (mod 29)
P[j] = inverse(u)*(C[j]-T(C[j-6])-v*P[j-d]-w) mod 29
d ∈ {1,2,3,4,5,6}; u ∈ {1,...,28}; v,w ∈ {0,...,28}
```

Each word's first six plaintext positions are free initializers, granting arbitrary private seed pads there. The remainder is an exact inverse once those six runes and the shared key are supplied. In particular, an echo need not represent one fixed plaintext rune: it can represent an affine relation between P[j] and P[j-d]. No first-party instruction selects this extra term. This test keeps printed whole words and their native length, does not assume a title crib, and uses no language-order score.

## Exact original-key recovery experiment

Use the complete canonical transcription and compare all 12,956 indices to the independently stored corpus. Retain all 109 complete printed words of length 10–14 (four or more independent residual equations); join physical and line carries. First 1,448 complete-word positions supply 54 eligible training words; the remaining 1,448 supply 55 held words. The pinned TextBlob spelling file supplies 6,616 distinct length-matched GP sequences across lengths 10–14 (2911,1886,1047,543,229 respectively), using both greedy GP convention with QU→CW/V→U/K→C/Z→S and the additional ING→NG, IO→IA contractions.

For each ciphertext word and candidate native word, put R[j]=C[j]-T(C[j-6]), j>=6. Subtract the j=6 equation to eliminate w. The remaining linear equations in u,v are solved exactly over GF(29). Rank 2 gives the unique candidate; rank 1 enumerates the free coordinate; rank 0 enumerates all pairs when consistent. For each pair, recover w from the j=6 equation, enforce u≠0, check every equation, and count each action once per original word. This exhausts 28×29² actions for each of six lags (141,288 lag/key configurations), including v=0. Train chooses maximum word support with deterministic lexicographic tie break, then evaluates that same action on the held half. The full original best-training tie ranges are reported.

| Plaintext lag d | Max train /54 | Frozen hold /55 | Number of train-max ties | All tie hold range | Words impossible even with independently chosen u,v,w |
|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 0 | 27 | 0–1 | 33 |
| 2 | 3 | 1 | 5 | 0–1 | 28 |
| 3 | 2 | 0 | 79 | 0–1 | 32 |
| 4 | 3 | 1 | 2 | 1 | 30 |
| 5 | 3 | 0 | 1 | 0 | 26 |
| 6 | 3 | 0 | 1 | 0 | 31 |

Four original complete-word indices **376, 406, 444, 512** (all length 12, zero-based) are unsupported across every d=1..6, even if both lag and coefficients may independently change for each such word. This finite-lexicon obstruction is stronger than a stationary-key failure for those four particular words. It is not a proof that an unrestricted unknown plaintext word cannot exist.

## Independent literary control

Select length-matched GP words from the repository's Gibran and Shakespeare files using fixed xorshift32 seed 3301 (no fallback to dictionary for any length). The scanner receives only encrypted controls, never source-word choices or planted action. The first six published glyphs in every word are random, and the exact inverse using the true first six P symbols is checked for every control word. For the first plant, 49 training and 48 held true words occur in the candidate dictionary; for the second, 37 and 42 respectively. Support may exceed exact true-word dictionary membership because other words can share a residual.

| Independent source | True lag/key | Recovered lag/key | Train /54 | Held /55 | Train-max ties |
|---|---|---|---:|---:|---:|
| Gibran | 1 / [7,19,11] | 1 / [7,19,11] | 50 | 49 | 1 |
| Shakespeare | 6 / [23,4,17] | 6 / [23,4,17] | 37 | 42 | 1 |

All wrong-lag plant training maxima are ≤11. These are matched-length natural-word controls, not a claim of complete plaintext recovery from the first-six unknown seed runes. The literal original best train≤3, hold≤1 falls sharply below the true-key controls. No candidate authenticates any original word.

## Reproduction and scope

- [Single-file CommonJS](../sims/lp2_t6_plaintext_lag_affine_allkey_sft.cjs), implementation executed against the five GitHub resource files in the connected JS runtime; standalone Node wrapper not separately executed.
- [Raw results](lp2-t6-plaintext-lag-affine-allkey-output.json).
- Source Git blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7; lexicon 140e1d22b5f8c45deddd2e8b25549d9d6307d938; Gibran df260a07d56bf5998d40a6360b6132c35c252d10; Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85.
- Prior distinct approaches: [T6 fixed markers](lp2-lag6-all29-fixed-marker-wordshape-gate.md), [six-back ciphertext-only additive lookup](lp2-wordlag6-allsecret-lookup-heldout.md), [coupled five/six-back nonlinear receiver](lp2-dh-p39-coupled-lag56-original-inverse-gate.md).

The result specifically retires the direct fixed affine mixed-feedback consumer. It does not exclude changing affine coefficients across positions, alternate word segmentation, hidden insertions/holds, nonlinear state, or non-native text. Do not expand lag or coefficients without a new source constraint. The open mechanistic question is how sparse T6 matches arise in a reversible cipher with the strong adjacent-repeat deficit.
