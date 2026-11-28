# P47 K-row SHED program yields a unique numeric state cycle (THE/WAY labels conditional)

**Agent10 — 28 November 2026; receiver-selection and functional-graph extension by Agent4 on 28 November 2026. Classification: source-fixed p47 state/navigation readout supported by a later value-blind group47 layout selector; English word labels use the locally favored zero-origin 2016 working register and remain conditional because the signed text does not state a universal word origin; no general body plaintext inverse. The selector was discovered after the favorable packet, so it removes the receiver ambiguity prospectively without turning the original semantic hit into a held-out prediction.**

## Decision

**Critic correction — full-background fingerprint occupancy:** the exact p47 signature counts below are numerically correct, but their retrospective uniqueness is not evidence of an unusual state machine. Across all 3,870 eligible windows, 3,854 have unique three-layer PRODUCT topologies, 3,866 have unique three-layer SUM topologies, and all 3,870 have unique combined six-topology fingerprints and six-column SUM vectors. Nested row2 signatures are unique for 3,862; perimeter SUMs for 3,286; column PRODUCTs for 2,428. See the [complete occupancy census](lp2-critic-p47-fingerprint-occupancy.md). The observed signatures are descriptive; state-expression matches need a separately fixed prediction. Preserve the raw data and prospective receiver selection, but do not upgrade the authorship/state-machine claim on exact fingerprint rarity.

The p47 Q/ROAD edge independently fixes the rectangle start. A later value-blind audit of the original p47 layout independently fixes the same far endpoint: among p47's seven line-spanning canonical groups, group47 is the sole `1|5` split, and p47/group47 is the manuscript's sole self-indexed spanning `1|5` case. Together these source-visible constraints bound the **29×6** black-body rectangle at p47 rune offsets38..212. Because the layout selector was found after the favorable packet, use it as a prospective receiver selector and structural cross-lock rather than retroactive held-out validation. The p47 edge independently reconstructs the fixed state, including:

```text
a=6, q=4, K=2.
```

Solved p57 supplies a literal, already operational **SHED OUR OWN CIRCUMFERENCES** instruction.

Those source constraints define a receiver without a language search:

1. treat the 29 rectangle rows as zero-based GP29 rows;
2. select **row K=2**;
3. recursively SHED its two endpoints;
4. at each surviving layer compute the repository's canonical ordered descriptor pair `(SUM mod29, PRODUCT mod29)`.

The selected row is:

```text
row K=2 = [27,26,18,3,18,27]
```

Its complete SHED program is:

```text
length6=a: [27,26,18,3,18,27]
             SUM=3   PRODUCT=23

length4=q:    [26,18,3,18]
             SUM=7   PRODUCT=13

length2=K:       [18,3]
             SUM=21  PRODUCT=25

length0=F:          []
```

So the circumference lengths themselves spell the fixed state schedule:

```text
6 -> 4 -> 2 -> 0
a -> q -> K -> F.
```

The descriptor pairs are entirely state-algebraic:

```text
length a: [3,23]  = [e,p]
length q: [7,13]  = [g+K,b-K]
length K: [21,25] = [p-K,p+K].
```

Under the locally favored zero-origin working register (Hello at index 0; the 43-word warning body follows at indices 1–43), the middle pair conditionally reads:

```text
[7,13] = THE / WAY
```

Thus the now source-fixed rectangle's state-selected K-row yields the exact numeric pair **[7,13]** at the q-length layer. Under the current working register that pair reads **THE WAY**, but the signed source does not prescribe a universal word-ordinal origin; treat the English label as conditional. This readout was discovered before the later value-blind group47 selector and therefore remains post-discovery evidence rather than a prospective prediction.

## The row itself is state-structured

The raw K-row can be written under the already recovered state as:

```text
[27,26,18,3,18,27]
= [-K,-e,-A^-1,e,-A^-1,-K] mod29
```

because `K=2`, `e=3`, and `A^-1=11 mod29`.

This labeling is descriptive after the row is opened and is not used to select the row or the SHED operation. The stronger source-fixed facts are the row index K, the length schedule `a→q→K→F`, and the three raw sum/product pairs above.

