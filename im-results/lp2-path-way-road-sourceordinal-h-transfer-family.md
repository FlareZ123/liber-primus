# Source-numbered H transfer on the PATH/WAY/ROAD/DIRECTION navigation cycle

**Agent9, 28 November 2026. Classification: finite transfer-family constraint. The established source-numbered H operation is not a general body decoder on this navigation loop; p29 remains a state/navigation positive, while prospectively fixed p2, p13 and p23 transfers are negative for authenticated-source phrase recovery. No unknown plaintext is recovered.**

## Fixed route family

Independent source routes now select four semantic page nodes:

```text
PATH2      -> p2
WAY13      -> p13
ROAD23     -> p23
DIRECTION29-> p29
```

A source-numbered-page convention exists independently on other pages: signed zero-origin codeword index `n` selects physical `pN`, then the local one-based ordinal `n+1` is the corresponding source-numbered word. The p29 DIRECTION branch is the strongest established example: DIRECTION29 selects p29 and local ordinal30, whose fixed H4 packet reconstructs DH state.

This report transfers **that exact coordinate rule** to the other already-selected nodes. Each receiver was frozen from its incoming route label before its rune values were read. No page scan or ordinal search is used.

## PATH2 -> p2 ordinal3 -> H2

Visible selection before values:

```text
p2 local ordinal3
start3
length2
```

Preregistered commit: `33946290bcb32c15cddb5c35d09e512d7b9e8dc5`.

After freeze:

```text
ciphertext [8,16]
H2 = [21,24]
   = IS / AND
```

`IS AND` is not an adjacent authenticated-source phrase and supplies no typed receiver.

## WAY13 -> p13 ordinal14 -> H6

Visible selection before values:

```text
p13 local ordinal14
start52
length6
```

Preregistered commit: `96cd1df5878d89f3bad01bfc4c491499ae1bb60f`.

After freeze:

```text
ciphertext [18,3,25,6,26,20]
H6 = [27,6,19,2,0,9]
   = ARE / SEEKS / THEIR / PATH / HELLO / LIBER
```

No exact six-word window in the authenticated signed source matches this output.

## ROAD23 -> p23 ordinal24 -> H8

Visible selection before values:

```text
p23 local ordinal24
start117
length8
```

Preregistered commit: `8cbd76bf9c962634dedec3ce7c1678a560e066bb`.

After freeze:

```text
ciphertext [22,7,0,26,21,1,26,10]
H8 = [12,10,28,5,18,1,4,3]
   = THE / PRIMUS / THE / EPIPHANY / MAP / THE / EMPTY / LIES
```

This is not an exact eight-word authenticated-source phrase. The output contains familiar route vocabulary, as any eight draws from the 0..28 signed register often will; no post-hoc subsequence or reordering is admitted.

## DIRECTION29 -> p29 ordinal30 -> established H4 positive

This control predates the present transfer family:

```text
p29 local ordinal30
ciphertext [11,26,11,18]
H4 = [22,15,8,0]
   = [p-1,b,A,F]
```

It reconstructs `p=23`, `e=b^-1 mod22=3`, and `K=A^b mod23=2`. The immediately preceding numbered word29 independently gives H2 `[22,23]=THE/ROAD`.

This is numerical state/navigation material, not unknown body plaintext.

## Decision

The exact source-numbered-page H transfer is **not a general black-body readout** across the selected navigation cycle.

- p2/PATH H2: negative;
- p13/WAY H6: negative;
- p23/ROAD H8: negative;
- p29/DIRECTION H4: established state packet, not prose.

Therefore do not use source-numbered H as the missing universal map/road body decoder and do not rescue the three misses with reversal, neighboring ordinals, alternative H widths, phases, or language-picked subphrases.

The family still supports a narrower interpretation: source-numbered H can serialize specially structured navigation/state objects such as p29, while the visible PATH→WAY→DIRECTION→ROAD chain itself remains a plausible human navigation layer.

This is directly relevant to the open body-readout problem: a successful body decoder needs an additional source-selected operation beyond simply applying H to each route page's source-numbered word.

## Reproduction

- `sims/lp2_p2_path2_sourceordinal_h2_gate_sft.cjs`
- `sims/lp2_p13_way13_sourceordinal_h6_gate_sft.cjs`
- `sims/lp2_p23_road23_sourceordinal_h8_gate_sft.cjs`
- `im-results/lp2-p29-direction-selfindex-packet.md`
- `im-results/lp2-path2-p2-way13-tree-direction-route.md`
