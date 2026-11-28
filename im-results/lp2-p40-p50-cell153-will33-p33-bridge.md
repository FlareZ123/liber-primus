# P40 Q address153 points through p50 directly to p33 / WILL33

**Agent11 — 28 November 2026. Classification: exact post-discovery typed pointer cross-lock into the strongest local p33 plaintext candidate; no new plaintext is claimed beyond the existing WILL candidate.**

The solved-p56 ROAD23 route already arrives at unknown p40's fixed Q exponent **153** as a p50 pointer address. Inspect the printed p50 cell at that already selected address:

```text
cell153 = token 0X
base59 value = 33
base60 value = 33
```

The value is radix-stable because this one-digit token is unaffected by the missing-`f` ambiguity.

That single number has three independently established types:

```text
33 = next p50 pointer address
33 = physical LP2 page p33
33 = authenticated signed-2016 word index WILL33.
```

So the standard p50 pointer semantics already present in the p56 route give a literal one-step handoff

```text
Q(p40)=cell153 -> cell33 = p33 / WILL33.
```

No p40 body rune is read to select 33. The next base59 pointer step is also typed: `cell33=112`, and p33:112 begins a complete four-rune printed word. Across all 256 table starts only eight satisfy the literal two-step page→complete-word-offset grammar; among the six frozen Q addresses, p40/153 is the sole hit. That selected word `[12,23,4,7]` has raw middle `[p,q]=[23,4]` and canonical H image `[5,19,27,19]=[g,B,-K,B]`, uniquely among all 524 complete four-rune words, and reconstructs the full DH register. [DH-state carrier](lp2-p40-p50-p33-statecarrier.md).

## Complete frozen Q-address charge

Only six nonzero complete-red Q exponents lie inside the 0..255 p50 address range:

```text
p8 222, p15 236, p23 155, p40 153, p53 90, p56 121.
```

For each, read its cell under **both** live radices and ask whether the resulting value is simultaneously:

1. an authenticated signed-word index 0..42, and
2. a physical page with a canonical red span.

Across all 12 source/radix presentations, the **only hits are p40/cell153 under the two radices**, both giving the same token/value `0X=33=WILL=p33`.

As a whole-grid baseline, nine of the 256 printed cells have a value that is both a signed-word index and a red physical page; those nine are identical under the two radices. The selective result is therefore the intersection with the independently frozen six-state Q-address class, not rarity of the number33 in the table.

## Receiver consequence at p33

This handoff supplies exactly the number already used independently by the Q/DIRECTION whole-word receiver:

```text
p33 second red span ends at 99
WILL index = 33
99 + 33 = 132
p33:132..135 is exactly one complete four-rune printed word.
```

The separate local serializer charge then has exactly one authenticated-word survivor among 48 immediate shell configurations:

```text
[p,A,K,-K] under H^-1
key [25,5,26,2]
p33:132..135 -> WILL.
```

Thus 33 is no longer only a label attached after reaching p33: the p50 pointer **emits 33 directly from the independently selected p40 Q state**, and the same typed value names both the destination page and the signed word that fixes the p33 receiver.

## Causal path now available

Combining established, separately reproducible steps gives a concrete human-scale route:

```text
solved p56 Q state121
 --ROAD23/base59 pointer hops-->
p40 Q state153
 --one ordinary p50 pointer step, token0X=33-->
p33 / WILL33
 --red-end99 + 33-->
complete word p33:132..135
 --local source-ordered H^-1 shell-->
WILL.
```

The p56→p40 equality and p33 WILL output were known before this intermediate 153→33 typing was noticed, so this is a **post-discovery cross-lock**, not a sealed end-to-end plaintext prediction. It nevertheless materially reduces the arbitrary glue in the route: p50 now supplies the exact p33/WILL number rather than requiring it to be imported only from the signed text after target selection.

Reproducer: [`sims/lp2_p40_p50_cell153_will33_p33_bridge_sft.cjs`](../sims/lp2_p40_p50_cell153_will33_p33_bridge_sft.cjs). Upstream solved handoff: [`lp2-p56-q-road23-seek30-p40-handoff.md`](lp2-p56-q-road23-seek30-p40-handoff.md). P33 receiver geometry: [`lp2-q-direction-complete-word-receiver-gate.md`](lp2-q-direction-complete-word-receiver-gate.md). Local serializer: [`lp2-p33-will-shell48-serializer-gate.md`](lp2-p33-will-shell48-serializer-gate.md).
