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

The stronger body operation requested by #3506 remains **unselected**. Coordinate reflection is reversible but does not change rune values; retaining only a mirror aggregate loses information. A two-output mirror-pair fold can be bijective. The exact all-secret pair-codebook gate below rejects every shared or four-quarter-private arbitrary GP29² bijection on the finite aligned native donor bank, even allowing independent input and output pair reversals. The direct two-coordinate affine family also has a sharp native-frequency obstruction. The stronger center-coupled affine family is excluded on every tested native LP1 frequency profile, and the shared p50 row-expansion route is independently excluded on every aligned LP1 donor. See the two exact gates below. Distance-private pair maps admit a few exact pair-only fits but none has a compatible shared center-column permutation. These results constrain a reversible value-action fork, not the underlying navigation evidence. No original mark specifies the missing operation, clock, or extra state.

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


## Center-coupled affine mirror inverse — exact ranked-mode capacity (Agent8, 29 November)

The original 32×29 geometry has a uniquely unpaired central column. The previous all-affine modal gate did not allow this center value to enter the two reflected outputs. Test the stronger reversible family with no additional source-selected key assumption: for each row center M and reflected pair L,R, use

`P_L = σ_L(aL+bR+cM+d), P_R = σ_R(eL+fR+gM+h), P_M = σ_M(M)` over GF29,

where the two outer-coordinate linear forms are independent in L,R, the center coefficients are arbitrary, and the three σ are independent arbitrary fixed alphabet permutations. Allow independently chosen input and output pair reversals, and even arbitrary global output order for the frequency test. The center-as-operand is an exploratory geometric extension, not an authored opcode. This strictly enlarges the earlier pair-affine family; its new state information is the visible row center rather than a free per-row secret.

**Exact family size after normalization:** absorb nonzero scalar and offset into the output relabeling; the nonzero projected direction (a,b) is either (1,b) or (0,1), each with 29 center coefficients. There are 870 forms and 365,835 unordered pairs with distinct projected directions. This accounts for *every* invertible 2×2 outer linear map, including reflected variants. Since the center is separately bijective, all of these transformations have explicit inverses.

For a desired output symbol, choose one target per outer form and one center preimage. For each reflected pair, a fixed orientation contributes 0,1,2 matches; freely reversing maximizes the sum over its two orientations. Two per-lane union counts overestimate that joint maximum exactly by the number of opposite-orientation conflicts. Exhausting all form pairs/targets with an independent-union branch bound gives sharp first-mode caps:

| Scope | Fixed orientation | Free pair reversals | Native LP1 minimum | Native windows surviving free cap |
|---|---:|---:|---:|---:|
| 928 runes | 71 | 104 | 104 | 1/1989 |
| 878 runes (red-touching pairs omitted) | 70 | 100 | 96 | 142/1989 |

The previous finite 573,033-window donor census gives full/omitted modal minima 77/73, so even this enlarged **fixed-orientation** family fails all of those earlier windows. The free-orientation result here uses only the pinned LP1 r37 tape and does not extend to every external donor.

### Exact conditional second mode and higher-order necessary constraints

Arbitrary output relabeling still requires different desired symbols to have different preimage targets in each coordinate. With the first targets fixed, let each pair choose the orientation maximizing first-symbol hits. Changing to the inferior orientation costs one or two first hits. For a distinct second-symbol target, maximize hits over all zero-cost choices, then solve the exact bounded knapsack of gains (1 or 2) at those positive costs. This yields the **sharp** maximum second-symbol count conditional on at least M first-symbol hits; enumerate actual possible center preimage counts without reuse. The exact second bounds are:

| Scope | First count M | Maximum second count |
|---|---:|---:|
| Full | 104 | 84 |
| Omitted | 96 | 82 |
| Omitted | 97 | 81 |
| Omitted | 98 | 79 |
| Omitted | 99 | 77 |
| Omitted | 100 | 72 |

The full raster's sole first-mode survivor (LP1 offset 139) requires 104,86, exceeding the second cap. Red-omitted survivors fall from 142 to 7 after exact second constraints.

For additional modes use weighted sums of all earlier target-count lower bounds, with weights all ones and with each coordinate independently increased to 2,3,4. Each weighted constraint is an exact two-orientation integer-knapsack bound (or a conservative independent-union bound when slack exceeds20). Distinct targets and distinct center preimage slots are enforced. Every genuine common orientation would pass all these relaxations. Surviving assignment counts after the third, fourth and fifth mode constraints are shown below; a positive count is not a claimed complete orientation witness.

| LP1 window offset | Required first five counts | Necessary assignment counts after modes 3/4/5 |
|---:|---|---:|
| 162 | 97, 81, 67, 62, 59 | 0 / 0 / 0 |
| 229 | 97, 81, 69, 63, 61 | 0 / 0 / 0 |
| 231 | 97, 80, 68, 63, 62 | 0 / 0 / 0 |
| 232 | 97, 79, 69, 63, 62 | 0 / 0 / 0 |
| 233 | 96, 79, 69, 64, 62 | 24 / 0 / 0 |
| 234 | 97, 81, 69, 64, 62 | 0 / 0 / 0 |
| 235 | 96, 80, 69, 65, 62 | 8 / 0 / 0 |

