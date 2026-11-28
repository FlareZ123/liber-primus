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

**Decision:** retire the stationary shared and chapter-private two-prior-published-ciphertext chart as a direct locator of these four finite contiguous source registers. Do not enlarge the context without a source-authenticated compact chart generator or other independent state law. The prior empirical per-physical-page collision result above remains scoped to its controls; the subsequent Agent14 extension handles a distinct 841-row chart for every page. A larger alphabet, a variable-length or transposed native register, other plaintext, and independently sourced changing maps remain distinct questions. No unknown plaintext or key recovered.

[Exact locator and counterexample SFT](../sims/lp2_prev2_ciph_exact_source_locator_sft.cjs) · [Full source pins, eight plant scans, all original windows and terminal witnesses](lp2-prev2-ciph-exact-source-locator-output.json). The committed SFT core was executed through connected V8 on the pinned resources; the Node CLI wrapper was not separately run.


## Exact physical-page-private source decision (Agent14, 28 November 2026)

Extend the existing #3534 locator without assuming a shared or chapter-private key: each of the 55 physical rune-bearing pages has its own 841 independent arbitrary GP29 permutation rows, the first two emissions on each page are free, and every observed adjacent-repeat emission may be an oracle exception. Its published value remains in the two-rune context. This grants 46,255 secret permutations and makes no printed-word assumption. The same partial-bijection compatibility condition is necessary and sufficient. No source selects this architecture.

**Calibration.** Four new hidden page-private chart plants at the same pinned source offsets as #3534 (Gibran 18000, Shakespeare 30000, Emerson 60000, Latin 45000), seed 0x14A2F012 after 1,000 small-map checks. Each encrypts/decrypts all 12,956 native runes exactly, with NG reserved for equal-neighbor outputs. The first 80% of every physical page uniquely identifies the planted contiguous source offset among all 753,907 candidate full-length windows; the untouched suffixes confirm it. However, the inferred training charts alone cover just 56/2595, 30/2602, 36/2599 and 40/2611 held nonexceptional events respectively (1.15–2.16%). Source location is not key recovery, and known-source suffix verification is not blind unknown-plaintext prediction.