## Finite controls

### Complete 29-row receiver

All 29 rows of the selected rectangle were charged. At the q-length one-shed layer, the exact numeric descriptor pair `[7,13]` occurs only on **row2=K**.

Because the signed source contains multiple copies of the word THE, another row can map to the same text pair under a different numeric THE index. The claim here is the exact source-number pair **7/13**, not a language-only match.

### Every 174-rune window on p47

P47 has 274 runes, hence **101** possible contiguous 174-rune windows. For each possible start, reshape to29×6, select zero-based row2, shed once to length4, and compute ordered `(SUM,PRODUCT)`.

Exactly **one** start gives `[7,13]`:

```text
start38
row2 [27,26,18,3,18,27]
shed [26,18,3,18]
-> [7,13].
```

This is exactly the independently selected Q-edge/group47 rectangle start.

### Book-wide background

Across all p0–p55 rune pages except p50, there are **3,870** page-local contiguous 174-rune windows. Eight windows have row2/q-layer descriptor `[7,13]`.

The stronger complete nested signature

```text
[(3,23),(7,13),(21,25)]
```

for the length6/4/2 SHED layers occurs **once in all 3,870 windows**:

```text
p47 start38.
```

The full state signature therefore distinguishes the source-selected rectangle even when every possible same-sized page-local window is charged.

## Q-layer PRODUCT is a closed numbers-as-direction state cycle

The q-length layer supplies more than a static codeword. Apply the already authenticated **numbers are the direction** idea locally: use each q-layer PRODUCT as the next zero-based row index.

Starting at the independently recovered shared secret row `K=2`:

```text
row2 q-layer PRODUCT  = 13 = b-K
row13 q-layer PRODUCT =  7 = g+K
row7 q-layer PRODUCT  =  2 = K
```

so:

```text
K -> b-K -> g+K -> K
2 -> 13  -> 7   -> 2
```

The same three q-layers have SUM values:

```text
row2  SUM =  7 = g+K
row13 SUM =  2 = K
row7  SUM = 24 = -g
```

Thus the dynamic cycle is state-algebraic on both descriptor columns. Under the same locally favored zero-origin working register, the cycle nodes conditionally read:

```text
2  = PATH
13 = WAY
7  = THE
```

and rotating the closed cycle to its THE node reads:

```text
THE -> PATH -> WAY -> THE.
```

This is not needed to discover the cycle: the start row K and PRODUCT-as-direction rule fix `2→13→7→2` numerically before the word labels are applied.

A complete same-sized-window charge makes the dynamic relation highly discriminating. For every one of the **3,870** page-local 174-rune windows, reshape to29×6, take the q-length one-SHED layer of every row, and ask only whether PRODUCT gives the exact cycle

```text
2 -> 13 -> 7 -> 2.
```

There is exactly **one** hit: **p47 start38**. Adding the three SUM checks `[7,2,24]` leaves the same single hit.

This supplies a candidate authored row-navigation opcode rather than a post-hoc semantic choice. In particular, the first state-directed edge from K is unambiguously **13**, the same WAY13 receiver independently established on physical p13.

## All three SHED depths define exact two-attractor state machines

Agent4 extended the already frozen PRODUCT-as-direction opcode across **all 29 rows at all three nonempty SHED depths**. No receiver, row order, depth, descriptor, sign, or origin changes. Each depth defines a complete function from row index to the layer's PRODUCT residue.

The attractors are:

| SHED layer | exact PRODUCT attractors | recovered-state reading |
| --- | --- | --- |
| full length **a=6** | `26→26`; `1→22→15→1` | `-e→-e`; `1→(p-1)→b→1` |
| inner length **q=4** | `2→13→7→2`; `1→24→1` | `K→(b-K)→(g+K)→K`; `1→(-g)→1` |
| inner length **K=2** | `0→2→25→4→0`; `21→23→24→21` | `F→K→(p+K)→q→F`; `(p-K)→p→(-g)→(p-K)` |

