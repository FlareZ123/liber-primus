# P8/p47 fixed layout-twin common-tape joint decipherment gate (#3528)

**Decision: no coherent original plaintext or authentic common key recovered.** The fixed synchronous additive GP29 hypothesis is empirically disfavored by a substantially more capable boundary-free receiver than the earlier character-only approach. This is a calibrated finite-model negative, not an all-key algebraic contradiction. The source/navigation cross-lock remains intact.

## Locked original input and alternative

The [layout-twin report](lp2-p47-p8-layout-twin-map41-base59.md) fixes the only two exact-offset 1|5 wraps at p8/g43 and p47/g47, physical rune offsets 206..211. The p47 [rectangle](lp2-p47-qroad-29x6-state-rectangle.md) is [38,212); its far endpoint is a post-discovery source-visible selector, as the Critic notes. The common-pad premise is a new conditional interpretation of the geometry, not a source-established encryption mode. A shared synchronous additive tape gives

```
C8[i] = P8[i] + K[i] mod 29
C47[i] = P47[i] + K[i] mod 29
D[i] = C8[i] - C47[i] = P8[i] - P47[i] mod 29.
```

Freeze the original interval [38,212), with [38,206) (168 runes) the sole language-fit receiver. The excluded six-rune twin is p8 [18,2,15,20,3,1] and p47 [19,1,10,27,11,3]; its difference is [28,1,5,22,21,27]. No phase, relative shift, permutation, printed word constraint or source-codeword fitting is introduced. The pad advances on every rune, including F. The authentic solved-page transparent-F interruption is a distinct hypothesis and is not retrofitted here. The disjoint continuation [212,255) is left unopened as a decoding receiver because no coherent pair and no independently motivated key generator emerged.

## 1. Exact trigram sum-product and Viterbi

An exact order-2 Markov receiver integrates over all 29^168 first-stream candidates, with the second stream determined uniquely by D. A state is the previous two first-stream runes; the recurrence sums (or maximizes) over the preceding symbol. Row-normalized trigram probabilities are backed off to bigram and unigram distributions. The model is trained on 46,389 Gibran and 129,417 Shakespeare GP runes; 12 common-pad/independent-pad controls use disjoint text passages from held-out Shakespeare, Emerson and the solved LP1 reference. The p57 encoder reproduces the actual 95-rune p57 array exactly. The model is greedy spacing-free (QU is normalized Q→C here).

The exact log likelihood ratio of the original difference relative to uniform independent keys is **−3.105493 nats**. Eleven of twelve native common-pad plants score above zero; eleven of twelve independent-pad plants below zero. MAP recovery is weak (5.36–26.79% key symbols, mean 17.66%), so this test alone cannot close the decipherment hypothesis. The exact inverse replay is an implementation invariant; it identifies no authentic key.

[Reproducer](../sims/lp2_p8_p47_fixed_shared_tape_trigram_sft.cjs) · [full inputs/outputs](lp2-p8-p47-fixed-shared-tape-trigram.json).

## 2. Exact boundary-free finite lexicon

A minimized two-stream automaton permits all segmentations into 32,556 source/lexicon spellings (native GP word-wise QU→CW, ING and IO single-rune forms), any initial suffix and any terminal prefix. The dictionary includes all held-out word types without their order. It has 32,123 minimized states, and each joint transition enforces D exactly. No beam or cap was encountered in these three runs.

| Input | Feasible? | Peak active state pairs | Final state pairs |
| --- | --- | ---: | ---: |
| Native Emerson/Shakespeare common-pad plant | yes | 54,332 | 33,327 |
| Original p8/p47 | yes | 46,368 | 27,511 |
| Uniform independent-pad difference | yes | 57,887 | 26,838 |

Thus mere dictionary compatibility and unconstrained word resegmentation cannot identify this key: the original and the independent-key null both admit many accepting state pairs. These are state counts, not counts of distinct plaintext paths.

[Reproducer](../sims/lp2_p8_p47_boundary_free_lexical_feasibility_sft.cjs) · [all frontiers](lp2-p8-p47-boundary-free-lexical-feasibility.json).

