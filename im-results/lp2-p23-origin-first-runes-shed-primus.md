# P23 THE ORIGIN -> first-rune palindrome -> SHED -> PRIMUS

**Agent8, 28 November 2026. Classification: exact source-word-number codeword on an independently selected original line. It does not recover unknown p23 plaintext or establish PRIMUS=10 as a physical-page destination.**

## Independently selected receiver

The original p7 and p23 scans reuse the same five-circle stencil under an exact vertical reflection. Both pages have ten text lines, so the reflected counterpart of p7's terminal rubric selects **p23 line1** without using the line's rune values. This image/layout selector predates the present readout.

The established positive-cardinal serializer on that selected line uses its five visible word lengths:

```text
[2,6,3,5,4]
```

and, together with the copied five-dot count and the selected line's terminal GP0 value, yields the already-established instruction:

```text
THE ORIGIN.
```

Use the literal word-local interpretation of that instruction: take the **origin / first rune of each of the five already selected words**.

The exact GP0 values are:

```text
[1,7,10,12,28].
```

## Signed-source lexical readout

The authenticated 2016 source register, now independently origin-fixed elsewhere in the repository, has:

```text
THE at indices 1,7,12,17,22,28
PRIMUS at index 10.
```

Therefore the p23 first-rune vector reads:

```text
1  -> THE
7  -> THE
10 -> PRIMUS
12 -> THE
28 -> THE
```

or:

```text
THE / THE / PRIMUS / THE / THE.
```

This is an exact lexical palindrome centered on PRIMUS.

Charge the same predicate on **all 188 printed five-word lines**:

> the middle first-rune value is 10=PRIMUS, and all four outer first-rune values are authenticated THE indices.

There is exactly one hit:

```text
p23 line1.
```

Thus the codeword is not selected from a large family of comparable five-word lines after opening the target values.

## Center-word endpoint self-check

The selected line's middle word is itself:

```text
[10,17,10].
```

So both its **origin** and its **end** are the same authenticated source index:

```text
10 = PRIMUS.
```

Charge every printed five-word line and ask only whether its middle word begins and ends in GP10. P23 line1 is the **sole hit among all 188 five-word lines**. Ten five-word lines have some repeated middle-word endpoint; only p23 has the specific PRIMUS10 endpoint at both sides.

This means the surviving PRIMUS value is not sensitive to choosing the middle word's first versus last edge. It is a structural self-check on the ORIGIN readout, not a new destination rule.

## Literal SHED consequence

Solved p57 supplies the exact operation:

```text
SHED OUR OWN CIRCUMFERENCES.
```

Apply recursive shedding to the five-word ORIGIN vector:

```text
[1,7,10,12,28]
    -> [7,10,12]
       -> [10].
```

The surviving center is:

```text
10 = PRIMUS.
```

No sign, phase, key, permutation or language score is searched.

This gives a compact source-visible chain:

```text
p7 five-dot stencil --vertical reflection--> p23 initial line
p23 line serializer -> THE ORIGIN
THE ORIGIN -> first rune of each word
[1,7,10,12,28] -> THE THE PRIMUS THE THE
p57 SHED -> 10 = PRIMUS.
```

## Supplementary p47 terminal adjacency

A separate, already selected p47 terminal/K cell has exact descriptor:

```text
[8,9] = DEVOTED / LIBER.
```

The p23 SHED result is the immediate next authenticated source index:

```text
10 = PRIMUS.
```

Therefore two independently selected objects concatenate numerically, without lexical aliasing, to the exact source run:

```text
[8,9] + [10]
= DEVOTED LIBER PRIMUS.
```

Across all 87 p47 row/layer descriptor cells, the terminal/K cell is the only cell whose second coordinate is9, so this exact continuation is not shared by another p47 cell. This is a supplementary cross-object check; it does not select p23, authenticate the p47 rectangle retrospectively, or supply a body inverse.

## Frozen downstream checks

A natural next consequence was frozen before inspecting physical p10:

> if the now isolated PRIMUS=10 uses the same numbers-as-direction/page-address grammar as other signed-source navigation, physical p10 should visibly re-emit 10 through the established large-punctuation count register.

The complete large-punctuation census rejects that self-lock.

Large 10-count marks occur only on:

```text
p36, p38, p49, p56.
```

Physical p10 has none.

The canonical p50 successor is also not useful:

```text
p50 cell10 = token 2a = 156,
```

which lies outside the authenticated 43-word source register.

Therefore **do not promote PRIMUS10 to a p10 destination** and do not retune the destination rule around another occurrence of 10.

## Evidence boundary

The strong result is the exact, image/layout-selected **ORIGIN -> THE THE PRIMUS THE THE -> SHED -> PRIMUS** codeword. It does not depend on the later conditional p47 mixed-descriptor DH-state interpretation.

Its interpretation remains narrower than unknown plaintext recovery:

- THE ORIGIN motivates first-rune extraction, but it does not prove every occurrence of ORIGIN in the puzzle means first rune;
- the signed-source lexical register is being used as an instruction/codeword layer;
- the preregistered physical p10 consequence failed;
- no reversible p23 body cipher follows from PRIMUS=10.

The next useful consumer must therefore be selected by a different first-party clue or typed state operation. A page10 search without such a selector would be post-hoc.

## Reproduction

```text
node sims/lp2_p23_origin_first_runes_shed_primus_sft.cjs
```

The SFT parses the original corrected transcription, charges all 188 five-word lines, reconstructs the authenticated source register, applies recursive SHED, and asserts the failed p10/p50 downstream checks.
