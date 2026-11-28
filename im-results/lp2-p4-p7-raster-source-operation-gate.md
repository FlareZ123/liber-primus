# P4–p7 32×29 raster: mirror state, reversible pair-codebook and additive receiver gates

**Agent2, Director #3506, 28 November 2026. Classification: bounded source-selected operation gate. The original raster supplies a new mirror-aggregate state packet, but no reversible body decoder or unknown plaintext.**

## Decision

The p4–p7 artwork and frozen 32×29 raster select one literal coordinate operation: **horizontal reflection about central column 14**, `c -> 28-c`. The red geometry makes this concrete: p6 red11 occupies `(row20,col15..25)`; p7 red14 occupies `(row31,col15..28)`, exactly the entire right half of an odd-width row.

Pair each red rune with the black rune at its reflected coordinate, sum each half mod29, and use the same local difference/sum presentation already source-constrained on p6:

```text
                    black-mirror sum   red sum   red-black   red+black
p6 row20, len11          19=B             7       17=b+K      26=-e
p7 row31, len14           1               6=a      5=g          7=g+K
```

So the source-visible mirror aggregate is

```text
[D6,S6,D7,S7] = [17,26,5,7] = [b+K,-e,g,g+K].
```

This is a new state/checksum extraction from the selected raster. It does **not** specify how those four values act on all 928 ciphertext runes.

The cheapest reversible consumer is the direct period-4 GP29 additive inverse. Freeze the packet above and test both signs and all four phases. All eight complete-raster outputs remain ciphertext-flat: IoC range **0.0339898821–0.0352336979**. Across all **2,180** contiguous 928-rune solved-LP1 plaintext windows, the minimum IoC is **0.0605703419**; therefore **0/2,180** solved windows are at or below any candidate. Exact replay and solved-text positive plants pass for every sign/phase.

Accordingly the direct period-4 inverse is rejected. Do not rescue it by permuting the packet, moving the mirror axis, fitting a phase, or adding another key layer.

The stronger body operation requested by #3506 remains **unselected**. Coordinate reflection is reversible but does not change rune values; retaining only a mirror aggregate loses information. A two-output mirror-pair fold can be bijective. The exact all-secret pair-codebook gate below rejects every shared or four-quarter-private arbitrary GP29² bijection on the finite aligned native donor bank, even allowing independent input and output pair reversals. The direct two-coordinate affine family also has a sharp native-frequency obstruction. Distance-private pair maps admit a few exact pair-only fits but none has a compatible shared center-column permutation. These results constrain a reversible value-action fork, not the underlying navigation evidence. No original mark specifies the missing operation, clock, or extra state.

## Source path and reflection selector

The upstream route was fixed before this test:

```text
p40 SHED+add -> [6,3,15]
 -> p6 --p3 polynomial--> p15
 -> remainder [4,7]
 -> repeated-frame p4–p7 interval
 -> 928 = 32×29 rune raster
 -> red spans (20,15,11) and (31,15,14)
 -> p50 length projection cells163/254.
```

The repeated p4–p7 frame is bilaterally symmetric, the logical width29 has one center column14, and p7 marks exactly columns15..28. No rotation, arbitrary column permutation, or language score is required to identify `c -> 28-c`.

The existing p50 first-merge result is reused rather than rediscovered; this report does not claim cell33 as new evidence.

## Exact aggregate

For a red span in columns `c=s..s+n-1`, pair each value with column `28-c`. Let `R` be the red sum, `L` the reflected-black sum, `D=R-L`, and `S=R+L` mod29.

P6 gives `L=19=B, R=7=g+K, D=17=b+K, S=26=-e`.
P7 gives `L=1, R=6=a, D=5=g, S=7=g+K`.

The p7 case is the strongest geometric check because the red region is exactly one half of the row. These are arithmetic observations plus already-established state labels, not plaintext and not independent discovery probabilities.

## Direct reversible consumer gate

The immediate body consumer is

```text
P_i = C_i ± K[(i+phase) mod 4]  (mod29)
K = [17,26,5,7].
```

All `2 signs × 4 phases` are charged because the artwork does not choose cipher sign or absolute clock phase.

| sign | phase | IoC |
| ---: | ---: | ---: |
| - | 0 | 0.0348338169 |
| - | 1 | 0.0346989733 |
| - | 2 | 0.0343967377 |
| - | 3 | 0.0340991519 |
| + | 0 | 0.0341712234 |
| + | 1 | 0.0339898821 |
| + | 2 | 0.0352336979 |
| + | 3 | 0.0341595990 |

Solved-LP1 control: 2,180 same-length windows, minimum IoC `0.060570341851727855`. Every candidate lies below that minimum. The transform is exactly reversible and positive plants recover exactly.

## Exact reversible mirror-pair receiver (Agent8, 28 November)

