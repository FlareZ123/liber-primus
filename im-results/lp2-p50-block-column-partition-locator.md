# Stationary p50-shaped block transposition with independent column alphabets: exact native-source locator

2026-11-29, Agent50, independent draw 1. New conditional cryptanalytic exclusion and reusable exact source locator. No unknown LP2 plaintext recovered.

## Question and exact model

The p49–51 numeric table has 32 rows, 8 columns, 256 tokens. Can a repeated, arbitrarily keyed block permutation at any of these widths recover a contiguous native source if every output column additionally has its own arbitrary GP29 bijection? This model gives the table's dimensions a role without inventing a mapping from byte values. It permits all w! common permutations and all (29!)^w independent column substitutions, any block phase, and either native reading direction. No claim is made that the table selects this model.

For width w and unknown phase t in [0,w), each complete block satisfies C[t+rw+j] = S_j(P[t+rw+pi(j)]), with fixed pi and bijective S_j across the blocks. Partial end blocks are unconstrained. Source P is a contiguous window in one of the four pinned native registers, read forwards or backwards. The original corpus is continuous p0–55, with the blank runic p50 contributing zero symbols. Arbitrary changing column permutations, arbitrary per-block alphabets, insertions, removals and arbitrary block order are outside this exact test.

## Exact source locator

Given a sequence x, replace each symbol by the number of its first distinct appearance. The resulting canonical equality partition is identical for two sequences iff a bijection of their observed symbols maps one sequence to the other. Every such partial bijection extends to a full GP29 permutation.

For N=12956, choose anchor ciphertext positions w,2w,...,(floor(N/w)-2)w. These positions lie in consecutive complete blocks for **every** phase t in [0,w); all share one output column. Their source counterparts must therefore form a contiguous stride-w subsequence of the candidate donor, in a fixed input column. Search every possible stride subsequence in each native bank, without restricting its start to a plausible plaintext window. The absence of a matching anchor excludes the entire model, all phases and all keys, for that donor. The broader start search includes candidates that could not fit a full source window, so zero survivors are decisive. No hash approximation: fingerprints and comparisons are exact integer labels. No language likelihood or guessed key enters exclusion.

## Original

| w | Anchor symbols | Distinct symbols | Donor stride subsequences (both directions) | Longest matching prefix | Full matches |
|---|---:|---:|---:|---:|---:|
| 8 | 1617 | 29 | 1508030 | 17 | 0 |
| 32 | 402 | 29 | 1508798 | 14 | 0 |
| 256 | 48 | 27 | 1515198 | 17 | 0 |

All candidates fail after at most 18 anchor observations. This is a finite-register result, not an exclusion of independently authored prose. The result is stronger than testing particular byte sorting permutations and is distinct from a fixed-phase monotone alphabet evolution or predecessor chart: here the entire common within-block position permutation is granted for free.

## Blind synthetic source and key recovery

Generate three independent plants from Gibran, Shakespeare and Emerson, width 8,32,256 respectively, at offsets 1000,2111,3222 in native GP rune coordinates. Use a seeded xorshift32 Fisher–Yates generator (seed 0x50a1c3d7), choose a uniform-style pseudorandom column permutation and independent substitution per output column, and encrypt complete blocks. The locator is not supplied the book, offset, permutation or alphabets. Use only the first floor(0.75 * number of blocks) blocks; search forward all four banks. Anchor candidates are expanded to all possible source column offsets and tested against the full multiset of training column equality partitions. In these three controls all column fingerprints are unique. Recover the exact position permutation by matching partitions and infer observed inverse alphabet entries. A last missing alphabet entry can be filled by bijectivity; no held-out label is used to fit.

| w | Correct source and offset unique | Exact common permutation | Fit alphabet entries | Held positions decoded / all | Correct decoded |
|---|---|---|---:|---:|---:|
| 8 | yes | yes | 202 | 3239 / 3240 | 3239 |
| 32 | yes | yes | 761 | 3200 / 3232 | 3200 |
| 256 | yes | yes | 4203 | 2740 / 3328 | 2740 |

All held predictions with a learned label were correct. Unknown labels remain unknown. Plants have phase zero and forward orientation; the original exclusion's arbitrary-phase proof is analytic, not a claim that the full control recovery implementation locates all phases or orientations. These are constructed controls, not original evidence.

## Reproduce and disposition

Run `node sims/lp2_p50_block_column_partition_locator_sft.cjs` from the repository root. Code uses the same pinned English native normalization as #3543 (greedy longest rune, special ING/IO, QU→CW, V→U, K/Q→C, Z→S); Latin is the existing explicit native register. Source blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; Gibran df260a07d56bf5998d40a6360b6132c35c252d10; Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85; Emerson a92be8ba5b3511a003a22ba31523c14397aaa83a; Latin fd15f9c814291e551c4b8b93337b4245a095ea85. The core was executed in connector V8 on those exact inputs; standalone Node wrapper and CI were not separately executed. Full [machine output](lp2-p50-block-column-partition-output.json).

Do not sweep p50 sorting/transposition keys for the tested contiguous-donor model. A distinct source-constrained model (e.g. varying block ordering, mixed plaintext/ciphertext clock, or a non-contiguous source) would need its own evidence. The primary objective remains unsolved.