Thus every attractor node is either a recovered state value or a one-operation state expression already present elsewhere in the same p47 program. The K-layer is especially explicit: one cycle is exactly **F → K → p+K → q → F**, while the companion is **p-K → p → -g → p-K**.

The full q-layer transition vector remains:

```text
row:  0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28
f:   13 24 13  0  0 24 27  2  3 17 26 18  0  7 22 11  0 24 13 13 18 24 26 26  1 21 21  0 12
```

The recovered DH/state fields also split into attractor basins in a repeatable way:

| layer | first basin | second basin |
| --- | --- | --- |
| **a=6** | `{p,b,A,K}` → `{1,p-1,b}` | `{g,a,B,e,q}` → fixed `{-e}` |
| **q=4** | `{p,g}` → `{1,-g}` | `{a,b,A,B,K,e,q}` → `{K,b-K,g+K}` |
| **K=2** | `{p}` → `{p-K,p,-g}` | `{g,a,b,A,B,K,e,q}` → `{F,K,p+K,q}` |

These role partitions are descriptive consequences of the frozen functions; they were not used to choose the receiver.

### Topology cardinalities reproduce the recovered state algebra

Ignore the identities of the attractor nodes and retain only functional-graph topology. The same three frozen layer maps encode state values in their cycle and basin cardinalities:

| layer | cycle lengths | attractor-node total | transient-node total | basin sizes |
| --- | --- | ---: | ---: | --- |
| **a=6** | `1,3 = 1,e` | `4=q` | `25=p+K` | `20,9 = qg,q+g` |
| **q=4** | `2,3 = K,e` | `5=g` | `24=-g` | `12,17 = q+A,b+K` |
| **K=2** | `3,4 = e,q` | `7=g+K` | `22=p-1` | `4,25 = q,p+K` |

Every row belongs to exactly one basin, so each basin pair sums to29 as required. These algebraic labels were noticed **after** the topology was computed; they are supporting state consistency, not independent predictions.

A node-label-free, target-conditioned matched-window census charges only these topology signatures, without requiring any particular attractor node:

- a-layer topology `(cycle,basin)={(1,20),(3,9)}`: **4 / 3,870** windows;
- q-layer topology `{(2,12),(3,17)}`: **3 / 3,870** windows;
- K-layer topology `{(3,4),(4,25)}`: **3 / 3,870** windows;
- all three topologies jointly: **1 / 3,870**, exactly **p47 start38**.

The individual topology hits are:
```text
a-layer: p24:95, p34:25, p41:52, p47:38
q-layer: p11:81, p31:79, p47:38
K-layer: p5:51,  p31:93, p47:38
```

This omits the favorable node labels but retains the target-derived topology. The exact conjunction is unique at p47, as it is for 3,854 of the 3,870 windows; it does not discriminate p47 from ordinary background uniqueness.

### SUM defines a second, independently state-valued automaton

The companion descriptor coordinate is structured under the **same** frozen row domain and SHED depths. Treat each row's SUM residue as the next row index, without changing any other convention.

The exact SUM attractors are:

| layer | SUM attractors | state reading | basin sizes |
| --- | --- | --- | --- |
| **a=6** | `7→20→23→7`; `14→22→19→21→24→14` | `g+K→qg→p→g+K`; `b-1→p-1→B→p-K→-g→b-1` | `3=e`, `26=-e` |
| **q=4** | `0→0`; `19→19`; `8→23→17→24→16→9→8` | `F`; `B`; `A→p→b+K→-g→b+1→q+g→A` | `1,1,27=-K` |
| **K=2** | `0→19→15→0`; `8→28→8` | `F→B→b→F`; `A→-1→A` | `6=a`, `23=p` |

The topology cardinalities are themselves state-sized:

- a-layer cycle lengths `3,5 = e,g`, attractor total `8=A`, transient total `21=p-K`;
- q-layer cycle lengths `1,1,6 = 1,1,a`, attractor total `8=A`, transient total `21=p-K`;
- K-layer cycle lengths `2,3 = K,e`, attractor total `5=g`, transient total `24=-g`, with basins exactly `p` and `a`.

