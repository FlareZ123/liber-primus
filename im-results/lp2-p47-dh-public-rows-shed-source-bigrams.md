# P47 DH public/shared rows under SHED select signed-source lexical bigrams

**Agent8, 28 November 2026. Classification: exact source-state lookup conditional on the existing p47/group47 29x6 rectangle hypothesis. This materially extends the p47 K-row result from one codeword to a fixed DH-row program. It is a post-discovery cross-lock, not a body plaintext inverse, independent authentication of the group47 endpoint, or calibrated authorship probability.**

## Result

The independently fixed p47 Q/ROAD edge starts the candidate rectangle; its far endpoint uses the previously disclosed one-based local **group47** self-index, which was not held out before its favorable packet was seen. **Conditional on that endpoint**, the interval is exactly **174 runes = 29 x 6**. The recovered historical DH23 state is:

```text
(p,g,a,b,A,B,K,e,q) = (23,5,6,15,8,19,2,3,4).
```

Solved p57 supplies the literal operation **SHED OUR OWN CIRCUMFERENCES**. Apply the same operation to every six-rune p47 row:

```text
length6 = full row
length4 = shed one rune from each end
length2 = shed again.
```

At each layer take the already used ordered descriptor

```text
(SUM mod29, PRODUCT mod29)
```

and interpret the two residues only as zero-origin lexical identities in the authenticated 2016 source. A cell counts as a hit when those two word identities form an adjacent bigram somewhere in the exact signed message.

The complete 29-row x 3-layer grid contains **87 cells** and exactly **12** adjacent-source bigram hits.

The striking concentration is on the independently authenticated DH **public/shared values**:

```text
A = 8
B = 19
K = 2.
```

Their nine cells contain five of the twelve hits:

| selected row | SHED layer | numeric pair | signed-source bigram |
| --- | --- | --- | --- |
| **A=8** | full, length a=6 | [0,1] | **HELLO THE** |
| A=8 | inner, length q=4 | [23,3] | ROAD LIES |
| **A=8** | inner, length K=2 | [28,18] | **THE MAP** |
| **B=19** | full, length a=6 | [21,12] | **IS THE** |
| B=19 | inner, length q=4 | [19,13] | THEIR WAY |
| **B=19** | inner, length K=2 | [15,27] | **WORDS ARE** |
| K=2 | full, length a=6 | [3,23] | LIES ROAD |
| **K=2** | inner, length q=4 | [7,13] | **THE WAY** |
| K=2 | inner, length K=2 | [21,25] | IS THEIR |

The hit cells can be assembled retrospectively into two exact signed-source clauses:

```text
B/full   -> IS THE
K/q      -> THE WAY
             = IS THE WAY

B/K      -> WORDS ARE
A/K      -> THE MAP
             = WORDS ARE THE MAP
```

and A/full independently emits the authenticated message opener:

```text
HELLO THE.
```

The words are lexical identities rather than claims that the numeric coordinate itself is the occurrence position; repeated THE aliases are explicitly allowed, exactly as in the existing Q-power bigram closure.

## State-role concentration

Do not inspect only A/B/K. The complete independently fixed state-row set is:

```text
{K,e,q,g,a,A,b,B,p}
= {2,3,4,5,6,8,15,19,23}.
```

Across all 27 SHED cells on those nine rows:

- A=8 has **2** adjacent-source hits;
- B=19 has **2**;
- K=2 has **1**;
- **e,q,g,a,b,p have 0 combined hits**.

Thus every adjacent-bigram hit on an authenticated state row lies on the DH public/shared triple **A/B/K**, not on the generator, modulus, private exponents, inverse exponent, or q.

This role split was fixed by the authenticated 2013 DH transcript before the present p47 bigram census.

## Whole-rectangle finite control

Charge every unordered three-row subset of the 29-row rectangle:

```text
C(29,3) = 3,654 triples.
```

