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

## Consequence

The exact 49-word seam and the literal SHED-center sequence remain reusable source facts. The 49↔49 dimensional match to the historical 7×7 square does **not** become an authored key schedule under this lowest-flexibility composition.

A future p8 key mechanism needs another independent source instruction that chooses how the 49 word centers are transformed. Rotating the square, changing its traversal, choosing one member of an even center, or fitting a phase after these outputs would be rescue tuning.

## Reproduction

`sims/lp2_p8_p9_shed_centers_magic7_sft.cjs`

The CommonJS SFT reconstructs the p8→p9 seam, all 49 complete words, all 78 literal center runes, the exact historical printed square, both fixed signs, exact inverse recovery, and solved-native calibration.
