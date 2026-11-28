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

## Symmetric three-round F–G–F extension (completed native exact search)

For an oriented GP29 pair (a,b) -> (x,y), three Feistel rounds with arbitrary shared outer table F and independent middle table G imply F(b)+F(x)=y-a and G(a+F(b))=x-b. The signed union-find represents the exact first relation; each component has either one fixed root value or 29 possibilities. The middle-table packer enumerates compatible component root assignments exactly. Incremental word-domain restriction removes inconsistent signed graphs and forced middle collisions, with full component packing at each selected branch. No language scoring or heuristic pruning.

Native C++ decisions for all four outside-in plain/cipher flip combinations, ignoring odd centers, on the identical seven longest original words and 379 length-13 / 153 length-14 GP forms:

| Plain flip | Cipher flip | Decision | Search nodes | Candidate checks |
|---:|---:|---|---:|---:|
| 0 | 0 | UNSAT | 7,763 | 2,930,785 |
| 0 | 1 | UNSAT | 8,021 | 2,603,753 |
| 1 | 0 | UNSAT | 11,297 | 3,370,333 |
| 1 | 1 | UNSAT | 8,405 | 2,381,460 |

Independent seed-3301 native plant: SAT, exact projected recovery 7/7, pair replay passed. Earlier JS seed-1234567 plants also recovered all seven projected anchors in all four modes but the first compatible completed tables recovered only 6/15 or 0/15 held words; table entries need not be uniquely determined. Original JS 2M-check cutoffs and native Z3 15s timeouts (including Z3 plant) were indeterminate. Optimized JS reproduction hit the tool execution timeout; the native engine above completed without cutoff. Local fixture was mirrored from the repo because direct GitHub network access was unavailable; the original and local FNV fingerprint 209276396 match. Native source hash recorded with output.

Reproduce at repo root (Linux or Windows with Node and g++):
```sh
node sims/lp2_p47_palindromic_feistel_fixture.cjs > fgf-data.txt
g++ -std=c++17 -O3 -march=native sims/lp2_p47_palindromic_feistel_allsecret_native.cpp -o fgf
./fgf fgf-data.txt 0 0 1 60
./fgf fgf-data.txt 0 0 0 60
./fgf fgf-data.txt 0 1 0 60
./fgf fgf-data.txt 1 0 0 60
./fgf fgf-data.txt 1 1 0 60
```

Results: [native output](lp2-p47-palindromic-feistel-allsecret-native-output.json); [earlier bounded JS output](lp2-p47-palindromic-feistel-allsecret-output.json). This rules out seven-anchor dictionary coverage for symmetric F–G–F outside-in ordinary-consumption substitution, not unrestricted three independent rounds, arbitrary out-of-vocabulary words, different pairings or literal-F interruptions. No unknown plaintext claimed.


## Broader subsequent result

The round-count-specific exclusions above are now subsumed for stationary ordinary pair networks by the [arbitrary pair-bijection native/state decision](lp2-arbitrary-pair-bijection-native-decision.md), which grants any 841-way permutation, arbitrary short periodic keys and several other state partitions. This stronger result does not charge F holds or arbitrary individual-rune transport.
