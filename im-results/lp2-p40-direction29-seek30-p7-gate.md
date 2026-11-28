# P40 first punctuation names DIRECTION29; SEEK30 sends its Q state exactly to p7

**Agent11 — 28 November 2026. Classification: post-discovery source-selected navigation cross-lock; no body plaintext, key, or calibrated discovery probability.**

Physical p40 now has an independently fixed Q state with a source-only on-page check: its Q orbit coordinate is `[5,8]`, matching exactly `[canonical punctuation-event count, red-span length]`.

A second original-page measurement makes the already known p40→p7 semilinear edge substantially more human-readable.

## Unique punctuation address

The canonical punctuation coordinate is the number of GP runes **preceding** each punctuation event. Excluding the four explicitly marked editorial p15 numeric-row terminators, there is exactly **one authentic punctuation event anywhere in LP2 at local offset29**:

```text
physical p40, first punctuation event, local offset 29.
```

The authenticated signed-2016 register is

```text
word29 = DIRECTION
word30 = SEEK.
```

So p40 itself places a punctuation boundary exactly at the source number that names the already established semilinear opcode **DIRECTION**.

## Exact successor edge

The p3/Q route independently defines the semilinear direction map

```text
T(x) = F(Qx).
```

Without inspecting any p40 body plaintext, its complete opening red state satisfies

```text
T^30(p40 red0..7) = p7 terminal red194..207.
```

Thus the page-local source reading is

```text
p40 first punctuation = 29 = DIRECTION
next authenticated word/index = SEEK30
DIRECTION/T applied for SEEK=30 steps
-> p7 terminal red span.
```

This does not require inventing a target page number or scoring ciphertext.

## Finite immediate control

For every nonzero complete red span whose physical page has a first authentic punctuation position `f` and whose successor index `f+1` lies in the signed register, apply the same `T^(f+1)` rule and ask whether it lands on another canonical complete red span.

There are exactly two hits:

```text
p15 first red, first punctuation0 -> THE1  -> p40 opening red
p40 opening red, first punctuation29 -> SEEK30 -> p7 terminal red
```

Other immediate index shifts do have isolated red-state coincidences, so this is **not** promoted as a universal punctuation-exponent law. The page-specific p40 claim is stronger because offset29 uniquely spells the opcode word DIRECTION itself, making the use of the following SEEK30 as its operand semantically motivated.

## Closed artifact cycle

Two independent established structures give the p40→p7 arrival context:

- solved p56's Q/p50 route reaches p40 in ROAD/p=23 base59 hops;
- the original five-dot stencil on p7 is an exact reflected reuse of the solved-p56 stencil.

Therefore the current source-constrained cycle is

```text
solved p56 --ROAD23/p50--> p40
p40 --DIRECTION29 + SEEK30/T--> p7
p7 --exact five-dot artwork reflection--> solved p56.
```

The component observations were discovered at different times and are dependent through shared Q/source registers; do not multiply them into a significance estimate. What changes is the intended-solve-path plausibility: p40 now visibly tells a solver where the DIRECTION instruction enters the source register.

Reproducer for the punctuation/T edge: [`sims/lp2_p40_direction29_seek30_p7_sft.cjs`](../sims/lp2_p40_direction29_seek30_p7_sft.cjs). P40 self-state gate: [`lp2-p40-qcoord-punctuation-redlength-gate.md`](lp2-p40-qcoord-punctuation-redlength-gate.md). Solved p56→p40 handoff: [`lp2-p56-q-road23-seek30-p40-handoff.md`](lp2-p56-q-road23-seek30-p40-handoff.md). Five-dot image audit: [`black-dot-template-reflections.md`](black-dot-template-reflections.md).
