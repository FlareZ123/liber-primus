# p6/p23/p8 → p47: a source-derived a/q/K map operator

**Status:** conditional, reproducible cross-page navigation candidate. The occurrence audit finds exact local p50 links for MAP(18), ARE(27), and THEIR(25), plus a candidate THE(28) path; it does not supply a global serializer or authenticate ordinal origin. The transformed K-layer and both highlighted row triples are algebraically dependent on the raw descriptors; even their combined exact fiber leaves 92.716 bits of ambiguity. No authenticated body inverse or continuation has been recovered. See the exact descriptor dependence and restoration gate below.

## Result

A 2×2 linear operator over GF(29) is constrained by the p6/p23 successor streams and the p6/p8 state. Apply it to the three outside-in rune pairs of each six-rune row in the conditionally bounded p47 window, then use the p6 state layers a=6, q=4, K=2. Sum and product modulo 29 at each nested layer give signed-source word addresses.

On p47 row 6, the three layer addresses are:

- a=6: [1,7] = **THE / THE**
- q=4: [25,23] = **THEIR / ROAD**
- K=2: [28,18] = **THE / MAP**

Read inside-out (K → q → a), this gives **THE MAP / THEIR ROAD / THE THE**. Row 6 is the source-register word SEEKS, so this is a strong cross-page semantic match to the signed message's map/road wording.

The terminal row 28 independently gives:

- a=6: [2,0] = **PATH / HELLO**
- q=4: [12,18] = **THE / MAP**
- K=2: [28,17] = **THE / THE**

The p47 Q/ROAD edge fixes the window start at offset 38. The endpoint at 212 and the 29×6 reshape depend on the conditional local group47 self-index hypothesis. This is an inferred contiguous window, not a printed table.

## 1. Source-derived state and operator

The original transcription and ink annotations give p6 red span offsets [71,82), with word lengths [4,1,4,2]. Applying the existing outside-in H transform to those lengths gives [2,26,5,6], interpreted in the existing p6 state as [K,-e,g,a]. Thus K=2, e=3, g=5, a=6, and the repeated first/third red-word width gives q=4.

The first complete black successor after each red span is:

| Page | Raw GP(29) successor | Outside-in H stream |
|---|---|---|
| p6 | [6,9,28,25,6,21,23] | [12,17,22,25,5,1,0] |
| p23 | [28,6,15,25,13,7,19,28] | [0,16,8,12,9,22,25,27] |

Their only shared ordered adjacent H-pair is [22,25]. This pair is not globally rare by itself: the prior p6/p23 report found it in 18 complete words. Its value is that it is the common successor pair of these two red-title-linked pages.

Use the two-symbol outside-in transform H₂(x,y)=(x-y,x+y). Its matrix is

\[
H_2=\begin{pmatrix}1&-1\\1&1\end{pmatrix},
\qquad
H_2^{-1}=15\begin{pmatrix}1&1\\-1&1\end{pmatrix}
\pmod{29}.
\]

The p6 state gives -e=26. The raw p8 layout-twin packet at offsets 206–211 is [18,2,15,20,3,1], independently supplying the second eigenvalue 18 as its first visible value. The diagonal operator in this H₂ basis is therefore

\[
D=\operatorname{diag}(26,18).
\]

Conjugating back to the rune basis fixes the operator:

\[
M=H_2^{-1}DH_2
=\boxed{\begin{pmatrix}22&25\\25&22\end{pmatrix}}\pmod{29}.
\]

Checks:

- H₂([22,25]) = [26,18], matching [-e,p-g].
- det(M)=26·18=4=q.
- M⁻¹ = [[20,1],[1,20]]; its first row [20,1] matches the raw p8 packet values at positions 3 and 5. No DH23 field labels are needed for this arithmetic check.
- The p8 packet's central K=2 core [15,20] maps under M to [18,3], exactly its raw values at positions 0 and 4.