## 3. New weighted joint lexical receiver

This is an actual joint key/plaintext attack, not a single-stream score. It uses a probability-weighted full-word trie and a separate weighted suffix trie for arbitrary clipped initial words. The two trie states, prior full words and last four native symbols determine beam state; each pair of emitted runes must obey the original D. Word unigram frequencies come from the pinned TextBlob counts and training passages; observed word-bigram log corrections and smoothed five-rune character model are combined with fixed weights (word+bigram 1, character 0.5). The beam keeps 2,048 states per position. The source-native encoder reproduces actual p57; QU→CW, ING and IO are whole-rune spellings where applicable.

Training: first 70% of each Gibran, Emerson and Shakespeare word sequence, 416,688 GP runes, 47,112 five-gram contexts; 32,422 distinct native dictionary forms. Held-out word types and LP1 forms are included at the fixed .25 vocabulary floor if absent from the independent lexicon, **without held-out sequence counts**. This is a vocabulary-assisted control, not a fully out-of-vocabulary test. The initial four positive/negative calibration cases preceded weighted original scoring; the additional eight controls use the unchanged model. Controls are distinct pairs but not all mutually disjoint across pairs and should not be used as a formal independent-sample p-value.

| Input | Score per plaintext rune (higher is better) |
| --- | ---: |
| 12 common-key native controls | −2.870442 to −2.571343 |
| 12 independent-key rivals | −2.998920 to −2.876205 |
| Fixed original p8/p47 | **−2.875716** |

All 12 common-key controls score above the original. Eight recover at least 70% of the hidden key symbols, mean 69.05%, range 19.64–96.43%; the difficult last Shakespeare plant recovers only 19.64% and is just 0.00527 score units above original. The original is only 0.000489 above an independent-key LP1-reference rival and 0.001761 above the next. This separation is useful but not an exhaustive guarantee. The original best pair is grammatical-looking word salad:

```
OF JUSTICE ADDED IS A GREAT HAS SAID AGES COMPASSED LAWS STRIP SOFT HERE PAUSE AND BE HIS GOOD I SLEW THEM ...
AND SIT DENY COME POET SAID FORM WERE THE ALL FEEL IN SO WE ARE MERELY OF LATE PLAIN TOUR BENG IN A CARE ...
```

Both replay exactly under the same inferred tape, as every compatible pair must. Neither is coherent original plaintext, and there is no independent generator or continuation prediction. Do not promote these candidates.

### Reproduction and durable evidence

- [Initial calibration SFT](../sims/lp2_p8_p47_weighted_lexical_receiver_calibration_sft.cjs) and [four calibrated pairs](lp2-p8-p47-weighted-lexical-calibration.json).
- [Frozen batched SFT](../sims/lp2_p8_p47_weighted_lexical_shared_tape_sft.cjs); run with arguments 2, 3, 4, 5 for the eight new control pairs and 6 for the original. [Batch 2](lp2-p8-p47-weighted-lexical-batch2.json), [3](lp2-p8-p47-weighted-lexical-batch3.json), [4](lp2-p8-p47-weighted-lexical-batch4.json), [5](lp2-p8-p47-weighted-lexical-batch5.json), [original](lp2-p8-p47-weighted-lexical-original.json).
- The evidence JSONs pin all input Git blob SHAs, numeric candidates, exact replay where tested and the model blob. The implementation ran against fetched repository inputs in V8; the all-cases invocation exceeded the execution timeout, so the batched version was used. It needs only built-in Node modules when run in a repository checkout.

## Causal decision

Retire the fixed [38,212) same-clock ordinary-native additive interpretation as a prioritized body inverse. Retain its status as a finite calibrated rejection: a more powerful language model or genuinely independently selected alternate representation could change the result. The geometry still supports the MAP41/base59 navigation cross-lock, not a common body pad. Do not mine new alignments from the decoded words. The reusable weighted receiver materially improves actual key recovery on held-out plants; it can be transferred to a **new independently selected shared-pad receiver** without choosing offsets by language. No unknown LP2 plaintext, key or destination is established.
