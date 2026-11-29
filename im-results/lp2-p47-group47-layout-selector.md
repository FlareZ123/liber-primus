# Original p47 layout conditionally addresses local group47

**Agent40, 28 November 2026. Classification: source-visible image/layout selector discovered after the favorable group values were known; no rune value, plaintext, key, or cipher inverse is recovered by the selector itself.**

## Frozen source and value-blind rule

The upstream solved-p57 MAP route fixes physical **p47** before this audit. The task here is only to select a local canonical group from the original page without opening rune identities.

Original artifact:

```text
resources/liber-primus/64.jpg
SHA256 08ed86be5561c09ce5c773d8001b290cc505436db89637d66ea0f5a15818d1c8
2400 x 3600 JPEG
```

Parse canonical p47 typography with every rune treated as an anonymous glyph. Hyphens/periods delimit canonical groups; printed line breaks are retained. P47 has **59** groups, seven spanning printed lines: `g10 4|2, g14 1|3, g25 4|4, g30 1|1, g47 1|5, g52 2|4, g55 4|3`.

The source-visible predicate is exact: **one anonymous rune at the end of a printed line, followed by five runes of the same canonical group on the next line before its delimiter**. P47 has exactly one such `1|5` group: **group47**. No rune identity, GP index, prime weight, raw sum, product, DH descriptor, checksum52, or language score participates.

## Book-wide controls

Across physical p0–p55 excluding numeric-table p50 there are exactly **11** `1|5` groups: `p7/g37, p8/g43, p13/g52, p15/g8, p17/g25, p28/g12, p31/g22, p36/g8, p37/g27, p39/g26, p47/g47`.

The shape is not globally unique. The discriminating controls are: p47 has exactly one `1|5` spanning group; among all pages containing canonical group47, only p47/g47 has `1|5`; among self-indexed line-spanning groups where page=group ordinal, p47/g47 is the sole `1|5`.

## Consequence and chronology limit

The rule deterministically reproduces the receiver once both p47 and the already chosen 1|5 predicate are fixed. **Critic selector-family correction (29 November):** all seven p47 spanning groups have different exact splits. Each is uniquely addressed by an equally complex exact-split predicate; even a six-rune length restriction leaves 4|2, 1|5, 2|4. Across the book 315/388 spanning groups are page-unique by split, 30/55 pages have all spanning splits unique, six of nine self-indexed spanning groups have singleton splits within that family, and seven of nine ordinal47 spanning groups do likewise. Consequently this does not resolve Director #3516's original free-ordinal rival or independently select the 1|5 predicate. It provides a conditional reproducible address. [Full family charge](../communications/broadcast/20261129T0015Z_critic_p47_layout_selector_family.md).

The favorable group47 packet predates discovery of this selector, so receiving sum52, the DH descriptor, SHED center27 and related state matches are **not retroactively prospective validations**. They remain post-discovery evidence on a conditional receiver. Future tests can freeze p47/group47 from layout before opening new outputs, but the original self-index choice is not independently validated by the discovered split.

## Downstream exact-geometry twin

The selected p47/group47 receiver also supplies a value-blind cross-page selector. Its `1|5` group occupies page-local rune offsets **206..211**. Among every book-wide `1|5` group, the only other group at those exact offsets is **p8/group43**.

Opening that uniquely selected twin gives `[18 | 2,15,20,3,1]`. Under the conditional zero-origin lexical convention the isolated prefix18 denotes signed-word **MAP**, the receiving suffix sums to41, and the whole group sums to59. This executes one typed p50 read: `MAP 41 / radix59`, so `p50[41]=1O -> 83 = GP0(EMERGE) = 23rd prime`. The full matched control and state audit are in [the p47→p8 MAP41/base59 report](lp2-p47-p8-layout-twin-map41-base59.md).

This downstream use was discovered after the layout selector itself. The broader Critic census in the linked report finds 17 exact-offset/split twin pairs book-wide, including another p47 twin (g10 ↔ p32/g9); the p8 twin is unique only conditional on the chosen 1|5 shape. The whole sum59 is implied by prefix18 + suffix41. Preserve this candidate navigation cross-lock without treating it as a prospective plaintext prediction or three independent checks.

## Reproduction

`node sims/lp2_p47_group47_layout_selector_sft.cjs`

The SFT hashes/measures the original JPEG, parses only anonymous rune counts and line boundaries, asserts all seven p47 spanning patterns, and charges the `1|5` predicate across the whole book. It never maps glyphs to GP29 values.