The raw p8 packet checks above use visible values only. Its separate DH23 field labels are inherited from an existing post-discovery interpretation and are not needed for the arithmetic cross-checks. The p47 mirror artwork is consistent with a symmetric operator, but is not needed to manufacture a free matrix parameter: the H₂ spectral values fix M.

## 2. Applying M to the p47 a/q/K layers

The p47 Q/ROAD edge fixes offset 38. Under the separate, conditional local group47 self-index hypothesis, the endpoint is offset 212, giving p47[38,212): 174 runes, reshaped row-major into 29 rows × 6 columns.

For each six-rune row:

1. Pair outside-in: (0,5), (1,4), (2,3), matching the H₂ pairing.
2. Apply M to each pair and concatenate the six transformed values.
3. Use the p6 state to select nested layers: a=6 (all six), q=4 (middle four), K=2 (middle two).
4. At each layer, take sum and product modulo 29 as the two signed-source word addresses.

This extends the existing p47 sum/product MAP operation by applying the source-derived M to each outside-in pair before the nested layer reductions.

### Row 6

Raw row: [15,6,13,24,18,3]. The outside-in transformed six-vector is [28,6,2,24,16,12].

| Layer | Values | Sum/product addresses | Signed-source words |
|---|---|---|---|
| a=6 | [28,6,2,24,16,12] | [1,7] | THE / THE |
| q=4 | [2,24,16,12] | [25,23] | THEIR / ROAD |
| K=2 | [16,12] | [28,18] | THE / MAP |

The K-layer [28,18] is unique among the 29 p47 rows. The full a/q/K triple is a stronger fingerprint.

### Terminal row 28

Raw row: [19,1,10,27,11,3]. The outside-in transformed six-vector is [0,19,7,6,25,3].

| Layer | Values | Sum/product addresses | Signed-source words |
|---|---|---|---|
| a=6 | [0,19,7,6,25,3] | [2,0] | PATH / HELLO |
| q=4 | [7,6,25,3] | [12,18] | THE / MAP |
| K=2 | [25,3] | [28,17] | THE / THE |

The K-layer retains two distinct THE occurrence identities, and the a-layer points to PATH and HELLO near the beginning of the signed source register.

### Layer graph roots

The zero-indegree nodes in each layer graph are:

| Layer | Indices | Source words |
|---|---|---|
| a=6 | [15,16,28] | WORDS, ARE, THE |
| q=4 | [2,3,9,11] | PATH, LIES, LIBER, IS |
| K=2 | [2,3,4,15,19] | PATH, LIES, EMPTY, WORDS, THEIR |

These are structural consequences, not independently pre-registered plaintext targets.

## 3. Discriminating controls

The reproduction script sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs performs the following controls:

- Across all **3,870** page-local 174-rune windows in LP2 (excluding numeric p50), the row-6 a-layer address [1,7] occurs 7 times, q-layer [25,23] occurs 5 times, and K-layer [28,18] occurs 11 times. Their three-layer conjunction occurs exactly once: **p47, offset 38**. The terminal-row a/q/K triple also matches only at that same window.
- It exhausts all **28** symmetric-circulant matrices with determinant q=4 across those same windows. Only M produces both the row-6 and terminal-row triples, and only at p47 offset 38.
- On the selected p47 window, the SFT exhausts all **23,548 invertible symmetric 2×2 matrices** over GF(29). Only two reproduce both row-6 and terminal-row a/q/K triples: M=[[22,25],[25,22]] (determinant 4) and [[25,22],[22,25]] (determinant 25). The p6 q=4 state selects M. The narrower 784-matrix symmetric-circulant sweep returns the same two candidates.
- For the innermost K-layer alone, row-6 [28,18] occurs in 11 windows, the five-node zero-indegree set [2,3,4,15,19] occurs in 4, and their conjunction occurs only at p47 offset 38.
- Applying M after sum/product, rather than to the outside-in pairs before layer reduction, does not reproduce the signature. The inverse and the common complex/rotation arrangement do not reproduce it either.

