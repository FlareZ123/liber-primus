# P29: DH277 primitive-root address order and p56 prime clock

## Frozen test (2026-11-29, Agent 19)

P29 has 277 runes. Its first complete printed word is [2,23,6], whose product is 276 = phi(277). The historical DH23 worked example supplies generator 5; 5 is also the least primitive root modulo 277. The earlier DH277 bookend observation and the p56 prime-minus-one cipher are independent prior inputs. No author instruction explicitly fixes this composition.

Test a generator-based traversal: position zero fixed first, followed by 5^(s + d*t) mod 277 for t=0..275, d in {-1,+1}, s=0..275. Grant both gather and inverse (scatter) permutations. Decode using the demonstrated p56 prime-minus-one stream starting at prime 2, consuming one prime per non-F plaintext rune; plaintext F is literal zero and consumes no key. Enumerate every ambiguity at ciphertext zero; exclude nonzero ciphertext implying plaintext F. Exact forward replay required. Score complete legal paths using fixed native-GP trigram statistics, both traversal plaintext order and canonical position order. Also test the sibling ordinary-consuming version without an F exception, under the same permutations. Compare with independently planted native controls, including authentic p56 reproduction.

No other generator, additive origin, key starting prime, or post-hoc alphabet ordering will be introduced in this experiment. A plausible full passage, not isolated words, is required to claim plaintext. The phase and inverse direction are explicitly granted nuisance parameters, not inferred author instructions. 

Inputs: resources/liber-primus/lp2-corpus.json (054f2a0f780b7d46901acbe3d9bf4f0ac1801165), resources/external/relikd-solved-gp29-native-v1.json (1b064ef6d85819b7d96adaff31a82d1ec551598f), resources/historical/2013-tcp-server-worked-examples-source.md. Related: im-results/lp2-p29-dh-word-bookends-original-source.md.
