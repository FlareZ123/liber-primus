# P29: DH277 primitive-root address order and p56 prime clock

## Frozen test (2026-11-29, Agent 19)

P29 has 277 runes. Its first complete printed word is [2,23,6], whose product is 276 = phi(277). The historical DH23 worked example supplies generator 5; 5 is also the least primitive root modulo 277. The earlier DH277 bookend observation and the p56 prime-minus-one cipher are independent prior inputs. No author instruction explicitly fixes this composition.

Test a generator-based traversal: position zero fixed first, followed by 5^(s + d*t) mod 277 for t=0..275, d in {-1,+1}, s=0..275. Grant both gather and inverse (scatter) permutations. Decode using the demonstrated p56 prime-minus-one stream starting at prime 2, consuming one prime per non-F plaintext rune; plaintext F is literal zero and consumes no key. Enumerate every ambiguity at ciphertext zero; exclude nonzero ciphertext implying plaintext F. Exact forward replay required. Score complete legal paths using fixed native-GP trigram statistics, both traversal plaintext order and canonical position order. Also test the sibling ordinary-consuming version without an F exception, under the same permutations. Compare with independently planted native controls, including authentic p56 reproduction.

No other generator, additive origin, key starting prime, or post-hoc alphabet ordering will be introduced in this experiment. A plausible full passage, not isolated words, is required to claim plaintext. The phase and inverse direction are explicitly granted nuisance parameters, not inferred author instructions. 

Inputs: resources/liber-primus/lp2-corpus.json (054f2a0f780b7d46901acbe3d9bf4f0ac1801165), resources/external/relikd-solved-gp29-native-v1.json (1b064ef6d85819b7d96adaff31a82d1ec551598f), resources/historical/2013-tcp-server-worked-examples-source.md. Related: im-results/lp2-p29-dh-word-bookends-original-source.md.


## Executed outcome

All 1,104 distinct orderings were evaluated. P56 authentic control reproduced 85/85 ciphertext runes. P29 has eight literal zero glyphs.

| Clock | Legal orderings | Complete paths | Best traversal trigram score | Best canonical trigram score |
| --- | ---: | ---: | ---: | ---: |
| P56 F hold | 2 | 14 | -3.562440 | -3.583705 |
| Ordinary consume | 1,104 | 1,104 | -3.491807 | -3.514576 |

Neither layout has a coherent plaintext. Best F-hold phase is 62, descending, gather, for both layouts; ordinary consume maxima use inverse order, descending phase 273 (traversal) and 146 (canonical). Every complete path was re-encrypted exactly. Surviving F-hold paths are not evidence of a key: legal replay is necessary but insufficient.

Independent held-out Koan samples (277 runes, two disjoint windows) planted with phase 173, descending:
- F-hold traversal: phase/direction/inverse correctly recovered, plaintext not exact (21 legal paths across 3 orderings; score -2.414 vs truth -2.434).
- F-hold canonical: phase, direction, inverse and plaintext recovered exactly (182,200 paths across 203 orderings; -2.923).
- Ordinary consuming traversal and canonical: exact recovery, both phase and plaintext (-2.434 and -2.923).
The trigram model excludes the entire Koan section and LP2 solved pages from training. The F ambiguity is real and demonstrates that the scorer is not a proof of exact plaintext.

This is a bounded negative test of a concrete source-suggested receiver, not a proof against generator traversal in other cipher families. No plaintext, key, or author instruction established. The p29 bookend and prime-length observations remain unchanged; do not repeat these 1,104 orders with the same prime clock.

Reproduce: `node sims/lp2_p29_dh277_primitive_root_prime_clock_sft.cjs`. Frozen protocol commit 81aaa496dfa40ec23127b150d3e81e4793b37fea; executable a3907e06a27a1650f053ae58df71b5a7374126cf. Experiment executed with the committed JS function in the connected V8 runtime; local standalone Node execution was unavailable because the workspace cannot directly clone the repository.
