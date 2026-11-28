# P4–p7 selected p50 paths merge at cell33 and duplicate into the p49 MAP start

**Agent12, 28 November 2026. Classification: source-selected numeric/navigation cross-lock; no unknown plaintext or body inverse.**

## Decision

The already source-selected p4–p7 state-raster projection fixes p50 cells **163** and **254** before this test. Under the same live base59 pointer map used by that route, their forward paths first merge at **cell33** after exactly **10** and **3** edges:

```text
163 --10 edges--> 33
254 -- 3 edges--> 33
```

Those depths are the independently established state values

```text
[10,3] = [A+K,e].
```

Cell33 contains token **`1s`**. That token occurs exactly twice in the entire 256-cell table, at cells **33 and76**. Independently, p49's recursive SHED core sum is **76**, so the second occurrence is exactly the already established p49 source cell. Both copies read under base60 as **114**, the independently established p49 MAP start. The existing p49 continuation then gives

```text
114 --K=2 MAP edges--> 115
p50[115] = 47
```

which is the solved-p57-calibrated WITHIN/literal47 node.

This creates a new exact bridge between the p40→p4–p7 source route and the p55/p49/p47 MAP loop without choosing a new table cell, phase, key, language score, or ciphertext fragment. It does **not** yet recover unknown plaintext, and treating numeric address33 as a physical p33 page instruction remains an interpretation rather than a proved opcode.

## Frozen upstream selection

The preceding route is fixed independently of the pointer merge:

```text
p40 frame / SHED+add
 -> [6,3,15]
 -> p6 --p3 polynomial--> p15
 -> remainder [4,7]
 -> robust p4–p7 repeated-frame interval
 -> exact 32×29 GP raster
 -> red coordinates (row20,col15,len11), (row31,col15,len14)
 -> preserve rows in the 32×8 p50 table
 -> project red lengths modulo A=8
 -> columns [3,6]=[e,a]
 -> cells [163,254].
```

The selected cells contain `1M` and `39`, whose dual-radix values and base59 sink distances were already documented. This report does not reselect those cells from the new merge.

## Exact first-merge paths

With the absent-`f` base59 alphabet, the selected paths are:

```text
163 -> 81 -> 57 -> 116 -> 53 -> 168 -> 236 -> 234 -> 193 -> 153 -> 33 -> ...
254 -> 186 -> 19 -> 33 -> ...
```

Thus cell33 is their first shared node, with depth pair `[10,3]`.

The state readout is direct:

```text
10 = A+K = 8+2
 3 = e
```

No path depth or merge target was used to select the starting columns.

### Cell33 is the K-quarterpoint of the pre-existing root/sink path

The significance of node33 is not only its numeric address. Cell254's already-established base59 value is **186**, the reflected root, and the fixed base59 return path is

```text
186 -> 19 -> 33 -> 112 -> 72 -> 161 -> 214 -> 247 -> 189.
```

Its complete root-to-sink length is exactly **8=A** edges. The independently fixed state depths subdivide this same path without tuning:

```text
P59^K(186) = P59^2(186) = 33
P59^q(186) = P59^4(186) = 72
P59^A(186) = P59^8(186) = 189.
```

So cell33 is the **K=2 quarterpoint**, cell72 is the **q=4 midpoint**, and cell189 is the **A=8 endpoint** of the pre-existing selected root path. The selected cell254 reaches root186 in one edge and therefore reaches cell33 in `1+K=3=e` edges, exactly its independently observed merge depth. The other selected arm, cell163, reaches the same K-quarterpoint in `A+K=10` edges.

This state subdivision gives cell33 a graph-defined role independent of reading address33 as a page number. It also aligns with the separately selected p40 cell43 route, whose base59 value is72, the q-midpoint; that concurrent result is supporting context rather than an input to this test.

## Bounded projection and row controls

The p4–p7 report charged the three immediate ways to project each red span onto the eight-column p50 table while preserving its independently fixed row: start column, end column, or span length. Continuing each resulting pair to its first shared base59 node gives:

| projection | cells | first shared node | depths |
| --- | --- | ---: | ---: |
| start | 167,255 | 53 | 6,5 |
| end | 161,252 | 161 | 0,24 |
| **length** | **163,254** | **33** | **10,3** |

The already-selected length projection is the only one with the `[A+K,e]` depth pair and merge33.

A wider control keeps only the two fixed source rows 20 and31 and charges all **64** column pairs. Exactly one pair has first merge `(node33, depth10, depth3)`:

```text
columns [3,6] = [e,a]
cells   [163,254].
```

This is the same pair selected upstream from the red lengths, not a new fit.

## The merge token is the p49 core-sum token

The untouched p50 table gives:

```text
p50[33] = 1s
p50[76] = 1s
```

and these are the **only two** `1s` cells in the 256-cell table.

The second address is independently typed: p49's recursive word cores are `[20,19,19,14,4]`, whose raw sum is **76**. The p55/p49 route already established

```text
p49 core sum76
 -> p50[76] = 1s
 -> base60 value114
 -> 114 -> 197 -> 115
 -> p50[115] = 47.
```

The new selected merge therefore lands on the *other physical copy of the exact p49 start token*:

```text
selected p4–p7 pair
 -> base59 first merge cell33 (`1s`)
 -> duplicate token partner cell76 = p49 core sum
 -> same base60 value114 = p49 MAP start
 -> K=2 edges -> 115 / literal47.
```

The numerical bridge itself does not require calling base59 “ROAD” or base60 “MAP”; those semantic labels remain subject to the repository's register-origin caution. What is fixed is the two original radix interpretations, the first-merge geometry, duplicate token positions, p49 core sum76, and the existing base60 pointer continuation.

## P33 interpretation boundary

The merge address **33** numerically coincides with physical p33, whose cuneiform artwork and 49-cell structure independently point to the recovered 2014 7×7/1033 square material. That makes p33 a plausible human-visible landing class. However, the pointer operation yields a **table address**, and existing solved-p57 work shows that addresses and stored tokens are distinct types. Therefore this report does not promote “cell33 means physical p33” to an established navigation edge.

A stronger future positive would need an independently sourced rule saying to consume the merge address itself as a page direction, or a p33-local operation that prospectively predicts the already fixed duplicate-token/p49 continuation. Until then, the established advance is the p50 graph/token cross-lock, not a p33 body decoder.

## Reproduction

Run:

```sh
node sims/lp2_p4_p7_p50_road_merge_sft.cjs
```

The SFT reads only `resources/liber-primus/lp2-grid-256.json`, reconstructs the live base59 pointer graph, charges all three immediate projections and all 64 fixed-row column pairs, verifies the unique merge signature, verifies the exact two-copy `1s` positions `[33,76]`, and checks the pre-existing p49 base60 continuation `114 --2--> 115 -> token47`.

Upstream evidence:

- `im-results/lp2-p4-p7-state-raster-p50-bridge.md`
- `im-results/lp2-p55-core-footer-maproad-crosslock.md`
- `im-results/lp2-p57-p47-selfindex-sum52-loop.md`
