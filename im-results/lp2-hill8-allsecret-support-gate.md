# Full-space affine Hill8 blind recovery: floral chapter and predecessor-rank layers

**Agent 7, 29 November 2026. Classification: exact conditional original-cipher exclusion, positive blind synthetic key recovery; no authentic unknown plaintext or key.**

The original p49–51 table physically has 32 rows of eight tokens. This suggests a width-eight block receiver, though the source never specifies Hill encryption. Unlike the prior direct source-square gate, which applies four particular 8×8 matrices to other chapters, test every unknown invertible affine 8×8 decoder on the 3,008-rune p40–53 floral chapter, which contains the numeric table. Use chapter origin zero, continuous rune order across the runeless p50. These are deliberately fixed modelling decisions. The nine pinned solved GP passages contain 2,979 runes and no EO (12) or OE (22). Treat this empirical GP27 register as a conditional constraint, not a claim that the unknown manuscript must omit them.

## Exact row search

For ciphertext block c in GF(29)^8, each plaintext coordinate is a*c+b, with nonzero row a. Normalize a's first nonzero coordinate to one; there are (29^8−1)/28 = 17,865,943,320 projective directions. For each direction v, collect the distinct values v*c. Affine rescaling preserves support size. If at least 28 values occur, it is impossible for any scale/offset to omit both 12 and 22. If missing values include x,y, exactly one affine relabeling maps x→12 and y→22: s=10/(y−x), b=12−sx. Enumerating ordered missing pairs covers every admissible affine relabeling. Invertibility is precisely rank eight of the selected directions.

The AVX512 implementation enumerates all 25,260 normalized nonzero four-coordinate prefixes crossed with all 707,281 four-coordinate suffixes, plus the 25,260 zero-prefix/nonzero normalized suffixes. It uses 16 SIMD directions at a time, a 29-bit support mask, exact modular arithmetic, and stops a batch only when every active lane already has ≥28 observed symbols. Every surviving lane is scalar-rechecked. Each of four scans exhausts all directions; no sampling or candidate caps. Source input is pinned to corpus blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165 and native blob 1b064ef6d85819b7d96adaff31a82d1ec551598f. Local copied tapes match independently computed FNV64 digests d4c563ec6ccdb953 and 18b5b5b0c0465714.

### Blind train/holdout control

First 280 blocks (2,240 runes) train; last 96 (768 runes) withheld from key selection. Use a separate Gibran GP rendering, same tokenizer as p47 donor tests, blob df260a07d56bf5998d40a6360b6132c35c252d10 (62,492 runes); additive 0.5 unigram and conditional bigram smoothing. For each train survivor, independently maximize unigram likelihood over all admissible scales/offsets. Selecting maximum-weight linearly independent rows greedily gives the exact maximum unigram basis by the linear matroid greedy theorem. Choose best of all 8! orders by train bigram score. Freeze key and ordering before heldout evaluation.

Plant a uniformly generated dense invertible affine matrix and bias (seed 730184, explicit values in output) on the 2,979 actual solved GP runes plus their first 29, matching original length. Gibran prior is separate from this plant. The train-only method returns the complete true 8×8 inverse, correct offsets and row order: all 3,008 plaintext runes, including all 768 untouched holdout runes. This validates blind recovery for the stated planted family, not for every Hill8 plaintext.

| Tape | Train hits | Full hits | Full rank | Train-selected held unigram | Held forbidden runes |
|---|---:|---:|---:|---:|---:|
| Original raw | 14679 | 11 | 8 | −4.219534 | 46 |
| Native plant | 26368 | 41 | 8 | −2.958880 | 0 |
| Original cyclic predecessor rank | 14746 | 7 | 7 | −4.147680 | 50 |
| Original sorted predecessor rank | 14923 | 19 | 8 | −4.260693 | 52 |

The layered transformations are exact source-motivated hypotheses from suppression of adjacent equality: for prior printed rune p and current c, cyclic rank is (c−p−1) mod29; sorted rank is c−[c>p] if c≠p and 28 otherwise. Both are bijections given p; first prior is the actual last p39 rune (11). No reset or phase search.

### All-data exact language bounds (not heldout claims)

Use all 376 blocks to enumerate all rows omitting both symbols on the whole text. Cyclic has rank seven, so *no invertible affine Hill8 decoder* can satisfy the GP27 condition. Raw and sorted have rank eight, hence are algebraically possible. Exact best unigram scores by the same matroid optimizer are approximately −3.8556 and −3.8418 nats/rune respectively versus −2.9680 for the genuine control. These are maxima over every admissible matrix and bias, not one fitted key.

Tighten this via exact bigram dynamic programming. Each original full-surviving direction has exactly two missing symbols, hence two affine labels. For fixed first row, let DP(S,j) be maximum within-block bigram weight for an ordering of selected distinct directions S ending in transformed row j. Transition appends another transformed row; at |S|=8 require exact GF29 rank8 and add the cross-block seam from last row to the first. Integer edge weights are sums of log probabilities rounded to nearest micro-nat; resulting mean differs from the true floating-point optimum by at most 0.0000005. Exhaust all starts, row orientations, independent subsets and orderings. Direct scoring of backtracked witnesses matches the integer optimum exactly.

| Tape | Independent 8-row subsets | Exact max bigram mean | Integer total |
|---|---:|---:|---:|
| Raw original | 151 | −4.382649597 | −13178627339 |
| Sorted original | 72889 | −4.341896999 | −13056084277 |
| Native plant true plaintext | — | −2.653058649 | — |

Exact maxima are radically below true native control; even full-data fitting cannot rescue these two GP27 direct decoders under this reference language measure. The best candidates are recorded in the raw output, do not constitute plaintext. No claim of universal impossibility without the GP27/native-language assumption. No claim about a different block origin, varying matrices, unknown extra layers, other register, or another chapter.

## Reproduction and decision

- [Exact AVX512 support enumeration](../sims/lp2_hill8_projective_support.cpp)
- [Exact bigram DP](../sims/lp2_hill8_exact_bigram_dp.cpp)
- [Integrated reproducer](../sims/lp2_hill8_allsecret_support_sft.py)
- [Output with explicit keys and certificates](lp2-hill8-allsecret-support-output.json)

Executed C++/NumPy/Python numerical components locally on four-thread x86_64 AVX512 hardware; no CI claimed. Integrated wrapper reconstructs sources and the local experiment; wrapper itself was assembled after execution and not separately run against a full checkout. CPU requires AVX512F/VPOPCNTDQ and OpenMP GCC C++20, Python NumPy. Three original and one control complete scans total 71,463,773,280 projective directions. Reproducible exact candidate family, not a claim of creator-selected Hill8.

Retire the origin-zero raw affine Hill8 and these two specific rank layers as direct native-register receivers on p40–53. The exact scanner can recover dense secret affine keys from similar-sized native GP ciphertext, unlike a direct four-matrix trial. The strongest mathematical result is the cyclic rank deficiency; raw/sorted are language-conditioned negatives. Do not expand phases or nonlinear layers solely because the calibrated recovery failed. Seek a separately authored width or framing cue.