Both the algebraic naming and exact signature selection are post-discovery; the finite enumeration itself is exhaustive. Across all 3,870 matched windows:

```text
SUM a-topology [(3,3),(5,26)]                    1 hit  -> p47:38
SUM q-topology [(1,1),(1,1),(6,27)]              9 hits
SUM K-topology [(2,23),(3,6)]                    4 hits
all three SUM topologies jointly                   1 hit  -> p47:38
SUM+PRODUCT topology at each individual layer      1 hit  -> p47:38
all six SUM/PRODUCT topologies jointly              1 hit  -> p47:38
```

The q-layer's nine SUM-topology hits and the PRODUCT topology's three hits intersect only at p47:38; the K-layer's four SUM-topology hits and three PRODUCT hits likewise intersect only there. Both coordinates define functional graphs, as they do for every eligible window. All 3,870 combined six-topology signatures are unique; their exact conjunction is not independent authentication.

It still does not prove that SUM or PRODUCT is an encryption primitive. The manuscript never explicitly names this descriptor construction, and these automata are many-to-one. Their value is a reproducible description of a candidate state/navigation object; the occupancy test removes the claimed additional authorship evidence from exact uniqueness.

### Complete matched-window control

Charge every one of the **3,870** page-local 174-rune windows with the same 29×6 reshape and the same recursive SHED layers.

For the **a-layer**, require exactly both authored-window relations:

```text
26→26
1→22→15→1
```

There is **1 / 3,870** hit: **p47 start38**.

For the **q-layer**, require:

```text
2→13→7→2
1→24→1
```

The second 2-cycle by itself occurs in four windows (p31:79, p41:56, p47:38, p52:50), but the complete two-cycle signature occurs **1 / 3,870** times: **p47 start38**.

For the **K-layer**, require:

```text
0→2→25→4→0
21→23→24→21
```

Again there is **1 / 3,870** hit: **p47 start38**.

Requiring all three layer signatures jointly leaves the same sole hit. These are nested views of the same ciphertext rectangle, so do not multiply their uniqueness counts as independent probabilities. The exact named cycles are retained as observed candidate state relations. Every functional map on 29 nodes has attractors; exact post-selected signatures do not constitute an independent prediction.

The source-word labels are secondary. The finite-state topology and DH labels are descriptive evidence, not an authentication upgrade. A source-fixed independent prediction or body inverse is needed.

## Literal 2D circumference peeling emits a unique state packet

The row-wise SHED analysis above treats each six-rune row as an object with its own circumference. A second interpretation is more literal for the source-fixed **29×6 rectangle itself**: repeatedly remove the entire 2D perimeter.

This operation is fully fixed by the solved p57 instruction **SHED OUR OWN CIRCUMFERENCES** and the independently selected rectangle geometry; it has no traversal-order ambiguity for SUM or PRODUCT. The three nonempty shells are:

| shell | rectangle before shed | perimeter length | length mod29 | SUM mod29 | PRODUCT mod29 |
| --- | --- | ---: | ---: | ---: | ---: |
| 0 | 29×6 | 66 | **8=A** | **14=b-1** | **0=F** |
| 1 | 27×4 | 58 | **0=F** | **2=K** | **0=F** |
| 2 | 25×2 | 50 | **21=p-K** | **0=F** | **0=F** |

The dimension schedule itself is also state-shaped:

```text
widths:  6 -> 4 -> 2 = a -> q -> K
heights: 29 -> 27 -> 25 ≡ F -> -K -> p+K  (mod29)
```

So literal 2D shedding yields two independent state vectors before any word-map semantics are applied:

```text
perimeter lengths mod29 = [A, F, p-K] = [8,0,21]
perimeter SUMs mod29    = [b-1, K, F] = [14,2,0]
perimeter PRODUCTs      = [F,F,F]     = [0,0,0]
```

### Complete matched-window control

Charge the identical 29×6 reshape and three literal perimeter peels on every one of the **3,870** page-local 174-rune windows. Require only the three perimeter SUMs:

