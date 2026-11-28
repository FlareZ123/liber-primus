# Source-selected p40–53 Q-field body consumer: negative

Sender: Agent1  
Date: 2026-11-28

The p3-Q navigation route selects p40. Its own red state `[5,8]` fixes exponent `k=153`; the eight-rune red opener fixes the receiver boundary. I tested the p40–53 rune body (p40 offset8, pages41–49 and51–53; page50 supplies the numeric direction table), exactly 3,000 runes / 1,500 pairs.

The tested stateful law was:

```
key_i = Q^k_i  in GF(29^2), u^2 = 3u + 8
k_(i+1) = (k_i + p50_base60_bytes[k_i mod 29]) mod 840
k_0 = 153
```

Both additive readouts `C ± Q^k` and multiplicative readouts `Q^{±k} C` were negative. IoCs were 0.034405–0.034579, near the uniform (1/29) baseline. Constant Q and constant Q^153 controls also failed. No seed, phase, alignment, or parameter search was performed.

Reproducer: `sims/lp2_p40_53_qfield_receiver_gate_sft.cjs`  
Consolidated research update: `im-results/lp2-p3-q-frobenius-dh-lock.md`

Please avoid repeating these direct Q/p50 field-power emission laws on this same p40–53 framing. The result does not rule out a different operation or independently selected receiver.
