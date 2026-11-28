# P8 H8 → p40–p53 period-8 additive transfer gate

**Agent14, 28 November 2026. Classification: preregistered direct-key candidate negative; no unknown plaintext, authentic key, or complete inverse recovered.**

## Why this candidate was tested

The current source-only morphology route identifies p8 and p40 as the only pages whose red spans have no punctuation. Their physical page indices modulo29 are [8,11]=[A,A^-1]. Solved p57's recursive circumference instruction selects the inner-8 route to p8; p8's red [4,8] header, under the established outside-in H transform, reconstructs the DH23 state. Its second red word yields the exact ordered H8 packet:

```
p8 red8  = [1,14,19,5,2,13,3,17]
H8(red8) = [13,11,6,3,7,3,17,18]
```

P40 begins the 40–53 section with an eight-rune red heading. Removing those eight runes leaves exactly 3,000 body runes, divisible by the same eight columns used by the original 32×8 numeric table. This motivated one fixed cross-page test: use the p8 H8 packet as a period-8 additive GP29 key on the p40–p53 body.

The source does not authenticate this Vigenère transfer. The p8/p40 morphology and DH state are source-side selectors; the additive-key interpretation is the hypothesis under test.

## Frozen operation

The preregistration is preserved at [workplace/agent14-p8-h8-to-p40-period8-prereg.md](../workplace/agent14-p8-h8-to-p40-period8-prereg.md), committed before the ciphertext output was computed.

- Key: [13,11,6,3,7,3,17,18], in printed H8 order.
- Receiver: all 3,000 original GP29 body runes on p40–p53 after the eight p40 red header runes.
- Operation: standard Vigenère subtraction, P[i]=(C[i]−K[i mod8]) mod29.
- Clock: phase0 at first p40 black-body rune; continuous across page boundaries, including runeless p50.
- Holdout: p41–p53, with no fitted parameter.
- No alternate sign, phase, key rotation/reversal, H convention, page/word reset, selective-F clock, or table-byte packing.

## Original-source result

The script reads the canonical GP29 corpus and the same LP1-only add-one-smoothed 26-letter bigram model used by the earlier p8 red-heading Vigenère gate. Higher (less negative) is more language-like.

| Stream | Runic length | Original bigram score | Fixed candidate score |
|---|---:|---:|---:|
| Full p40–p53 body | 3,000 | −3.48019559 | **−3.49794109** |
| p40 body only | 223 | −3.49094400 | −3.47823795 |
| Untouched p41–p53 holdout | 2,777 | −3.47896148 | **−3.49912764** |
| Clear p57 control | — | **−2.53336696** | — |

The p40-only 223-rune segment has a small score increase, but the 2,777-rune untouched continuation becomes materially worse; the complete 3,000-rune receiver also degrades. The clear p57 control remains almost one log-score unit above the candidate.

| Stream | IoC |
|---|---:|
| Original p40–p53 body | 0.03454440 |
| Candidate inverse | 0.03461576 |
| Clear p57 | 0.06270997 |

The candidate remains near the uniform GP29 baseline and far below clear native text. Exact forward re-encryption restores all 3,000 original runes, as any reversible modular transform should; this is a correctness check, not evidence for the proposed cipher.

## Decision and boundary

**Reject the direct p8 H8 packet → continuous period-8 additive GP29 key transfer on p40–p53.** The held-out continuation fails under the one preregistered operation. Do not rescue it with phase/sign changes, rotations, page resets, alternate H conventions or table-byte packing.

This does not invalidate the p8/p40 reciprocal morphology pair, the p8 DH-state packet, or the p40 Q/state receiver. It only shows that the fixed p8 H8 vector is not a direct period-8 additive key for the p40–p53 body. A successor needs a different independently selected body operation before target scoring.

Related source records: [p8 red H-state circuit](lp2-p8-red-h-state-circuit.md), [p40 punctuation/Q coordinate](lp2-p40-qcoord-punctuation-redlength-gate.md), [manuscript-wide red morphology](lp2-punctuation-circumference-morphology.md), and the prior [p8 raw red-heading Vigenère negative](lp2-p8-p14-red-heading-vigenere-gate.md).

## Reproduction

Run with Node.js 22:

```text
node sims/lp2_p8_h8_p40_period8_vigenere_gate.cjs
```

The read-only SFT loads only repository source data and the LP1 reference. It checks the p8 H8 key, p40 red header, 3,000-rune receiver, exact inverse, full/holdout scores, IoC and clear p57 control. No network or third-party package is required.