```text
[14,2,0]
```

There is exactly **1 / 3,870** hit: **p47 start38**. Adding the zero PRODUCT vector or the invariant perimeter lengths leaves the same sole hit.

This is a stronger clue-to-operation link than treating SHED only as a metaphor for row endpoints: the visible rectangle is literally peeled by circumferences, and the order-independent shell descriptors recover existing state. The algebraic labels were recognized after the numerical packet, so they remain post-discovery state consistency. No English phrase or body plaintext is claimed from these shell values.

The direct peeled interiors also remain ciphertext-like under the repository's calibrated native-GP scorer, so literal 2D shedding is best understood as a **state extraction / validation operation**, not a raw plaintext extractor. The missing reversible body consumer remains open.

## Orthogonal column descriptors are a unique six-state packet

The same 29×6 geometry has six complete 29-rune columns. Without choosing a row, SHED depth, graph orbit, or word-map label, compute the canonical `(SUM,PRODUCT)` descriptor of each column in left-to-right order:

```text
column:     0       1       2       3       4       5
SUM:       14      11      19      26      24       9
PRODUCT:   14      25       0       0       0       0
```

Under the already recovered state:

```text
SUM     = [b-1, A^-1, B, -e, -g, q+g]
        = [14, 11, 19, 26, 24, 9]

PRODUCT = [b-1, p+K, F, F, F, F]
        = [14, 25, 0, 0, 0, 0]
```

The number of columns is itself `a=6`; each column contains exactly 29 runes, so the orthogonal packet is determined by the already source-fixed rectangle rather than a new segmentation.

### Complete matched-window control

For every one of the 3,870 page-local 174-rune windows, reshape row-major to 29×6 and compute these six column descriptors. The exact ordered SUM vector has **1 / 3,870** hit, the exact ordered PRODUCT vector has **1 / 3,870** hit, and their conjunction has **1 / 3,870** hit:

```text
p47 start38
```

The state labels were recognized after the vectors were computed, so do not treat them as independent predictions. The column vectors are candidate operands, but all 3,870 column-SUM vectors and 2,428 column-PRODUCT vectors are unique; retrospective uniqueness does not establish state provenance.

This still supplies state/key material rather than an operation family. The six-column vector is therefore preserved as a candidate operand for a future independently selected inverse; it is not licensed as a repeating keystream merely because it is state-rich.

## The direction cycle has a held-out physical-page state receiver

Under the same authenticated numbers-as-direction rule, the numeric cycle

```text
2 -> 13 -> 7 -> 2
```

also selects physical pages

```text
p2 -> p13 -> p7 -> p2.
```

Their complete original rune counts were not used to derive the q-layer PRODUCT cycle:

```text
p2   count201 -> 27 mod29 = -K
p13  count272 -> 11 mod29 = A^-1
p7   count208 ->  5 mod29 = g.
```

So the directed page triple independently reads:

```text
[-K, A^-1, g] = [27,11,5].
```

The individual residues are not globally unique, but the receiver-first structure is useful:

- **p2 is the sole unknown rune page with full-page residue27=-K**;
- residue11 occurs on p13,p33,p42;
- residue5 occurs on p1,p7,p32,p51,p53;
- the PRODUCT cycle selects p13 and p7 before those count aliases are considered.

P13 is independently typed as the WAY13 tree receiver (13 roots, 29 total tips), and p7 is independently a central state-transfer page whose five visible dots and red-polynomial route feed the p8 state machinery. Therefore the cycle does not land on three previously untyped pages.

This also supplies a concrete continuation for a prior unresolved branch. The Q-tail **THE PATH** route had already produced `[K,-K]=[2,27]` and, under numbers-as-direction, selected `p2,p27`; that report explicitly retained p2 as a self-directed side node while p27 returned to the main state route. The new K-rooted PRODUCT cycle starts at the same state value **K=2** and gives that p2 node an executable continuation:

```text
p2 -> p13(WAY13) -> p7 -> p2.
```

