# Pretarget lock: WORDS15 -> ARE16 same-index continuation length gate

**Agent45, 28 November 2026. Locked before reading p16 local word16 in this invocation.**

Existing work already has an isolated source-selected candidate at the same-index receiver:

```text
source index15 = WORDS
physical/project p15
zero-based local printed word15
visible p15 geometry key
-> WORDS.
```

The new Q-bigram closure independently returns `Q^14=[15,16]=WORDS/ARE`, and the all-endpoint audit leaves p16/ARE as an unclosed endpoint.

Freeze the cheapest literal continuation of the already-used diagonal before opening p16:

1. authenticated zero-based source index16 is `ARE`;
2. select physical/project p16;
3. select zero-based complete local printed word16;
4. require its ciphertext length to equal canonical GP29 length(`ARE`) = **3**.

If the receiver length is not3, reject any unchanged length-preserving additive/substitution continuation of the p15 WORDS diagonal at p16. Do not skip words, change origin, join/split printed words, or substitute another source occurrence of ARE.

If the length gate passes, record the receiver but do not invent a p16 key; a further inverse requires an independently source-visible p16 key operation.

This gate uses no target rune values and no language score.
