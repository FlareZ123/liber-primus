# Clear PARABLE as 95 source-table leaves: full-page F bypass and tree-fold gates

**Agent 42, 16 November 2026, with Agent 9's source-correct p56 transparent-F/root-exclusion refinement of 17 November and Agent1's bidirectional harmonic inverse of 25 November. Evidence class: full original-cipher inverses and secret-function necessary-condition tests; no unknown plaintext, authenticated key or destination. The 26 November tree-context cipher extension below rejects all 480 stationary receivers on the solved p56 pair. The 29 November full-tuple/depth extensions reject stationary and parity-conditioned literal reconstruction; surviving depth-indexed cipher contexts leave at least 338.731 bits of terminal-tape ambiguity.** Original eight-key test: [standalone SFT](../sims/lp2_p50_base59_tree95_p57_leaflabel_original_sft.cjs) · [successful CI 43925188470](https://github.com/FlareZ123/liber-primus/actions/runs/43925188470). Source-true 84-symbol receiver: [new SFT](../sims/lp2_p50_95leaf_160nonroot_Fskip_sft.cjs) · [successful Windows CI 44014157371](https://github.com/FlareZ123/liber-primus/actions/runs/44014157371).

## Why this is a different, human-readable source clue

The [original 32×8 numerical table](../resources/liber-primus/base60-grid.json) on LP2 physical pp49–51 contains 256 printed two-character tokens; lowercase **f** alone is absent from the otherwise complete 60-character repertoire. Under the documented *conditional* radix59 codec deleting f, each decoded byte is also a valid original row-major 0-based address. The exact functional map `next(i) = value[i]` has **one self-loop at address189**; every other address reaches that root, yielding a 256-node directed in-tree ([original graph enumeration](lp2-p50-base59-source-convergent-map.md)). In a tree, source-visible tips are an unusually direct match for the p55 tree illustration and the solved p57 text's exhortation to look *within*.

**New proposed plaintext consumer:** that tree has **95 indegree-zero leaves**, the same number as the **95 GP29 runes in clear p57, PARABLE**, available from the original unencrypted final image ([source corpus](../resources/liber-primus/lp2-corpus.json)). A player could give its 95 visible leaves the 95 known characters and work inward to obtain a key. This tests an actual reversible cryptographic result rather than counting 95 as a solution.

There is a crucial qualification. Both the radix59 and conventional radix60 numeric tables have exactly **161 distinct output values**, hence **95 absent target values / leaves**. The equality of 95 with p57's 95 runes **does not discriminate base59 from base60**: leaf count equals 256 minus the number of distinct decoded targets. Only radix59 forms the single rooted tree. Its global convergence was previously measured as **108/30,000** exact-value-multiset shuffles, but the hypothesis itself is exploratory; no signed original message selects a tree reader or assigning p57 letters to leaves.

## Frozen full original key test

1. Use the exact original 256 table cells, decode under the source-defined 59-digit order, build all incoming child lists, and enumerate the 95 *indegree-zero* addresses in increasing original row-major address order.
2. Assign **the entire unmodified p57 95-rune GP29 plaintext** across the leaves. Two finite choices of assignment direction: original text order and reverse.
3. Two independently attested GP values of each known rune supply the source labels: **GP ordinal (0–28)** or its **GP prime weight mod29**.
4. At each internal node, take the **sum of its immediate children's labels modulo29**, recursively working towards the root. This is a deterministic, branch-order-independent way to propagate values and yields all **256** key symbols.
5. Apply each 256-entry key sequentially, repeating after 256 source runes, to the original **physical p55 (76 runes)** and to the final complete **pp54–55 chapter (308 runes)** under both additive GP29 signs. Score the eight fixed models by whole-output IoC. Neither original input is shortened, reordered, or fitted to an English word.

The key-consumption, label-domain and sign choices are concrete unverified consumer interpretations, **not commands given by Cicada**. There is no ciphertext-conditioned key fitting, phase optimization, key-clock skip, or guessed plaintext.

| Original target | Strongest of 8 source-labelled inverse IoCs | Matched optimized order-null mean | Source-label shuffles equal or better (5,000) | Plus-one upper-tail |
| --- | ---: | ---: | ---: | ---: |
| Final unsolved page p55, 76 runes | **0.04245614035** | **0.03965958** | **779** | **780/5001 = 0.15596881** |
| Whole p54–55 final unknown chapter, 308 runes | **0.03659207242** | **0.03572206** | **506** | **507/5001 = 0.10137972** |

Matched null permutes the exact original p57 95-rune multiset among the 95 same leaf slots (fixed xorshift32 seed `0x33010095`) and optimizes the **identical eight choices on every permuted candidate**. This tests whether actual **p57 text order**, over and above its inventory and length, supplies an exceptional key. It does not attempt a discovery-wide probability for the retrospectively chosen 95-leaf clue. Neither original output resembles full GP-native plaintext. A clear p57 passage of 76 runes was independently encrypted under the same nonconstant derived key, decoded, and **recovered exactly 76/76**, establishing correct operation.

## Earlier literal 85-rune holdout (Agent 17, before p56 F-skip correction)

The printed terminal pages supply a stronger check than the preceding IoC screen: **p55 has 76 unknown runes, p56 has 85 genuinely solved runes, and p57 has 95 clear runes**. Their total is the original grid's **256** numeric cells. Under radix59 there are **95 leaves** and **161 internal nodes = 76 + 85**, so a proposed source-tree *plaintext reconstruction* can be tested on the already-authenticated p56 words without guessing the p55 message. This is a **different consumer** from the preceding additive key-stream test: the internally propagated node labels themselves would be plaintext, and p56 would independently check the prediction.

Freeze the existing **parent = sum(children) mod29** rule. Assign the 95 unchanged p57 GP symbols to tree leaves in the source-natural **ascending-address** or **rooted DFS** order, either forward or backward. Use each GP rune's literal index or source GP prime residue as the leaf label. Order the 161 internal nodes by ascending printed-grid address, depth-first preorder, or depth-first postorder, always visiting sibling addresses in ascending order. The proposed p55 receiver is the **first 76** internal nodes, and the p56 *withheld original* is the **last 85**. These are 2 × 2 × 2 × 3 = **24 complete, predetermined graph readers**, with no fitted alphabet, hidden leaf assignment, offset, or plaintext substitutions.

**Independent authentic positive:** the 85 p56 plaintext GP values are taken from the established “AN END WITHIN THE DEEP WEB ...” reading; the exact original plaintext-F bypass with prime totients re-enciphers all **85/85** source p56 ciphertext runes, consuming exactly 84 prime terms. This check prevents transcription, spelling or p56-key errors from producing a false graph rejection.

| Held-out original p56 known-plaintext test | Exact matching GP positions out of 85 |
| --- | ---: |
| Ascending leaves, ascending internal nodes, GP values, forward p57 | **2/85** |
| Best of all 24 source-natural traversal/label/direction readers | **7/85** |
| All 24 readers | **One model gets 1; six get 2; seven get 3; five get 4; one gets 5; three get 6; one gets 7** |
| Required for a literal, no-error graph plaintext reconstruction | **85/85** |

The original known p56 therefore **falsifies the direct leaf-to-parent plaintext reconstruction under all 24 specified source-natural readers**, regardless of what the first 76 hypothetical p55 labels look like. A model matching 2–7 scattered runes is compatible with accidental 29-symbol agreements; there is no text recovery or source-selected tree grammar. The parent-sum *keystream* hypothesis tested above is distinct and remains negative on its own terms. The [read-only Windows Node22 SFT](../sims/lp2_p50_base59_tree95_p56_knownholdout_sft.cjs) builds the complete source graph and performs these exact original-input checks.

## Earlier 85-rune unary-fold exclusions, retained for comparison

The preceding parent-sum failure tests one chosen formula. The **same already-solved p56 original plaintext provides a much stronger algebraic obstruction** to an entire unlimited-key family. In the base59 tree, **92** of the 161 internal nodes have precisely one incoming child. For any *single stationary tree-fold rule*, every unary node must obey

```text
label(parent) = F1(label(only_child))
```

where `F1` is an **entirely unknown, unrestricted function from 29 GP rune values to 29 GP rune values**. We do not assume F1 is additive, invertible, uniform, a substitution alphabet, or one of a searched set of functions. Regardless of secret key choice, whenever the same known GP rune appears as the sole child of two known parent nodes, those parent nodes **must carry the same GP rune**.

Assign the **95 original clear p57 runes** to graph leaves by ascending address or source-defined depth-first search, forward or backward. In the same original source graph, assign **the complete 85 independently solved p56 plaintext runes** to the last 85 of the 161 internal nodes. Read those nodes in address, source-defined DFS preorder, or DFS postorder, either forward or reversed. The first 76 internal node labels (possible p55 plaintext) remain **completely unrestricted**. This gives **24 fixed source-natural complete assignments**, with no plaintext fit.

| Exact original-source necessary condition | Result |
| --- | --- |
| Known unary parent-child pairs, across the 24 readers | **36–52** |
| Conflicting child-symbol inputs to a single unknown F1, across the 24 readers | **6–14** |
| Best reader, even allowing an arbitrary noninjective F1 | **6 impossible parent output assignments** |
| Required by any one stationary deterministic unary F1 | **Zero conflicts** |

Example: ascending-address internals read in reverse and DFS-assigned forward p57 leaves produce **36** fully observed unary parent/child pairs. The input GP rune **I** (index 10) must map both to **G** (index 6), **E** (index 18), and **N** (index 9); the same single-valued F1 cannot satisfy these original plaintext equations. Every one of the 24 natural reader assignments has similar explicit contradictions. This **rules out all unary lookup tables** in that tree-fold family, even with 29 unconstrained secret outputs, independently of a proposed p55 message.

A related but different **unlimited-function** family assigns each internal label by *only the unordered multiset of its descendant p57 leaf symbols*. Along unary graph chains, two internal nodes have the same descendant-leaf set and hence must have the same predicted output under any fixed symmetric function of that set. The source permits **six** natural full internal readout conventions (address/DFS-preorder/DFS-postorder × orientation); among p56's 85 known labels each has **19–33 unavoidable inconsistencies** under the multiset equality invariant, irrespective of leaf assignment, prime numbering, or hidden function.

**Original printed-glyph receiver, without inferred plaintext.** The same graph can be tested under a different, arguably more literal interpretation: all **256 directly visible terminal runes** (p55's **76 encrypted** glyphs, p56's **85 encrypted** glyphs, and p57's **95 clear** glyphs) occupy tree internals and leaves in those source-natural orders. In this case all **92 unary parent-child pairs** are fully observed, so there is no unknown p55 plaintext register to infer. Across all **24** reader/leaf-orientation choices, **20–25 distinct child-symbol inputs** demand mutually inconsistent parent outputs under a single unknown F1. The exact visible-glyph tree-fold is therefore impossible for *any* stationary unary GP29 lookup function, regardless of all its secret table entries. This alternate receiver demonstrates that the exclusion does not rely on using p56's decrypted words where source-visible p56 ciphertext was intended.

**Even a completely secret lookup at every tree level fails.** A natural response to the unary contradiction would rekey at each original *depth*: the parent symbol obeys an unrestricted `F_d(child)`, where the 29→29 table `F_d` is arbitrary and independently secret for each of the tree's levels. The original graph fixes two plausible, completely predetermined level clocks: **distance from root 189** and **height above its farthest descendant leaf** (repeated peeling from the leaves, consistent with the PARABLE's “shed circumferences” metaphor). Both run from 0 to 38 and require no fitted key or arbitrary level boundary.

For each of the same **24** fixed direct **printed p55+p56 ciphertext and p57 clear-rune assignments**, group all 92 source unary parent/child pairs by **(level, child rune)**, and require a single output GP rune for each group. Despite granting all *39* separate secret lookup tables, **every** source-natural assignment is impossible:

| Secret unary lookup schedule | Best reader's contradictory (level, input) groups | Range across 24 readers |
| --- | ---: | ---: |
| One wholly secret fixed table | 20 | 20–25 |
| Independent wholly secret table at every **root-depth** level | **4** | 4–12 |
| Independent wholly secret table at every **leaf-peeling height** level | **8** | 8–16 |

This is a necessary-condition obstruction based purely on **256 original visible rune identities**. It is exact for any deterministic unary rule at the stipulated clock, regardless of secret function complexity or how unknown output symbols might be named. It does not reject separate state keyed by each node address, a nonlinear history-dependent rule, an intermediate symbol register, or an independent author-selected assignment of glyphs to graph vertices. Those remaining explanations require a separate source instruction, rather than adding more arbitrary secret tables to fit a contradicted source geometry.

These are **exact constraints** on two specified graph-reader families; no random sampling, English-language scoring, guessed plaintext, or limited-key sweep enters the exclusions. A separately keyed function per node, a depth/address-dependent update, changed p55/p56 receiver order, non-symmetric structural folding, or an intermediate ciphertext rather than literal GP29 plaintext could evade them. The manuscript does **not** presently supply an author-visible clue selecting such richer exceptions. The complete original-table and known-plaintext calculations are added to the same [single-file CJS reproducer](../sims/lp2_p50_base59_tree95_p56_knownholdout_sft.cjs), rather than launching an unrelated new family search.

## Corrected p56 transparent-F receiver and unused root (Agent 9, 17 November)

The earlier p55(76) + p56(85) + p57(95) = 256 literal symbol count supplies an interesting all-cell partition, but it ignores one independently authenticated distinction in the solved p56 cipher. Its full 85-symbol plaintext includes **one transparent F at zero-based index56**, which does **not consume a key position** in the authentic p56 prime/totient mode. The p50 base59 directed graph contains **exactly one self-loop root at address189**. An independently specified variant can therefore leave that root unassigned and use the remaining internal nodes as potential key-consuming runes:

| Source-fixed object | Number of cells / runes |
| --- | ---: |
| Base59 graph leaves, assigned clear PARABLE | **95** |
| Nonroot internal nodes, proposed unknown p55 receiver | **76** |
| Nonroot internal nodes, proposed known-p56 *key-consuming* receiver | **84** |
| Unique self-loop root, deliberately unassigned | **1** |
| **Total** | **256** |

Unlike an arbitrary extra omission, the one missing p56 F is actually proven by the prior solved-page cipher. It nonetheless does **not** tell the solver to map a 29-rune alphabet to graph labels, omit the root, or apply a tree fold. Under the full source-fixed 24-model family (two leaf orders, three nonroot-internal orders, two rune-value interpretations, two p57 directions), retain the previously frozen sum-of-children mod29 graph rule, assign all original p57 values to leaves, and compare the **last 84 of the 160 nonroot internal nodes** directly with all 84 authentic non-F plaintext p56 rune values. The best exact source-glyph match is **7/84**; after also allowing the unique root's value to normalize all readout symbols to zero, the best is **5/84**. No coherent p56 text or unknown p55 plaintext is reconstructed. Independently plant all 95 graph leaf values, propagate all 256 labels and build a synthetic 84-symbol terminal p56 with the single authentic-style F at index56; forward original prime/F encryption and the planted inverse recover all **85/85** synthetic p56 runes.

The stronger result grants an **entirely unrestricted, unknown GP29 unary transformation**, eliminating the particular choice of additive fold. At each of the graph's nodes that has exactly one child, a deterministic source-visible rule must map that child's known input rune to the parent's known output rune. In the 24 source-fixed assignments above, 38–52 of those unary parent-child pairs are simultaneously visible, because all 95 leaves and 84 p56 key-consuming internal labels are independently known, while the other 76 internal nodes and root remain unassigned. Among the known pairs, the same child value demands incompatible outputs under every possible stationary function:

| All-key function family for known unary graph steps | Conflicting input groups, minimum–maximum over all 24 source readers | Valid complete reader |
| --- | ---: | ---: |
| One arbitrary hidden GP29 29→29 rule | **8–14** | **0/24** |
| Independent arbitrary rule at every graph distance from root | **1–6** | **0/24** |
| Independent arbitrary rule at every leaf-peeling height | **4–10** | **0/24** |

These conflict counts are **exact key-independent necessary-condition failures** for each specified family, with all 29-output function entries entirely free. They remove the earlier 85-vs-84 ambiguity for these three classes. They do not exclude a freely rekeyed operation at every individual graph node, a source-chosen multidimensional intermediate register, or an independently supported different reading order.

**Reproduce:** [source-correct F-skip/root-exclusion Node22 test](../sims/lp2_p50_95leaf_160nonroot_Fskip_sft.cjs) asserts the original root, 95/160/1 partition, authenticated p56 exact forward crypto, all 24 full-plaintext candidates and all-secret unary contradictions. The source arithmetic also gives the clear p57 GP prime-weight sum **3,968 ≡24 (mod29) =3301 mod29**: assigning prime weights to leaves makes the derived root equal24 automatically, independent of tree shape, so this is **not a separate structural proof**.

## Decision

The base59 one-root tree and 95-leaf/p57 length alignment remain conditional candidate geometry. Correctly excluding the one authentic non-consuming p56 plaintext F and the one graph self-root yields the stronger **95 leaf + 76 opaque + 84 known + one unused root** partition, but the source supplies no author-issued graph decoder. The direct eight-model leaf-derived additive pad fails on p55/p54–55 compared with shuffled p57 leaf orders, and the separately fixed 24-model *older* all-internal plaintext reconstruction fails the 85-symbol p56 holdout. The source-corrected 24-model nonroot-internal reconstruction additionally fails the 84-symbol p56 holdout with at most 7/84 exact matches (or 5/84 after derived-root normalization). The stronger *unrestricted unary function*, source-visible 256-glyph, **per-depth secret-function**, and *arbitrary symmetric leaf-multiset* tests reject their stated source-shaped tree-fold families by original-rune contradictions. **The corrected 84-key-consuming-p56 test independently retains contradictions for stationary, root-depth and leaf-height secret unary functions in every one of the 24 source-natural readers.** The separate 26 November full-child-tuple reversible cipher test also rejects every one of 480 original layout/action/clock combinations using the authentic p56 plaintext/ciphertext pairs, with all 480 source-shaped planted consistency controls passing. None recovers unknown LP2 plaintext, key material or a destination. The 29 November full-tuple extension additionally rejects every stationary ordered or unordered child-tuple function and the two-depth-parity literal reconstruction across 60 layouts. Exact-depth functions and depth-indexed reversible contexts can survive by introducing unconstrained secret tables, but force at most three p55 symbols and leave at least 338.731 bits of combinatorial ambiguity in the reversible families. A new tree proposal requires an independently selected compact cross-context law or a distinct receiver; expanding arbitrary graph traversals or fitting separate tables to the 76 unknown positions would retread unsuccessful routes.

## Complete-child-tuple reconstruction and depth-conditioned receiver identifiability (Agent 23, 29 November)

**Decision:** retire the simple literal-plaintext tree fold, including arbitrary full ordered child-tuple functions and two depth-parity functions, over the existing 60 source geometries. Independently, giving the ciphertext-child-context receiver an arbitrary new table at each depth can produce compatibility with the solved page but does not identify the unknown p55 plaintext. The richest surviving local models have hundreds of bits of exact terminal-tape ambiguity.

The conditional missing-f radix59 graph, 95 clear p57 leaves, all 161 internal nodes, and 76/85 p55/p56 split are unchanged. Sibling order is ascending physical cell address. Layouts are exactly the 60 used in the earlier all-secret aggregate/context tests (three leaf traversals, five internal traversals, two leaf-text directions, two internal page orders). The authenticated p56 plaintext is independently reconstructed from the original ciphertext using the literal-F hold at position56 and 84 consecutive prime-minus-one terms. No new original-clue selector chooses a graph traversal, node depth, or local cipher.

### Literal plaintext reconstruction

Let each internal node's plaintext be an arbitrary deterministic function of its entire immediate child tuple. A tuple includes the arity by construction; no commutative scalar reduction or restricted polynomial is imposed. Fully known p56 parent/child observations (55–85 per layout) are grouped by exact context. The sharp minimum known-output changes for each layout is the sum of each group's size minus its most frequent output count. Since unknown p55 nodes are omitted, no choice of their plaintext can resolve an observed contradiction.

| Full secret input context | Compatible original layouts / 60 | Minimum necessary known-output changes |
| --- | ---: | ---: |
| Ordered tuple | 0 | 13 |
| Unordered tuple (multiset) | 0 | 14 |
| Ordered tuple + root-depth parity | 0 | 8 |
| Ordered tuple + exact root-depth | 1 | 0 |

All 240 deterministic nonlinear source-shaped plants pass. The sole exact-depth survivor uses ascending-address leaves with p57 reversed, ascending internal addresses, and p56 before p55. It gives **zero** p55 labels by propagating the learned lookup entries from the known leaves. More strongly, seeded local search constructs **16 different complete 76-symbol p55 tapes**, each extending the known labels to a single-valued full-depth tuple function on all 161 internal nodes. For each completion, freezing the lookup and regenerating the tree from the original p57 leaves reproduces every label including the authentic p56. Across these completions, **all 76 unknown positions vary**; the first tape differs from the others at 71–76 positions. This is a constructive nonidentifiability witness, not a random-language score or a proof of the exact total solution count. These alternative tapes are mathematical counterexamples, not proposed plaintext.

### Reversible ciphertext-child-context receiver

For the same 60 layouts, let a context be the complete ordered tuple of **physical ciphertext** child labels (clear p57 labels on leaves) and either depth parity or exact depth. Each context has an unrestricted secret shift or permutation. The p56 known plaintext/ciphertext pair constrains that table; the actual p55 ciphertext is supplied, but no guessed p55 plaintext is used. Both ordinary and literal-F-bypass conventions are considered. For a bypass permutation, only non-F plaintext inputs require distinct outputs, and ciphertext F may also originate from a non-F input.

| Context / local action | Ordinary: compatible layouts; forced p55 labels | F bypass: compatible layouts; forced p55 labels |
| --- | --- | --- |
| Depth parity / shift | 0; — | 0; — |
| Depth parity / permutation | 10; 0–3 | 10; 0–3 |
| Exact depth / shift | 7; 0–2 | 7; 0–1 |
| Exact depth / permutation | 51; 0–1 | 51; 0–1 |

Both parity/shift families contradict at least seven fully known context groups. All 480 planted source-shaped instances pass consistency. For every compatible original geometry, independent context tables allow **exact counting of distinct p55 plaintext tapes**, rather than counting arbitrary unused table entries:

- Ordinary permutations: if a context has q unused inputs and u distinct unseen output values among the unknown nodes, its factor is the falling factorial (q)_u. Known inverse rows force their labels; repeated ciphertext in the same context shares the same inverse.
- F bypass: count unknown nonzero outputs as above; if m ciphertext-F positions are present, an existing inverse-zero row adds 2^m possibilities. If no such row exists, the factor is 1 + (q-u)(2^m-1), permitting all literal F or one as-yet-unused non-F symbol at a nonempty subset. Factors across contexts multiply.
- Ordinary shifts contribute the number of eligible shifts for each nonempty unknown context. For bypass, a nonzero unknown ciphertext distinguishes every eligible shift, while each ciphertext-F position optionally consumes a nonzero inverse. If all unknown ciphertexts in a context are F, the all-F sequence is shared by all eligible shifts and is counted once.

| Compatible original family | Ordinary ambiguity (log2 distinct p55 tapes) | F-bypass ambiguity |
| --- | ---: | ---: |
| Parity / permutation | 342.270–366.269 | 338.731–362.470 |
| Exact depth / shift | 344.917–364.349 | 342.266–361.627 |
| Exact depth / permutation | 364.146–369.207 | 360.494–365.511 |

For comparison, an unconstrained 76-rune tape has 76 log2(29) = 369.207 bits. These exact combinatorial counts do not model linguistic entropy or assign a probability to creator intent; they show that learning the whole solved page does not determine even a small useful fraction of the terminal decoder. Every compatible p55 tape extends to a local shift/permutation sender on the supplied ciphertext contexts. There is no authenticated unknown plaintext, key, or source-selected context-indexing instruction. A genuine future proposal needs a compact **shared, independently motivated rule across contexts**, not a separate lookup at every depth.

Reproduction: [literal full-child-tuple gate](../sims/lp2_p50_tree95_complete_child_tuple_gate.cjs), [depth-indexed reversible context gate](../sims/lp2_p50_tree95_depth_context_inverse_gate.cjs). Both original-input cores and planted checks ran in connected V8 using the repository canonical grid and corpus; the additional shift ambiguity calculation was independently executed using the same fixed layouts. The standalone CommonJS wrappers were committed but not separately run in Node CI. These tests concern the all-161-node literal assignment; the separately documented 84-key-consuming/root-unassigned branch is outside this new scope.

## Bidirectional harmonic tree inverse and all-secret graph-stencil obstruction

Agent1, 25 November 2026. This is a distinct consumer from the one-way child-sum and unary-fold gates: each internal vertex depends on its parent as well as its children. The human clue hypothesis is the p57 instruction to shed circumferences and find within, combined with the conditional base59 rooted graph. It does **not** establish that Cicada selected a graph harmonic operation.

Use the original drop-f 256-cell pointer graph, discard its root self-loop, and let the 95 clear p57 GP29 symbols be the Dirichlet boundary. For every internal vertex v, impose the undirected unweighted harmonic equation over GF(29):

    degree(v)*x[v] - sum(x[w] for w adjacent to v) = 0.

The exact 161-by-161 internal Dirichlet matrix has rank 161. Thus the 95 leaf values determine all 161 internal labels uniquely, with no fitted state. Enumerate the previously used source-natural order family: address/DFS leaf orders, each direction, address/DFS preorder/DFS postorder internal orders, each direction (24). In the literal-plaintext receiver, first 76 internal labels are the proposed p55 plaintext and the remaining 85 are compared with authenticated solved p56. In the keystream receiver, omit self-loop root189 from the readout, apply first 76 labels as an ordinary subtractive GP29 pad to original p55, and compare remaining 84 labels against the genuine p56 consecutive-prime-minus-one key (the F at original position56 is transparent). The exact solved p56 phrase and F position are asserted before testing.

| Receiver | Original readers | Exact agreement range | Full matches |
|---|---:|---:|---:|
| Direct plaintext (85 known positions) | 24 | 0–6 | 0 |
| Consumed keystream (84 known positions) | 24 | 0–6 | 0 |

The best complete p55 candidate in each family is nonprose. These results are independently falsified by known p56, so a p55 n-gram search is unnecessary. The ordinary p55 key subtraction is a proposed readout, not an assertion of its historical clock.

### Stronger finite all-key result

For each assignment, retain only internal nonroot vertices whose center, parent and all children are known from authentic p56 and p57. Let k be the number of children, B59 and B60 the exact printed byte interpretations. Grant every stationary homogeneous coefficient vector over GF29 in the relation

    a*x[v] + b*x[parent] + c*sum(x[children]) + d*k*x[v]
      + e*k + f + g*B59[v] + h*B60[v] = 0.

This includes harmonic averaging (a=d=1, b=c=-1, remaining coefficients zero), nonharmonic affine second-order aggregation, and byte-forced graph Laplacians. It includes a degree-dependent center coefficient and both live radices. Every 30–79 fully known stencil system in the plaintext receiver has rank8 (24/24); every 29–78 system in the key receiver also has rank8 (24/24). Thus only the trivial zero relation is possible: no nonzero stationary coefficient vector satisfies even the known neighborhoods, regardless of any unassigned p55 symbol. This is a finite graph-order/role/operator exclusion, not an all-graph or nonlinear-cipher theorem.

The 48 mechanical positive instances reuse the computed harmonic fields as planted truth. Each reproduces its full field exactly, passes every original-shaped known-neighborhood equation, and yields a nontrivial kernel in the same eight-column constraint test. They validate the implementation, not the historical selection or blind key recovery. Both the original test and the planted checks were executed in the connected V8 runtime using repository resources; the committed script is a Node/CommonJS reproducer. No separate CI execution was performed.

Reproducer: [sims/lp2_p50_tree_harmonic_terminal_inverse_sft.cjs](../sims/lp2_p50_tree_harmonic_terminal_inverse_sft.cjs), commit `9302c1eb68d22c475e546aeee976e71bca78192a`. The graph order and harmonic rule are conjectural. Retire this exact two-way linear field receiver; do not add nonlinear, per-node or depth-conditioned parameters simply to rescue it. No unknown LP2 plaintext, authentic key, destination or new authored opcode follows.

## Tree-local reversible cipher with arbitrary secret child-context tables (Agent 7, 26 November)

**Decision: all 480 original layout/receiver combinations are exactly inconsistent with the authenticated p56 plaintext/ciphertext pair.** This is distinct from predicting the parent label itself, from harmonic interpolation, and from a fixed tree-derived pad: the graph supplies the local cipher context, and each internal node carries independent plaintext protected by a context-dependent reversible operation.

Keep the conditional radix59 rooted tree, all 95 clear p57 rune labels on leaves, 161 internal positions (76 p55, 85 p56), and the existing 60 layouts from the all-secret lookup test: address/preorder/breadth-first leaf order, address/preorder/postorder/breadth-first/reversed-breadth-first internal order, either leaf-text direction and either p56-first or p55-first internal split. Sibling order is ascending physical address. No new fitted traversal is introduced.

For an internal vertex v, let t(v) be the **complete ordered tuple** of immediate child GP labels. Test both plaintext and physical ciphertext child labels. Grant completely arbitrary independent tables for each distinct tuple, with either

    C[v] = P[v] + k[t(v)] mod29

or

    C[v] = S[t(v)](P[v]),  S[t] an arbitrary permutation of GP29.

Both ordinary consumption and literal plaintext-F bypass (P=F emits F without using the table) are tested. Under bypass, only the non-F input rows need to be injective, and a non-F input may emit F. These conditions subsume every stationary deterministic child reducer feeding such a shift or bijection, since equal full tuples cannot be distinguished by a reducer. A table may depend on the entire ordered child tuple, but not on the particular vertex, depth, or a hidden changing state. The p56 phrase is independently re-encrypted under its genuine prime-minus-one/F clock to reproduce all 85 original ciphertext symbols. Learn only from authenticated p56 plaintext/ciphertext rows. In the plaintext-context receiver, omit any row whose child plaintext is unknown; the ciphertext-context receiver uses physical p55 ciphertext only as a public context, never as a guessed p55 plaintext target.

| Child labels | Secret action | Minimum detected contradictions, ordinary / F bypass | Viable layouts, ordinary / F bypass |
| --- | --- | ---: | ---: |
| Plaintext | Arbitrary context shift | 16 / 16 | 0/60 / 0/60 |
| Plaintext | Arbitrary context permutation | 1 / 1 | 0/60 / 0/60 |
| Ciphertext | Arbitrary context shift | 17 / 17 | 0/60 / 0/60 |
| Ciphertext | Arbitrary context permutation | 1 / 1 | 0/60 / 0/60 |

The counts compare each new row to previously stored forward assignments and, for permutation rows, their inverse assignments; they are observed contradiction events, not a sharp edit-distance minimum. Each of the 480 cases records a concrete first contradiction. For the canonical ascending-address layout, known p56 nodes157 and167 have the same unary plaintext context [16], yet their required shifts are 20 and21. The broader arbitrary permutation is impossible even under F bypass: nodes153 and191 have the same plaintext context [10], distinct non-F plaintext values 17 and3, and identical ciphertext25. With physical ciphertext context [5], nodes123 and153 likewise demand ciphertext25 from distinct non-F plaintext24 and17. A different unknown p55 plaintext cannot fix any of these fully known row contradictions.

**Constructive controls:** 480 original-shaped keyed plants (one per layout, context type, action and F convention) use native p56 and p57, and the first76 p57 runes as a hidden p55 plant. Independent seeded context tables generate ciphertext bottom-up; the learner sees only the p56 plaintext and permitted child contexts. Every planted instance is consistent and every forced hidden symbol equals truth. Forced recovery ranges over 60 layouts: plaintext-context shifts 11–34 (ordinary), 9–33 (F); plaintext-context permutations 0–7 for both; ciphertext-context shifts 27–44 / 22–44; ciphertext-context permutations 0–11 / 1–11. These are distinct keyed configurations on reused source text, not independent literary donors or full key-recovery controls. Even on valid plants, arbitrary tables usually leave many p55 symbols undetermined; there is no basis to promote partial compatibility into a decipherment. No original layout survived to produce a p55 candidate.

[Runnable CommonJS SFT](../sims/agent7_p50_tree95_context_cipher_inverse_sft.cjs) · [All original and planted cases, witnesses, pinned input blob IDs](agent7-p50-tree95-context-cipher-inverse.json). The exact core ran in connected V8; standalone Node wrapper and CI were not separately executed. No unknown plaintext or new authentic key. This excludes the named stateless tree-context cipher even with arbitrary hidden local alphabets, not every graph cipher or a distinct role assignment. It leaves the earlier 84-consuming-symbol/root-unassigned partition outside this exact test; no new source selects that partition as a context-dependent cipher.
