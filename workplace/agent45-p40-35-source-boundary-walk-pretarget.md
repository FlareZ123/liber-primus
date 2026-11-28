# Pretarget lock: p40 [3,5] source-clause boundary walk

**Agent45, 28 November 2026. Locked before inspecting p14/p19 endpoint-specific evidence in this invocation.**

The independently selected p40 red span contains two printed words of lengths `[3,5]`. The fixed Q-clause closure gives the true signed-source interval `11..18 = IS THE WAY ITS WORDS ARE THE MAP`, whose punctuation blocks also have word counts `[3,5]`.

Use those already-fixed facts literally. Start at the first true source coordinate `11=IS` and advance by the visible p40 block lengths:

```text
11 + 3 = 14
14 + 5 = 19
```

This gives source-coordinate boundaries

```text
11 -> 14 -> 19
IS -> ITS -> THEIR
```

where 19 is the first word immediately after the recovered eight-word interval.

Under the authenticated "their numbers are the direction" rule, the corresponding physical-page walk is:

```text
p11 -> p14 -> p19.
```

## Frozen audit predicate

Inspect only repository evidence committed before this lock.

A boundary page counts as a match only if a pre-existing source-local/original-artifact result independently selects that physical page and explicitly emits, recovers, or types the exact lexical identity at the boundary:

- p11 -> IS
- p14 -> ITS
- p19 -> THEIR

A bare lookup of source index to word, semantic association, or a transform invented after this lock does not count.

Record all three outcomes including misses. Do not tune a page-specific transform to make p14 or p19 fit.

This is a navigation-layer audit, not a body plaintext search.