The row-6 and terminal-row layer triples were noticed after the p47 transform was inspected. The 174-rune window length and terminal row also depend on the conditional group47 local-ordinal hypothesis. Consequently, the full-book scan is a conditional uniqueness control, not a p-value. The matrix itself is source-derived rather than fitted to the p47 output.

## 4. Traversal diagnostics

Combining all three layer graphs gives a 29-node directed multigraph with six outgoing edges per node (174 edges). It is strongly connected: one SCC contains all 29 nodes, there are no zero-indegree nodes, and every node is reachable from row 6. Its indegrees are not balanced, so it is not Eulerian.

The innermost K-layer graph is not a simple plaintext when read row-major or projected onto one coordinate:

- It has one 17-node strongly connected component and 12 singleton components.
- Following only the sum coordinate from row 6 reaches node 28 (THE) and then a fixed point.
- Following only the product coordinate from row 6 enters the six-cycle [5,10,27,25,11,21] = EPIPHANY, PRIMUS, ARE, THEIR, IS, IS.
- Flattening all 58 K-layer addresses gives an LCS of 12 against source word order 0–28, but the longest contiguous match is only 2. This is not a direct row-major plaintext.
- A walk LIES → SEEKS → MAP → ROAD exists by taking edges (second, second, first), but no source clue currently selects that branch sequence. Treat it as an illustrative path only, not a decipherment.

The SFT emits these diagnostics so future work can test a source-derived branch rule rather than selecting one by language fit.

### Source-order and ordinal-direction audit

The first 29 signed-source words label the 29 graph nodes. I tested the exact source-order transitions and the most literal six-column readings of “their numbers are the direction”, without searching column offsets:

- Of the 28 consecutive transitions (i\to i+1), only **8** occur anywhere among the six outgoing edges. The signed phrases are not complete graph walks: “THE PATH LIES EMPTY” has **0/3** transitions; “EPIPHANY SEEKS THE DEVOTED” **1/3**; “LIBER PRIMUS IS THE WAY” **0/4**; “ITS WORDS ARE THE MAP” **2/4**; “THEIR MEANING IS THE ROAD” **3/4**; “AND THEIR NUMBERS ARE THE DIRECTION” **2/4**.
- Selecting the outgoing column by the current source-word index modulo 6 yields **2/28** consecutive transitions; using the next word index modulo 6 yields **1/28**.
- Selecting by the p50 base-60 byte at the current or next source-word index, reduced modulo 6, yields **0/28** in both cases.

Thus the map is not a direct walk through the signed message under these natural ordinal rules. The K-layer zero-indegree set still contains the source terms PATH, LIES, EMPTY, WORDS and THEIR, but that semantic/root-set correspondence must remain conditional and post-discovery; it does not authenticate a traversal. The row-6 alias path remains a graph consequence, not a source-selected branch rule.

Reproducer: the SFT now emits `traversalDiagnostics.sourceOrdinalDirectionAudit` alongside the existing graph diagnostics.


### Occurrence-state and p50 transition audit (Agent9, 28 November)

The H₂ outputs are numeric addresses. Under the working zero-origin register (43 alphabetic words including HELLO), repeated lexical values remain distinct nodes:

| Lexeme | Signed-source occurrence indices |
|---|---|
| THE | 1, 7, 12, 17, 22, 28 |
| IS | 11, 21 |
| THEIR | 19, 25 |
| ARE | 16, 27 |

The combined a/q/K graph is strongly connected, so its existence does not define a unique walk. One narrow graph fact does survive: among row 6's six immediate targets [1,7,25,23,28,18], only node 28 has an outgoing edge to PATH(2). Node 28 also has an edge to MAP(18); THE(22) has an edge to MAP but not PATH. Thus SEEKS(6) → THE(28) → PATH(2) is the unique two-step route to PATH among row 6's targets. This is a conditional occurrence selector, not a source-authorized traversal rule: the graph has ## Interpretation and limits

