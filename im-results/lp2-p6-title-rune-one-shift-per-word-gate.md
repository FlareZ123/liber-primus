# P6 red-title one-shift-per-word gate

**Classification:** bounded negative for a direct word-level additive key schedule. The signed-source alignment remains provisional; no unknown LP2 plaintext or authentic key is recovered.

## Human solve-path hypothesis

The p6 red title has exactly 11 printed runes. The source-only p6 length schedule independently selects exactly 11 consecutive signed-source words, indices32–42, and the corridor receiver grammar assigns one selected word to each page p32–p42. The simplest content-bearing interpretation of the matching 11-to-11 structure is one p6 title rune per target word, used as a constant GP29 Caesar shift over that word.

This is deliberately distinct from the already rejected variable-length p6-title tape on terminal p41/p42: here the title contributes one scalar per whole word, not a repeated rune stream.

## Frozen inputs

- P6 red title: offset71, length11, GP29 indices [24,16,14,17,19,6,27,15,17,14,12].
- Signed-source words32–42: YOU, WILL, BE, FOUND, GOOD, LUCK, BEWARE, FALSE, PATHS, VERIFY, OPENPGP.
- Page starts: p32:30, p33:132, p34:4, p35:25, p36:169, p37:146, p38:57, p39:132, p40:71, p41:178, p42:211.
- Marker removals: p36 offset2, p41 offset3, p42 offset1; the checked marker runes are excluded from the word.
- Source tokenization is copied exactly from the existing sparse-corridor reproducer: QU→CW, V→U, K/Q→C, Z→S, greedy longest-match over the canonical GP29 transliteration table with fixed ING and IO tokens.
- Word j receives only title rune j, repeated as a constant additive shift over that word's runes.
- Both global signs are tested: plaintext = ciphertext − key and plaintext = ciphertext + key.

No title rotation, reversal, word permutation, alternate start, per-rune fitting, or mixed sign is allowed.

## Results

The eleven source words tokenize to **50 GP29 runes**. The target-conditioned local key vectors are not constant within any word and do not match the title rune schedule:

| Page / word | Local key C−P | P6 title shift | Forward matches | Reverse matches |
|---|---|---:|---:|---:|
| p32 YOU | [3,0,1] | 24 | 0/3 | 0/3 |
| p33 WILL | [25,5,26,2] | 16 | 0/4 | 0/4 |
| p34 BE | [24,5] | 14 | 0/2 | 0/2 |
| p35 FOUND | [19,14,18,15,17] | 17 | 1/5 | 0/5 |
| p36 GOOD | [25,19,27,26] | 19 | 1/4 | 0/4 |
| p37 LUCK | [12,1,1,22] | 6 | 0/4 | 0/4 |
| p38 BEWARE | [20,7,7,7,13,4] | 27 | 0/6 | 0/6 |
| p39 FALSE | [19,12,19,2,5] | 15 | 0/5 | 0/5 |
| p40 PATHS | [20,20,12,6] | 17 | 0/4 | 1/4 |
| p41 VERIFY | [26,23,1,7,13,22] | 14 | 0/6 | 0/6 |
| p42 OPENPGP | [7,1,12,23,13,2,18] | 12 | 1/7 | 0/7 |

Across all 50 coordinates, the proposed title shifts match **3/50** under the forward sign and **1/50** under the reverse sign. **Zero of 11 words** decrypt exactly under either sign, and **zero of 11 words** has a constant local additive shift. Synthetic planted controls recover exactly, so the negative is not an implementation failure.

The complete selected ciphertext, tokenized targets, local key vectors, candidate outputs and controls are preserved in [the raw output](lp2-p6-title-rune-one-shift-per-word-output.json). Reproduce with:

~~~bash
node sims/lp2_p6_title_rune_one_shift_per_word_sft.cjs
~~~

## Decision

Retire the direct **one p6 red-title rune per selected source word** Caesar schedule. The 11-to-11 title/word count relationship remains a plausible selector, but the title's rune values do not supply the word shifts. This does not reject the source-only p6 interval selection or the broader unknown key-serializer problem; it prevents the title content from being promoted to an authenticated key without a new independent selector.
