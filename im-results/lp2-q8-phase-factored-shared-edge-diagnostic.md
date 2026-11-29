# Phase-factored shared-edge common-cycle diagnostic (29 Nov 2026)

This is a computational receiver result, not a cryptographic exclusion and not a new LP2 solution. The unresolved model is the corrected p54-body/terminal-carry common GP29 cycle with arbitrary primitive q8 shifts and per-word start phases, three OOV complete training words, and literal F holds. The first p55 glyph completes the ten-rune p54 prefix; it and all other p55 runes remain outside the training constraints.

## Exact representation

For each candidate word, the consuming edges `(P,C,j)` must satisfy `pi(C)-pi(P)=k[(s_g+j) mod8]` in GF29 for some 3-bit word start `s_g`. Held plaintext F requires ciphertext F and does not advance j. The chart is a permutation fixing 0, with rotation/scaling gauge k0=1 and a primitive cycle condition. Deduplicate edge sets, reject impossible local partial bijections, short cycles and inconsistent completed commuting squares; drop a conjunction if an exact smaller conjunction already establishes word support. The carry is a mandatory length-11 dictionary prefix with the final glyph unobserved. Shared Boolean edges avoid expanding the underlying finite-field equality for every lexical option. Cardinality support on 47 complete groups permits three OOV.

The initial direct DNF expanded all eight phase starts and generated 957,744 options, 51,825,273 bytes of blind SMT. Full-key oracle SAT in 5.464 s; blind process exceeded the local execution limit with no answer. A reduced suffix-decision-diagram experiment generated 511,288 nodes and was killed by local memory pressure. Neither is an exclusion.

The phase-factored variant avoids explicit start expansion, using one 3-bit phase per word and shared differences. It generates 120,172 options and 8,945,858 bytes with full oracle, a 5.79x textual reduction. Tested on seed3301, weighted 40,751-form GP dictionary plant with two genuine OOV words at training indices12 and30, original corrected word lengths, arbitrary independent starts, and known true chart/shift cycle kept out of the blind search.

| Oracle information | Status | Solver elapsed | Held true words |
|---|---|---:|---:|
| Both chart and shifts | SAT | 1.022 s | 17/17 |
| Chart only | SAT, exact effective action | 6.060 s | 17/17 |
| Shifts only | UNKNOWN, timeout | 15.609 s | — |
| Neither | UNKNOWN, timeout | 15.586 s | — |

The exact recovered shifts in the chart-only control are [1,14,20,25,18,18,7,26]. True training words 45/47 (one OOV group also has a dictionary alternative, total 46/47 supported). All held true words are members of the enumerated candidate sets, not necessarily unique. These controls use independent weighted dictionary draws, not continuous literary plaintext. They do not establish scalability to a second blind plant. The short timeouts are diagnostics, not evidence of infeasibility.

## Reproduction and decision

`sims/lp2_q8_phase_factored_shared_edges.py` is the locally tested phase-factored implementation, transferred as text through the GitHub connector (minor docstring/comment/log wording edits; repository version not separately executed). Run on Linux with libz3 and the 40,751-form dictionary input: `python sims/lp2_q8_phase_factored_shared_edges.py --lex resources/control/english_wordfreq_textblob.txt --seed 3301 --ms 15000 --oracle-pi --out result.json`. Other diagnostic modes: `--oracle`, `--oracle-k`, or no oracle. The local TextBlob installation has different file bytes from the pinned corpus but produced 40,751 forms with the IO/ING aliases and 28 supplements; no full file identity is claimed. The embedded source fixture is the corrected derived profile blob 8960e113af36ee46186965e394ec6be18d69b74f.

The chart-only result isolates one conditional recovery dependency. Full blind action recovery remains uncalibrated; no original solver dispatch or original plaintext claim is justified. No need to repeat either failed unfactored representation. A genuinely source-selected chart, or a stronger exact chart receiver with blind controls, is the next necessary input.