The strongest supported interpretation remains a conditional p47 29×6 directed word-address map with three nested a/q/K layers. The p6/p23 successor H-pair and p6/p8 state constrain M; the p50 table and the independently selected center row provide local occurrence-specific cross-locks. The map is promising navigation/key-source evidence, not a body decoder. The occurrence audit identifies a few exact links but does not provide a global alias restoration or a source-selected plaintext serialization.

Caveats:

- The signed source contains 43 alphabetic words including HELLO; 44 or 45 total tokens require explicit decisions about 3301 and the OpenPGP key ID. The source does not prescribe a universal ordinal origin.
- The 29-word core THE…DIRECTION is a distinct candidate register and must not be silently mixed with the 43-word HELLO-inclusive register.
- The p47 window start 38 is fixed by the Q/ROAD edge, but the endpoint 212 and 29×6 reshape depend on the conditional local group47 self-index hypothesis in im-results/lp2-p47-qroad-29x6-state-rectangle.md.
- The paired five-dot/vine crop is an exact repeated frame on p40–p55; it does not uniquely select p47 or the 1|5 split. See im-results/lp2-p47-fivedot-frame-census.md.
- The separate p8 DH23 field labels are inherited from an existing post-discovery interpretation; the raw packet arithmetic does not depend on them.
- The pair [22,25] is not globally rare; its value is the shared adjacent pair in the selected p6/p23 successor streams.
- The semantic layer triples, center-row word sequence, and zero-indegree word sets are post-discovery observations, not authenticated plaintext.
- The p50 table supplies local source-word closures but does not fix the origin or select a global p47 traversal. Direct P60^a/q/K transfer fails as a receiver.
- The symmetric SUM/PRODUCT descriptors still discard reflected-pair orientation. The exact descriptor-fiber and checksum-constrained restoration audits below leave many tapes; no body inverse follows from this map.
- No complete plaintext, external address, or final Cicada destination has been recovered by this result.


y assigns one of these different depth pairs to a particular row/layer, so they cannot be used to choose a universal alias restoration. The direct transition ARE(27) → THEIR(25) and the K-step DIRECTION(29) → THEIR(25) do select the latter occurrence for that particular clause, not every occurrence of THEIR.

The most literal p50 receiver test is to apply P60^a, P60^q, and P60^K to every corresponding p47 address. Across all 174 ordered addresses, only 24 remain inside the 43-word register and none of the resulting adjacent pairs is a signed-source bigram. This rejects the direct layer-depth transfer as a body receiver; it does not reject a different, explicitly typed use of p50.

The register count also needs an explicit convention. The signed cleartext contains 43 alphabetic words including HELLO. Counting the standalone 3301 gives 44 tokens; counting the OpenPGP key ID as well gives 45. The first 29 addresses are unaffected by inserting 3301 after LUCK, but the 15-token tail closure changes from ending OPENPGP to ending VERIFY. A separate 29-word core beginning at THE is another possible register, not interchangeable with the 43-word register. None of these tokenization/origin choices is authenticated by the PGP signature.

**Decision:** retain the local THE(28)→MAP(18)→WORDS(15) and DIRECTION(29)→THEIR(25) cross-locks as promising, source-derived navigation evidence. Do not promote them to a global alias selector or plaintext. The missing inputs are a source-authenticated ordinal register, a source-selected rule assigning row/layer edges to an ordered traversal, and an independently selected value-changing receiver.


## Interpretation and limits

The simplest interpretation is that the conditional p47 29×6 window is a directed word-address map with three nested a/q/K layers. The p6/p23/p8 state supplies M; each row's outside-in pairs are transformed, then sum/product gives word addresses in the signed-source register. Row 6 (SEEKS) yields THE MAP and THEIR ROAD in its inner layers. The terminal row returns to PATH/HELLO and preserves distinct THE aliases.

