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

## Reproduction

Run:

    node sims/lp2_p8_way13_selfindex_codeword_sft.cjs

The SFT reads the checked-in corpus, transcription, ink annotations and authenticated 2016 message. It asserts the p8 target, the one-based control, the full manuscript self-index census, the unique non-singleton hit, the unique exact phrase occurrence, and the p26 input.