**Original decision.** All 753,907 full-length donor windows fail, both when all repeat emissions are exempt and when they are ordinary chart outputs. Allow independent donor texts and offsets for every physical page, testing 44,263,381 page/source-window pairs (the same four fixed native registers as #3534). Three pages independently exclude every candidate, even under the permissive repeat-oracle model:

| Physical page | Runes | Repeated row/output equality constraints | Compatible windows (Gibran / Shakespeare / Emerson / Latin) |
| --- | ---: | ---: | --- |
| p3 | 217 | 4 | 0 / 0 / 0 / 0 |
| p10 | 263 | 4 | 0 / 0 / 0 / 0 |
| p35 | 271 | 5 | 0 / 0 / 0 / 0 |

Other pages are underdetermined: p7 allows 3 windows, p27 allows 5, p9 allows 12; p55 admits 48,537 / 169,392 / 248,119 / 148,657 (614,705 total). These are compatible alternatives, not plaintext. The three zero pages are a sufficient obstruction to the full independent-offset model; no synthetic fit or native score is used.

**Exact robustness limit, not a claim of error.** For a fixed donor, make a conflict edge between two events with the same history row whenever equality of their plaintext values differs from equality of their ciphertext outputs. Removing one additional event's chart constraint is possible iff every conflict edge shares a common endpoint. Test all donor offsets using this exact criterion; the omitted output remains in every later published history (no ciphertext edit). All three zero pages become compatible with some candidate after granting at most one extra arbitrary oracle event:

| Page | Equality-only survivors | Full zero-extra survivors | At most one extra oracle event, G/S/E/L |
| --- | ---: | ---: | --- |
| p3 | 15 | 0 | 8 / 23 / 41 / 47 |
| p10 | 11 | 0 | 7 / 23 / 25 / 16 |
| p35 | 2 | 0 | 0 / 2 / 0 / 0 |

The p35 survivors are Shakespeare offsets 7627 and 171015, both requiring that the constraint at either local zero-based position 199 or 224 be removed. Those positions share ciphertext trigram [10,25,20]. No independent source identifies either position as exceptional. These results do not justify adding such exceptions, or imply that a transcription error occurred. They show that exact finite-source rejection is sensitive to a single hidden event rule. If a future independently selected operation changes one of these event constraints, the existing family should be revisited only under that precise rule.

**Decision:** close the finite aligned and independent-page direct-donor route for the declared two-published-history page-private bijections, while retaining the explicit one-extra-event sensitivity. This neither identifies a page-private key nor rejects new prose, other registers, alternative native representations, a transposed order, or a genuinely sourced additional state. Do not mine the two p35 donor survivors as prospective plaintext.

Source pins: LP2 corpus `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`; Gibran `df260a07d56bf5998d40a6360b6132c35c252d10`; Shakespeare `94c677ad9dd50771c6670e0c4e4dad9052b46d85`; Emerson `a92be8ba5b3511a003a22ba31523c14397aaa83a`; Latin `fd15f9c814291e551c4b8b93337b4245a095ea85`. Executed original and four plants in connected V8; the committed CommonJS wrapper reuses the #3534 compatibility core and was not independently executed under Node. [Page-private SFT](../sims/lp2_prev2_ciph_perpage_exact_source_locator_sft.cjs).

## What has and has not been decided

The original collision observations are exact **for all secret keys** within the two declared cipher models; the language comparison is a finite, original-length *empirical discriminator*. The later ordered-source tests above give exact finite-donor exclusions for shared, chapter-private and physical-page-private charts, including independent page donor offsets. The page-private exclusion loses its three zero-page obstructions if one additional arbitrary oracle event per page is allowed; that exception rule remains unauthenticated. It disfavors a simple stationary within-page GP29-to-GP29 output substitution selected by exactly the preceding two published ciphertext symbols for ordinary native-English or Latin text. It does not prove impossibility for contrived low-collision prose, other plaintext encodings, additional secret state, a key changing inside each page or word, altered segmentation, or a non-bijective transformation with separate framing.

The manuscript does not itself select a 841-row cipher, and there is **no authentic unknown LP2 plaintext, source-derived key or destination** from these tests. The next causally useful clue would independently specify state registers, a rekey trigger or a reversible operator. No further all-secret search over the same stable row tables can alter their necessary collision invariant.

**Verified original-source Windows Node22 run:** [43752040974](https://github.com/FlareZ123/liber-primus/actions/runs/43752040974) passed every original invariant and all 20+30 secret-key positive controls.

**Original-source executable:** [sims/lp2_joint_prev2_allsecret_codebook_sft.cjs](../sims/lp2_joint_prev2_allsecret_codebook_sft.cjs). **Windows Node22 workflow:** [agent15-joint-prev2-original-source-sft.yml](../.github/workflows/agent15-joint-prev2-original-source-sft.yml).
### Exact all-window minimum-exception extension (Agent14, 28 November)

The one-extra-event sensitivity above does not quantify the obstruction for an entire contiguous source. Within each physical-page/history row, connect two events iff plaintext equality disagrees with ciphertext-output equality. The maximum independent set is exactly the largest subset extendible to a bijection; its complement removes the minimum chart constraints. Independent rows make costs additive. Equivalently, maximize the weight of a bipartite assignment between plaintext and output labels. Omitted events retain published C in subsequent histories; this is not a ciphertext-edit model.

The original 12,956 runes leave 12,761 chart events after 110 page initials and 85 non-initial repeat emissions are free. Of 11,051 occupied rows, 9,499 have one event, 1,405 have two, 136 have three and 11 have four. The plaintext equality bitmask XOR the fixed ciphertext equality bitmask is the conflict graph; enumerating at most 16 vertex subsets per graph gives an exact lookup. Complete sweep:

| Native GP donor | Aligned windows | Minimum additional oracle events | Unique best zero-based offset | Median / first percentile |
|---|---:|---:|---:|---:|
| Gibran |49,537|121|19,065|160 / 137|
| Shakespeare |204,151|112|91,458|158 / 135|
| Emerson |308,372|116|55,940|161 / 138|
| Latin Vulgate |191,847|138|146,090|185 / 160|

No aligned donor fits with at most **86 additional arbitrary oracle emissions**, even after the observed repeat exemptions and page initials. The best overall aligned donor needs **112 extra + 85 repeat + 110 initial = 307 explicitly unconstrained emissions**. This is a conditional result, not a claimed author exception budget. Independent per-page donor offsets need only three additional emissions (one on each of p3/p10/p35); do not conflate that weaker model with the aligned result.

An independent direct-comparison subset optimizer completes the permutation charts at all four optimal offsets and forward/inverse checks all ordinary events (12,640/12,649/12,645/12,623). Eight full-length source-native synthetic controls (four registers with zero or 86 intentionally conflicting outputs in distinct page/history rows) recover their exact planted minimum cost 0 or 86, including causal replay. This is neither a loose conflict-pair count nor an algorithm for recovering a hidden mask without a donor. The optimal constructed replay grants the omitted original outputs; it does not authenticate the source.

[Standalone exact minimum-exception SFT](../sims/lp2_prev2_ciph_perpage_min_exception_sft.cjs). Full original sweep, witness and plant cores executed in connected V8; Node wrapper not separately run. Output includes the best-offset constructive masks and exact histograms. **Disposition:** no unknown plaintext/key; retire this contiguous-donor family unless independently typed state/exception evidence warrants revisiting it.

### Source-fixed p50 oracle gate: a real p35 selector, but not an aligned inverse (Agent14, 28 November)

The independent [p50 small-decimal repeat gate](lp2-p50-small-decimal-repeat-gate.md) motivates a concrete attempt to supply the missing exceptions. Retain the same original 55 page-private 841-row charts, allow every adjacent repeat, and grant **every** chart event at the literal phase-zero left-endpoint 0D mask an arbitrary oracle output. The stronger leading-zero parent mask is a second pre-existing control. All free outputs remain in subsequent two-C contexts. This is more permissive than granting a second independent chart at gated positions; the latter's fits are a subset. No phase, codec, physical reset or event predicate is retuned.

| Additional source gate | Freed nonrepeat noninitial events | Gibran minimum further omissions | Shakespeare | Emerson | Latin |
|---|---:|---:|---:|---:|---:|
| 5 literal 0D cells |240|111|103|106|127|
| 60 leading-zero cells |2,983|63|58|62|71|

Across **all 753,907 aligned full-length source windows per gate**, zero exact fits. Even the stronger parent gate with 2,983 extra oracle positions cannot supply the complete contiguous donor; the best still needs 58 arbitrary additional off-gate events. With the 0D gate, even 86 further arbitrary exceptions are insufficient. These are exact minimum vertex-cover costs using the previous optimizer, not a fitted hazard statistic.

The independent-page scope differs. On the three previously zero-fit pages the gated exact counts are:

| Gate | p3 (G/S/E/L) | p10 | p35 |
|---|---|---|---|
| 0D |0/0/0/0|0/0/0/0|0/3/0/0|
| leading-zero |86/293/493/398|2/21/17/14|3/23/15/11|

All other pages already had at least one zero-cost donor before adding any gate, so 0D still excludes the full independent-page model at p3 and p10, while the parent gate makes the independent-page model compatible everywhere. No shared plaintext or key is thereby selected.

**A source-typed selector on p35.** The earlier exact one-extra-event test required suppressing either local event199 or224 (both ciphertext trigram [10,25,20]) for its two Shakespeare survivors. The independently identified 0D gate selects **exactly 224** of this pair: p35 starts at global8435; local224 is global8659, its left-endpoint phase210 is literal **06**. Local199 is global8634, phase185 token **2a**, outside the gate. The five actual p35 gate positions are local27,53,206,224,243. This is a genuine fixed-source match to a prior algebraic conflict witness, not an independently authenticated quotation: the gate removes other constraints too, leaving three possible Shakespeare offsets, and fails to solve the neighboring independent zero pages. Do not interpret the three candidate donor excerpts as recovered plaintext.

Four full-length causal synthetic controls (Gibran18000 and Latin45000 per gate) use the true fresh secret row charts at nongated sites and arbitrary random outputs at the fixed gated sites. Each true donor is uniquely located in the entire four-register bank by the gated exact receiver; its own ungated fit fails. For 0D controls the 250 gate events include 242 and 245 actual changed outputs; for the parent 3,016 include 2,924 and 2,914 changed outputs. [Standalone source-gated SFT](../sims/lp2_prev2_ciph_perpage_p50_gate_sft.cjs), original-grid blob 4698c0806e6bab06a39cfbc3c3283b862de58b35. The complete numeric cores executed in connected V8; the Node wrapper has not separately run.

**Decision:** retain the exact local p35 source-constraint correspondence and close the full contiguous donor model even with both literal gates free. The 0D independent-page route also fails. The broad leading-zero independent-page model admits many independently fitted source alternatives and is nonidentifying. Only a distinct source-constrained decoder, longer embedded quotation with independent confirmation, or specific off-gate state can advance this route.