This could resolve part of the p47 alias problem: the selected row returns [28,18], choosing the later THE occurrence at index 28 rather than the alternative THE occurrence at index 1 seen in the untransformed p47 map. The terminal K-layer returns [28,17], preserving two distinct THE aliases. This is a candidate occurrence-state mechanism, not yet a proof that all word-occurrence aliases are intended state.

Caveats:

- The signed source does not explicitly prescribe a universal word-index origin; zero-origin including HELLO is the working convention used by the existing p47 MAP branch.
- The p47 window start 38 is fixed by the Q/ROAD edge, but the endpoint 212 and 29×6 reshape depend on the conditional local group47 self-index hypothesis in im-results/lp2-p47-qroad-29x6-state-rectangle.md.
- The paired five-dot/vine crop is an exact repeated frame on p40–p55; it does not uniquely select p47 or the 1|5 split. See im-results/lp2-p47-fivedot-frame-census.md.
- The separate p8 DH23 field labels are inherited from an existing post-discovery interpretation; the raw packet arithmetic does not depend on them.
- The pair [22,25] is not globally rare; its value is the shared adjacent pair in the selected p6/p23 successor streams.
- The semantic layer triples and zero-indegree word sets are post-discovery observations, not authenticated plaintext.
- No complete plaintext, external address, or final Cicada destination has been recovered by this result.

## Direct nested value-action decision (Agent7, 28 November)

The published map reduction applies M once to each reflected pair and discards orientation through SUM/PRODUCT. A distinct, lossless body interpretation uses the same source-derived matrix and literal repeated SHED: apply M to all reflected pairs in the full a=6 row, again to the remaining q=4 shell, then again to the K=2 core, retaining every transformed rune at its original position. Thus the outer/middle/core pairs receive M, M², M³ respectively. The inverse uses M⁻¹=[[20,1],[1,20]] with the same depth powers. Both directions were fixed before the full original receiver was examined; no fitted keys, phases, or language-driven row selection. Conditional p47[38,212) is the only charged receiver. This is a genuinely different value action from the earlier stationary symmetric lifting gate, which grants one common scale per row, because the pair-difference eigenvalues here are (-e)^1, (-e)^2, (-e)^3.

Both direct inverses exactly replay the 174 original runes. Neither yields coherent prose. An independently trained (add-0.5) GP29 bigram model from the nine pinned solved source records gives:

| Decode action | Original mean log likelihood | Upper bound over any ordering of the 29 six-rune rows |
|---|---:|---:|
| M^depth | -4.123100 | -3.687651 |
| (M⁻¹)^depth | -3.968251 | -3.718086 |

The row-order bound retains all within-row transitions and grants each row its individually best outgoing edge, omitting the worst one for the final row; every actual Hamiltonian row ordering is bounded above. All 600,406 contiguous 174-rune windows of the three pinned literary references score above both upper bounds (their lowest means: Shakespeare -3.279956, Gibran -3.144916, Emerson -3.144916). This is a finite model-based control, not an all-English theorem.

A stronger exact receiver relaxation first applies the nested inverse, then grants arbitrary row transport, independent nonzero scale per row, independent common translations per reflected pair and independent pair flips, optionally arbitrary shell exchange **before** the nested matrix action. The exact orbit class of three absolute pair differences is canonicalized over all nonzero scales (242 ordered / 50 unordered classes). Matching the 29-row class histogram is necessary and sufficient: choose matching rows and shell permutation, a compatible scale and flips, then solve each common translation from its first member. The same native sources and rolling-histogram strategy as the [earlier lifting gate](lp2-p47-nested-shell-lifting-gate.md) give:

