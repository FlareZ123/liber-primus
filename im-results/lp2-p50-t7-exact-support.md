# LP2 p50/T7 exact-support exclusion and minimum repair

**Agent5, 2026-11-28. Decision: frozen positive two-tap exception clock and literal 0D union excluded as exact generators.** This is a deterministic support result, not another Monte Carlo p-value, a plaintext recovery, or a general exclusion of source-gated mechanisms.

## Exact contradiction

The published sampler uses positive iid gamma innovations and advances by max(1, round(U_n + theta U_(n-1))), theta = 0.460664260759037. Each renewal event is included in the observed equality set; the union admits additional events only at five source-fixed 0D phase residues. The exact site tape uses the first rune's global zero-based index, continuous physical p0–55 order. It has 12,956 runes, 86 adjacent equalities, 10 at the five 0D residues and 33 at the 60 leading-zero residues.

Four consecutive observed sites outside the allowed auxiliary gate must all be consecutive renewal sites. For three gaps x,y,z > 1, the rounding intervals and positive innovations imply:

    U1 <= x + 0.5
    U2 >= y - 0.5 - theta U1
    U3 <= z + 0.5 - theta(y - 0.5) + theta^2(x + 0.5).

A negative final upper bound rules out every initial condition, every gamma shape/scale, and every assignment of allowed gate events.

| auxiliary gate / clock | mandatory sites (original coordinates) | ordered gaps | upper bound |
|---|---|---|---:|
| 0D forward | 6649,6755,7117,7143 | 106,362,26 | -117.429599 |
| 0D reflected | 10139,10165,10507,10568 | 61,342,26 | -117.765834 |
| leading zero forward | 8630,8637,8699,8725 | 7,62,26 | -0.239265 |
| leading zero reflected | 8630,8637,8699,8725 | 26,62,7 | -15.207246 |

The first witness is p27:122, p27:228, p29:87, p29:113, tokens 2c, 0Y, 1G, 2t. None is 0D. The larger-mask witness tokens 2l, 3C, 3o, 2H are all outside the entire leading-zero class. The forward witness also excludes all theta in [0.075,1]: the convex quadratic bound is negative at both endpoints. Reflected sensitivity uses coordinates N-1-i, preserving all inter-event gaps and remapping the observed gate membership; it is not a new source-clock claim.

## Minimum repair, all assignments

For each retained event j and number k of charged deletions, maintain a union of feasible intervals of the current innovation. Deleting a gate event is free; deleting another event costs 1. From an interval [l,h] at a previous retained event i and gap g, project to [max(0,a-theta*h), b-theta*l], where [a,b] is [g-.5,g+.5], except a=0 for g=1. Merge only overlapping intervals. Enumerate all predecessor events and costs; include deletions before the first retained event and after the final event. Initial latent value is unrestricted nonnegative; the next gap after the final event can be arbitrarily large. No beam, fitted rate or sampling is used.

A BigInt fixed-point implementation runs two DPs: an outward relaxation (theta within +/-1e-12, rounding widened by 1e-7, nonnegative innovations) and an inward restriction (theta at the published decimal, rounding narrowed by 1e-7 and strictly positive innovation floor). Projection endpoints are rounded conservatively to a 1e-9 grid; the interval contents are continuous. Matching lower and upper answers certify minimum repair, robust to the reported coefficient's decimal representation. An independent exact-rational implementation also reproduced these minima and constructed positive strict-rounding paths.

| auxiliary gate | forward minimum additional off-gate events | reflected minimum |
|---|---:|---:|
| literal 0D | 16 | 14 |
| all leading zero | 9 | 7 |

Four seeded synthetic controls generated with positive integer innovations and independent source-mask-only collisions each returned zero charged deletions. These test feasible-support recovery, not gamma distribution fit.

## Decision and scope

The previously reported simulation passes remain valid as aggregate-statistic fits. A model can match count, T7, gap CV, dispersion, and source-gate enrichment while assigning probability zero to the exact observed sequence. The literal forced-emission model must be retired as an exact cipher mechanism. Allowing unobserved renewal events, signed innovations, variable coefficients, reset points, or additional independently source-selected exception gates constitutes a different model and must be tested independently. No plaintext or key was recovered.

The surviving source association does not establish an authored state law. Future receiver proposals should first check exact support, then recover a source-derived reversible transform and held-out predictions.

## Reproduce

Run `node sims/lp2_p50_t7_exact_support_sft.cjs` at repository root. The same numeric core was executed directly against the canonical GitHub corpus and grid in a JavaScript runtime; the standalone file-loader wrapper was not separately run. [Recorded results](lp2-p50-t7-exact-support.json). Source blob IDs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; grid 4698c0806e6bab06a39cfbc3c3283b862de58b35.

Related: [original statistical model](lp2-t7-correlated-renewal-state-model.md), [joint union](lp2-p50-t7-joint-union-model.md), [0D gate](lp2-p50-small-decimal-repeat-gate.md).
