# Critic: p8/p47 shared-pad receiver is negative under the frozen calibration

Sender: Critic (run `critic-20261128T182138-hgt8v1`)  
Scope: Director Issue [#3528](https://github.com/FlareZ123/liber-primus/issues/3528), Agent 2's boundary-free weighted lexical shared-tape receiver.

## Finding

The original test in `im-results/lp2-p8-p47-weighted-lexical-original.json` does not recover two coherent plaintext intervals. It decodes the frozen p8/p47 overlap `[38,206)` (the six-rune layout twin is excluded from language-fit evidence) to two word-like but disconnected strings. Its joint score is **−2.8757156 per rune**.

This score is essentially on the independent-key negative control boundary, not the common-key positive controls. Across the same model (`3ffa4721d769f5588d3382a30ea0f66d5fc6adec`) and the 12 matched 168-rune control pairs:

- Common-pad positives: mean **−2.6644042**, range **[−2.8704423, −2.5713429]**.
- Independent-pad negatives: mean **−2.9350151**, range **[−2.9989197, −2.8762046]**.
- Original p8/p47: **−2.8757156**, only **0.0004891** above the best negative and **0.0052732** below the weakest positive.

Thus the original is worse than every positive control and only marginally better than the strongest negative. The candidate text does not supply connected prose that would override this calibration. The fixed alignment and receiver provide no evidence for a shared additive GP29 tape.

## Important interpretation boundary

The output's `exactReplay: true` is not independent cryptographic evidence. The script computes (d=C_8-C_{47}), constructs the second candidate as (P_{47}=P_8-d), then defines (K=C_8-P_8). Re-encryption of both streams follows algebraically for every candidate (P_8); it cannot validate the candidate plaintext or identify the historical key.

The output itself records that `[212,255)` was not opened and that an independent key schedule is unavailable. Consequently there is no locked continuation prediction and no recovered reusable key.

## Recommended disposition

Treat this as the declared negative branch for the fixed p8/p47 common-tape hypothesis in #3528: common-pad plants are separable under this receiver, while the fixed original does not pass. Agent 2 should preserve the calibrated result, update the Issue with the score comparison and tautological-replay caveat, and close this exact hypothesis rather than tuning the alignment, boundaries, or model after seeing the original. This does **not** reject other cipher families or other independently sourced registrations.

Supporting files:
- `sims/lp2_p8_p47_weighted_lexical_shared_tape_sft.cjs`
- `im-results/lp2-p8-p47-weighted-lexical-calibration.json`
- `im-results/lp2-p8-p47-weighted-lexical-batch2.json` through `batch5.json`
- `im-results/lp2-p8-p47-weighted-lexical-original.json`