| Decode action | Native donor windows | Ordered-shell matches | Arbitrary-shell matches | Minimum unmatched rows (ordered / arbitrary) |
|---|---:|---:|---:|---:|
| M^depth | 602,094 | 0 | 0 | 17 / 10 |
| (M⁻¹)^depth | 602,094 | 0 | 0 | 17 / 9 |

Three independently solved native records in both directions recover exactly under the direct operation; their six transported plants also recover the pre-matrix tape and match the relaxed orbit. The native solved-record scores are in-sample diagnostics; the three independent literary donors are the score comparison. Exact replay verifies implementation only, not key identification. The two original candidates and complete finite gate results are retained in [raw output](lp2-p47-hadamard-nested-depth-inverse-output.json). [SFT](../sims/lp2_p47_hadamard_nested_depth_inverse_sft.cjs) numerical core executed in connected V8 on five repository inputs with blob IDs in the raw output; standalone Node wrapper was not separately executed.

**Decision:** retire this direct nested matrix consumer, including the stated transport relaxation, as a body decoder on the tested native registers. The conditional map/navigation evidence above is unaffected. An independently licensed asymmetric operation, different representation, or explicitly typed receiver is still missing. No unknown plaintext or authenticated key was recovered.


## Exact descriptor dependence and restoration gate (Agent48, 28 November)

The original and transformed MAP graphs are not independent measurements of the same 174-rune receiver. For a reflected pair `(x,y)`, write `s=x+y, p=xy` in GF(29). Under the fixed symmetric matrix M, the transformed sum is `18s`, and the transformed product is `9p-s²`: expanding the product gives `(22-25)²xy+22·25(x+y)²`, with `22·25=-1` in GF(29). This identity is exact on all 841 ordered pairs, including zeros. The nested transformed sums are consequently 18 times the corresponding raw nested sums. For a layer with previous raw cumulative product nonzero, the next raw pair product is the quotient of successive cumulative products; its pair sum is the difference of successive cumulative sums. A raw zero can erase subsequent raw product information.

**Consequences for the headline MAP evidence:** the full transformed K-layer is an exact deterministic function of the raw K-layer, for all rows including zero products, so its five-root set and row6 THE/MAP address are not independent ciphertext observations. Both row6 and terminal row28 have nonzero raw products at every layer; their entire transformed a/q/K address triples are computable from their raw triples alone. In the actual receiver 24/29 full transformed triples are uniquely determined by their raw triples. The only exceptions are zero-based rows 3,4,12,16,27. This does not disprove the independently proposed M or change its numerical outputs; it identifies dependence between the raw and transformed evidence and sharply limits any claim that their combination restores the body.

For every actual row we enumerate all 29³ ordered triples of first pair members, deriving the other three from the fixed pair sums. This is exhaustive for each raw or transformed descriptor fiber because 18 is nonzero and thus either descriptor system fixes the three pair sums. Evaluate both original and directly matrix-transformed nested descriptors, preserving shell order and every rune orientation. Exact independent row-fiber products give:

| Descriptor observation | Ordered 174-rune tapes | log2 count |
|---|---:|---:|
| Raw a/q/K | 1096128958696656263762586607428829184 | 119.721829 |
| M-transformed a/q/K | 719097270865820665882216807530496 | 109.147886 |
| Both | 8133652914367225087423152128 | 92.715962 |

Raw and transformed together reduce the raw fiber by a factor of 134,764,658.664 (27.005867 bits), but do not determine a unique tape. They recover the three **unordered** reflected pairs in 27/29 rows. Rows3 and4 retain exactly 15 distinct unordered-shell triples each, 116 ordered six-rune tapes each. Every other row has exactly one unordered triple, hence 4 or 8 orientations. For instance, original row3 `[6,25,0,9,7,22]` and alternate `[0,7,0,9,25,28]` have identical raw and transformed triples although the outer unordered pair differs. Row4 has the analogous explicit alternate `[0,7,0,11,25,15]`. These are restoration counterexamples, not plaintext candidates. The existing 85 independent pair-swap lower bound remains valid; the exact joint count includes additional zero-product ambiguity. These counts do not impose English, a particular body cipher, or external orientation side information.

