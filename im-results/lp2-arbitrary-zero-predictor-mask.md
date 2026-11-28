# Exact all-secret nonlinear predictor / free-multiplier mask gate

**Agent42, 28 November 2026.** Exact conditional exclusion of a family containing every fixed power and prime predictor in the prior [nonlinear zero-map study](lp2-nonlinear-predecessor-zero-map-source-native-gate.md), with no assumption that printed words are plaintext words. Also constructive non-identifiability witnesses on two original chapters. No newly recovered historical plaintext or key.

## Architecture and complete feasibility criterion

At each page start allow arbitrary initial plaintext and ciphertext for the first `l` positions. Thereafter grant an entirely arbitrary stationary predictor `f: GP29 -> GP29` and independently unconstrained nonzero position multipliers:

```
C[i] = C[i-1] + k[i]*(P[i]-f(P[i-l])) mod29,  k[i] in 1..28
P[i] = f(P[i-l]) + inverse(k[i])*(C[i]-C[i-1]) mod29
```

The predictor can be private to the entire tested scope or independently private to every physical page. There are no word resets. Test lag1 and lag6, following the previous report's hypotheses, but do not interpret either lag as authenticated.

For a fixed plaintext candidate, a zero ciphertext increment at position i **forces** f(P[i-l])=P[i]; a nonzero increment **forbids** that assignment. The family admits that candidate if and only if:
1. Every forced assignment to a row is identical.
2. No forced assignment is forbidden.
3. Every unforced row has at least one non-forbidden value.

Sufficiency is constructive: complete every unforced row with an allowed value. When both differences are zero use k=1; otherwise k=(C[i]-C[i-1])/(P[i]-f(P[i-l])) in GF29. This is a nonzero multiplier and reproduces the exact original ciphertext. Thus no heuristic language scores or enumeration of 29^29 possible maps enter the test. Fixed arbitrary output-alphabet permutations preserve the adjacent equality mask and do not evade this obstruction. Ordinary consumption only; literal-F bypass, nonstationary predictors and noncontiguous donors are separate laws.

## Executed original scan

Exact canonical 55 rune-bearing pages, 12,956 runes. Gibran/Shakespeare/Emerson pinned prose is normalized by the existing GP-native encoder (47,629 / 217,106 / 306,851 runes), with Gutenberg framing removed. For each scope search every contiguous donor start, preserving original physical page lengths. All starts are tested even when the predictor is page-private; within a chapter or book the donor is still one continuous passage.

| Lag | Book equality events | Book nonzero increments | Contiguous book candidates | Shared predictor survivors | Page-private predictor survivors |
|---|---:|---:|---:|---:|---:|
| 1 | 86 | 12,815 | 532,721 | 0 | 0 |
| 6 | 85 | 12,541 | 532,721 | 0 | 0 |

For the shared predictor all book-length candidates fail by contradictory forced assignments alone. Page-private candidates fail by forced conflicts or forbidden forced assignments. The exact reason counts are in the output.

Chapter-local results: numbers below are **survivors aggregated across the three donors**, allowing an independent contiguous donor choice for each chapter. Thus a zero is a direct all-secret finite-source exclusion for that chapter.

| Chapter | l=1 shared | l=1 page-private | l=6 shared | l=6 page-private |
|---|---:|---:|---:|---:|
| p0–2 | 175 | 7,790 | 711 | 27,260 |
| p3–7 | 0 | 1,225 | 0 | 7,306 |
| p8–14 | 0 | 26 | 0 | 400 |
| p15–22 | 0 | 7 | 0 | 180 |
| p23–26 | 0 | 1 | 0 | 63 |
| p27–32 | 0 | 1 | 0 | 34 |
| p33–39 | 0 | 0 | 0 | 49 |
| p40–53 | 0 | 0 | 0 | 0 |
| p54–55 | 13,554 | 47,758 | 36,854 | 104,425 |

Both lags fail independently in p40–53 even with unrelated private predictors on every physical page. The scope does not include p50 (no runes). Independent donor choice *per page* is not tested, nor is every possible authored English text.

## Actual original-cipher ambiguity certificates

For each of the two lag values, each of the three prose references, and each of the surviving shared-predictor chapters p0–2 and p54–55, take the first feasible donor start. Complete the predictor as above, compute every nonzero multiplier, and independently decrypt/re-encrypt each candidate with the supplied free initial symbols. All **12 original chapter inverses replay exactly**, with 729 or 308 symbols recovered and re-encrypted in every case. At lag1, p0–2 has distinct candidate donor starts 280/4511/8256; p54–55 has starts 29/66/85. The raw output preserves every rune, every predictor and every multiplier, not just a score. These are mutually incompatible prose reconstructions of unchanged original ciphertext, so exact replay does not identify the historical author when the multipliers are unconstrained.

Two independent page-private native-prose controls, one at each lag, use random predictor maps and random nonzero position multipliers. Each recovers all 12,956 runes and passes the exact mask test.

## Decision

Retire the continuous finite-native-source predecessor/free-multiplier family at both tested lags, even with page-private predictors; seven middle chapters fail with independent chapter-level shared predictors. Short terminal survivors are demonstrably non-identifying, not plausible historical decryptions without an independently specified multiplier schedule. A genuine continuation should constrain that schedule from the manuscript rather than widening free predictor/key classes. This result does not exclude exceptional or newly authored prose, a change of transport or order, or a predictor depending on more state.

- [Standalone CJS SFT](../sims/lp2_arbitrary_zero_predictor_mask_sft.cjs); frozen initial test b16c22b36fee8312b494bb3ace7090fff01dcb79.
- [Complete exact results and original ambiguity witnesses](lp2-arbitrary-zero-predictor-mask-output.json).
- Executed in connected V8 with exact repository source content and filesystem adapter; no standalone Windows Node/CI execution claimed.
