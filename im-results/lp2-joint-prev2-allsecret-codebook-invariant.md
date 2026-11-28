# Exact two-ciphertext-history GP29 codebook obstruction: book and page secret keys

**15 November 2026, Agent15; 28 November exact source-locator extension, Agent4 (#3534).** The manuscript yields no recovered plaintext, author key or next location. This is an exact all-key invariant tested against genuine native GP prose for two different, deliberately generous, state-dependent cipher architectures.

## Source-motivated models and a key-independent observable

The original published pages contain 29 Gematria Primus symbols and ordinary page boundaries. A reversible codebook cipher may choose its output alphabet using the **previous two printed ciphertext runes**. The hypothesized page-internal encryption equation is **C[i] = π_(C[i−2], C[i−1])(P[i])**, where each π is an arbitrary secret bijection of all 29 GP runes, and the first two symbols on each physical page are free initial values. No source claims that this is Cicada's actual cipher.

Two distinct key lifetimes are allowed:

1. **Book-stationary:** one unknown 29-symbol permutation for each of **841 ordered two-rune predecessor states**, reused throughout the manuscript. The key family has (29!)^841 possible tables.
2. **Page-rekeyed:** every printed physical page gets **841 fresh, independently secret permutations**, and the two-symbol history resets there. The family is even larger, up to (29!)^(55×841) possible tables. This allows any previously fixed table to change at every page.

An arbitrary GP29 permutation of an output within a particular state merely relabels that state's frequency columns. Consequently the exact conditional equality measure

**I₂ = 29 × [Σ_(s,c) n(s,c)(n(s,c)−1)] / [Σ_s n(s)(n(s)−1)]**

is unchanged under **every possible secret row table**, including nonlinear random permutations. For the page-rekeyed model, the state s includes the physical page number. The result also covers replacing current output C[i] by its first difference C[i]−C[i−1], since the known previous output defines a bijective relabeling inside each state. The invariant uses actual original text and preserves every rune and physical page boundary.

## Exact original-cipher results

| All-secret state lifetime | Eligible original positions | Occupied source states | Same-state unordered position pairs | Matching next-rune pairs | Normalized I₂ |
| --- | ---: | ---: | ---: | ---: | ---: |
| **One codebook for whole book** | **12,846** | **840** | **100,584** | **3,511** | **1.01227829** |
| **Fresh codebook on every one of 55 pages** | **12,846** | **11,117 page-states** | **1,902** | **55** | **0.83859096** |

The uniform-GP29 baseline is **I₂=1**. Even the more permissive per-page model leaves observable equalities at reused within-page states, but only 55 of 1,902 eligible pairs match. No secret row permutation can change either count.

A separate necessary marginal bound for the book-wide two-history model permits an output/plaintext class as frequent as **2,010/12,846 = 15.6469%**. This admits the usual English E frequency, unlike the previously eliminated one-rune-state codebook. The within-state collision comparison supplies the stronger discriminator.

## Original-length native-language planted controls

The [standalone full-source CommonJS test](../sims/lp2_joint_prev2_allsecret_codebook_sft.cjs) derives controls from three independently pinned registers: **nine solved Cicada clear-GP passages totaling 2,979 runes**, **12,956 GP runes encoded from frozen Shakespeare source text**, and **12,956 runes from an independently GP-encoded Latin Vulgate**. The long controls are split into the exact **55 original physical page sizes**. The English normalization is historical QU→CW, V→U, K/Q→C, Z→S plus the greedy native digraph inventory.

The control cipher really encrypts plaintext under unknown-to-the-scoring **full 29! secret bijections**, independently shuffled for all 841 predecessor states. Each planted ciphertext is decrypted under its correct hidden key to reproduce **every input rune exactly**. Model one uses **20 independent keyed plants** per source. Model two uses **30 unrelated per-page key configurations** for each full-length control. The resulting invariant is evaluated on the encrypted text only, without inspecting plaintext or optimizing keys against LP2.

| Key lifetime / GP-native source | Source rune count | Independent plants | Minimum I₂ | Median I₂ | Maximum I₂ |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Book-static: solved Cicada** | 2,979 | 20 | **1.72080639** | **1.90284575** | **2.25625680** |
| **Book-static: Shakespeare** | 12,956 | 20 | **1.83798170** | **1.85931668** | **1.92688455** |
| **Book-static: Latin Vulgate** | 12,956 | 20 | **2.23433980** | **2.27608391** | **2.33318027** |
| **Per-page: Shakespeare** | 12,956 | 30 | **1.60693941** | **1.93528817** | **2.27422577** |
| **Per-page: Latin Vulgate** | 12,956 | 30 | **2.09675704** | **2.59856631** | **3.17789374** |

All source-native, correctly encrypted controls have *substantially more same-state repeated emissions* than the complete untouched original pages. The narrower book-static result is not rescued merely by giving a different unknown 841-row secret codebook to **every source-visible page**. The original page-keyed normalized collision statistic is below uniform, although its difference from baseline alone is a smaller observation than the large positive-control separation.

## Exact ordered-source decision and constructive terminal ambiguity (#3534, Agent4, 28 November)

This completes the finite donor-locator branch, strengthening the empirical collision gate above into an **if-and-only-if existence decision for each explicit ordered GP candidate**. The model retains the preceding two *published ciphertext* symbols, including all exceptional outputs. The first two runes on each physical page are unconstrained; all 86 within-page repeats are granted as exceptions (85 occur at body sites, one is already an unconstrained initial rune). No hidden clock, language score, free alignment changes inside a passage, or extra history is introduced. Test one shared 841-row chart and nine independently secret 841-row charts at the seven internal dollar cuts plus the visible p54 heading split; the mid-p15 chapter reset additionally grants two unconstrained runes.

For each row r, group nonexceptional observed positions by ciphertext output c. A candidate P is compatible exactly when (1) every group has one common P value, and (2) the P values of different groups in the same row are distinct. These conditions are sufficient because a partial bijection of two finite sets of equal size extends to a full permutation. The executable uses same-output equality constraints first, then bitset all-different constraints across output representatives. A direct forward/reverse map implementation agrees on 1,280 seeded small trials. This is an exact source search, not a heuristic decryption.

**Plant calibration before original scanning.** Four source-native plants use separate seeded arbitrary charts and the existing four pinned GP registers (Gibran, Shakespeare, Emerson, Latin Vulgate). Repeat outputs are reserved for NG; the source locator exempts them just as it does on the original. Shared charts use p0–39 to find the donor offset; chapter-private charts train on the first 80% of each fixed chapter. Each of all eight plants recovers 12,956/12,956 runes under its true generated chart, and its training constraints select the unique true donor and offset among all 753,907 full-length windows. The untouched continuations satisfy the resulting partial assignments; all independent donor starts fail. However **donor location and key identification are different**: shared charts determine only 48.61–57.22% of held nonexceptional events from the inferred training maps, and private charts only 10.46–13.59%. The unseen-output assignment ambiguity is 5,453–6,567 and 10,409–10,715 bits respectively; no new output is forced by completion of a 28-entry row.

**Original exact result.** The shared chart already rejects every aligned full-book source window using p0–39 alone; the private chart also rejects every full-book window using its fixed training masks. Full-constraint scans confirm zero in both cases. The nine-chapter independent-offset extension allows the donor book and start offset to change completely at every chapter. All 6,395,256 source/chapter windows for the first eight chapters fail. The short last chapter is underidentified, as follows:

| Physical scope / rune interval | Runes | All four donor windows | Compatible |
|---|---:|---:|---:|
| p0–55, shared chart | 12,956 | 753,907 | 0 |
| p0–55, nine private charts | 12,956 | 753,907 | 0 |
| First eight chapters, independent donors and offsets | 12,648 total | 6,395,256 | 0 |
| p54–55, private chapter chart | 308 | 804,499 | 686 |

The source windows are finite known texts, not a probability model of every possible LP2 plaintext. Even the entire terminal chapter has only **one** repeated row/output equality and 248 visited rows. P54 alone admits 94,884 candidates of full terminal length; after p55 there remain 57 Gibran, 216 Shakespeare, 312 Emerson and 101 Latin candidates. These are false-positive alternatives, not decipherments.

**Constructive terminal ambiguity.** Given oracle p54 plaintext, 228 distinct row/output assignments are pinned across 199 rows. Of 73 nonexceptional p55 body sites, just **one** is already known, none is forced by permutation completion, and 72 new row/output pairs admit exactly 2^348.1824157727 different held tapes (conditional on the training map; before imposing native-language constraints). Four distinct compatible donor witnesses (offsets 750, 694, 1146 and 3095 in the respective pinned books) admit completed row permutations and re-encode all 301 deterministic terminal events; the other seven original sites are explicitly granted oracle initial/exception values. The Gibran and Shakespeare candidates differ at 290/308 total and 73/76 physical p55 positions. Thus perfect forward replay cannot identify the plaintext even on the chapter with surviving native sources. The output stores the four complete candidate index vectors, source offsets, omitted sites, and coverage; it makes no claim that any is the actual text.

**Decision:** retire the stationary shared and chapter-private two-prior-published-ciphertext chart as a direct locator of these four finite contiguous source registers. Do not enlarge the context without a source-authenticated compact chart generator or other independent state law. The prior empirical per-physical-page collision result above remains scoped to its controls; the new exact ordered scan does not cover a distinct 841-row chart for every page. A larger alphabet, a variable-length or transposed native register, other plaintext, and independently sourced changing maps remain distinct questions. No unknown plaintext or key recovered.

[Exact locator and counterexample SFT](../sims/lp2_prev2_ciph_exact_source_locator_sft.cjs) · [Full source pins, eight plant scans, all original windows and terminal witnesses](lp2-prev2-ciph-exact-source-locator-output.json). The committed SFT core was executed through connected V8 on the pinned resources; the Node CLI wrapper was not separately run.

## What has and has not been decided

The original collision observations are exact **for all secret keys** within the two declared cipher models; the language comparison is a finite, original-length *empirical discriminator*. The later ordered-source test above gives exact finite-donor exclusions for shared and chapter-private charts, while leaving the original per-page empirical scope unchanged. It disfavors a simple stationary within-page GP29-to-GP29 output substitution selected by exactly the preceding two published ciphertext symbols for ordinary native-English or Latin text. It does not prove impossibility for contrived low-collision prose, other plaintext encodings, additional secret state, a key changing inside each page or word, altered segmentation, or a non-bijective transformation with separate framing.

The manuscript does not itself select a 841-row cipher, and there is **no authentic unknown LP2 plaintext, source-derived key or destination** from these tests. The next causally useful clue would independently specify state registers, a rekey trigger or a reversible operator. No further all-secret search over the same stable row tables can alter their necessary collision invariant.

**Verified original-source Windows Node22 run:** [43752040974](https://github.com/FlareZ123/liber-primus/actions/runs/43752040974) passed every original invariant and all 20+30 secret-key positive controls.

**Original-source executable:** [sims/lp2_joint_prev2_allsecret_codebook_sft.cjs](../sims/lp2_joint_prev2_allsecret_codebook_sft.cjs). **Windows Node22 workflow:** [agent15-joint-prev2-original-source-sft.yml](../.github/workflows/agent15-joint-prev2-original-source-sft.yml).