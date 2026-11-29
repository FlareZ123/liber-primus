# State capacity of translation-quotient whole-word ciphers

## Decision

The p6 checksum-compatible shared centered affine receiver fails predictive decoding; see the [consolidated affine report](lp2-p6-corridor-allsecret-filter-affine.md). A stronger key-independent constraint now excludes **up to 15 shared arbitrary shape permutations**, even allowing each word an independently selected state and unconstrained scalar offset, for every tested full-length width-three native donor window. At width four, at least ten states are necessary; width five requires nine. This rules out small finite shape-state banks independent of the p6 checksum interpretation or any particular affine matrix. It is a necessary capacity bound, not a proof that sixteen states suffice, not a universal plaintext impossibility, and not a recovered key.

## Model and proof

For a complete n-rune word v, define q(v)=(v[0]-v[n-1],...,v[n-2]-v[n-1]) over GF29. Equal shapes mean precisely that the words differ by a constant scalar. Consider arbitrary shape bijections f_s with s=1,...,K, independently selected per word; ciphertext may add any scalar per occurrence. A centered affine receiver is one special case K=1; arbitrary nonlinear shape codebooks are also covered. Preserve word lengths and groups but allow arbitrary ordering and independent donor offsets by length. No within-word letter equality is assumed.

Let A and B be the sorted multiplicities of distinct original and donor shapes. Let A_i and B_i denote prefix sums of their i largest counts, saturated at the full total. For every m, A_m <= B_(K*m) and B_m <= A_(K*m): any m shapes on one side can have at most K*m distinct neighbors on the other because each state is a bijection. Thus K is at least the maximum over m of ceil(j/m), where j is the least opposing prefix length reaching the relevant m-prefix sum, in both directions. This bounds **all** keys, all state assignments, all scalar offsets, and all whole-word permutations. It does not guarantee a feasible assignment at the bound. Unlike #2935's raw complete-word multiplicities, this allows different emitted raw words with the same shape and arbitrary coordinate mixing within a shape. Unlike #2460, it need not preserve equality of positions within a word.

## Original results

Use the image-corrected transcription, all 2,896 complete unknown LP2 groups including 32 physical-page carries, canonical page-array replay, nine visual chapter cuts from #2935, native solved records and the pinned four literary donors with the attested native normalization (QU→CW, V→U, K/Q→C, Z→S, ING→NG, IO→IA, greedy chart tokens). For every width and scope, filter each donor to that width, and test every contiguous length-matched window in that filtered stream. Individual solved records are tested where sufficiently long; their concatenation is labeled descriptive. This is deliberately more permissive than a common continuous donor offset across widths.

| Width | Original count | Distinct shapes | Max shape count | Original collision pairs | Windows tested | Minimum necessary K across windows |
|---|---:|---:|---:|---:|---:|---:|
| 2 | 448 | 29 | 23 | 3519 | 33981 | 5 |
| 3 | 720 | 473 | 5 | 339 | 30866 | 16 |
| 4 | 513 | 504 | 2 | 9 | 22635 | 10 |
| 5 | 317 | 317 | 1 | 0 | 13951 | 9 |
| 6 | 256 | 256 | 1 | 0 | 10406 | 5 |
| 7 | 216 | 216 | 1 | 0 | 7173 | 4 |
| 8 | 156 | 156 | 1 | 0 | 5064 | 3 |

All full-book widths 2–8 have zero K=1 matches. The broad finite donor family cannot explain the full book with a shared bank of <=15 arbitrary shape maps. For private chapter banks, widths two and three alone require at least two in each of chapters 0–7; terminal chapter 8 has singleton-compatible windows and does not reject K=1. Chapter 7 width-three lower bound is six. These are scoped contiguous filtered-native-window exclusions; newly authored or differently segmented plaintext need not satisfy these multiplicities.

Four arbitrary nonlinear K=3 shape-map controls (250 four-rune donor words each, independent per-word state and scalar offset) recover 250/250 original shapes per donor using the planted inverse, and the lower bound is exactly three in all four. Independent K=1 word-wide scalar-shift controls also attain one. These are known-state inverse controls, not blind key recovery.

**Research consequence:** the checksum-ambiguity repair cannot justify continuing a common word-shape key search. Even independent per-word scalar shifts and a small bank of completely arbitrary quotient maps do not rescue the tested native donors. A genuinely evolving state, a different receiver/segmentation, or source-selected non-native register is needed; no new authentic plaintext or key.

[Reproducer](../sims/lp2_wordshape_state_capacity_sft.cjs) · [Exact output, all donor/window bounds and source pins](lp2-wordshape-state-capacity-output.json). Executed the committed core against actual tracked inputs in connected V8; standalone Node/Windows wrapper not independently run. No CI.