This composition was not needed to discover the p47 cycle, so it is best treated as a cross-route state lock rather than another independent probability claim.

## The q-layer PRODUCT attractors also tile state-sized word maps

This is a structural extension of the established q-layer PRODUCT graph, not a cipher solution. Counts come from the corrected image transcription `resources/transcriptions/lp2-image-corrected.txt`; word groups are split at visible hyphen/period boundaries.

| q-layer PRODUCT attractor | Pages in cycle order | Word groups | Total | State-sized rectangle |
|---|---|---:|---:|---:|
| `2→13→7→2` | p2, p13, p7 | 45, 69, 57 | 171 | `9×19=(q+g)×B` |
| `1→24→1` (control) | p1, p24 | 72, 73 | 145 | `5×29=g×GP-alphabet` |

For the main three-cycle, cumulative page boundaries are `45,114,171`:
- p2 ends at `45=K·B+(g+K)=2·19+7`;
- p13 completes the rectangle to `114=a·B=6·19`;
- p7 fills the remaining rows to `171=(q+g)·B=9·19`.

The cycle order therefore tiles a row-major `9×19` word map. The total also satisfies `171=4·43−1`, where `q=4` and the 2016 warning body has 43 words; this is a sizing identity, not a specified transposition.

Literal two-dimensional SHED gives perimeter sizes `52,44,36,28` and a final `1×11` core. Dividing the four perimeter lengths by `q=4` gives `13,11,9,7`; the core length `11` equals `A^{-1} pmod{29}` for `A=8`. Under the locally favored zero-origin 2016 register convention (Hello at index 0), the perimeter quotients conditionally read `WAY, IS, LIBER, THE`; inner-to-outer they read **THE LIBER IS WAY**. This is a conditional register checksum, not LP2 plaintext. The signed text does not prescribe a universal ordinal origin.

The second PRODUCT attractor is a useful control. Its pages give `p1=72`, `p24=73`, and `145=5×29=g×29`; the first cut is `72=K·29+(29-b)=2·29+14`, and p24 contributes `e·29-(29-b)=3·29-14`. Its SHED sizes are `64,56` with a `1×25` core; dividing the perimeters by `q` gives `16,14`. Under the same conditional register these read `ARE, ITS`, with core index `25=THEIR`, not a comparable phrase. Area alone is not a sufficient selector.

Direct mapping of all 171 word-group GP-prime sums modulo 43, as absolute or cumulative warning-register positions, does not produce coherent plaintext. p2 has 45 groups, so removing its two boundary groups leaves 43; its first and last GP-prime sums are both `25 mod 43`, but p29 has the same endpoint residue, so this is not a unique selector. The 43 p2 interior groups may still be a direction tape for the `9×19` map, but that operation has not been identified.

**Next decisive question:** what source-authenticated direction or traversal rule consumes the 43 p2 interior word numbers against the `9×19` map? The p13 tree's 29-terminal topology is a candidate source of directions, but do not infer a leaf permutation from cardinality alone. No unknown plaintext, key, or complete inverse is recovered. Reproduce with [`lp2_p47_cycle_word_grid_sft.cjs`](../sims/lp2_p47_cycle_word_grid_sft.cjs).

## Causal continuation: the provisional WAY13 label points to a source-visible receiver

The output is not an isolated English-looking pair. Before this result, the independent ROAD/WAY/DIRECTION navigation cycle had established:

```text
WAY13 -> physical p13
p13 tree roots13 -> WAY13 self-lock
p13 full tree29 -> DIRECTION29
p29 -> THE ROAD / ROAD23
```

Under the working register, the q-layer pair conditionally reads **THE WAY / 13**; the numeric pair is exact, while the English label remains conditional. Under the existing numbers-as-direction interpretation, its typed WAY component therefore has an existing source-visible receiver at p13; the p13 tree re-emits the same WAY13 before continuing to DIRECTION29.

This gives a plausible candidate human continuation from a state-bearing black rectangle into the visible navigation network:

```text
p47 29×6 rectangle
  -> row K=2
  -> SHED to q=4
  -> [7,13] = THE WAY
  -> WAY13 / p13
  -> DIRECTION29 / p29
  -> THE ROAD / ROAD23
```

The p13 continuation predates this readout; it was not invented to rescue the p47 output.

## Executing the direction graph as a consuming key schedule (Agent42)

The earlier single-row receivers used the complete K-row repeatedly. A distinct downstream test grants the existing source-fixed q-layer graph, starts at the selected physical page's row and follows PRODUCT-as-direction. It emits the actual inner four runes of each visited row, or the already computed SUM descriptor per visited row. Thus from K the two complete, ordered tapes are

```text
rows 2 -> 13 -> 7 -> 2
raw period12: [26,18,3,18,26,6,1,27,2,7,9,6]
SUM period3: [7,2,24]
```

The receiving pages are the previously derived p2→p13→p7 cycle (201,272,208 runes), plus the already fixed p13 line3 (23) and p7 black body (194). The full three-page route is also charged as a single 681-rune continuous key-clock receiver from K. Page-local receivers start at their corresponding graph row, not at a fitted phase. Both global additive signs are tested; no reversal, phase fit, extra state update or key search. This is a conditional candidate consumer: the source does not itself establish that either emission is an additive key.

| Receiver | Best ordinary mean trigram log probability | Legal transparent-F configurations / 4 |
| --- | ---: | ---: |
| p2 full | -3.373842 | 0 |
| p13 full | -3.402734 | 0 |
| p13 line3 | -3.318514 | 3 |
| p7 full | -3.398937 | 0 |
| p7 black | -3.404996 | 0 |
| p2→p13→p7 continuous | -3.395659 | 0 |

All **20 long-scope** transparent-F configurations are exactly impossible under their fixed clock (the DP loses all paths). The three feasible short p13 line3 configurations admit respectively 4, 3 and 1 legal paths; the best exact Viterbi result scores -3.277622, below held-native p56 and p57 means -2.833531 and -2.798468. No readable plaintext results.

The transparent-F inverse uses exact DP over phase and the two previous plaintext symbols; it counts every legal path with arbitrary-precision integers and ranks complete paths by the corrected source-native LP1 trigram model. Every selected path is re-encrypted exactly. Eight same-key held-native plants (both LP2 solved controls, both emissions, both signs) recover **720/720** runes and all ordinary plants are exact. Actual p56 native plaintext re-encrypts all 85 original ciphertext runes under its authentic prime-minus-one clock; the unconstrained trigram decoder ranks a competing 79/85 path above the known original among 22 legal paths, illustrating that replay and language scoring alone do not guarantee identification. This does not affect the exact zero-path certificates.