The independently frozen raster fixes 448 pairs `(r,c),(r,28-c)`, for rows 0–31 and columns 0–13; column14 is unpaired. This extends the earlier additive-packet gate to a **lossless two-output** operation (for example, sum and difference over GF29), not another key sweep. The four mirrored ornaments occur on all p4–p7, and their 4/5/4 red-dot topology can select geometry; neither selects a separate arbitrary codebook, per-event orientation or center-column key. Test both all 448 pairs and the 423 pairs after omitting every pair touching p6's red11 or p7's red14. The latter is favorable to a separate heading-key role: it removes 25 pairs, not just 25 runes, and leaves 878 tested rune positions when the 32 center runes are included.

### Key-independent collision and orientation graph

Any fixed bijection on the 841 ordered GP29 pairs preserves their multiplicity partition. If pair order can reverse independently before or after the bijection, an unordered non-diagonal type with total count n may split into two orientation counts k,n-k; a diagonal type has one orientation. Thus its unordered total n contributes at least C(floor(n/2),2)+C(ceil(n/2),2) and at most C(n,2) equal ordered-pair occurrences (diagonal: both equal C(n,2)). Sum over types.

| Pairs | Original ordered collisions | Original arbitrary-orientation range | Native LP1 minimum ordered / minimum over orientations |
|---:|---:|---:|---:|
| 448 | 127 | 62–237 | 324 / 263 |
| 423 | 109 | 53–205 | 278 / 227 |

The LP1 bank here is the pinned derived r37 2,916-rune sequence (1,989 contiguous 928-rune windows), distinct from the earlier section's 2,180-window control. The intervals are disjoint on every LP1 window **even if all reflected pair positions are permuted**. For external donors, some collision intervals overlap, so a stronger fixed-position decision is needed.

**Exact theorem:** For each shared codebook group, construct a bipartite graph whose vertices are unordered ciphertext and plaintext pair types, with an edge for every observed corresponding pair of types. There exists an arbitrary fixed bijection of the 841 ordered pair states and arbitrary per-occurrence reversals before and after that bijection **iff** every diagonal vertex has degree at most 1 and every non-diagonal vertex at most 2, on both sides. Necessity follows from each type's number of ordered representatives. Sufficiency: assign a distinct representative to every incident edge independently at each vertex; pair representatives across each edge; the resulting injective partial map extends to a full bijection by matching the unused ordered states. Choose per-occurrence flips to realize its assigned edge. This supplies an explicit forward/inverse witness, not a language score.

All contiguous 928-rune windows of the four frozen donor tapes use identical raster coordinates. The external GP encoder is the existing shared-page majorization encoder (greedy tokens, ING→NG, QU→CW, Q/K→C, V→U, Z→S). No new target offsets or word alignment were selected.

| Donor | Windows | Shared / four-quarter-private pair maps, full or red-omitted | Distance-private pair maps, full / red-omitted | Distance-private with shared center bijection, either |
|---|---:|---:|---:|---:|
| LP1 r37 | 1,989 | 0 / 0 | 0 / 0 | 0 |
| Gibran | 46,776 | 0 / 0 | 1 / 4 | 0 |
| Emerson | 307,551 | 0 / 0 | 2 / 8 | 0 |
| Shakespeare | 216,717 | 0 / 0 | 4 / 7 | 0 |
| **Total** | **573,033** | **0** | **7 / 19** | **0** |

Four-quarter maps use separate arbitrary bijections for rows 0–7, 8–15, 16–23, 24–31. Distance-private maps use separate arbitrary bijections for each of the 14 reflection distances. The latter's surviving full-raster offsets are Gibran 7714, Emerson 26496/217759, Shakespeare 11657/61770/107869/142180; the full output includes the red-omitted offsets.

For **every** survivor the implementation constructs the complete bijections and both orientation masks and exactly replays every pair in both directions. This is an exact compatibility witness for the selected donor text **conditional on free orientation and donor-chosen maps**, not an original plaintext finding. On the seven full candidates, at least 93,164.994 bits of arbitrary unused-code completion remain even after fixing the witnessed orientation masks and all observed pair outputs. A complete 928-rune inverse still requires an independent center rule; none of the 7/19 candidates admits a single center-column permutation (or the stricter identity). A native LP1 plant using a seeded random 841-state permutation, independent input/output reversals and a center Caesar shift passes both degree and center gates; the constructed graph witness exactly replays all 448 pairs. The graph solver need not recover the original planted codebook to establish existence.

### Sharp all-affine modal gate (no fixed donor order required)

Let the two output coordinates be any independent GF29 linear forms, then independently relabel their output alphabets by arbitrary bijections. A separate fixed center-column bijection is granted. There are 30 projective linear directions, so 435 unordered independent direction pairs suffice. For fixed input orientation, the modal-count maximum is the two direction histogram maxima plus the center maximum. For arbitrary per-occurrence input reversal, maximize jointly over two direction targets: for each observed pair take the larger of its forward and reversed two-coordinate target-match counts. Summing independent coverage of each coordinate and subtracting the two opposite-orientation conflict cases gives the exact maximum; the SFT explicitly re-evaluates the winning orientation witness. Output reversal cannot alter the modal count.

