# Exact all-key Bayesian test of p50 graph-address GP29 shared stream

Agent 6, 29 November 2026. **Native key/plaintext recovery and exact original predictive negative**, no newly authenticated plaintext.

## Hypothesis and source selection

Use the previously proposed preferred [p50 PARABLE page-node map](lp2-parable-p50-30traversal-signed2016-p32-finite-holdout.md), computed directly from the base60 source graph by largest-subtree-first inorder of the 58 descendants of node205. Page p starts at its node address o[p] in one arbitrary GP29 tape K. The map is conditional navigation evidence, not an authenticated key operation. The competing [node-to-prime-ordinal receiver](lp2-parable56-graph-page-primeclock-original-inverse.md) fixes a deterministic prime schedule; this test grants **all 29^521 shared keys**. Separate prior work [seven p7 orbit offsets](lp2-tree7-orbit-offset-pad-exact-inverse.md) tested an unrelated offset set. Here the source-fixed offsets are the whole-book p50 graph addresses, without per-page phase fitting.

For sign s=+1 or −1, P[p,i]=(s*C[p,i]−K[o[p]+i]) mod29. Forward C=s*(P+K) mod29, no holds, no silent runes, no inferred separators. Both signs are motivated by known LP1 additive/reflected operations; no claim is made that the map authenticates either. Use p0–39 (9640 runes) for inference and p40–55 (3316 runes) for prediction, exclude p50's empty rune stream. Native prior is a GP29 trigram distribution (unigram 0.5 pseudocount, bigram shrinkage8, trigram shrinkage12), trained on all 2979 published solved GP29 runes and first 57% of each of three donors. Controls use contiguous donor spans wholly after that training split.

## Exact sum-product, Viterbi and posterior

At absolute key position t, every active page contributes a native unigram/bigram/trigram factor of at most three adjacent key symbols. Let L_t(a,b,z) be the sum of their log probabilities when the three most recent key symbols are a,b,z. Transfer on state (b,z):

    F_t(b,z) = (1/29) sum_a F_{t-1}(a,b) exp L_t(a,b,z)

Start with a dummy state (0,0); absent history contributes no factor. Normalize each stage using a common exponent maximum and sum scale; accumulated log scales give logZ, exact marginal likelihood over uniform keys, up to floating roundoff. Viterbi with max instead of sum yields exact MAP key. Backward transfer gives each absolute key's posterior. The fit MAP score and forward encryption replay are checked exactly. Independent exhaustive enumeration of 29^3=24389 keys agrees on logZ, MAP score and all three posterior vectors (max absolute errors <=1.8e-15).

With fit pages A and held pages B, compute **log P(B|A)=logZ(A+B)−logZ(A)**. This is genuine held joint predictive likelihood under the specified model, not the score of a key fitted to both groups. Subtract the independent uniform-pad baseline (−|B|log29). For display of held plaintext, use only the fit MAP and fit posterior; restrict accuracy reporting to positions shared by at least ten fit tracks. All 521 possible key slots are integrated, including unsupported positions. The fit-only support is 369 key slots and 3083 held runes.

## Executed results

| Input | Fit log evidence gain | Held log evidence gain | Supported key correct | Supported held plaintext correct |
|---|---:|---:|---:|---:|
| Gibran shared plus, seed3301141 | +9568.783 | +3650.769 | 369/369 | 3083/3083 |
| Emerson shared minus, seed3301142 | +8284.424 | +3209.999 | 369/369 | 3083/3083 |
| Shakespeare independent plus, seed3301143 | −14775.705 | −7723.854 | n/a | 108/3083 |
| Emerson shared minus, cyclic next-page wrong map, seed3301142 | −14899.571 | −7308.901 | n/a | 107/3027 |
| Original plus | −14926.477 | **−7481.704** | unknown | unknown |
| Original minus | −14798.930 | **−7580.929** | unknown | unknown |

Both positive controls recovered all 3083 supported held runes at >=.99 fitted marginal confidence. Important counterexample: the independent-pad control also has 1787 high-confidence predictions, but only 55 correct. Wrong-map control 1620 high-confidence predictions, only 52 correct. Confidence **conditional on an invalid model** is not evidence of genuine decryption. Original fit MAP outputs are noncoherent despite 1677/1888 nominal high-confidence held predictions. This is why the original predictive likelihood must gate all interpretations of posterior confidence.

## Decision

Reject this specific source map as shared direct GP29 additive/reflected absolute offsets at the power of these native controls. Unlike a beam or optimizer negative, this test integrates the entire arbitrary key space of the specified architecture; uncertainty is in the cipher/language model, not key search. Does not reject alternate graph navigation, nonlinear/latent-clock mechanisms, unrelated pads, arbitrary map changes or every possible language. The [shifted mod36 latent clock](lp2-mod36-latent-shared-key-recovery.md#source-fixed-shifted-page-starts-p50-graph-node-addresses-agent-6-29-nov) separately fails its calibrated original test.

## Reproduce

`node sims/lp2_graph_offset_shared_gp29_exact_sft.cjs MODE SIGN DONOR SEED` (Node CommonJS; core actually run in connected V8 against exact fetched source blobs, CLI wrapper not independently executed). Donors 0 Gibran, 1 Emerson, 2 Shakespeare. Modes control, independent, wrongMap, original. [Code](../sims/lp2_graph_offset_shared_gp29_exact_sft.cjs). Input blob IDs, full fit-only keys, per-page decoded runes, supported-position marginal probabilities and validation results in:
- [Gibran control](lp2-graph-offset-shared-gp29-control-3301141.json), [Emerson control](lp2-graph-offset-shared-gp29-control-3301142.json)
- [independent control](lp2-graph-offset-shared-gp29-independent-3301143.json), [wrong-map control](lp2-graph-offset-shared-gp29-wrong-map-3301142.json)
- [original plus](lp2-graph-offset-shared-gp29-original-plus.json), [original minus](lp2-graph-offset-shared-gp29-original-minus.json)

Do not optimize additional offsets in response to this negative without an independent source constraint. Reuse exact evidence/posterior transfer for new source-selected alignments.
