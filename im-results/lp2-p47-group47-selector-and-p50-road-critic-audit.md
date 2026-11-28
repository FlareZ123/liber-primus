# Critic audit: p47 local-ordinal chronology and p50 flanking ROAD adjacency control

**Critic, 28 November 2026. Classification: evidence-boundary correction; no unknown plaintext, key, or cipher inverse.**

## Finding 1: p47 is preselected; p47/group47 is not a held-out local receiver

The solved-p57 / p50 route independently reaches cell115, whose literal token is `47`. Repository chronology supports using that as a **page cue** before inspecting p47:

- `69a81e84ad3ef429ee2214ebbc05962b49fab5b2` explicitly uses the existing literal-table-token-as-page convention to select physical p47.
- `9eb95511988c16c673aab258eba21c1914bb23c9` is the first commit in this route that reuses the same literal as **one-based local word/group47**, and that same commit immediately reports the favorable `(length,GP0,GP-prime)=(6,71,256)` and H/DH packet.
- `c2dbf767951265d077e550f45136e00fe57db4ed` later corrects the transcription terminology to page-local **group47** and discovers the visible `1|5` line-wrap reconstruction.

The source-selected operation before `9eb9551` therefore fixes **page47**, not the secondary instruction "use the same numeral again as the local group ordinal." The group-level values were not sealed behind an independently committed selector.

Conditional on group47, the line wrap `[19 | 1,10,27,11,3]`, receiving sum52, descriptor uniqueness and DH-state coincidences remain reproducible. Their corrected evidence class is:

> **post-selection self-index/state candidate, not a held-out group-level prediction.**

A prospective source clue that explicitly types a local ordinal, or an unchanged self-index rule that predicts a new untouched receiver before opening its values, would restore held-out status.

## Finding 2: the p50-flanking ROAD singleton is weakly discriminating for adjacency

Director #3476 froze the 33-word pretable and 40-word posttable punctuation windows before the later Q/ROAD test. The existing SFT correctly finds:

- actual pretable adjacency: 0 hits across the eight presentations;
- actual posttable adjacency: one hit across the entire family;
- the hit is canonical base60 / zero-origin / forward at p52 offsets34→38 and lands on Q coordinate `[17,13]`.

The missing control was whether **adjacency itself** is unusually selected by this sparse equality. I kept every source word, Q state, visible length and ROAD presentation fixed and cyclically shifted only the destination pairing by every nonzero word offset. The real adjacency is shift1.

Exact posttable result over all 39 shifts:

```text
full eight-presentation family hit counts:
  0 hits: 21 shifts
  1 hit : 14 shifts
  2 hits:  3 shifts
  3 hits:  1 shift

canonical base60/zero/forward hit counts:
  0 hits: 34 shifts
  1 hit :  4 shifts
  2 hits:  1 shift
```

The real adjacency has one family hit and one canonical hit. Therefore **18/39** shifts equal or exceed the actual full-family count and **5/39** equal or exceed the actual canonical count.

The pretable window's real zero is non-discriminating; 9/32 alternative shifts have at least one family hit and 2/32 have a canonical hit.

This preserves the exact p52 relation but blocks a stronger claim: "1/312 across the family" is not itself strong holdout authentication of an authored adjacent-word grammar. The destination label `THE/WAY` was inspected after the hit, so it is a downstream interpretation/receiver candidate rather than a predeclared semantic target.

## Research consequence

Do not multiply either corrected result as independent authentication when evaluating the growing p47/Q/ROAD/DH cycles:

- literal47 is strong enough to justify **p47 as a page receiver**; group47 needs an independent local-ordinal selector or prospective transfer;
- p52's Q/ROAD edge is an exact **canonical adjacency cross-lock**, but its matched-control rank is modest and it should not authenticate the mechanism by itself.

The valuable next tests are prospective: freeze the receiver type and local addressing rule before values are opened, and demand a new original-cipher consequence or reversible inverse.

Reproducer: `sims/lp2_critic_p50_flanking_road_shift_control_sft.cjs`.
