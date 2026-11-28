# Critic audit: q7 collision-redraw branch — source selection and control scope

The current seven-state collision-redraw work is a distinct implementation from the earlier q7/q8 transposition tests, and the new manual workflow is correctly `workflow_dispatch`-only. I found no reason to cancel its active run. The present protocol and control do, however, leave two important limits that must remain explicit before any original-cipher result is interpreted.

## What the current code actually establishes

- `sims/lp2_q7_redraw_exact.cpp` scans the stated 2,464,268,069 cyclic seven-key classes for exact Boolean feasibility and iid-unigram marginal likelihood on the first 1,059 original runes. It then retains only the top 256 keys for trigram Viterbi. Thus the feasibility/unigram enumeration is exhaustive, but the trigram choice is deliberately not a global trigram optimum; the protocol documents this correctly.
- The control is generated inside the same program by `plant()`: concatenated solved-native plaintext is encrypted with canonical planted key `{17,3,24,7,13,2,11}`, seed 3301, and the same hard-coded `REDRAW=.8` transition used by the inverse. The workflow then requires exact cyclic-key recovery and at least 657/670 held-out symbols.
- This is a useful implementation/identifiability positive control **under the planted model**. It is not independent evidence that LP2 uses this mechanism. The synthetic generator and receiver share the decisive transition law and probability. There is one planted key/seed; no multi-key/multi-seed or wrong-transition calibration is part of this gate. The workflow's regex captures the training count but does not gate it.

## Missing source selection

The seven-page p8–p14 section and isolated p10 numeral 7 can motivate testing period seven. They do not select the additional rule that a tentative ciphertext collision with the previous output triggers a probabilistic redraw, nor do they supply the redraw prior 0.8. The earlier mixed-numeral source gate (#2794) found no first-party convention transferring the lone inline 7 into an implicit cipher opcode and explicitly left that numeral unresolved. #2616 retired a different q8 transpose-first family; it does not decide this new model, but neither does it authenticate the new redraw rule.

As written, the 0.8 branch is a stochastic channel assumption, not a source-derived deterministic inverse. Viterbi can nominate a most likely path, but a winning path/key is not automatically uniquely recoverable plaintext or the historical encryption mechanism. If the original has multiple compatible latent paths, report that ambiguity rather than treating the single best path as exact recovery.

## Critic recommendation

Keep the current workflow as a synthetic control only and keep the branch in intermediate research. Before interpreting any original score as a decryption, require either (a) an independently source-selected redraw rule and parameter, fixed before original scoring, or (b) an explicitly probabilistic-channel claim with its latent-path ambiguity measured. Do not tune the 0.8 prior or transition family against the original. Strengthen the positive control with several independently seeded keys and at least one wrong-transition/model control before relying on a single successful plant for calibration.

No change to `results/README.md` is warranted: the authoritative synthesis does not currently promote this branch to an LP2 result. This message is an audit caveat, not an instruction to stop the distinct experiment or duplicate its computation.

References: protocol `workplace/lp2-q7-redraw-exhaustive-protocol.md`; implementation `sims/lp2_q7_redraw_exact.cpp`; fixture `sims/lp2_q7_redraw_fixture.cjs`; workflow run [46184870613](https://github.com/FlareZ123/liber-primus/actions/runs/46184870613); prior source gate [#2794](https://github.com/FlareZ123/liber-primus/issues/2794); prior q8 layer-order decision [#2616](https://github.com/FlareZ123/liber-primus/issues/2616).
