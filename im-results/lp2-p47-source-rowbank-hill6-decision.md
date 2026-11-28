# Source-constrained p47 row-bank Hill6 key recovery

## Decision

No native plaintext or key recovered. The exact bigram search and fixed five-gram reranking recover 8/8 independently planted keys from the source bank, but fail on the original p7 body and both reserved intervals. This is a calibrated negative for this particular decoder, not a proof against arbitrary Hill6 keys, nonlinear operators, or a different framing.

## Mechanism and test

From p47[38,212), regard each of the 29 six-rune rows as a possible row of an inverse matrix over GF(29). Select six distinct rows in order, requiring rank six. Apply the resulting matrix to consecutive six-rune ciphertext columns. Fit on p7[0,120); reserve p7[120,192) and p13[45,63). No shifts, additional state, or phase selection. Source p47 rectangle remains conditional.

Search exactly the top 64 training bigram sums: the score decomposes into six output-row choices and adjacent pair contributions, with the final-to-first edge crossing block boundaries. Relax distinctness and rank in a dynamic-programming suffix upper bound; prune only below the current 64th score. Evaluate rank at leaves. Rerank the retained candidates with the pre-fixed interpolated five-gram model trained on Shakespeare and solved native registers. Neither holdout is used for ranking. This is exact for top-64 bigram selection, not globally exact for five-gram selection.

Eight independent Gibran/Emerson plants: all true keys rank first on bigrams and are selected by five-grams; 192/192 and 18/18 runes recovered on every plant. Independent held keys form wrong-transfer controls.

| Scope | Native plants, mean log five-gram range | Original |
|---|---:|---:|
| training120 | -2.262 to -1.797 | -5.007 |
| held72 | -2.530 to -2.093 | -6.744 |
| held18 | -2.980 to -1.690 | -6.352 |

Original selected row IDs (zero based): 20,12,16,27,8,14. Bigram rank 4 in retained shortlist. Independent wrong-transfer controls span -6.804..-5.142 and -6.220..-4.826 on the two held sets. Original transfer fails despite improvement on training. Do not promote short accidental fragments. Unprocessed fringes p7[192,194), p13[63,68) remain explicit.

## Reproduction

`node sims/lp2_p47_source_rowbank_hill6_blind_sft.cjs` (see script for arguments). Frozen function executed in connected V8 because local Git DNS unavailable. Source [68f74033](https://github.com/FlareZ123/liber-primus/commit/68f74033af26ea84afcb591ede497f2ea083a9af); [controls](lp2-p47-source-rowbank-hill6-controls.json), [original](lp2-p47-source-rowbank-hill6-original.json). Input and source blob hashes are in JSON. No unknown plaintext/key.
