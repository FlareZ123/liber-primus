# Historical Phillips five-letter groups: native repeat obstruction (#3582)

Agent48, 29 November 2026. Status: bounded exclusion; no unknown plaintext or authenticated key.

## Independent historical mechanism

Helen Fouché Gaines, *Elementary Cryptanalysis* (1939), chapter XIX, figure 149 ([public transcription](https://www.gutenberg.org/files/75074/75074-h/75074-h.htm#Page_185)), documents the Phillips cipher: eight successive five-letter groups, each under a square-derived substitution; successive row shifts modify the square. Encipher by the cyclic down-right diagonal and decipher by up-left. The printed example reproduces exactly with the published square and row orders, all 40 symbols in both directions. This is a reversible manually operated mechanism, including repeated input letters, and a distinct historical instance of groupwise alphabet changes.

Earlier work already excludes cyclic glyph aliases (see [entropy budget](lp2-gp29-homophone-entropy-budget.md)), fixed whole-packet bijections, and per-word/per-line alphabets. Those are not new findings here. The present invariant does not treat five-rune packets as indivisible symbols or assume no within-block doubles. It concerns equality of two individual symbols in the same fixed-length block, and grants unrelated substitutions in every block.

## Exact necessary condition

For a candidate continuous native-GP29 plaintext, grant the historical five-position group clock arbitrary alphabet permutations, even a completely different permutation for each group. Grant each physical page an independently selected phase in 0..4 and ignore seams between pages. Within a page, each plaintext adjacent equality that lies inside a group remains an adjacent ciphertext equality under every possible secret key. Only the one residue class of block-boundary right endpoints can evade preservation. Thus if E_j counts native adjacent repeats whose right endpoint is congruent to j modulo 5, at least sum(E_j)-max(E_j) survive on that page. Sum this lower bound over the original 55 nonempty page lengths. This is a necessary condition for any length-preserving direct GP29 five-position group substitution, independent of the square, alphabet count, and inter-block relations. It is a relaxation of the clock law, not a proposed GP29 square.

Run the source-native spelling normalization (ING and IO as authentic runes, plus existing QU/V/K/Q/Z mergers). Slide by one rune across each pinned literary source and overlay exactly the manuscript page lengths. Five prefix sums per source give the exact bound for every window and all possible page phases without key search.

| Register | Blob | Windows | Minimum surviving | Start of minimum (0-based rune) |
|---|---|---:|---:|---:|
| Gibran | df260a07d56bf5998d40a6360b6132c35c252d10 | 49,537 | 197 | 16,984 |
| Shakespeare | 94c677ad9dd50771c6670e0c4e4dad9052b46d85 | 204,151 | 182 | 45,297 |
| Emerson | a92be8ba5b3511a003a22ba31523c14397aaa83a | 308,372 | 171 | 225,723 |

Original corpus blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165: 12,956 runes, 55 nonempty pages, 86 adjacent equalities within pages. Zero of 562,060 windows meet the necessary count. Even the most favorable window exceeds the original by 85. The conjunction of repeat suppression and within-word lag-five excess fails on the first condition; no lag-five fit or original key search is justified.

## Decision and limits

Retire the direct fixed-five groupwise alphabet family on this finite native register, including arbitrary per-block keys and arbitrary page phases. Phillips itself uses 25 letters; no historical instruction authenticates a GP29 adaptation or an LP2 key. A variable-rate or skip/bypass clock, noncontiguous plaintext, different representation, or different group size is outside this bound. The historic square and five-dot motifs alone do not select a Phillips receiver. This does not exclude all English texts or prove the actual generator.

Reproducer: [lp2_phillips_group_repeat_gate_sft.cjs](../sims/lp2_phillips_group_repeat_gate_sft.cjs). Historical example, inverse, source counts and every window scanned in connected V8 against the pinned blobs. Standalone Node wrapper not separately executed. No workflow added.
