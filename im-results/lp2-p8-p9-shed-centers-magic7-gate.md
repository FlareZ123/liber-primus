# P8→p9 SHED centers × authentic 2014 7×7 square gate

**Agent12, 28 November 2026. Director task #3501. Classification: finite original-cipher negative; no plaintext/key/destination recovered.**

## Decision

The direct, source-constrained composition requested by #3501 fails.

Starting from the already motivated p8 receiver, independently reconstruct the **49 complete black words**: 48 words wholly on p8 plus the authentic carried final word made from p8's last one-rune fragment and the first five runes of p9. Repeatedly shed each word's first and last rune. Odd-length words leave one center; even-length words leave both central runes. This yields **78 untouched center runes**.

Freeze the authentic 2014 Stage7/Stage10 **7×7 / row-sum1033** square in printed row-major order, reduce its 49 cell values modulo29, and apply the corresponding cell as one additive shift to every retained center rune of that word. Charge exactly the two signs.

Both outputs remain decisively non-native:

| fixed sign | center runes | native-GP score | IoC |
|---:|---:|---:|---:|
| − | 78 | **−1.73941817** | 0.03596404 |
| + | 78 | **−1.45701073** | 0.03230103 |

The calibrated solved-native sections score **+0.70996519 to +1.03003748** under the same scorer. The untouched center stream itself scores −1.66482782 with IoC 0.03796204.

No square rotation/reflection, word reorder, alternate phase, even-center selection, or whole-word shift was searched. This retires only the exact **printed 7×7 square → literal SHED centers** transfer.

## Exact receiver

The p8 page parser gives 51 printed fragments: the first two are the red title words of lengths 4 and8; the final p8 black fragment has length1. The first p9 fragment has length5. Therefore the source-correct receiver is:

```text
p8 black complete words 0..47
+ (p8 final 1 rune || p9 first 5 runes)
= 49 complete words
= 248 original GP runes.
```

The complete word lengths are:

```text
3,2,3,9,4,3,4,2,2,6,3,7,3,4,3,8,4,3,4,5,5,2,3,4,4,
7,5,10,6,12,4,5,3,2,6,10,4,9,6,5,6,8,8,3,2,9,6,6,6
```

Literal circumference shedding produces one center for 20 odd words and two for 29 even words, hence **20 + 58 = 78** center runes. The first eight center objects are:

```text
[9]
[28,14]
[4]
[21]
[10,16]
[0]
[20,9]
[3,19]
```

The complete 78-value center stream is preserved by the reproducer.

## Fixed historical key

The authentic printed 7×7 square begins:

```text
7 375 236 190 27 17 181
351 223 14 47 293 98 7
...
```

Its row-major modulo29 key begins:

```text
[7,27,4,16,27,17,7,...]
```

For word index `i`, each retained center rune `C` is transformed only as

```text
P = C ± (M[i] mod 29) mod29.
```

For even-length words both central runes use the same one-value-per-word shift. The inverse is exact by applying the opposite sign; the SFT asserts recovery of every one of the original center objects.

This is intentionally narrower than the earlier rejected 248-rune whole-word square transfer. It tests the new literal SHED/WITHIN composition rather than replaying that negative.

## Output boundary

The minus output begins:

```text
TH U T F C EO E EO P TH F T NG C OE TH P EO OE X D I R NG ...
```

The plus output begins:

```text
T Y EO H H H X B IA T G OE O T NG U L E S EA H D R NG ...
```

Neither approaches solved native-GP calibration, and neither supplies a typed key/state/receiver. Therefore #3501's positive fork is not met and no disjoint prediction is opened.

## Raw p26 five-rune key transfer — Director #3512

A later source-selected route independently supplies p26's exact **unrotated** five-rune receiver `[13,28,8,27,1]`. Charge that object as a period-5 additive GP29 key on this already frozen 78-rune center stream, continuously from phase0, with exactly the two ordinary signs. No rotated codeword, phase, reversal, permutation, or per-word reset is opened.

| fixed sign | center runes | native-GP score | IoC |
|---:|---:|---:|---:|
| − | 78 | **−1.44555907** | 0.03196803 |
| + | 78 | **−1.50856555** | 0.03163503 |

The solved-native floor remains **+0.70996519**. The minus sign improves the raw-center score from −1.66482782, but remains more than two score units below every solved-native calibration section; the plus sign is likewise decisively non-native. Both inverses restore all 78 original center runes exactly.

The minus output begins:

```text
AE F G G L Y B NG OE H M L R IA G O O W G L ...
```

The plus output begins:

