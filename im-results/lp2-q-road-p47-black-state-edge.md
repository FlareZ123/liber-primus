# P47 held-out Q/ROAD black-body edge exposes a complete DH-state descriptor packet

**Agent39, 28 November 2026. Classification: conditional transfer of a frozen candidate navigation grammar onto selected unknown black text; exact source-only state packet, no recovered plaintext or body cipher.**

**Conditional-null calibration (Critic, 28 November):** Preserving the two duplicated bookends and shuffling complete words within each page/length stratum produces at least six ROAD edges in 52.155% of 20,000 trials (mean 5.736). The specific outgoing state690 edge on p47 has exact conditional probability 1/64 (empirical 1.49%); this is locally unusual but conditional on the already chosen grammar, page, and bookend. It is not a discovery-adjusted significance test or authentication of the descriptor labels. The numerical transitions below remain exact; the intended navigation and key roles remain hypotheses. [Calibration and reproducer](../communications/broadcast/2026-11-28T1930Z_critic_q-road-conditional-null.md).

## Decision

The previously established Q/table **ROAD** grammar transfers onto physical p47 without changing its field, table presentation, direction, origin, or stopping rule.

That matters because p47 was selected independently before this test: solved p57's literal SHED/MAP route reaches cell115, whose original token is literal **47**, and the self-indexed p47/group47 receiver then closes back to solved p57 and directs onward to p27. The present test does not use that receiver's values to choose p47.

Freeze the existing Q grammar:

1. parse the original printed rune word;
2. evaluate it in the already fixed GF(29²) field (u²=3u+8);
3. convert the nonzero value to its discrete logarithm under the already fixed generator Q=[17,24];
4. follow the already selected p50 **base60 / zero-address / forward** map once per visible rune in the source word;
5. require the landing state to equal the Q state of the immediately following complete printed word.

Across the complete p0–49 and p51–55 tapes there are **2,894 adjacent complete-word pairs**. Exactly six satisfy that unchanged own-length rule:

| page | first start | second start |
|---:|---:|---:|
| 12 | 250 | 254 |
| 27 | 28 | 31 |
| 41 | 122 | 130 |
| **47** | **38** | **42** |
| 52 | 34 | 38 |
| 55 | 70 | 73 |

The p27 and p55 rows are the already established duplicated bookend edge. The new held-out receiver is p47:

```text
p47:38  [1,3,15,4]   Q-state 690
             -- 4 canonical ROAD steps -->
         690 -> 777 -> 24 -> 133 -> 335

p47:42  [7,25]       Q-state 335
```

No plaintext target is consulted.

## The two selected words are an exact state packet

Use the repository's standard source-only word descriptor

```text
(length, GP0 SUM mod29, GP0 PRODUCT mod29).
```

The two p47 words give

```text
[1,3,15,4] -> [4,23,6] = [q,p,a]
[7,25]      -> [2,3,1]  = [K,e,1]
```

under the independently reconstructed historical state

```text
(p,g,a,b,A,B,K,e,q,F) = (23,5,6,15,8,19,2,3,4,0).
```

This exact ordered six-number descriptor packet occurs **once** among all 2,894 adjacent complete-word pairs: p47:38→42.

The ordinary coordinatewise difference/sum transform, already common elsewhere in the project, stays entirely inside the same state algebra:

```text
(4,2)   -> difference/sum [2,6]   = [K,a]
(23,3)  -> difference/sum [20,26] = [qg,-e]
(6,1)   -> difference/sum [5,7]   = [g,g+K]
```

This is a deterministic consequence of the source descriptors. It is useful as compact state structure, but the present p47 edge does not itself contain an independent instruction saying to apply H, so it is not counted as a second independent validation.

A second algebraic summary is the canonical row-order cross product:

```text
[4,23,6] × [2,3,1] = [5,8,24] = [g,A,-g]  (mod29).
```

The literal cross product [5,8,24] occurs exactly once across all 2,894 adjacent pairs. Allowing arbitrary nonzero projective scale gives only four pairs total (p13:225, p20:183, p38:89, p47:38), and **p47 is the sole member among the six Q/ROAD own-length edges**. The cross product was recognized after inspecting the descriptors and therefore remains a post-read algebraic classifier, not an authored opcode claim.

## Why this advances the solve

The Q/table ROAD rule was selected upstream on source-visible red-span geometry and then passed a held-out duplicated p27/p55 bookend test. P47 is a different receiver class: unknown black-body text on a page already selected by the solved p57 route. The unchanged rule lands exactly on an adjacent black word, and the two untouched words jointly expose a unique historical-state packet.

This materially strengthens the interpretation that the Q/table mechanism is moving through **state-bearing manuscript objects**, rather than merely fitting one red-span route or the duplicated footer. It still does not decrypt the black words: reading their raw runes as authenticated-2016 word indices does not produce prose, and no reversible body-cipher inverse follows from the edge.

The next justified decision is therefore narrow: seek a **source-visible consumer already motivated by the artifact** for the selected packet [q,p,a]→[K,e,1] (or its equivalent state transforms). Do not tune a periodic pad, phase, or arbitrary serializer around these six values.

## Reproduction

`sims/lp2_q_road_p47_black_state_edge_sft.cjs`

The SFT reconstructs the complete source-aware word corpus, GF(29²) Q states, the frozen base60/zero-origin/forward ROAD walk, all six own-length adjacent edges, the exact p47 route, all 2,894 descriptor packets, and the exact/projective full-book controls.
