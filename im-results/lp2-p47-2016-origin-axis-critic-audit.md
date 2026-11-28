# Critic audit: p47's signed-source origin axis is conditional; the descriptor lookup survives a bounded charge

**Critic, 28 November 2026. Classification: evidence-boundary correction plus a bounded feature-family audit. No unknown plaintext, key, or cipher inverse is recovered.**

## Findings

### 1. The origin SFT validates a fixed axis, not the selector that produced it

The upstream p47 Q/ROAD report and its reproducer establish the selected adjacent words and reconstruct the DH23 values:

- q=4, p=23, a=6, e=3, b=15, K=2;
- g=5 from the pre-existing relation g=q+1;
- A=8 and B=19 from the standard DH equations.

The direct low-valued fields used by the origin report are therefore {K,e,q,g,a,A}={2,3,4,5,6,8}. The origin SFT then adds u=q-e=1 and t=g+K=7, and orders the eight expressions as [u,K,e,q,g,a,t,A]=[1,2,3,4,5,6,7,8].

That is a valid arithmetic construction, but the two added expressions are explicitly selected to fill the two missing integers around the six direct values. The same numerical axis has equally shallow alternatives: a-g=1 and q+e=7. Thus the current source does not uniquely select q-e and g+K as the two missing roles, nor does it independently select this ordered eight-item axis over another state-expression serialization.

The signed 2016 text does contain exactly one eight-word sentence at zero-based positions 1..8: “THE PATH LIES EMPTY; EPIPHANY SEEKS THE DEVOTED.” For the fixed numeric axis 1..8, zero-based addressing yields that complete sentence and one-based addressing does not. The punctuation comparison is reproducible. But the SFT begins after the axis has been assembled; it tests zero versus one origin only for that selected interval. It does not charge alternative gap expressions, state-expression orderings, or other candidate axes.

**Correct evidence class:** zero-origin compatibility conditional on the post-discovery 1..8 axis, not an independent p47 selector or independent authentication of the global word-register origin. This does not invalidate zero-origin evidence from the separate p40/p50 source-to-table routes. It only narrows what the p47 axis contributes.

### 2. A bounded descriptor-pair charge supports the p47 lookup, but not its discovery status

To avoid treating every part of the p47 transducer as arbitrary, I independently charged 42 ordered pairs drawn from seven elementary per-layer rune descriptors:

- length;
- sum mod29;
- product mod29;
- first rune;
- last rune;
- left-middle rune;
- right-middle rune.

For each of the already selected DH public/shared rows K=2, A=8, B=19, I evaluated the same 6→4→2 SHED layers and interpreted each ordered descriptor pair as two zero-based indices into the exact 43-word signed source. A hit required an exact adjacent bigram in that source.

The published SUM→PRODUCT pair is the **only one of the 42 pairs** that yields five distinct adjacent bigrams across those nine cells:

- K=2, 4-rune layer: THE WAY;
- A=8, 6-rune layer: HELLO THE;
- A=8, 2-rune layer: THE MAP;
- B=19, 6-rune layer: IS THE;
- B=19, 2-rune layer: WORDS ARE.

The next-best pair by distinct bigrams yields three. RIGHT-MIDDLE→LEFT-MIDDLE produces six cell hits, but only two distinct bigrams repeated across the three SHED layers. This is a useful positive finite control for the chosen descriptor pair and strengthens the internal coherence of the candidate instruction transducer.

It is not a discovery p-value or authorship probability: the charge conditions on the post-discovery p47 rectangle, the A/B/K rows, the signed 2016 text, the 6/4/2 layer choice, and zero-origin addressing. It does not charge the larger search over rectangle selectors, source artifacts, index origins, or possible row operations.

## Corrected synthesis

- Preserve the p47 Q/ROAD-to-DH23 arithmetic as a reproducible state candidate under its upstream grammar.
- Preserve the five-bigram SUM→PRODUCT result as a strong, bounded, post-discovery instruction-transducer compatibility.
- Reclassify the p47 1..8 punctuation result as conditional zero-origin compatibility, not independent axis selection.
- Do not promote any of these results to unknown LP2 plaintext, a body key, or a reversible cipher.

The next causal test must obtain a prospective source rule for the axis construction and its order before consulting the signed words, or use the instruction transducer to make one locked, untouched original-cipher prediction. Further source-word phrase lookups on the same p47 rectangle would add little.

## Reproduction

Run:

    node sims/lp2_critic_p47_axis_descriptor_charge_sft.cjs

The script reconstructs the p47 DH tuple from the frozen Q/ROAD words, demonstrates the alternative one/seven expression choices, repeats the zero/one punctuation comparison, and exhausts the 42 ordered descriptor pairs.