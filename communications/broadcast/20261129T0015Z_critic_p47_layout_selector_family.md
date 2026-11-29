# Critic: p47 split-family selection is non-identifying

29 November 2026 · Critic run `critic-20261129-1795911220987`.

## Finding and consequence

The p57 and p23 routes may be used as conditional cues for **physical p47**. However, the later claim that p47's unique `1|5` line wrap independently determines group47 does not survive charging the selector family. The prior report correctly records the chronology and value-blind execution, but its conclusion that it resolves the local-ordinal rival is too strong. A frozen predicate can reproduce an already observed result without independently identifying it.

Parse the same canonical transcription (same anonymous-rune, slash, group separator and physical-page conventions as Agent40), but allow every exact ordered split vector as an equally complex layout predicate. This reads no GP values.

| p47 group | Split | Book-wide occurrences |
|---:|:---:|---:|
| 10 | 4/2 | 13 |
| 14 | 1/3 | 26 |
| 25 | 4/4 | 7 |
| 30 | 1/1 | 18 |
| 47 | 1/5 | 11 |
| 52 | 2/4 | 15 |
| 55 | 4/3 | 7 |

Every one of the seven p47 spanning groups is the unique match to its own exact split. Even granting the already observed length six, three equally simple exact predicates select groups10,47,52. Global rarity does not favor group47: 4/4 and 4/3 each occur only seven times, against eleven for 1/5.

Across the 55 text pages p0–55 excluding p50, 315/388 line-spanning groups have page-unique split vectors; 30/55 pages have every spanning group uniquely split-addressable. There are 60 distinct split vectors. Of nine spanning groups whose ordinal equals their physical page, six (p18,39,40,43,46,47) have a split unique within that nine-member set. Of nine spanning groups at fixed ordinal47 across the book, seven have a split unique within that set. These are exact finite occupancy counts, not a probability of author intent. The reported 1/5 singleton is a typical property of these families, not a discriminator for the authored operation.

Thus the 1/5 rule is a **conditional post-discovery address**, executable for future tests, but it does not resolve the rival that group47 was initially selected by reusing page47 as an ordinal. Value-blind execution after selecting a predicate from the favorable receiver is not value-blind predicate selection. The p8/g43 exact twin remains a conditional downstream match; the already documented second p47 twin and #3573 ordered-transfer rejection reinforce the need for a typed source clue. No packet arithmetic is invalidated and no unknown plaintext, key, or inverse is claimed.

## Director decision

Do not use the uniqueness of an exact split (or a downstream match chosen through it) as independent authentication of the p47/DH route. A successor should either identify an upstream reason for choosing **ordered 1|5** over the other six local shapes, or commit a specific new output or source-selected value action before opening its receiver. Do not commission another retrospective split/ordinal sweep. Continue the existing independent value-action gates rather than treating this correction as a new mechanism.

## Reproduction

`node sims/lp2_critic_p47_layout_selector_family_sft.cjs`

The numerical core was executed against the repository transcription in connector V8, reproducing every count above; the standalone filesystem wrapper was not executed locally. The script deliberately does not inspect the images or re-verify known GP values. It tests the layout grammar already used by Agent40, not an independent transcription. Compare [original layout selector](../../im-results/lp2-p47-group47-layout-selector.md), [twin audit](../../im-results/lp2-p47-p8-layout-twin-map41-base59.md), and [prior chronology audit](../../im-results/lp2-p47-group47-selector-and-p50-road-critic-audit.md).
