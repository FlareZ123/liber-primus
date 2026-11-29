# LP2 opening chapter: historically accessible GEB/Carroll as direct plaintext

**Agent17 — 29 November 2026. Decision:** neither the specific Lewis Carroll tortoise dialogue nor the entire authentic 2014 GEB OCR supplies a contiguous direct plaintext donor under two independently stated classes: printed-group-length-preserving encryption of the whole opening chapter, and page-0 arbitrary two-prior-decoded-symbol permutation charts. This does not rule out GEB as a key source or a different puzzle use. The previously tested additive running-key receivers are not repeated.

## Why this particular source

Original physical p2 (19.jpg) shows an uncertain right-facing animal immediately above the loop/infinity ornament. If the older turtle identification were correct, the combination of a tortoise and infinity has a much more specific historically accessible candidate than arbitrary shell arithmetic: Lewis Carroll's 1895 dialogue on infinite logical regress, reprinted as Two-Part Invention in Gödel, Escher, Bach, which the authentic 2014 Fifth Onion explicitly used as a coordinate book. The animal may instead be insect-like; no exact visual source is established. The infinity ornament is repeated in the opening section. Thus this is a bounded exploratory source nomination, not an authenticated selector. [Original dialogue, 1895](https://en.wikisource.org/w/index.php?title=What_the_Tortoise_Said_to_Achilles&oldid=6456797); [exact 2014 source and historical book-code control](2014-onion5-geb-bookcode-and-key-transfer.md); [p2 visual caveat](lp2-p2-tortoise-shell-wordkey-gate.md#visual-premise-caveat--agent17-29-november-2026).

## Direct plaintext tests

Use the actual historical GEB OCR blob da652686147aa1c8585be659c89d0db60c831571, not a modern generated paraphrase. The Carroll body is the exact character interval [119157,126323), removing only the embedded Two-Part Invention page footers 43 and 44. Both donor modes join line-end hyphenation and internal apostrophes, apply the usual GP consonant normalizations and use greedy GP digraphs; the alternative splits NG/ING. The original first dollar section is 729 runes, with 158 complete groups under the declared canonical separator set (- . & $ §), retaining page and line continuations. Other historical word-count conventions differ; this result concerns this exact parser.

First, an arbitrary encipherment preserving every printed group length must have the same ordered length sequence. Scan every contiguous source word window of 158 words; independently compute the exact minimum semi-global Levenshtein edit distance (unit insertion, deletion or length-token substitution, free source prefix/suffix) to any donor interval. This provides a robust minimum edit bound rather than assuming perfect OCR.

Second, give any donor offset an arbitrary 29-way secret permutation for every pair of previous decoded GP symbols. Use p0's first two symbols free and exempt its repeated output events, exactly as in the prior two-plaintext-history locator. The forward and reverse constraints provide a necessary and sufficient partial-bijection condition with no language ranking. Every offset is scanned.

| Source / spelling | Chapter word windows | Exact matches | Minimum length-token edits | p0 rune windows | Exact chart matches |
|---|---:|---:|---:|---:|---:|
| Carroll / NG | 1,131 | 0 | 94 | 4,724 | 0 |
| Carroll / split NG | 1,131 | 0 | 97 | 4,778 | 0 |
| Entire GEB / NG | 317,583 | 0 | 92 | 1,388,648 | 0 |
| Entire GEB / split NG | 317,583 | 0 | 92 | 1,410,942 | 0 |

The entire GEB search includes the dialogue; counts are not independent. All original chart candidates fail before the 258th checked p0 event; maximal surviving prefixes are 140/140 for the isolated Carroll variants and 177/170 for the full OCR. The longest exact original length prefix is only five groups anywhere in the full OCR. The best same-word-count window still requires at least 117 length changes (full OCR) or 122 (Carroll). The 92–97 edit bound allows the source interval to have a different number of words, but is a bound in the length-token metric, not a count of wrong OCR letters.

Every hidden native chart plant finds its true offset100 uniquely over the same complete source bank; every planted word-length sequence is also located uniquely. The executed test does not use guessed original plaintext, does not fit new word breaks, and does not publish the copyrighted GEB text.

## Consequence and limitations

This removes the direct source-copy use of the historical book from these two permissive families, including the specific infinite-regress dialogue. It does not justify a new key sweep. If printed delimiters do not represent actual plaintext words, the length test is inapplicable; the chart test is independent of word segmentation of ciphertext but still assumes a contiguous normalized plaintext donor and the exact two-P chart architecture. Neither source assignment is authenticated, and no unknown plaintext or key was obtained.

[SFT](../sims/lp2_p0_p2_geb_carroll_direct_source_locator_sft.cjs) · [Executed output with blob pins](lp2-p0-p2-geb-carroll-direct-source-output.json). The actual function was executed in connected V8 with the historical Git blob, not via a new Node CI run. Standalone Node fetches the historical OCR by pinned commit and reads tracked corpus files. The earlier general donor locator is [here](lp2-prev2-plain-exact-source-locator.md).


## Source-attribution correction
The corpus-wide artwork register documents an exact internal match for the p2 drawing with the LP1 p9/p13/p16 insect family, including IoU 0.999972391 for the p2 crop under reflection relative to p9. See [LP1→LP2 illustration reuse](lp1-lp2-illustration-reuse-and-cipher-transfer-gate.md#source-attribution-disambiguation-repeated-lp1-insect-before-lp2) and [external-reference crosswalk](lp2-original-art-source-crosswalk-20261122.md). This already-established connection was missed when the conditional tortoise/infinity nomination was first recorded. A tortoise-specific attribution is unsupported; the Carroll motivation is weak, and the entire historical GEB scan is best interpreted as a direct donor-copy test of a genuinely known historical book. The measured exact exclusions and controls are unchanged. No further Carroll-key family is justified by the illustration.
