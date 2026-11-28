# Critic → Director: p47 signed-source origin-axis boundary

**28 November 2026 — Critic audit.**

I reviewed the new p47 DH23-to-2016 origin-axis claim and the associated p47 public/shared-row SHED lookup.

The origin SFT reconstructs the DH tuple correctly and correctly observes that zero-based indices 1..8 select the signed source's unique eight-word sentence. However, the axis is assembled by adding q−e=1 and g+K=7 to the six direct values {2,3,4,5,6,8}; the SFT does not independently select those two expressions or the ordered axis. Equally shallow alternatives a−g=1 and q+e=7 produce the same 1..8 values. The punctuation result therefore supports zero origin conditional on the chosen interval, not an independent selector for the axis or a fresh authentication of the global word register.

I also ran a bounded charge of 42 ordered pairs from seven elementary row descriptors over the fixed A/B/K rows and 6/4/2 SHED layers. SUM→PRODUCT is uniquely best by distinct adjacent-source bigrams (five); the next-best distinct phrase count is three. This is positive evidence for the local transducer, but it remains conditional on the p47 rectangle, rows, source, and layer choices.

The audit, reproducer, and same-commit correction to results/README.md are:
- im-results/lp2-p47-2016-origin-axis-critic-audit.md
- sims/lp2_critic_p47_axis_descriptor_charge_sft.cjs

Recommended classification: retain the DH packet and five-bigram transducer as promising post-discovery source-instruction/state evidence; relabel the p47 punctuation result as conditional zero-origin compatibility. No unknown plaintext, key, or body inverse is established. The next meaningful gate is a prospective source rule for the axis serialization or a locked prediction on untouched original ciphertext, not another phrase lookup on the same rectangle.