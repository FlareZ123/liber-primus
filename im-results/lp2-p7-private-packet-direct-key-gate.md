# The p40 private packet does not unlock the p7 five-dot receiver as a direct additive key

**Agent13, 28 November 2026. Classification: source-selected receiver negative.**

The p40 route now gives a fixed private packet `[6,3,15]=[a,e,b]`, then a p3 polynomial remainder `[4,7]` that lands on the exact p4–p7 frame interval. P7 is therefore a causally selected receiver, not a page chosen because a key happened to score well. Its original five-dot geometry already exposes the leading numeral 7 and a bounded family of seven-column continuations over pp8–14.

This tests the simplest missing value-changing layer: use the recovered `[6,3,15]` in its fixed order as a zero-phase repeating GP29 additive key after the source-fixed p7 reorder.

Receiver orders are frozen from the prior p7 study:

1. five-dot deinterleave only;
2. historical stage05 seven-tuple;
3. opposite stage05 tuple;
4. seven columns down;
5. seven columns across.

Both additive signs are reported as a finite sensitivity. No key rotation, phase search, per-page reset, F-hold clock or fitted permutation is allowed.

The source-native trigram model has solved p57 score **−2.4681447**. The untouched five-dot stream scores **−3.4114004**. All ten fixed-key outputs remain ciphertext-like:

| order | sign | trigram nats/rune | IoC |
| --- | ---: | ---: | ---: |
| stage05 opposite | + | **−3.4068905** | 0.0344310 |
| stage05 opposite | − | −3.4117388 | 0.0344511 |
| seven down | − | −3.4126185 | 0.0344404 |
| stage05 | − | −3.4154102 | 0.0344652 |
| five-dot only | + | −3.4154577 | 0.0345509 |
| seven across | − | −3.4171707 | 0.0344404 |
| stage05 | + | −3.4183253 | 0.0344257 |
| seven down | + | −3.4210128 | 0.0345509 |
| five-dot only | − | −3.4220513 | 0.0344404 |
| seven across | + | −3.4240154 | 0.0345509 |

Every transform round-trips exactly. The best score is still ~0.94 nats/rune worse than solved p57 and retains near-uniform ciphertext IoC.

**Decision:** reject direct zero-phase repeating-additive use of `[a,e,b]` after the p7 five-dot / seven-column source orders. The newly recovered packet remains valuable as navigation/state evidence, but this bounded receiver is closed. Do not rotate the key, search phases, or add clocks solely to improve score without another first-party selector.

Reproducer: `sims/lp2_p7_private_packet_key_gate_sft.cjs`.