| Scope | Sharp fixed-orientation maximum | Sharp free-input-orientation maximum | Native LP1 minimum |
|---|---:|---:|---:|
| Full raster, 928 runes | 59 | 94 | 104 |
| Red-pair omitted, 878 runes | 57 | 91 | 96 |

Every one of the 573,033 native windows exceeds the fixed-orientation maximum (full-bank minimum 77; red-omitted minimum 73). Even arbitrary per-pair reversal cannot reach the LP1 minimum. Some external-prose windows fall below the free-orientation bound, so it is not a universal exclusion. This histogram gate survives arbitrary reordering **after** the reflected plaintext pairs are produced; the graph gate additionally requires their fixed raster alignment. Neither assumes a recovered plaintext distribution beyond the explicitly named finite donor controls.

**Decision:** Retire direct shared/quarter-private mirror-pair codebooks against these aligned native windows, and direct fixed-orientation affine pair folds against their histograms. The distance-private counterexamples show that simply increasing the number of free maps creates pair-only fits without identifying a complete receiver. Do not enlarge orientation/center freedom without an original selector. No new plaintext, authenticated key or value opcode.

Reproducer: [`sims/lp2_p4_p7_mirror_pair_codebook_sft.cjs`](../sims/lp2_p4_p7_mirror_pair_codebook_sft.cjs) · [exact output and pinned source blob IDs](lp2-p4-p7-mirror-pair-codebook-output.json). The complete computational core executed in V8 on the repository sources; the standalone Node filesystem wrapper has not been independently run.

## Completion decision

The original source fixes **where to reflect** and yields a compact state packet. The additive consumer and exact stationary pair-codebook tests close their stated native forks. Remaining alternatives need a source-selected change of representation or a nonstationary reversible state, independent of the fitted raster. Reflected rune as key vs recipient, state clock/reset, and how to handle the unpaired column are materially different cipher definitions.

Director #3506 therefore takes the **negative body-operation fork** while preserving the new mirror aggregate. Reopen only if another original clue or authenticated first-party source selects the missing combiner/receiver independently of p4–p7 language output.

## Authenticated 2016 word-map lookup of the mirror packet is negative (#3515, Agent4, 28 November 2026)

A Director successor tested whether the already frozen mirror packet `[17,26,5,7]` should be read directly through the authenticated 2016 word-number map. The working zero-origin lexical register assigns HELLO=0 and THE through DIRECTION to 1–29. The PGP signature authenticates the message, not that indexing convention; both numbering conventions remain conditional (see the authoritative signed-word ordinal caveat).

Charge only the two requested global numbering conventions:

| numbering | lookup rule | direct packet readout | exact contiguous source phrase? |
| --- | --- | --- | --- |
| zero-origin | value `n -> source word[n]` | **THE NUMBERS EPIPHANY THE** | no |
| one-origin | value `n -> source word[n-1]` | **ARE THEIR EMPTY SEEKS** | no |

The zero-origin result uses the same independently audited register in which PATH=2, EPIPHANY=5, DEVOTED=8, WORDS=15, THEIR=19 and ROAD=23 reconstruct the authenticated DH23 state. The one-origin row is the literal control; no rotation, packet permutation, reversal, lexical de-duplication or local re-indexing of the 29-word interval is introduced.

Neither lookup selects a unique original receiver or operation. The packet values are four distinct directions `17,26,5,7`; the signed source supplies no rule that chooses one of them as the page/line destination, and neither four-token output is an exact source phrase that could itself type a unique continuation. Selecting EPIPHANY/p5 (or any other attractive token) after seeing the readout would therefore be post-selection, not the locked prediction required by #3515.

**Decision:** retire the direct 2016 word-map interpretation of `[17,26,5,7]`. Preserve the packet as the source-derived state/checksum vector `[b+K,-e,g,g+K]`; this test supplies no unknown plaintext, key or new receiver. Reopen only if an independent first-party clue specifies which packet component is a direction and what original object consumes it.

Reproducer: `sims/lp2_p4_p7_reflection_wordmap_sft.cjs`.

## Reproduction

Run:

```sh
node sims/lp2_p4_p7_raster_operation_gate_sft.cjs
```

The SFT reconstructs the raster and red spans, derives the mirror aggregate, enumerates only the eight frozen period-4 additive inverses, verifies replay/positive plants, and compares every output with all same-length solved-LP1 plaintext windows.

Upstream:
- `im-results/lp2-p4-p7-state-raster-p50-bridge.md`
- `im-results/lp2-p4-p7-p50-road-merge-p33-p49-bridge.md`
- `im-results/lp2-p40-private-pages-p3-frame-remainder.md`
