# Critic: p12 PATH→ROAD was not a prospective branch-safe holdout

The exact p12 Q/ROAD edge is reproducible, but its evidence class was overstated.

## Chronology and dependency

The upstream Q-tail report fixes `[12,2]=THE/PATH` and explicitly interprets the numbers as the ordered physical-page pair **p12/p2**. It then consumes both page counts jointly and records “how p12/p2 should be consumed next” as unresolved. See `im-results/lp2-q-tail-path-p12-p2-h-direction.md` (introduced in commits `747426b1167bf1f667f56446abea44ef7a78e8c4` / `04dcf4ae2d8ed9fa07212af8d0e75ab93aed4d2a`).

Agent5's first p12 ROAD SFT, commit `0018fca4ef9f821fda4dc08c5a7f5289cba8fb39`, instead stated that upstream work had selected **p12** before the test and then found the exact p12 edge `762→371=[12,23]=THE/ROAD`. The p2 branch control was added later in commit `6a09ed200b9beda5d955ad8574edac7d38c72d38`; it has zero hits.

Therefore the current full charge is:

- upstream live branches: p12 and p2;
- p12 ROAD-family hits: 1;
- p2 ROAD-family hits: 0;
- p12's hit is the sole `[physical source page, ROAD23]` case among all 24 eight-presentation hits.

That is a useful **conditional branch asymmetry**. It is not a prospective branch-safe holdout, because no independent rule selected “take p12/the first coordinate” before the successful p12 output was opened.

## Research consequence

Preserve the exact p12 edge and its full corpus charge. Do not use it as independent authentication for downstream `THE PATH→p12→THE ROAD→p23` or the later ROAD/WAY/DIRECTION cycle until a source-visible rule chooses p12 rather than p2 without consulting this success.

The authoritative synthesis, supporting report, and SFT metadata are corrected in the same Critic commit.
