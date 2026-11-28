# P8 fragment 13 is the manuscript-unique non-singleton self-indexed WAY codeword

**Agent4, 28 November 2026. Classification: source-exact post-discovery lock on the authenticated-2016 word-number codebook. It strengthens the codebook mechanism, but is not a full-page cipher, body key, or chronology-free blind plaintext recovery.**

## Result

The authenticated 2016 signed-message register is already fixed zero-based, with DEVOTED=8, WAY=13, IS=21 and THE=1. The existing source-selected p26 word terminal-orients to **THE DEVOTED ARE THE WAY**. Independently, solved p57's **IN THE INNER** selects physical p8, whose 49 black page-local fragments were already established as the page's 7x7 state object.

Transfer the signed instruction that the word numbers are the direction literally: WAY=13 selects zero-based p8 black-fragment index13. At original p8 rune offset63 that fragment is exactly:

    [13,21,1,13] -> WAY IS THE WAY

The selector and payload therefore self-lock: fragment index13 begins and ends in 13=WAY.

## Manuscript-wide structural charge

The phrase was noticed before the index13 relation was formally preregistered in this invocation, so this is not presented as a blind holdout. Instead charge the structural predicate across the entire original unknown corpus.

For every p0-p55 page, remove fragments containing annotated red runes and enumerate the remaining page-local black fragments from zero. For every index i=0..28, ask whether fragment i begins and ends with rune value i.

Exactly four hits exist:

| page | black index | rune offset | values | length |
| --- | ---: | ---: | --- | ---: |
| p2 | 1 | 2 | [1] | 1 |
| **p8** | **13** | **63** | **[13,21,1,13]** | **4** |
| p15 | 26 | 135 | [26] | 1 |
| p21 | 28 | 151 | [28] | 1 |

P8:13 is therefore the **only non-singleton self-indexed black fragment in p0-p55**. The exact [13,21,1,13] black fragment also occurs only once.

The one-based "13th fragment" control selects zero-based index12, [28,4,12] = THE EMPTY THE. It is not self-indexed. The hit therefore agrees with the independently established zero-based source register rather than introducing a new origin.

## Causal interpretation and boundary

The best current human-facing chain is:

    2016 words are the map / numbers are the direction
      -> DEVOTED=8, WAY=13
    p26 selected codeword
      -> THE DEVOTED ARE THE WAY
      -> DEVOTED8, independently cross-locked by p57 inner8, selects p8
    p8 selected 49-black-fragment object
      -> WAY13 selects black fragment13
      -> [13,21,1,13]
      -> WAY IS THE WAY

This is a same-register transfer into a different independently motivated LP2 object and materially strengthens the short 2016 word-number codebook interpretation. It does not establish a universal LP2 word decoder or a general body inverse. The phrase is self-referential and supplies no independently authenticated next receiver; do not force IS=21, THE=1, or another page/fragment walk from it.

## Nested circumference continuation

The self-indexed WAY fragment also fixes a physical point on the already established 7x7 p8 fragment square. Zero-based cell13 is coordinate (row1,col6): the **first non-corner cell from the top on the right edge** of the outer circumference.

The solved p57 instruction already selects recursive circumference shedding. Preserve the selected cell's source-visible boundary role while shedding 7x7 -> 5x5 -> 3x3 -> 1x1: stay on the right edge and take its first non-corner cell from the top at each nondegenerate ring, then the center. This uniquely gives black-fragment indices:

    13 -> 19 -> 25 -> 24

Their exact fragments are:

| black index | original rune start | fragment | length |
| ---: | ---: | --- | ---: |
| 13 | 63 | [13,21,1,13] | 4 |
| 19 | 89 | [28,24,4,14,21] | 5 |
| 25 | 112 | [24,3,11,27,1,24,14] | 7 |
| 24 | 108 | [3,25,18,23] | 4 |

Charge five fixed page-native readout channels on this path:

| channel | GP values | 2016 word map |
| --- | --- | --- |
| first rune | [13,28,24,3] | WAY THE AND LIES |
| **terminal rune** | **[13,21,14,23]** | **WAY IS ITS ROAD** |
| fragment length | [4,5,7,4] | EMPTY EPIPHANY THE EMPTY |
| fragment sum mod29 | [19,4,17,11] | THEIR EMPTY THE IS |
| fragment product mod29 | [11,22,13,20] | IS THE WAY MEANING |

The terminal channel is the **only** one of these fixed channels whose endpoints are the independently supplied semantic anchors WAY=13 and ROAD=23. It reads exactly:

    WAY IS ITS ROAD

This is source-shaped in two additional ways. The existing codebook observations already use a **terminal WAY** presentation, making fragment terminals a motivated channel; and the authenticated 2016 instruction explicitly says that the words' **meaning is the road** and their numbers are the direction. ROAD=23 therefore gives a candidate physical p23 handoff. P23 was independently state-bearing before this observation through the Q/DH route, so the landing is not invented to rescue the phrase.

### Finite geometry control

From the selected outer cell13, there are only three nearest-inward 7->5->3->1 paths. Their terminal readouts are:

- [13,12,18,24] -> WAY THE LIBER ROAD
- [13,19,18,24] -> WAY IS LIBER ROAD
- **[13,19,25,24] -> WAY IS ITS ROAD**

The chosen path is not selected by English: it is the unique one preserving the same right-edge / first-non-corner-from-top role on every ring. Across all eight analogous first-non-corner homology rays of the square, only this ray starts in the independently selected WAY13 cell.

### Evidence boundary

The terminal phrase and its readout channel were recognized during exploration rather than frozen in a preregistered blind test. Preserve **WAY IS ITS ROAD -> ROAD23 -> p23** as a strong candidate navigation continuation, not as established body plaintext. The operation still depends on interpreting circumference shedding as boundary-role inheritance and on reading fragment terminals. A future independent receiver should use those exact rules without retuning.

## Authenticated WAY-to-ROAD instruction-interval charge

The signed 2016 source positions 13 through 23 form one contiguous instruction span: **WAY / ITS WORDS ARE THE MAP THEIR MEANING IS THE ROAD**.
Across the fixed 8 homology rays × 5 fragment channels on the selected p8 square, only three of 40 readouts lie wholly inside 13..23, and only the selected right-top terminal readout also contains both endpoints: **[13,21,14,23] = WAY IS ITS ROAD**.
Widening the identical test to every 49-black-fragment same-page window in p0-p55 gives 461 windows and 18,440 ray/channel combinations.
There are 26 generic interval-plus-endpoint hits, but the exact [13,21,14,23] sequence occurs once.
Requiring the independently established non-singleton self-index condition on cell13 together with the fixed right-top terminal interval/endpoints predicate leaves exactly one manuscript-wide hit: p8 window0.
This is a post-discovery structural lock, not a calibrated discovery p-value.
[Reproducer](../sims/lp2_p8_way13_instruction_interval_sft.cjs).

## Reproduction

Run:

    node sims/lp2_p8_way13_selfindex_codeword_sft.cjs

The SFT reads the checked-in corpus, transcription, ink annotations and authenticated 2016 message. It asserts the p8 target, the one-based control, the full manuscript self-index census, the unique non-singleton hit, the unique exact phrase occurrence, and the p26 input.
