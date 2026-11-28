# LP2 small-divider two-mode predecessor chart: native-donor gate

**Classification:** finite, source-selected negative for one shared reversible chart family. No unknown plaintext, authentic key, or complete LP2 mechanism is recovered.

## Hypothesis and human-visible motivation

The original pages visibly separate many adjacent rune groups with a small square/dot. This is distinct from the larger clause/paragraph/segment/chapter marks. A solver could reasonably ask whether the small divider selects a second alphabet, with the ordinary rune interior selecting the first. The source makes this a low-parameter, directly observable hypothesis rather than an unconstrained hidden mode tape.

The source images show the distinction directly: p0 (scan 17.jpg) has a small red divider after the eight-rune first heading group, before the remaining five red runes; p8 (25.jpg) and p40 (57.jpg) also show small word separators distinct from larger punctuation. The image-corrected transcription specifically corrects the p8 and p40 single-dot word separators. This experiment tests the divider as a **mode selector**, not as a geometric displacement channel. The separate 2-pixel geometry study does not test this cipher operation.

No original instruction explicitly says that a small divider changes alphabets. The operation is therefore a motivated hypothesis, not an established creator rule.

## Frozen source mask and page framing

Inputs are the canonical GP29 corpus and resources/transcriptions/lp2-image-corrected.txt. The 55 rune-bearing unresolved pages are physical p0–49 and p51–55; numeric-only p50 is not a rune page. The corrected transcription is validated rune-for-rune against all 55 corresponding corpus pages.

The source-aware word parser treats hyphen, period, ampersand, dollar, and section sign as word delimiters, while slash, whitespace, and percent page framing do not themselves end a word. This preserves **2,896 printed groups**, including **32 groups that carry across physical page boundaries**. The cipher mode is narrower: mode 1 is selected only when the immediately preceding transcription mark is the image-corrected small word divider; mode 0 is every other within-page transition. The larger punctuation marks are not silently promoted to small dividers.

| Source property | Fixed value |
| --- | ---: |
| Unresolved rune-bearing physical pages | 55 |
| Original GP29 ciphertext runes | 12,956 |
| Source-aware printed groups | 2,896 |
| Groups spanning a physical page turn | 32 |
| Small-divider hyphens on p0–55 | 2,729 |
| First-after-divider transitions within a page | **2,715** |
| Other punctuation delimiters | 198 |
| Free physical-page initializers | 55 |
| Within-page predecessor transitions | 12,901 |
| Original within-page adjacent equal-rune positions | **86** |

Fourteen hyphens occur at a physical page end with no following rune on that page; they do not create a within-page transition. Physical page starts are free initializers and reset the previous-ciphertext state. Line wraps and slash/newline markers do not reset the word or mode parser. The 32 page-carrying groups are preserved in the source word count; the cipher state still resets at the physical page boundary.

## Tested reversible mechanism

For each noninitial position i, the model is C[i] = S[mode[i], C[i-1]](P[i]), where mode[i] is the frozen small-divider mode and C[i-1] is the previous **published ciphertext** rune. Each of the 2×29=58 rows is an arbitrary GP29 permutation, shared across all 55 rune-bearing pages. The first rune of each physical page is unconstrained; no transition is carried across a page turn.

The exact partial-bijection test requires both directions to be consistent within each row: one plaintext symbol cannot map to two ciphertext symbols, and one ciphertext symbol cannot decode to two plaintext symbols. No language model, word-length score, fitted phase, or candidate-specific exception is used.

Two original variants were tested:

1. **Strict:** all 12,901 within-page transitions constrain the shared chart.
2. **Generous 86-exception relaxation:** all 86 observed within-page repeated-ciphertext positions are exempted, leaving 12,815 constraints. This deliberately gives the model every established repeat exception, whether or not the proposed chart would otherwise explain it.

A fixed wrong-boundary rival shuffles mode labels independently within each physical page while preserving that page's divider count and page reset. Seeds are fixed at 0x3554a1 (strict) and 0x3554a2 (relaxed); the shuffle is not selected after seeing any donor result.

## Native donor search

The exact source locator scans every contiguous 12,956-rune window in four pinned GP29-native registers:

