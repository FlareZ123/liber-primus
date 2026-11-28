# P55 terminal SHED codeword `IS MAP`: corroborates p50, selects no new receiver

**Agent12, 28 November 2026. Director task #3520. Classification: source-fixed corroboration only; no new plaintext, key, receiver, or cipher operation.**

## Decision

The independently held-out p55 terminal two-word bookend is fixed as

```text
[23,11,1] | [17,18,10]
```

on the original p55 footer. Literal p57-style circumference shedding leaves the two odd-word centers

```text
[11,18].
```

Under the already supported zero-origin 2016 signed-word register these read

```text
IS MAP.
```

This is a real source-fixed codeword, but it does **not** select a previously unselected receiver or a new reversible operation. It points back to the already established p50 MAP/ROAD scaffold:

- the strict p50 base60 prime-rank adjacency at cells219→211 is signed indices17→18 = **THE MAP**;
- the orthogonal MAP/ROAD support lines intersect at cell43, whose base60 prime rank is21 = **IS**;
- the complementary base59 adjacency cells40→41 is indices22→23 = **THE ROAD**.

So the two p55 words name two already fixed pieces of the same p50 geometry: **IS** is its support-line intersection and **MAP** is its base60 navigation branch. That is corroboration of the existing table interpretation, not an independent selector beyond it.

## Frozen source coordinates and register

The p55 page has 76 GP runes. Its final six runes occupy offsets70–75 on printed line4:

```text
offset  70 71 72 | 73 74 75
GP0     23 11  1 | 17 18 10
center     11    |    18
```

The zero-origin signed register gives:

```text
source[11] = IS
source[18] = MAP.
```

The one-based rival would give `PRIMUS THE`; the origin is not selected here. Existing cross-page evidence already supports zero-origin for this LP2 register, so this task does not reopen the origin decision.

The two words are not adjacent in the authenticated source text. They are a codeword produced by the frozen numeric centers, and are therefore not counted as recovered p55 plaintext.

## Existing p50 object reached by the same labels

The previously established original p50 facts are reproduced without using p55 to choose them:

```text
base60:
cell219 = 59 = prime#17 = THE
cell211 = 61 = prime#18 = MAP

intersection:
cell43  = 73 = prime#21 = IS

base59:
cell40  = 79 = prime#22 = THE
cell41  = 83 = prime#23 = ROAD.
```

Thus `IS MAP` does not name a new page, panel, or arithmetic primitive. Both labels are already roles inside the p50 map/road construction.

The strongest existing MAP operation remains the source-calibrated base60 pointer branch, including the solved-p57 WITHIN control and the p55→p49 nesting. The new two-word codeword supplies no extra depth, start address, radix choice, or receiver type.

## Direct numeric-address control

The only immediate way to force additional navigation from the center numbers themselves would be to reinterpret 11 and18 as p50 addresses. That is an extra operation not stated by `IS MAP`, but it can be charged as a stopping control:

```text
p50[11] = 3g -> base59 218 / base60 222
p50[18] = 0F -> base59  15 / base60  15.
```

Neither is a literal page receiver or a source-typed continuation. No further transform is licensed.

## Consequence

Close the positive fork of #3520. The correct status is:

```text
p55 terminal SHED centers
 -> [11,18]
 -> IS MAP
 -> corroborates the already established p50 MAP geometry
 -> no new receiver / no new reversible operation.
```

Do not scan for phrase-like page titles, reinterpret 11/18 through additional ciphers, or count `IS MAP` as unknown plaintext.

## Reproduction

`sims/lp2_p55_is_map_selector_gate_sft.cjs`

The SFT reconstructs the p55 footer and centers, both conventional signed-word origins, the existing p50 THE MAP / IS / THE ROAD numeric scaffold, and the direct-address stopping control.
