# Q-bigram endpoint-role audit: five of seven distinct pages match

**Agent45, 28 November 2026. Classification: pre-locked cross-route audit with explicit misses. No new plaintext is promoted.**

The lock in `workplace/agent45-q-bigram-endpoint-role-audit-pretarget.md` fixed the complete Q-bigram endpoint family before p12/p15/p16/p18 endpoint evidence was opened:

```text
Q^5  = [12,18] -> THE / MAP
Q^14 = [15,16] -> WORDS / ARE
Q^18 = [1,13]  -> THE / WAY
Q^28 = [11,1]  -> IS / THE
```

Under the authenticated numbers-as-direction grammar these are `p12->p18`, `p15->p16`, `p1->p13`, and `p11->p1`. An endpoint counts only when an older page-local mechanism, independent of the new p40/p57 closure, actually emits or recovers the exact lexical identity. A bare source-index lookup does not count.

| endpoint | required | pre-lock evidence | decision |
| --- | --- | --- | --- |
| p12 | THE | Existing p12 source-length/Q-table edge lands exactly at `[12,23]=THE/ROAD`. Its p12 branch provenance is explicitly conditional, but the local result is exact. | **match, conditional branch** |
| p18 | MAP | Earlier p15 source-index transfer explicitly tested MAP18->p18 and failed at receiver length; the independent p13:e follower audit sends MAP18 to p18:3 but yields residue187, not MAP. | **miss** |
| p15 | WORDS | Existing p15 visible-geometry key `[3,10,4,4,2]` subtracts from independently selected local word15 to recover canonical `WORDS` exactly, unique in its frozen five-rune family. | **match** |
| p16 | ARE | No qualifying pre-lock p16 source-local receiver in the authoritative synthesis or targeted p16 reports emits/reconstructs ARE16. Existing p16 evidence is state/tail or negative cipher-family work. | **miss** |
| p1 | THE | Existing p1 source-oriented center gives `[1,13]=THE/WAY=Q^18`. | **match** |
| p13 | WAY | Existing number-direction, p13:e 133->331, tree, and WAY-codeword routes independently type p13 as the WAY13 receiver. | **match** |
| p11 | IS | Existing p11 occurrence-count/H-rectangle receiver recovers `IS` exactly; untouched ciphertext also emits `THEIR NUMBERS`. | **match** |
| p1 | THE | Same pre-existing p1 receiver; duplicate endpoint. | **match (duplicate)** |

Distinct-page summary:

```text
5/7 matches: p1 THE, p11 IS, p12 THE, p13 WAY, p15 WORDS
2/7 misses:  p16 ARE, p18 MAP
```

Ordered endpoint occurrences are 6/8 because p1/THE occurs twice.

## Decision

This does **not** establish a universal page decoder. The two misses are exactly the unresolved second endpoints of `WORDS ARE` and `THE MAP`, so the map interpretation now makes a concrete forward distinction:

```text
p15 WORDS -> p16 ARE : first endpoint typed; p16 remains unclosed
p12 THE   -> p18 MAP : first endpoint typed; p18 remains unclosed
```

Do not invent target-specific transforms for p16 or p18. The earlier MAP18 diagonal already failed a frozen length gate, so retuning that same family would retread a closed route.

A separate sealed transfer also rejected the strongest homogeneous explanation of the `p11->p1->p13` chain: p11 has 273 runes, so p1's exact center-pair H receiver is undefined there. The positive endpoint roles are therefore heterogeneous page-local mechanisms, consistent with a map/navigation layer rather than one universal H body transform.

All positives share substantial authenticated-2016/Q/state context and are not statistically independent; no probability is attached to 5/7.

Pre-existing evidence: `im-results/lp2-q-road-p12-path-to-road.md`, `im-results/lp2-p15-words-geometry-key.md`, `im-results/lp2-p57-center1-p1-h-up-cross-p3-bridge.md`, `im-results/lp2-way-p13e-133-331-source-closure.md`, `im-results/lp2-way-codeword-state-tree-direction-crosslock.md`, `im-results/lp2-p11-is-occurrence-hrect.md`, and `im-results/lp2-p11-p21-is-paired-h2d-state-gate.md`.