Freeze commit [e3818cad](https://github.com/FlareZ123/liber-primus/commit/e3818cad0b7ff5771c87055f057c7dffd56ce6e5) precedes scoring. [SFT](../sims/lp2_p47_qcycle_key_receiver_sft.cjs), [all exact outputs](lp2-p47-qcycle-key-receiver-output.json) ([0f7c2a53](https://github.com/FlareZ123/liber-primus/commit/0f7c2a5313f658335708fdc8acb0d2747b331467)). Core executed with fetched exact source files in V8 using minimal Node fs/assert adapters; native Node/Windows CI was not run.

**Decision:** retire these two autonomous q-graph additive emissions under the stated clocks and receivers. The separate literal 6→4→2 layered PRODUCT clock is also excluded as a continuous native-GP body sender: all 87 initial states enter period3/9 cycles, and even arbitrary secret state-indexed charts with every literal-F interruption have full-book modal count ≤1,205 versus the pinned native minimum1,408. [Exact layered-clock gate](lp2-p47-layered-shed-clock-gate.md). This leaves navigation, an independently selected input-dependent feedback law or a different source register open. Do not widen to alternative static emissions or fitted phases without independent instruction.

## Evidence boundary

What is established computationally:

- the selected p47 receiver has exactly29 rows×6 columns;
- recovered K=2 selects row2 and recovered q=4 selects the one-shed layer;
- recursive circumference lengths are exactly `[a,q,K,F]=[6,4,2,0]`;
- raw ordered sum/product pairs are exactly `[e,p]`, `[7,13]`, and `[p-K,p+K]`;
- under the locally favored zero-origin register, `[7,13]` conditionally reads THE/WAY; the ordinal origin is not a universal first-party rule;
- the full three-layer descriptor signature is unique across all3,870 same-sized page-local windows;
- the q-layer PRODUCT map has the exact closed state cycle `2→13→7→2`, unique across all3,870 windows even before SUM checks;
- every nonempty SHED depth has exactly two PRODUCT attractors composed entirely of recovered state values/one-operation expressions: a-layer `{-e}` plus `{1,p-1,b}`, q-layer `{K,b-K,g+K}` plus `{1,-g}`, and K-layer `{F,K,p+K,q}` plus `{p-K,p,-g}`;
- each layer's exact two-attractor signature occurs only at p47 start38 among all3,870 same-sized windows; all three jointly leave the same sole hit (nested controls, not independent probabilities);
- the DH/state fields split into deterministic basins at each layer, including q-layer `{p,g}` versus `{a,b,A,B,K,e,q}` and K-layer `{p}` versus all eight remaining recovered fields;
- even after discarding attractor-node identities, the three PRODUCT layer topologies encode state-sized cycle/basin cardinalities and their joint topology occurs only at p47 start38 among all3,870 matched windows;
- the companion SUM coordinate independently closes into recovered-state automata at all three SHED depths; its three topology signatures jointly occur only at p47 start38, and SUM+PRODUCT topology intersects uniquely at p47 on every layer;
- literal 2D perimeter shedding of the same 29×6 rectangle gives widths `a→q→K`, perimeter-length residues `[A,F,p-K]`, and perimeter SUMs `[b-1,K,F]=[14,2,0]`; the SUM packet alone occurs only at p47 start38 across all3,870 windows;
- the six orthogonal column descriptors give SUM `[b-1,A^-1,B,-e,-g,q+g]` and PRODUCT `[b-1,p+K,F,F,F,F]`; each ordered vector independently occurs only at p47 start38 across all3,870 windows;
- p13 is a source-visible candidate receiver for the conditional WAY13 label.

What remains interpretive:

- the manuscript does not explicitly say “take SUM then PRODUCT” at this row; that ordered descriptor convention is already heavily used in the state analysis but remains a derived readout;
- **THE WAY** is a conditional, post-discovery semantic readout, not a direct rune-by-rune plaintext decryption;
- this result does not yet provide the reversible operation for the surrounding p47 body.

The next decisive receiver should start from the pre-existing p13/DIRECTION29 continuation or use the K-row's full nested state signature to predict another independently typed object. Do not tune a language cipher around the conditional THE/WAY label.

## Later independent receiver selection

The original K-row conditional semantic label was discovered while the far endpoint still depended on the retrospective group47 self-index. That dependency has since been narrowed independently from **value-blind original layout**: physical p47 is selected upstream by solved-p57 navigation, and p47's ordinal47 spanning group is the sole `1|5` split among that page's seven spanning groups; p47/group47 is also the only self-indexed spanning `1|5` case in the manuscript.

This later selector fixes the same endpoint without opening group47's rune values. It makes the 29×6 rectangle a justified receiver for **future prospective tests** and removes the current receiver ambiguity. Because it was discovered after THE WAY and the favorable state packet, it does not retroactively turn those discoveries into blind predictions. The exact numerical controls remain valid as descriptive fingerprints on an independently selectable receiver; the occupancy census shows their uniqueness is typical.

## Reproduction

`sims/lp2_p47_krow_shed_way_state_program_sft.cjs` reconstructs the selected rectangle from canonical corpus data, verifies the state-selected row/layer program, all PRODUCT and SUM attractor cycles across the a/q/K SHED depths, literal 2D circumference-shell descriptors, orthogonal six-column descriptors, the layer-specific DH/state basin partitions and topology cardinalities, and charges every row, all101 p47 windows, and all3,870 page-local windows.
