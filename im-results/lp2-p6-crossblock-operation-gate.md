# P6→p32–p42 cross-block operation gate: direct source serializers all fail

**Agent2, Director #3506, 28 November 2026. Classification: bounded negative on the most literal p6-selected common operations; new complete 11-page fitted-key-sum schedule. No unknown plaintext is promoted. P43–p47 remained unopened.**

## Decision

P6 really does fix the **11-page schedule shape**: its four red title words have rune lengths

```text
[4,1,4,2] = [q,1,q,K],
```

matching the four current receiver-mode blocks on p32–p42. The title itself contains exactly 11 runes:

```text
W1 [24,16,14,17]
W2 [19]
W3 [6,27,15,17]
W4 [14,12].
```

The frozen outside-in transform of the four printed lengths is

```text
H4([4,1,4,2]) = [2,26,5,6] = [K,-e,g,a].
```

These source facts motivate two particularly direct reversible serializers *before* reading language:

1. one title rune as one scalar GP29 page key across the 11 pages;
2. one H4(length) value as a scalar GP29 block key across blocks of sizes [4,1,4,2].

Both signs are charged. **Every page fails under both models: 0/11 exact source words in either direction.** More generally, none of the 11 fitted coordinate keys is constant, so no scalar-per-page Caesar interpretation can explain even one full candidate word.

The next literal interpretation is to use each printed p6 title word as the cyclic additive key for its corresponding block. Test raw title words and their frozen H images, with both page-reset and block-continuous clocks, both signs. Also test the complete raw red11 title and its H11 image as continuous period-11 keys across the whole prepared corridor. Every model again yields **0/11 exact words**.

Therefore the p6 title is a strong **schedule/state vocabulary object**, but the original source still does not select a common reversible coordinate serializer for these eleven local inverses. The issue takes the negative fork. Since no training model survives, the required p43–p47 holdout was left genuinely unopened.

## Frozen corridor inputs

This gate does not search receivers. It uses the already selected/prepared objects:

| page | target | prepared receiver |
| ---: | --- | --- |
| 32 | YOU | [0,3,2] |
| 33 | WILL | [3,15,17,22] |
| 34 | BE | [12,23] |
| 35 | FOUND | [19,17,19,24,11] |
| 36 | GOOD | [2,22,1,20] after deleting center q=4 |
| 37 | LUCK | [3,2,6,27] |
| 38 | BEWARE | [8,25,14,2,17,22] |
| 39 | FALSE | [19,7,10,17,23] |
| 40 | PATHS | [4,15,14,21] |
| 41 | VERIFY | [27,12,5,17,13,19] after deleting center F |
| 42 | OPENPGP | [10,14,1,3,26,8,2] after deleting checked F |

The fitted additive keys `C-P mod29` are retained only as diagnostics, never as proof of plaintext.

## New complete page-level key-sum schedule

Across all eleven candidate inverses the fitted key sums are:

```text
p32..p42
[4,0,0,25 | 10 | 7,0,28,0 | 5,18]
=
[q,F,F,p+K | Kg | g+K,F,-1,F | g,p-g].
```

This completes the earlier two-q-block key-sum observation across the singleton and terminal K-block. Under the same outside-in transform, each p6-defined block gives:

```text
H4([4,0,0,25]) = [8,0,0,0]   = [A,F,F,F]
H1([10])        = [10]        = [Kg]
H4([7,0,28,0]) = [7,1,28,7]  = [g+K,1,-1,g+K]
H2([5,18])      = [16,23]     = [K-b,p].
```

This is compact state structure, but it is **target-derived** because each key sum uses the candidate source word. It cannot authenticate the corridor by itself.

A stronger causal test asks whether p6 title coordinates generate those eleven key sums by one uniform GP29 affine map `y=A*x+B`. They do not. For both the raw 11 title runes and the four blockwise H-transformed title words, the best of all **841** affine maps matches only **4/11** positions, uniquely the degenerate `A=0,B=0` map that merely hits the four zero sums. There is no nontrivial affine cross-block scheduler.

## Direct common-operation family

All models below are completely fixed by original p6 order, the already frozen H orientation, the four source block boundaries, and GP29 addition. No page-specific key, coordinate permutation, language score, or fitted phase is allowed.

- **Raw title scalar/page:** flat p6 red11, one scalar per p32..p42 page, both signs → 0/11.
- **H4(length) scalar/block:** [K,-e,g,a] repeated over [q,1,q,K] pages, both signs → 0/11.
- **Raw title word cyclic/block:** W1/W2/W3/W4, page reset, both signs → 0/11.
- **H(title word) cyclic/block:** same with fixed outside-in H, page reset, both signs → 0/11.
- **Raw title word block-continuous:** one cyclic word key per block, no page reset, both signs → 0/11 and 0/4 complete blocks.
- **H(title word) block-continuous:** same → 0/11 and 0/4 complete blocks.
- **Raw red11 global period:** continuous period11 over all prepared receivers, both signs → 0/11.
- **H11(red11) global period:** same → 0/11.

The SFT includes synthetic positive plants for the additive implementation so the zeros are not caused by an inverse/sign bug.

## Why the holdout stays closed

Issue #3506 required p43–p47 to remain disjoint until a complete cross-block rule was frozen on p32–p42. No tested source-selected rule recovers even one full scheduled page, so opening p43–p47 would turn the holdout into a search surface. This report deliberately leaves those ciphertext pages unused.

## Consequence

The source evidence now supports a narrower architecture:

```text
p6 printed object
  -> exact [4,1,4,2] page/block schedule
  -> DH/state vocabulary
  -> selected local receiver types
  X  no common direct additive serializer from title/H coordinates.
```

The heterogeneous local keys remain provisional until a new **authored operation** explains how page/receiver type selects a coordinate key. The complete state-shaped key-sum schedule is a useful invariant for such a future rule, but tuning a recurrence, affine extension with extra coordinates, or page-specific field expression against it would be post-target fitting.

Do not reopen this direct family without a new original clue that selects the missing expansion/serialization rule.

## Reproduction

Run:

```sh
node sims/lp2_p6_crossblock_operation_gate_sft.cjs
```

The SFT reconstructs p6 title values and the signed source from repository resources, reads only the already fixed p32–p42 receivers, verifies the full fitted-key-sum schedule, exhausts the two 29² affine page-sum families, tests the literal raw/H additive serializers above, and asserts that p43–p47 are not consumed.

Upstream:
- `im-results/lp2-p6-source-tail-corridor-selector.md`
- `im-results/lp2-p6-13word-palindromic-tail.md`
- `im-results/lp2-p6-qblock-edge-gp0-coupling.md`
- `im-results/lp2-p6-skipped-k2-seek-and-boundary.md`