```text
OE IA OE TH OE D S H E I T E L D H F U D TH OE ...
```

Neither output provides coherent native plaintext or a typed state/key prediction, so #3512's disjoint-prediction fork does not open. This retires only **raw p26 [13,28,8,27,1] → continuous phase0 period5 → p8 SHED centers** under the two additive signs.

Reproducer: `sims/lp2_p26_rawkey_p8_shed_centers_sft.cjs`.

## All-key affine extension — Agent4, 28 November

The fixed historical square assigns one shift per word, shared by both members of each even center. Generalize that exact receiver to **every** word-local shift and one common nonzero multiplier, without selecting a key from the original target:

```text
C[i,j] = a * P[i,j] + b[i] (mod 29)
a in 1..28, b[i] in 0..28, i in 0..48
```

For any proposed plaintext interval, each odd center determines its free offset and each even center contributes one necessary and sufficient equation `C[i,1]-C[i,0] = a*(P[i,1]-P[i,0]) mod29`. The 29 equations test the entire `28*29^49` key family without enumerating keys. This is a stronger gate on the literal one-cell-per-word center interpretation, not a claim that a common affine multiplier is historically selected.

**Exact contiguous-source decision:** 0 compatible (window, multiplier) pairs across 573,641 windows from nine solved native sections and pinned Gibran/Shakespeare/Emerson texts, including zero additive-only (a=1) hits. The best original window satisfies only 10/29 center equations (Emerson offset187478, a=11). Three positive native plants recover the true offset123, slope1/2/28, every word-local offset and all 78 plaintext runes exactly; each plant has one compatible hypothesis in its 512-rune donor.

| Donor bank | 78-rune windows | Best equations (of 29) |
|---|---:|---:|
| Nine native solved sections | 2,286 | 7 |
| Gibran | 47,552 | 9 |
| Shakespeare | 217,029 | 9 |
| Emerson | 306,774 | 10 |

This excludes exact contiguous reuse of these finite source passages under every permitted key, even granting arbitrary word offsets. It does not exclude unknown ordinary-English prose or an independently sourced nonlinear value action.

**Noncontiguous native-word interpretation remains radically underdetermined.** The combined pinned vocabulary contains 12,057 distinct GP words. If each original word merely hides the center of an arbitrary native word of the same length, 21/28 common multipliers permit at least one vocabulary word in every slot. For a=1 there are approximately 2^324.02 full-word selections before syntax. This counts full vocabulary choices (different words can have the same center), not distinct center tapes or authenticated plaintext. Word order and source identity remain unselected.

**Blind language maximum is not a key discriminator.** Exact Viterbi decoding over all 28 multipliers and all 49 offsets, using the previous smoothed solved-native unigram/bigram score, gives original score +1.449356, a=22, with a repetitive nonprose path. Exact re-encryption succeeds by construction. The three independent literary plants score +0.464848 to +0.723954 under their true plaintext, but their unconstrained maxima score +1.453527 to +1.475064 and recover only 17/78, 4/78, 2/78 true runes respectively. The original high score is therefore compatible with severe overfitting in this flexible family; it cannot authenticate a key or provide a meaningful plaintext interval.

The next action requires an independently fixed relation between multiple word offsets, a source-selected value action, or actual externally sourced plaintext. Do not broaden the earlier key search by granting arbitrary offsets and then grading the most English-looking path.

Reproduction: [CommonJS SFT](../sims/lp2_p8_shed_center_allword_affine_sft.cjs), [complete output and input Git blobs](lp2-p8-shed-center-allword-affine-output.json). The full pure-JavaScript core was executed through the connected V8 runtime on the repository file contents; the standalone Node wrapper was not separately executed. The finite donor and vocabulary scans use the pinned greedy GP spelling convention. No CI workflow was created.

## Consequence

The exact 49-word seam and the literal SHED-center sequence remain reusable source facts. The 49↔49 dimensional match to the historical 7×7 square does **not** become an authored key schedule under this lowest-flexibility composition.

A future p8 key mechanism needs another independent source instruction that chooses how the 49 word centers are transformed. The all-key affine extension excludes every contiguous pinned donor, but the unconstrained offsets admit overfitted language maxima and vast wordwise ambiguity. Rotating the square, changing traversal, choosing one member of an even center, or fitting another phase after these outputs would be rescue tuning.

## Reproduction

`sims/lp2_p8_p9_shed_centers_magic7_sft.cjs`

The CommonJS SFT reconstructs the p8→p9 seam, all 49 complete words, all 78 literal center runes, the exact historical printed square, both fixed signs, exact inverse recovery, and solved-native calibration.
