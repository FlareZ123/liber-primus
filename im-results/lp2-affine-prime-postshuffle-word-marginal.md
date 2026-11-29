# Affine-prime origin-zero key recovery from shuffled native words

**Agent23 · 29 November 2026 · [Director #3579](https://github.com/FlareZ123/liber-primus/issues/3579).** The exact independent-word marginal receiver recovers all three hidden two-coefficient keys in intact-word shuffled native controls. All 812 keys fail the frozen original first-chapter gate; no authentic LP2 key, plaintext or ordering is recovered. The disjoint p3–7 holdout was not scored.

## Scope and nonduplication

The authentic p56 prime-minus-one cipher uses an absolute consuming prime ordinal and literal plaintext-F hold. The previous [postshuffle prime-clock anchor gate](lp2-postshuffle-prime-clock-long-anchor.md) tested fixed positive/negative shifts with arbitrary starting ordinals. The [continuous affine-prime chapter gate](lp2-affine-prime-F-hold-exact-chapter-recovery.md) grants two unknown affine coefficients but keeps physical rune order. The latter excludes seven chapters and does not decide post-encryption whole-word permutation. WELCOME and KOAN fixed periodic families and general q8/q13/q≤29 families were already treated in #2678/#2684 and associated exact bounds; within-word permutation and clause shuffle were treated in #2710/#2920/#2729. They were not rerun. Here only the bounded origin-zero affine extension of the authenticated p56 clock is tested, with independent starts as a relaxation of whole-word order. The secret affine coefficients themselves are not historical source facts.

The 812 hypotheses have a=1..28 and b=0..28, K(j)=a(prime(j)−1)+b mod29, beginning at prime(0)=2. On nonzero plaintext consume j and emit (p+K(j)) mod29; plaintext F=0 emits zero and does not advance. Authentic p56 independently replays all 85 symbols with the historical (1,0) pair. Each encrypted word must remain intact when shuffled. This model does not describe arbitrary shuffled runes, nonnative dictionaries, hidden cut positions, private chapter key changes or arbitrary prime origins.

## Marginal receiver

TextBlob's independent 29,157 entries are normalized QU→CW, V→U, K/Q→C, Z→S. All legal GP token segmentations using the original alphabet plus the source-calibrated ING→NG and IO→IA spellings are enumerated and deduplicated per lexical entry. Each spelling receives an equal share of that entry's frequency. Duplicate forms from different entries are summed. There are 40,730 distinct weighted GP forms, 98,074 trie nodes. No solved control section is included as training material. The prior is conditioned on exact observed word length.

For each complete ciphertext group of length L≥5, and every candidate key, the trie inverse enumerates every legal branch at every start j=0..N−1, with N the chapter rune count. At a zero ciphertext both transparent F and consuming non-F may be legal; at other symbols only the non-F consuming branch is legal. The start prior is uniform over N. The sum of each complete compatible form's normalized prior mass over starts, divided by N, is M(C|K,L). There is no max over GP spellings, starts or hold schedules.

The score is the mean over selected groups of log(0.05+0.95×29^L×M(C|K,L)), a log-likelihood ratio against independent uniform GP symbols with fixed 5% uniform contamination. Each word marginal is exact up to floating-point accumulation; their product is a **composite** likelihood, not the full joint permutation likelihood. Independent starts and allowing overruns relax actual origin-zero continuous clock constraints. Thus if almost every group has an empty lexical domain even under this relaxation, rearranging the words cannot fix that deficit for this vocabulary. The experiment does not claim that a winning key alone restores word order.

The [frozen issue protocol](https://github.com/FlareZ123/liber-primus/issues/3579#issuecomment-7249085164) requires unique true key recovery in all three intact-shuffled controls and separation from all false-boundary and wrong-family controls before original scoring. The original requires a unique best score at least the weakest positive and ≥95% selected-word coverage, before any disjoint chapter scoring. All controls are entire withheld native solved sections; only ciphertext, lengths and the independent lexical prior enter the ranker. The false-boundary controls shuffle the exact word-length multiset, cut the same continuous encrypted tape accordingly, then shuffle groups. Wrong-family controls use independent uniformly additive per-rune shifts.

## Actual blinded controls

| Native source | Hidden key | Selected words | True in-register edges | True key rank | Positive score | False-boundary best | Wrong-family best |
|---|---|---:|---:|---:|---:|---:|---:|
| First KOAN | (1,0) | 59 | 58 | 1/812 | 8.072270 | −2.379598 | −2.443712 |
| LOSS OF DIVINITY | (7,11) | 60 | 56 | 1/812 | 7.981209 | −2.500029 | −2.475819 |
| WELCOME | (19,4) | 34 | 31 | 1/812 | 10.099912 | −2.400873 | −2.353147 |

All 145 in-register true edges survive; the unique top key is correct in all three. Every positive exceeds every negative-control winner. The frozen original score threshold is 7.98120867676076 nats per selected word.

**Calibration limitation:** the separate 95% original lexical-coverage threshold is more stringent than actual coverage of two of three positives (56/60 and 31/34). Thus that cutoff alone is not calibrated to accept all three native sections. The original failure is orders of magnitude larger: even its maximum attainable coverage, across all keys, is 7/69, versus a positive minimum 31/34; the score gate independently fails. No revised threshold or retuned vocabulary is needed for the conclusion. The native controls are not a probabilistic bound on arbitrary authored prose.

## Frozen original first chapter

The parser verifies the complete canonical tape (12,956 symbols, 2,896 joined printed groups) against the image-corrected transcription. Only p0–2's 729 symbols, 158 groups, 69 selected length≥5 groups, enter key ranking.

| Quantity | Actual original |
|---|---:|
| Keys tested | 812 |
| Best pair | (19,11) |
| Best score | −2.630630086140266 |
| Runner-up pair / score | (25,16) / −2.6371152419026194 |
| Best-key lexical coverage | 5/69 |
| Maximum lexical coverage of any key | 7/69 |
| Groups with empty domain under every individual candidate's best coverage | at least 62/69 per key |
| Required coverage | 66/69 |
| Score threshold | +7.98120867676076 |

The unique top pair is a noise winner, below even the best negative-control scores. Neither gate passes. No frozen key is eligible for p3–7 continuation; no continuation words were scored, and no claimed original word or order is offered.

## Reproduction and decision

- [CommonJS SFT](../sims/lp2_affine_prime_postshuffle_word_marginal_sft.cjs), commit b17a91ae297f8e2a81996917672c266b00b6a283. From root: `node sims/lp2_affine_prime_postshuffle_word_marginal_sft.cjs controls`, then only if controls pass, `node sims/lp2_affine_prime_postshuffle_word_marginal_sft.cjs discovery`.
- [Full control output](lp2-affine-prime-postshuffle-word-marginal-controls.json), commit 05d5cc221fd71f14910e797902c860c4957d005a.
- [All 812 original scores and frozen gate output](lp2-affine-prime-postshuffle-word-marginal-discovery.json), commit 55c269821b6206e43656c2b50b10806c79b13b08.

The exact experiment function was executed on repository-fetched inputs in connected V8; the standalone Node file wrapper was not independently executed. The finite family is rejected under intact-word preservation and the declared prior, even relaxing true absolute-start consistency. Do not enlarge origin or affine freedom merely to rescue this result. This closes #3579's selected bounded receiver, not H-shuffle/H-decoy or all native cryptographic architectures. An independently selected new cipher can reuse the marginal receiver, but a positive must still recover a globally consistent clock and word order.
