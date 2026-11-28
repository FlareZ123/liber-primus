# LP2 signed-2016 word-map instruction: lexical chain and ordinal gap

**28 November 2026.** Original manuscript structures under the proposed local serializers and zero-origin lexical convention reproduce the signed instruction words 1..29 as strings. The numerical outputs do not reconstruct all 29 source occurrences, and no native unknown-page plaintext, general inverse or authored universal ordinal rule is established.

## Reproducible components

| Receiver | Numeric output | Zero-origin lexical output |
| --- | --- | --- |
| p36–38 visible labels | 1..5 | THE PATH LIES EMPTY EPIPHANY |
| p36 odd SHED | 6,1,8,9,10 | SEEKS THE DEVOTED LIBER PRIMUS |
| p36–38 mark+labels | 11..15 | IS THE WAY ITS WORDS |
| p49 even SHED | 16,1,18,19,20 | ARE THE MAP THEIR MEANING |
| p50 prime-rank scaffold tail | 21,22,23,24 | IS THE ROAD AND |
| p28 D4 | 25,26,27,1 | THEIR NUMBERS ARE THE |
| p50 address24 dual radix | 29 (also 28) | DIRECTION |

P36's fixed opening word at offset92 is [10,2,3,8,27,6,8]. Its leading 10 and unique inner-three PRODUCT10 match the red10 mark; outer SUM/PRODUCT, center and inner SUM/PRODUCT give [6,1,8,9,10]. The actual p38 closing word [8,5] independently constrains the center and number of labels. P49's terminal red10 selects offsets60..65 [22,12,7,11,13,23]; its target was specified before accepting the successful formula, but the even-word serializer was chosen after inspecting that receiver. The p36 formula failed on p39, so this is a distinct conditional serializer. P50's independent original numeric scaffold covers ranks17..24, irrespective of word origin; address24=1n maps to prime ranks28/29 under the two radices. P28's fixed four-word D4 receiver gives [25,26,27,1]; its unchanged immediate continuation fails. The pre-existing p50 scaffold/B19 movement agrees lexically with the later written-down p49 target21..25, but its actual final number is19 rather than25, and #3531 fails at the genuine terminal state.

## Critic origin/dependence audit

The three purported origin discriminators have the same form:

| Receiver | Expected consecutive numerical interval | Actual | Zero-origin matching words | One-origin matching words against the correspondingly shifted interval |
| --- | --- | --- | ---: | ---: |
| p36 | 6,7,8,9,10 | 6,1,8,9,10 | 5/5 | 4/5 |
| p49 | 16,17,18,19,20 | 16,1,18,19,20 | 5/5 | 4/5 |
| p28 | 25,26,27,28 | 25,26,27,1 | 4/4 | 3/4 |

The 43-entry signed source has THE at indices 1,7,12,17,22,28. Each difference above is the same value1 standing in for a different THE occurrence. Under one-origin value1 means HELLO. Hence the three lexical hits favor zero-origin given these frozen local serializers, but the contrast comes from a shared alias mechanism and is not three independent validations of a numerical addressing law. The assembled numerical tape is 26/29 exact versus 29/29 lexical under zero-origin, 26/29 lexical against the one-origin shifted interval. The p49/p50 overlap is [1,18,19,20] versus [17,18,19,20]; p28's final1 versus p50's 28 is likewise lexical only. Treat ROAD23/DIRECTION29 and related physical destinations as conditional hypotheses unless independently selected.

### Exact finite audit and information content

On pinned original input snapshot `656a229054e70350a5d61bccc70fbd4add0ec255`, an independent V8 implementation reproduced:
- p36: 2,928 page-local groups, 26,616 numeric presentations (53,232 including both origins), one zero-origin lexical hit, zero one-origin, zero exact consecutive numeric hits, one one-coordinate-away consecutive hit.
- p49: 34 boundary receivers, 1,632 numeric presentations (3,264 including origins), one zero-origin lexical hit, zero one-origin, zero exact consecutive numeric hits, one one-coordinate-away consecutive hit.
- p28's existing fixed-mode charge has one zero-origin lexical hit in 2,699 windows and zero one-origin; since that sole hit contains the alias, there is no consecutive numeric hit in that mode.

Conditioning on the observed p36 multiset, there are 2,520 distinct permutations, 360 with first rune10, and 36 of those with unique depth-2 PRODUCT10. Of those 36, 12 produce the observed complete packet; the three possible centers are3,8,27, each equally represented. Conditioning on p49's observed multiset, exactly 48/720 permutations produce its complete packet: the central unordered pair is fixed, while the other four runes may permute freely. These arrangement-only fractions (1/3 and 1/15) leave the multiset coincidence and p38 checksum uncalibrated; they are neither discovery-wide significance estimates nor a reason to dismiss the structural facts. They identify which descriptor fields are order-sensitive.

The earlier regex parsers in the p36, p49 and chain SFTs included A,F from the trailing PGP key ID, giving 45 entries rather than the declared 43. They now stop at OPENPGP and assert43. The original and corrected p36/p49 family censuses give identical lexical hits; no claim relies on the spurious tokens.

## Research decision

Preserve the lexical chain and the source-local zero-origin preference. A known source phrase, pre-existing output and later target announcement are a chronological cross-check, not a blinded prediction of previously unseen output. No exact ordinal-restoration rule has been identified; mapping THE1 to THE7/17/28 or THEIR19 to THEIR25 based on the desired sentence is target fitting. A transferable operation must fix the actual numeric recipient/clock independently, then predict an unopened original-cipher receiver or unknown plaintext. The finite tests do not prove or disprove historical authorship.

Reports: [p36](lp2-p36-red10-numbered-wordmap-primer.md), [p49](lp2-p49-red10-source-window-continuation.md), [p50](lp2-p50-prime-rank-signed-warning.md), [p28](lp2-p28-numbers-direction-readout.md), [B19 continuation](lp2-p49-target-p50-scaffold-b19-holdout.md). Reproducer: `node sims/lp2_signed2016_wordmap_instruction_chain_sft.cjs`; the added assertion core was independently executed in V8 on pinned original input; standalone Node wrapper not run in this invocation.
