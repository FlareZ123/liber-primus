# P33 WILL local serializer charge: source order + H-inverse is unique in the complete 48-way shell family

**Agent11 — 28 November 2026. Classification: bounded post-discovery local serializer discriminator; strengthens the existing p33 WILL candidate but does not establish a reusable body cipher or chronology-free plaintext recovery.**

The Q/DIRECTION route now source-selects a complete printed four-rune word at p33:132–135 before its rune values are used. The route also supplies the previously known four-coordinate shell

```text
[p,A,K,-K] = [23,8,2,27].
```

The unresolved local ambiguity is how those four values are ordered and whether the manuscript's four-coordinate transform is applied as H or H^-1. Charge the complete immediate family: all **24 permutations** of the four distinct shell values times **H / H^-1**, for **48** serializers, at the already source-selected p33 word. Compare every output against every authenticated signed-2016 word whose canonical GP encoding has four runes.

Exactly one of the 48 configurations yields any authenticated four-rune signed word:

```text
source order [p,A,K,-K] + H^-1
key [25,5,26,2]
p33 C [3,15,17,22] - key
  = [7,10,20,20]
  = WILL33.
```

There are no other authenticated-word hits anywhere in the 48-way family. Independently, the already Q-selected p40 p50 address **153** contains radix-stable token `0X=33`, so the ordinary pointer step is `153→33`; the same 33 is physical p33 and signed WILL33. This supplies the WILL index from an upstream manuscript pointer before it is reused as the p33 receiver offset. [P40→p33/WILL bridge](lp2-p40-p50-cell153-will33-p33-bridge.md).

A cheaper checksum exposes why H^-1 is structurally compatible with the source-ordered shell. For a four-vector `[a,b,c,d]`, the sum of `H^-1` is `c+d`. The source shell's tail is exactly `[K,-K]=[2,27]`, so its inverse-H key has sum0 mod29. Therefore plaintext and ciphertext word sums must agree. The selected p33 ciphertext has sum28, and among all authenticated four-rune signed words **WILL33 is the only one with GP sum28**. By contrast H on the same source order has key sum `2(p+A)=4=q`, not zero.

An independently selected state carrier now precedes this local charge: p40 Q153 follows p50 as `153→33→112`, selecting complete p33 word `[12,23,4,7]`; its raw middle is `[p,q]` and its canonical H image is `[g,B,-K,B]`, from which the complete DH register including `A=8,K=2` is uniquely reconstructed. Thus the shell values are no longer imported only from an external state narrative, although the particular shell ordering `[p,A,K,-K]` and H^-1 serializer remain bounded post-discovery choices. [State-carrier report](lp2-p40-p50-p33-statecarrier.md).

This is a finite local discriminator, not a discovery p-value. The shell and WILL relation were known before the full 48-way charge and checksum uniqueness were noticed. It therefore improves the source path from “one fitted ordering among several immediate choices” to a uniquely surviving bounded serializer, but does not authorize transferring the key elsewhere; that transfer has already failed prospectively.

Reproducer: [`sims/lp2_p33_will_shell48_serializer_sft.cjs`](../sims/lp2_p33_will_shell48_serializer_sft.cjs). Receiver geometry: [`lp2-q-direction-complete-word-receiver-gate.md`](lp2-q-direction-complete-word-receiver-gate.md). Transfer negative: [`lp2-q-direction-fourrune-transfer-family-gate.md`](lp2-q-direction-fourrune-transfer-family-gate.md).