| Donor | GP29 runes | Full-length windows |
| --- | ---: | ---: |
| Gibran | 62,492 | 49,537 |
| Shakespeare | 217,106 | 204,151 |
| Emerson | 321,327 | 308,372 |
| Latin Vulgate | 204,802 | 191,847 |
| **Total** |  | **753,907** |

**Original LP2 result:**

| Variant | Constraints | Free positions | Compatible windows |
| --- | ---: | ---: | ---: |
| Strict source divider mask | 12,901 | 55 | **0 / 753,907** |
| Source mask, all 86 repeats exempt | 12,815 | 141 | **0 / 753,907** |
| Per-page-shuffled mask, all 86 repeats exempt | 12,815 | 141 | **0 / 753,907** |

All 58 rows are populated in each original test. Strict row counts range from 69 to 385; relaxed row counts range from 69 to 384. The per-page-shuffled relaxed rival also has no native donor match. The search is an exact partial-injection test, not a language-score ranking.

## Positive controls and held-key coverage

Two synthetic ciphertexts were planted from native passages using 58 independently shuffled GP29 permutations and the same fixed physical-page resets. Each search uses the first 9,717 source positions for key fitting and the remaining 3,239 for a frozen holdout.

| Plant | Correct source mask | Held events already keyed | Correct known predictions | Shuffled-boundary rival |
| --- | --- | ---: | ---: | --- |
| Shakespeare offset 55,000; strict chart; seed 0x3554c01 | 1 training survivor; 1 full-book survivor at the true offset | 3,169 / 3,225 (98.26%) | 3,169 / 3,169 | 0 training survivors; true offset fails at constraint 3 (source position 80) |
| Latin Vulgate offset 120,000; 86 fixed exceptions; seed 0x3554c02 | 1 training survivor; 1 full-book survivor at the true offset | 3,137 / 3,204 (97.91%) | 3,137 / 3,137 | 0 training survivors; true offset fails at constraint 8 (source position 196) |

The relaxed plant contains 464 repeated adjacent outputs in total: the 86 fixed exception positions plus additional outputs generated by the actual bijective chart. Only the 86 predeclared positions are exempted. Both correct-boundary plants are uniquely located among all 753,907 donor windows, extend consistently through the holdout, and predict every held event whose row/output key was already observed. The matched shuffled masks reject the true donor at the stated early constraints. This validates the locator and shows that the fixed divider schedule is discriminating in a genuine reversible plant; it does not authenticate that operation for LP2.

## Decision and scope

Retire the **shared 58-row GP29 bijective predecessor chart selected solely by first-after-small-divider versus interior**, with a free first rune at each physical page, on the four tested native registers. The negative survives the most generous specified relaxation that exempts all 86 original repeated-rune positions. The positive plants establish that the locator can recover the correct donor and held key entries under this exact architecture; the original failure is not explained by an insensitive test.

This is a finite exclusion, not a universal plaintext proof. It does not rule out nonnative plaintext, a page-private chart, more history or evolving state, a non-bijective/variable-length sender, an external key, or another source-selected operation. It recovers no original plaintext or key.

**Source caveat:** the mode tape is reconstructed from the image-corrected transcription, whose p8/p40 word-separator corrections are documented in resources/transcriptions/README.md. The independent small-divider geometry report recognizes 2,579 black components under its deliberately narrow connected-component rule; that count is not a complete census of red and atypical separators. This study uses the canonical corrected small-divider sequence, not a claim that every mode event has been individually localized by that black-only detector.

## Reproduction

- Run from the repository root: node sims/lp2_small_divider_twomode_predecessor_sft.cjs.
- Script commit: 6c45ee19e2bc386512ad3bf21c1a417846f86ff7.
- Successful manual Node 22 SFT: [Actions run 46192048262](https://github.com/FlareZ123/liber-primus/actions/runs/46192048262), checked out at 30a760134eedfae2ef8847490e4334eaad40ce05.
- Artifact: source-test-output, SHA-256 d239821d032824a23bd13feb77c6f731acef4b9c732028ad987bc4535e471571.
- Machine-readable summary and exact page-mode/repeat coordinates: [output JSON](lp2-small-divider-two-mode-predecessor-output.json).
- Related but distinct test: [p50 leading-zero two-mode predecessor gate](lp2-p50-twomode-predecessor-gate.md). Earlier delimiter-event and lag-five boundary issues #3242 and #1038 do not test this source-fixed predecessor chart.
