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

## All-permutation generalization at the same fixed graph addresses (Agent 6, 29 November)

The additive/reflected receiver above restricts each absolute slot to 29 possible shifts. A broader competing hypothesis permits **an arbitrary independent bijective GP29 alphabet at each absolute position**, shared by all pages crossing that position. It contains all affine and additive position maps and any other shared per-slot substitution; it does not assume the unknown key is periodic. Keep the exact same source graph addresses, p0–39 fitting, and p40–55 holdout. This is a direct GP29 model, without per-page alphabets, hidden deletions, transposition, or prior-symbol-dependent maps.

Under independent native unigram plaintext factors, all `(29!)^521` position-alphabet keys can be marginalized exactly by grouping the observed ciphertext labels according to their multiplicities. For counts h(c), the likelihood of the *ordered* ciphertext vector is

```
P(C) = sum_injective_f product_c p[f(c)]^h(c) / (29)_r
```

where r is the number of distinct observed ciphertext symbols and (29)_r is a falling factorial. The DP processes native symbols, with one count dimension per distinct positive multiplicity d and m_d labeled ciphertext classes of that size. Assigning a native symbol to a free class of size d contributes (m_d - alreadyAssigned_d)*p^d; skipping the symbol leaves it available for an unseen class. Reverse DP gives exact per-class marginals, including unseen ciphertext. The maximum-product full bijection sorts cipher counts and native probabilities together (ties deterministically broken). The tiny Q=5 independent brute-force enumeration of all 120 permutations gives evidence error 0, posterior error 2.7755575615628914e-16, MAP error 0; the uniform prior gives the independent-uniform likelihood to roundoff. No key shortlist or stochastic optimization is involved.

Train the same unigram prior as the trigram experiment. Positive controls use one fresh contiguous training-disjoint native passage per donor, partitioned into original page lengths, then encrypted with independent shuffled alphabets at the absolute positions. Independent controls have independently uniform printed ciphertext; wrong-map control uses the same encrypted Emerson passage and cyclic next-page address assignment. Fit-only conditional joint held likelihood is logP(A+B)-logP(A)+|B|log29 per slot. Fit–hold equality counts are additionally **exactly key invariant under every shared bijection**. The held MAP plaintext predictions are generated strictly from fit counts, limited to slots with at least 10 fit tracks, and are a genuine inverse attempt (full MAP bijections replay by construction). Results:

| Input | Fit evidence gain (nats) | Held evidence gain (nats) | Equal fit–hold pairs / total | Fit-MAP held runes correct |
| --- | ---: | ---: | ---: | ---: |
| control / Gibran / 3301151 | 851.346 | 573.324 | 5275/86240 (0.06117) | 287/3083 |
| control / Emerson / 3301152 | 761.929 | 604.393 | 5257/86240 (0.06096) | 308/3083 |
| control / Shakespeare / 3301153 | 794.107 | 520.360 | 5204/86240 (0.06034) | 315/3083 |
| independent / Gibran / 3301154 | -776.926 | -674.228 | 2902/86240 (0.03365) | 114/3083 |
| independent / Emerson / 3301155 | -811.591 | -646.622 | 3062/86240 (0.03551) | 114/3083 |
| independent / Shakespeare / 3301156 | -853.616 | -708.182 | 2932/86240 (0.03400) | 106/3083 |
| wrongMap / Emerson / 3301152 | -839.789 | -682.707 | 2997/86138 (0.03479) | 90/3027 |
| original / Gibran / 3301157 | -853.723 | -715.118 | 2921/86240 (0.03387) | unknown |

The original cross-track equality rate is near the independent-uniform reference 1/29=0.03448, while all three native shared-permutation plants have higher equality rates. The original held evidence -715.118 is negative and the three shared native plants are 573.324, 604.393, 520.360 nats. This is evidence against the **entire common direct per-position bijection architecture under this native IID model and fixed offset map**, rather than only against additive/reflected keys. It is not an impossibility theorem for arbitrary plaintext, another alphabet register, distinct page-private maps, or another clock. Unigram-only permutation MAP is intentionally weaker at actual key recovery than the earlier trigram additive inverse. Do not interpret its original candidate maps as authentic plaintext. No unknown original plaintext or key established.

Reproduction: `node sims/lp2_graph_offset_shared_permutation_sft.cjs` ([code](../sims/lp2_graph_offset_shared_permutation_sft.cjs), [full results](lp2-graph-offset-shared-permutation-output.json)). The exact fetched blobs and all per-slot fit-only maps, evidence, supported predictions and counts are in the JSON. Computational core executed in connected V8; standalone CLI wrapper not independently run.

## Authentic transparent-F clock at fixed graph offsets (Agent 6, 29 November)

The direct printed-clock tests above do not account for the proven p56 nonconsuming F rule. Test the same fixed graph addresses with an arbitrary shared draw tape, emitting P=0 as C=0 without consuming a key and otherwise C=(P+K) mod29, consuming one draw. Authentic p56 exactly replays 85 runes, consuming 84 key symbols and holding one F. No repeat retry or other erasure is assumed.

The single-track conditional factor integrates all possible transparent F placements and all unknown uniform key draws outside the hypothesized absolute interval [128,176). A backward suffix normalization yields exact conditional transitions for each fixed key symbol. Beam width16 combines these factors across p0–39; product evidence is composite because unknown outside-interval keys are independently marginalized across tracks. Frozen interval and beam are used on p40–55 without refitting. Five tiny exhaustive checks agree to 5.33e-15. A separate full printed-position HMM with hold count and previous plaintext gives exact interval membership/plaintext posterior, plus full forward replay on feasible paths; cross-method factor disagreement <=1.8e-12.

| Input | Fit-only key correct | Held log gain | Held joint >=.99 correct |
| --- | ---: | ---: | ---: |
| Gibran development seed3301161 | 48/48 | +378.190 | 472/472 |
| Emerson fresh seed3301162 | 48/48 | +372.959 | 490/490 |
| Original LP2 | unknown | -Infinity | unknown |

The original fit LLR is -839.9354; fixed fit-only key has zero feasible paths on held p45, p48, p55 (first impossible printed offsets 4, 20, 40 respectively, zero-based), with the remaining held pages totaling -662.354465. Trimming to 40 draws still gives -Infinity held gain. JSON null in LLR fields represents -Infinity, explicitly labeled in posterior output. Original high-confidence rune marginals conditional on the failed model are not plaintext evidence.

This calibrated rejection closes the specific transparent-F graph-offset common-tape receiver at the tested search power, not a universal all-key proof. The direct all-key, arbitrary direct permutation, transparent-F and previous mod36 latent graph-clock tests now all fail original transfer; discontinue additional graph-pad variants unless a new independently sourced operation warrants them.

Reproduce with [key interval SFT](../sims/lp2_graph_offset_fhold_key_interval_sft.cjs) and [posterior SFT](../sims/lp2_graph_offset_fhold_interval_plaintext_sft.cjs); exact input pins and outputs: [Gibran](lp2-graph-offset-fhold-key-control-dev.json), [Emerson](lp2-graph-offset-fhold-key-control-3301162.json), [original](lp2-graph-offset-fhold-key-original.json), [full posterior](lp2-graph-offset-fhold-interval-plaintext-output.json). Computational cores executed against fetched repository blobs in V8; CLI wrappers not independently Node-run. No authentic unknown plaintext/key.