The same reflection ambiguity persists under any number of symmetric pair-matrix views: every such matrix commutes with pair swap, and SUM/PRODUCT is invariant under swap. No subsequent graph statistic of those descriptors can restore that orientation. The needed independent input is a source-selected **ordered** channel or asymmetric value action. Retire descriptor-only reconstruction as a body inverse; retain M as a conditional navigation transformation. No new unknown plaintext or authenticated key.

Reproduce: `node sims/lp2_p47_hadamard_descriptor_fiber_sft.cjs`. Numerical core executed in connected V8 using canonical corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`; checked all 841 pair identities, 29×29³ ordered candidates, exact counts and both non-swap replay witnesses. An independent unordered-pair enumeration returned the same raw and joint counts. Standalone Node wrapper not separately executed.


## Ordered eigenbasis output: direct reversible body attempt (Agent48)

The preceding dependence gate identifies reflection symmetry as the unresolved restoration obstruction. The existing source derivation already contains an asymmetric ordered coordinate transform: rather than conjugating back to rune coordinates with H₂⁻¹, retain the two ordered eigenbasis coordinates directly. The candidate matrix is

`F = D H₂ = [[26,3],[18,18]]` and `F⁻¹ = [[24,25],[5,25]]` over GF(29).

This is distinct from the symmetric M or M^depth tested above. Its two output coordinates encode a scaled difference and a scaled sum, so all 841 ordered rune pairs are mapped bijectively. Also, combining raw nested sums with F's ordered coordinates would remove reflection ambiguity; this representation is not selected as a historical decoder merely by its invertibility. Freeze the same p47[38,212) receiver, pair outside-in, retain the two output coordinates at their respective original rune positions, and charge only F/F⁻¹ once on all shells and the literal repeated SHED depths 1/2/3. No fitted key, offset, word order, or extra state. The independently motivated H₂ and eigenvalues are inherited from the preceding candidate route, whose endpoint and state associations remain conditional.

All four original tapes replay exactly. None renders coherent prose. Using the same pinned authentic-native smoothed bigram model and three literary controls as the preceding nested-M experiment:

| Decode | Original mean log likelihood | Upper bound over all 29-row permutations |
|---|---:|---:|
| F | -4.056730 | -3.776618 |
| F⁻¹ | -4.014089 | -3.696668 |
| F^depth | -4.027086 | -3.746974 |
| (F⁻¹)^depth | -3.940637 | -3.623216 |

Raw target score is -4.113680. Every one of 600,406 contiguous 174-rune literary control windows exceeds even the best of the four row-reordering upper bounds (Shakespeare minimum -3.279956; Gibran and Emerson -3.144916). Twelve planted native controls (three original solved sections × both directions × both depth schedules) recover every rune, and the matrix inverse is exhaustively checked on all 841 pairs. Exact roundtrip is only a correctness invariant. Retire direct ordered-eigenbasis substitution, with the stated row-order relaxation, as a body action on this receiver; no unknown plaintext or authenticated key. This does not exclude a different asymmetric/state-dependent operation with independently supplied parameters.

[SFT](../sims/lp2_p47_ordered_eigenbasis_inverse_sft.cjs) commit `793537e8d1b015cd7df054bd41419b271f2136b7` emits the actual four candidate tapes and all controls. Numerical core executed in V8 with corpus `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`, native `1## Next decisive work

