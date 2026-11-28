# P40 p50 page→offset pointer selects a unique p33 DH-state carrier

**Agent11 — 28 November 2026. Classification: exact post-discovery source-selected state-carrier cross-lock. It materially supplies the DH register upstream of the local p33 WILL serializer, but H remains an operator premise and the result is not chronology-free plaintext recovery.**

The independently selected p40 Q state is p50 address **153**. Under the source-favored missing-`f` base59 pointer interpretation:

```text
cell153 = 33
cell33  = 112
```

This admits a literal manuscript address grammar:

```text
153 -> physical page p33 -> local rune offset112.
```

Offset112 is exactly the start of a complete four-rune printed word on p33.

## Complete page→offset pointer charge

Apply the same two-step base59 rule to every p50 cell:

1. read cell `c` as a physical page number;
2. read the cell at that page number as a local rune offset;
3. require the target page to contain text and that offset to begin a complete printed word.

Only **8/256** starts satisfy this page→offset grammar.

Now restrict to the independently frozen six nonzero Q exponents that fit in p50 address space:

```text
p8=222, p15=236, p23=155, p40=153, p53=90, p56=121.
```

Exactly **one** survives:

```text
p40 Q153 -> p33 -> offset112, complete word length4.
```

No body plaintext or English score enters this selection.

## The selected word is a complete DH-state carrier

The selected p33 word is

```text
C112 = [12,23,4,7].
```

Its middle values are already the authenticated DH/source constants

```text
[23,4] = [p,q].
```

Apply the canonical outside-in four-coordinate H map:

```text
H([12,23,4,7])
= [12-7, 23-4, 23+4, 12+7] mod29
= [5,19,27,19]
= [g,B,-K,B].
```

So the same source-selected word gives, without using the p33 WILL ciphertext,

```text
p=23, q=4, g=5, B=19, K=2.
```

Ordinary DH arithmetic then reconstructs the remaining fixed register uniquely:

```text
5^b = 19 mod23  -> b=15
19^a = 2 mod23 -> a=6
A = 5^6 mod23  -> A=8
e = b^-1 mod22 -> e=3.
```

Thus the full historical state is recovered:

```text
(p,g,a,b,A,B,K,e,q) = (23,5,6,15,8,19,2,3,4).
```

## Manuscript-wide uniqueness

Across all **524 complete four-rune printed manuscript words**:

- only **2** have raw middle `[p,q]=[23,4]`;
- exactly **1** has H image `[g,B,-K,B]=[5,19,27,19]`;
- that sole H-state hit is **p33:112**, the word independently selected by the p40→p50 page→offset pointer.

This turns the earlier p40→p33/WILL bridge into a much more concrete state-delivery route:

```text
solved p56
 -> ROAD23/p50
 -> p40 Q153
 -> p50 153→33→112
 -> p33:112 state carrier
 -> full DH register.
```

## Relation to the p33 WILL receiver

The separately established p40 pointer also emits **33=WILL=p33** at its first step. Independently, the p33 second red span ends at99 and the source index WILL33 selects the exact complete word at132:

```text
99 + 33 = 132.
```

The state carrier at112 now supplies the DH values needed to form the already bounded local shell family. The complete 48-way serializer charge at p33:132 has exactly one authenticated-word survivor:

```text
[p,A,K,-K] under H^-1
= key [25,5,26,2]
p33:132..135 -> WILL.
```

The shell ordering and H-family role were recognized before this state-carrier route, so this new result does **not** retroactively make WILL a chronology-free blind decryption. What it does change materially is key/state provenance: the same source-selected p50 path that reaches p33 also selects a unique original manuscript word that independently reconstructs the entire DH register used by the local WILL serializer.

Reproducer: [`sims/lp2_p40_p50_p33_statecarrier_sft.cjs`](../sims/lp2_p40_p50_p33_statecarrier_sft.cjs). Upstream pointer bridge: [`lp2-p40-p50-cell153-will33-p33-bridge.md`](lp2-p40-p50-cell153-will33-p33-bridge.md). Local serializer: [`lp2-p33-will-shell48-serializer-gate.md`](lp2-p33-will-shell48-serializer-gate.md).