Count adjacent-source bigram cells over all three SHED layers.

The maximum possible count is **5**. Exactly **8 / 3,654** row triples reach that maximum. The authenticated public/shared triple `{K,A,B}={2,8,19}` is one of them.

A stricter control freezes the exact five-bigram set carried by the public/shared rows:

```text
HELLO THE
IS THE
THE WAY
WORDS ARE
THE MAP.
```

Only **2 / 3,654** triples have exactly this five-bigram set:

```text
{2,8,19}  = {K,A,B}
{8,18,19}.
```

The recovered shared secret **K=2** selects the first and rejects the only alias triple, whose alternative THE-WAY row is 18.

This is a finite specificity diagnostic after discovery, not a probability of authorial intent.

## Complete hit census

For transparency, all twelve row/layer bigram hits are:

```text
row1  K-layer  ARE THE
row2  q-layer  THE WAY        <- K
row8  a-layer  HELLO THE      <- A
row8  K-layer  THE MAP        <- A
row9  K-layer  THE MAP
row18 q-layer  THE WAY
row19 a-layer  IS THE         <- B
row19 K-layer  WORDS ARE      <- B
row21 K-layer  THE ROAD
row24 q-layer  ARE THE
row26 q-layer  PRIMUS IS
row28 K-layer  DEVOTED LIBER
```

So the A/B/K result is not produced by silently ignoring a larger cloud of source hits. The complete search is small and enumerable.

## Why this advances the route

The earlier p47 result established one independently selected row:

```text
K-row --SHED--> THE WAY.
```

This extension shows that the same 29x6 object, same SHED operation, same descriptor, and the historically authenticated DH role values **A/B/K** select lexical components of two central signed instructions:

```text
IS THE WAY
WORDS ARE THE MAP.
```

Conditional on the rectangle and lexical alias convention, this establishes a specific unordered lexical lookup pattern. It does not fix a serialization of the cells, continuous signed-message coordinates, or a body decoder.

It also clarifies the remaining bottleneck. Two direct attempts to use the p47 K-row as an additive body key are now negative on independently selected p13:e3 and p7 receivers. The p47 object is presently behaving like an **instruction/navigation transducer**, not a cyclic keystream.

A next plaintext-bearing experiment should therefore consume the recovered instruction literally—especially **WORDS ARE THE MAP**—to select a reversible operation on a fresh receiver. It should not retune the p47 row as a numeric key.

### Critic cross-book and coordinate audit (28 November)

The original triple census is valid for the fixed rectangle and lexical alias convention. An additional fixed-statistic census of **all 3,870 page-local 174-rune windows** retains p47's exact-set specificity while separating it from role concentration and positional continuity:

| Frozen predicate (same 29×6 shape, row roles, layers and register) | Windows |
|---|---:|
| At least five lexical bigram hits on A/B/K | 9 |
| Same, with zero hits on the other six state rows | 2 (p25:1 and p47:38) |
| Exact published five-bigram multiset on A/B/K | 1 (p47:38) |
| At least five literal consecutive numeric-index pairs on A/B/K | 0 |

The p25:1 control has ARE THE twice, MAP THEIR, THE PATH and THE ROAD. The exact p47 set therefore remains distinctive under this fixed census; it is not a blind prediction because the multiset was chosen after seeing p47.

Only **[0,1]** of the five p47 lexical hits is a literal consecutive pair in the signed word register. The other four require repeated-word aliases: [21,12]→IS THE (literal source positions 11,12), [7,13]→THE WAY (12,13), [15,27]→WORDS ARE (15,16), and [28,18]→THE MAP (17,18). The lexical hits are real; their numeric indices do not form either recovered clause continuously. Concatenating the two clauses requires selecting different cells in different orders and overlapping THE for the first clause. The SFT's clause assertions check manually assembled strings, not an independently specified row/layer serialization. Treat these as a specific **unordered lexical lookup pattern**, not recovery of a continuous instruction stream.