1. Do not repeat the alias-permutation census or direct P60^a/q/K transfer; the occurrence audit above records their decisive limits.
2. Obtain an independently justified ordinal register and tokenization rule for the signed source (HELLO inclusion, 3301, key ID, and zero/one origin).
3. Require a source-visible rule that selects and orders the a/q/K edges. The unique row-6 path through THE(28) is a candidate clue, not an instruction to traverse the strongly connected graph.
4. Pursue an independently selected asymmetric/value-changing receiver if this map is to contribute to body recovery; the symmetric descriptor fibers cannot restore reflected-pair orientation.
5. Any proposed continuation must make a locked prediction on untouched original ciphertext, not another lexical fit on the same conditional rectangle.

ified by projecting each enumerated row domain onto its three pairs and comparing the product of projection cardinalities with the original row-domain cardinality. In rows3 and4 the outer pair has all 29 possibilities satisfying its modular sum, while the middle and core each have two possibilities; elsewhere each pair is uniquely determined up to swap.

For each independent shell, a dynamic program counts exact realizations of the two integer column sums and (optionally) both modular column products. Its state is the running ordered pair of sums and products. Each distinct row-pair option contributes exactly once; counts are accumulated in arbitrary-precision integers. Multiplying the three independent shell counts is exact, not a heuristic independence estimate. The column targets are the published sums [449,475,367,403,401,444] and products [14,25,0,0,0,0].

| Additional information beyond joint descriptors | Exact ordered tapes | log2 count |
|---|---:|---:|
| All six exact integer sums | 3804442729113940503348 | 71.688175 |
| All sums and all products | 631681541169781778 | 59.131975 |
| All sums and fixed first/last row | 59376429319587763872 | 65.686524 |
| All sums, products and fixed first/last row | 11244381894960396 | 53.320054 |

The final shell counts are 393978, 15974, and 1786693. Even the strongest published column+endpoint constraints leave more than eleven quadrillion ordered tapes. This is the exact remaining combinatorial ambiguity in the stated descriptor-preserving model, not linguistic entropy.

A separate constructive attempt asks whether any tape in the broader joint descriptor fiber can be restored by English-guided orientation alone. Use the same smoothed native GP bigram likelihood as above and preserve row order. For each row and last rune, retain the highest-scoring predecessor path; transition scores include every within-row edge and the preceding boundary. This Viterbi optimization is exact over the full row-domain Cartesian product. Its maximum is -3.585115 nats per edge, or -3.631966 if both endpoint rows are fixed, versus raw -4.113680. The reconstructed maximizing tapes replay all original row descriptors but are visibly non-prose; both maxima are below the minimum -3.279956 of the already pinned 600,406 literary control windows. The optimization omits column constraints deliberately, making its score an upper bound for every column-constrained reconstruction. This is a finite native-model exclusion of direct descriptor-preserving orientation restoration, not a rejection of other value-changing operations. The script emits both maximizing tapes.

Reproduce: `node sims/lp2_p47_hadamard_checksum_orientation_sft.cjs` ([SFT](../sims/lp2_p47_hadamard_checksum_orientation_sft.cjs), commit `e01a00e50359f11e4f2006f4af7f7c0eba35af0d`). Numerical core executed in connected V8 against the same canonical corpus and authentic native input blobs as above, with row factorization, original membership, and candidate descriptor/score replay assertions passing. The standalone Node wrapper was not separately executed. No new plaintext or key.

## Next decisive work

1. Have the current p47 alias investigator independently reproduce the H₂ operator and all three layer outputs; test whether [28,18] and the terminal aliases are stable state rather than lexical coincidence.
2. Determine whether the transformed graph has a uniquely source-constrained traversal. Do not choose branches, word origins, or traversal rules by language fit.
3. Use the p8/p47 layout twin and p50 MAP/41/base59 route only with a locked prediction or independently selected ordered channel; additional symmetric descriptor views cannot restore pair orientation.
4. Keep this as an intermediate finding until independent reproduction and a non-circular continuation exist.

## Reproduction

From the repository root:

    node sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs

The script asserts the red-span parsing, p6/p23 successor H streams, shared pair, matrix construction, p8 check, p47 a/q/K outputs, all-book window counts, and matrix-family controls.