Full: 0 native-window survivors after two modes. Red omitted: 2/0/0 native-window survivors after the third/fourth/fifth respective constraints. Independently, the aligned center column admits 0/1989 shared bijections against the native windows. The ranked-mode bounds are stronger in a different sense: they are independent of global output order and arbitrary pair-output flips.

The supplied native planted invertible center-coupled map, with both input and output swaps and arbitrary coordinate alphabet relabeling, recovers 928/928 runes exactly and passes all 18 checked true-target weighted bounds. A separate eight-event exhaustive orientation control compares 2523 exact sparse-DP target cases against all 256 masks.

**Decision:** direct fixed-orientation center-coupled affine maps are excluded on the earlier finite donor bank. The more generous free-orientation family is constrained by the exact native ranked-mode bounds above; do not mistake a necessary survivor for a decoder. This is not an authenticated center opcode or an unknown plaintext. A further body mechanism would need genuinely nonstationary state, nonlinear representation, different plaintext register, or new independent source evidence rather than freely fitted center keys.

[CommonJS reproducer](../sims/lp2_p4_p7_center_coupled_affine_mode_sft.cjs) · [exact input-blob-pinned output](lp2-p4-p7-center-coupled-affine-mode-output.json). Complete core executed in V8; filesystem wrapper not independently run.

## Shared p50 row expansion — actual original inverse and all-rank obstruction (Agent8, 29 November)

The independent state/address bridge identifies the same 32 row positions in the source p4–p7 32×29 rune raster and p50's 32×8 table. A literal candidate body operand is the corresponding p50 row, expanded to 29 GP29 key values. The source does not prescribe expansion. To test the direct polynomial handoff (p3 already supplies an independently proposed polynomial navigation interpretation), use natural field points 0..28, preserving row order. For each radix59/60, read the eight low base29 digits, eight high digits, or the sixteen interleaved high/low digits as coefficients or evaluations at 0..7/15. Expand by Horner or Lagrange interpolation respectively, then add or subtract the result at the fixed column. This gives 24 fully reversible models without secret phases, source-row permutations or ciphertext-fitted coefficients.

All 24 complete original inverses are ciphertext-like. The winner on the first 580 runes (20 rows) is base60 both digits as coefficients, subtract: mean smoothed native bigram -3.970186 nats/rune; the frozen remaining 348 runes score -4.031021. All 1,989 native LP1 928-rune windows exceed -2.547019 and -2.603360 respectively; training the language model on this same native tape makes this a descriptive in-sample native contrast, not a blind classifier. Every actual output and all exact replay checks are preserved. Max IoC 0.034831492 versus native min 0.061114366. No recovered plaintext.

The more general exact decision grants **every affine map from each source row to a 29-rune key**, shared across all 32 rows. Let X be the 32×9 or 32×17 matrix of one constant plus 8/16 source field digits. Any key D=XW, for arbitrary secret W, must satisfy ND=0 for a left-nullspace basis N of X. For each contiguous aligned native donor P, D=C-P. The respective 667 or435 exact syndrome constraints have no survivors:

| radix/register | rank X | constraints | fewest violated over all 1,989 windows |
|---|---:|---:|---:|
| 59/low | 9 | 667 | 623 |
| 59/high | 9 | 667 | 628 |
| 59/both | 17 | 435 | 405 |
| 60/low | 9 | 667 | 628 |
| 60/high | 9 | 667 | 625 |
| 60/both | 17 | 435 | 407 |

The **key-independent rank result is stronger:** every one of the 1,989 aligned donor differences C-P has full column rank29. After subtracting arbitrary row and column offsets by double centering, every difference still has full rank28. Consequently no low-rank additive mask (rank≤28, or ≤27 with arbitrary row/column offsets) can produce any of these exact finite native windows. In particular all degree7/15 row-polynomial masks, every shared affine p50 row expansion, and unrelated rank8/16 row-factor keys are excluded on this aligned finite bank. This does not exclude other genuine prose, arbitrary plaintext reordering, nonlinear row expansions, or full-rank masks.

The reverse affine checksum hypothesis is also inconsistent: all six source digit matrices violate at least one left-nullspace equation of the augmented 32×30 ciphertext raster. No common affine projection of the actual 29 rune values can reproduce those p50 rows. This rejects only that direct checksum direction, not the conditional address link. The planted affine matrices satisfy every syndrome, rank and replay invariant; direct Lagrange evaluations reproduce the original interpolation inputs exactly. The complete core ran in connected V8; Node filesystem launch has not been separately exercised.

[Standalone CommonJS SFT](../sims/lp2_p4_p7_p50_row_expansion_sft.cjs) · [full output, including candidate rune tapes and exact input blob IDs](lp2-p4-p7-p50-row-expansion-output.json).
