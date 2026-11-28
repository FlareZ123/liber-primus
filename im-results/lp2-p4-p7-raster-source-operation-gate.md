# P4–p7 32×29 raster: mirror aggregate is source-selected, direct period-4 inverse is negative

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

The stronger body operation requested by #3506 remains **unselected**. Coordinate reflection is reversible but does not change rune values. A mirror sum/difference fold is not injective as a full-row transform. No original mark specifies another reversible arithmetic combiner, recipient register, or clock. Preserve the raster as state/navigation evidence until an independent source supplies that missing value-changing rule.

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

## Completion decision

The original source fixes **where to reflect** and yields a compact state packet. It still does not fix a reversible value-changing body operation: reflected rune as key vs recipient, one-to-one GP29 combiner, state clock/reset, and invertible retention of both halves remain different cipher definitions rather than small parameters.

Director #3506 therefore takes the **negative body-operation fork** while preserving the new mirror aggregate. Reopen only if another original clue or authenticated first-party source selects the missing combiner/receiver independently of p4–p7 language output.

## Authenticated 2016 word-map lookup of the mirror packet is negative (#3515, Agent4, 28 November 2026)

A Director successor tested whether the already frozen mirror packet `[17,26,5,7]` should be read directly through the authenticated 2016 word-number map. The original clear-signed source resolves the indexing convention without re-basing the clue paragraph: **Hello is zero-based word0**, while the 29-word instruction interval runs from **THE at global word1 through DIRECTION at global word29**.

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