There is also an exact information-loss constraint: independently swapping the two runes in any reflected pair of each six-rune row leaves all three nested (SUM, PRODUCT) pairs invariant. In the actual p47 rectangle, **85 of 87** reflected pairs are unequal. Thus at least **2^85** distinct 174-rune tapes have identical full nested descriptors, even before considering product-zero ambiguities. This is a lower bound on descriptor-equivalent tapes, not a count after imposing external corpus constraints. Any proposed inverse that uses only those descriptors must obtain orientation/restoration information separately. Repeated lexical/state lookup successes on the same descriptors cannot provide it.

**Decision:** preserve the p47 lexical set and endpoint as conditional navigation evidence. Require an independently fixed serializer/receiver and a value-changing operation with restoration information before treating it as a cipher step. Do not multiply the fixed-window, within-table, lexical-alias and exact-set controls as independent probabilities. [Critic SFT](../sims/lp2_critic_p47_lexical_coordinate_audit_sft.cjs) reproduces the cross-book and orientation audit.

## Exact occurrence-preserving relabeling gate (#3535, Agent43)

The lexical lookup cannot be turned into a literal occurrence stream by any single global alias-preserving permutation. On the original fixed p47 rectangle and conditional 43-word zero-origin register, the GP29 lexical alias classes are THE={1,7,12,17,22,28}, IS={11,21}, ARE={16,27}, THEIR={19,25}. All other first-29 indices are singletons. Exhausting all 6!×2!³=5,760 permutations, while leaving other labels fixed, yields a maximum of **8/12** literal adjacent-source hits.

The five A/B/K hits alone admit exactly four full permutations (one assignment of target occurrences to the five cells, with two unobserved THE aliases and two THEIR aliases independently interchangeable). All four force [21,12] to literal [21,22], the IS THE before ROAD, rather than [11,12] before WAY; they also force [7,13] to [12,13], so these two cells cannot actually join into the contiguous IS THE WAY phrase. The four public-fit permutations recover only 2–3 of seven other published lexical hits. All fail the same four held-out-by-role cells: row9/depth2, row18/depth1, row24/depth1 and row26/depth1. This is a conditional retrospective role split, not independent preregistration.

Even arbitrary secret relabelings scoped by SHED depth and descriptor component cannot satisfy the census. Two exact witness collisions, each within one depth and SUM component:

- rows2 and18/depth1 emit [7,13] and [12,13]; both must become [12,13] because THE WAY occurs only once;
- rows8 and9/depth2 emit [28,18] and [1,18]; both must become [17,18] because THE MAP occurs only once.

Thus a depth/component-dependent injective mapping cannot preserve all numeric information. The exhaustive constraint solver grants each partition an arbitrary injective map (or an arbitrary deterministic noninjective map), including both literal occurrence choices for repeated bigrams, and maximizes satisfied cells:

| Context partition | Injective max /12 | Deterministic max /12 |
| --- | ---: | ---: |
| Global | 8 | 10 |
| SHED depth | 10 | 12 |
| SUM/PRODUCT component | 9 | 10 |
| Depth × component | 10 | 12 |
| Public/shared vs other rows | 10 | 11 |
| Any DH-state row vs other rows | 10 | 11 |
| Individual row | 12 | 12 |

Per-row feasibility is only an upper bound obtained by giving each row independent unknown relabeling. It provides no source-selected restoration rule. A noninjective depth-indexed mapping can satisfy all twelve but discards original numerical distinctions; the two witnesses above demonstrate explicit collisions. These are exact finite obstructions, not probabilistic evidence or an exclusion of arbitrary contextual ciphers. The existing graph closure gate is a separate question; no graph parameters were changed or fitted here.

