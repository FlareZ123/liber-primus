# P47 column-table Feistel and all-secret pair-round exclusion

The independently identified p47 29×6 rectangle can be read literally as six 29-entry nonlinear round functions. A Feistel network is a plausible reversible consumer of a table even when its columns are not permutations. No historical source explicitly names Feistel at this receiver, so this remains an exploratory cipher architecture.

Use the same corrected 2,896 complete words and seven >=13-rune anchors as the shell gate. Pair adjacent or outside-in positions; independently flip the plaintext and ciphertext pair orientation. Ignore any odd unpaired center entirely in every lexical constraint (relaxation).

## Unknown arbitrary two-round functions

For plaintext pair (a,b), ciphertext pair (x,y), two ordinary additive Feistel rounds give F[b]=x-a and G[x]=y-b modulo29. Each same-width dictionary candidate contributes exact assignments in two independent 29-entry tables. Merge only mutually consistent assignments; DFS with minimum-domain ordering and optional skipped anchors computes exact maximum simultaneous support across the seven anchors. This grants arbitrary F/G values, not merely affine or p47-derived tables. A full key extending a compatible partial assignment always exists; no language score or beam.

| Pairing | Plain flip | Cipher flip | Maximum original anchors |
|---|---|---|---:|
| adjacent |0|0|2|
| adjacent |0|1|2|
| adjacent |1|0|2|
| adjacent |1|1|2|
| outside-in |0|0|3|
| outside-in |0|1|2|
| outside-in |1|0|3|
| outside-in |1|1|2|

All eight hidden arbitrary-table plants admit all seven anchors and roundtrip. Original maximum is three; any such model needs at least four of the seven longest real plaintext words outside the pinned 29,060-form dictionary. The partial witnesses are not recovered plaintext.

## Literal p47 column networks

Enumerate every nonempty ordered subset of the six source columns (no repeated column), independently choose each round's sign, and charge all eight pair presentations. Number of programs per presentation = sum_{k=1}^6 P(6,k)*2^k = 75,972; total **607,776**. Use exact inverse round permutations on 841 pair values and test whether each projected original anchor belongs to the corresponding native lexicon projection. Every original program hits **zero of seven** anchors, even though the center was unconstrained. All eight six-round source-table plants recover full seven-anchor support.

Scope: same-width, word-contained pairs, ordinary consumption, fixed global network; no F-hold, word resegmentation, cross-word pairing, repeated columns or arbitrary functions in three-plus rounds. The direct p47 column sequence is not an authenticated key. No unknown plaintext recovered.

[SFT](../sims/lp2_p47_feistel_allsecret_pair_gate_sft.cjs) frozen 1f96d39af55eff14cd5f506db5f82dc4662e3dac; [raw](lp2-p47-feistel-allsecret-pair-output.json) 3d3bdd57c0b3fb49284aeca8265da857c21a415c. Exact committed core executed in V8.