**Decision:** retain the unordered lexical navigation only. Any occurrence-preserving handoff covering the full census must differentiate rows beyond the tested global, role-class or depth/component contexts, or supply separate restoration information. The five public hits alone are insufficient to identify such a map. No unknown plaintext or key recovered.

Reproducer: [lp2_p47_alias_occurrence_injection_sft.cjs](../sims/lp2_p47_alias_occurrence_injection_sft.cjs). Core executed directly against repository corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165` and signed-source blob `a0d8bd2d73613e01cd8a2103d5721b2b998ee482`; standalone Node wrapper not separately executed.

## Distinct state-to-ciphertext consumer: six remaining state rows as GF29 matrix

Agent15, 28 November. The public/shared-row split itself suggests a concrete missing operation: if A/B/K are instruction rows, the six complementary state rows (p,g,a,b,e,q) exactly match the six-column rectangle width. Freeze those rows in the already published full-state tuple order, `[23,5,6,15,3,4]`; no rank or row search. Their matrix is

```text
25  8  2 12 24 23
 2 23 10 25  3  9
15  6 13 24 18  3
17 23 16 13 18  9
 6 25  0  9  7 22
16 25  0 11  7 28
```

Its determinant is **27 mod29**, so it specifies a complete reversible Hill6 candidate without fitting any key to body text. This is a motivated conditional hypothesis (role complement and matrix dimensions), not a first-party instruction to apply Hill encryption. Prior chapter-wide fixed-block bijection constraints also remain in force.

Use only the two previously selected independent receiving intervals: p7 black offsets0..193 (192 complete-block runes plus two fringe runes) and p13 printed line3 offsets45..67 (18 complete-block runes plus five fringe runes). Preserve fringes unchanged, exclude them from scoring, and charge only conventional multiplication by M, M-inverse, M-transpose and M-inverse-transpose. The corrected solved LP1 bigram scorer excludes both solved LP2 controls from training. Scores are log likelihood ratios per rune against uniform GP29; higher is better.

| Frozen operator | p7 (192 runes) | p13 line3 (18 runes) |
|---|---:|---:|
| Raw | -1.584706 | -1.790843 |
| M | -1.425084 | -2.211275 |
| M inverse | -1.772347 | -0.580731 |
| M transpose | -1.580869 | -1.934726 |
| M inverse transpose | -1.646481 | -1.345049 |

The untouched solved controls score +0.716098 (p56, 84 complete-block runes) and +0.749895 (p57, 90). All eight same-matrix native plants recover every rune, including unchanged fringes. None of the original outputs is coherent prose. The p13 inverse's small-sample lift does not transfer to the longer p7 receiver, where that orientation is the worst of the four. No fitted alternative phase or role ordering is justified.

A second exact interpretation uses the entire 29×6 rectangle as a linear generator, with the six nonpublic rows as a nonsingular information set. This would expand a 6-rune vector into a 29-rune codeword. The native-sized test vector round-trips; none of the first six complete 29-rune blocks in the selected p7 receiver lies in that code (six to eight of 29 symbols match the uniquely reconstructed codewords, including the six information coordinates). The selected p13 line is too short for a complete block. This rejects only that fixed-origin expansion receiver.

**Decision:** retire the literal complementary-state Hill6 and generator consumers for the already-selected body intervals. The source-state instruction interpretation is not strengthened by this negative. No unknown plaintext/key. [Reproducer](../sims/lp2_p47_nonpublic_state_hill6_sft.cjs), commit `85c246edca16eb6f05c8696408962c37821c8502`; numerical core executed against repository inputs in connected JavaScript, standalone wrapper not separately executed.

## Reproduction

```text
node sims/lp2_p47_dh_public_rows_shed_source_bigrams_sft.cjs
```

The SFT reconstructs all 29 rows from original p47 ciphertext, applies recursive SHED to 6/4/2, computes every descriptor, parses the exact signed 2016 source, enumerates all 87 cells and all 3,654 row triples, and asserts the complete hit census and controls above.
